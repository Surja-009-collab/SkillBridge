import { AlertCircle, ArrowRight, CheckCircle2, FileText, FileUp, LoaderCircle, Trash2 } from 'lucide-react';
import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import RoleCombobox from '../components/shared/RoleCombobox';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import ProgressBar from '../components/ui/Progress';
import { generateResumeSuggestions } from '../services/aiService';
import { analyzeResume, uploadResume } from '../services/resumeService';
import { buildAnalysis } from '../utils/buildAnalysis';

const INVALID_RESUME_MESSAGE = "We couldn't confidently identify this document as a resume. Please make sure your PDF or DOCX has readable text and includes information such as education, skills, experience, projects, or a career summary.";

export default function UploadResumePage() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState(null);
  const [validatedResume, setValidatedResume] = useState(null);
  const [validationDetails, setValidationDetails] = useState(null);
  const [experienceLevel, setExperienceLevel] = useState('Mid-level');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [targetRole, setTargetRole] = useState(() => localStorage.getItem('skillbridge_target_role') || 'Frontend Developer');
  const [customRole, setCustomRole] = useState('');
  const [stage, setStage] = useState('idle');
  const [error, setError] = useState('');

  const handleFile = (selected) => {
    if (!selected) return;
    setFile(selected);
    setValidatedResume(null);
    setValidationDetails(null);
    setStage('idle');
    setUploadProgress(0);
    setError('');
  };

  const validateSelectedFile = async () => {
    setError('');
    setStage('uploading');
    setUploadProgress(0);
    const extractionTimer = window.setTimeout(() => setStage('extracting'), 700);
    const validationTimer = window.setTimeout(() => setStage('validating'), 1600);

    try {
      const response = await uploadResume(file, (percent) => setUploadProgress(percent));
      window.clearTimeout(extractionTimer);
      window.clearTimeout(validationTimer);
      if (!response.data?.isResume || !response.data?.resume?.id) {
        setStage('invalid');
        setValidationDetails({
          validationScore: response.data?.validationScore,
          detectedSections: Array.isArray(response.data?.detectedSections) ? response.data.detectedSections : [],
        });
        setError(INVALID_RESUME_MESSAGE);
        return null;
      }
      setValidatedResume(response.data.resume);
      setUploadProgress(100);
      setValidationDetails({
        validationScore: response.data.validationScore,
        detectedSections: response.data.detectedSections || [],
      });
      setStage('valid');
      return response.data.resume;
    } catch (err) {
      window.clearTimeout(extractionTimer);
      window.clearTimeout(validationTimer);
      setValidatedResume(null);
      if (err.response?.status === 422) {
        setStage('invalid');
        const responseData = err.response.data || {};
        const textExtractionFailed = responseData.errorCode === 'TEXT_EXTRACTION_FAILED';
        setValidationDetails(textExtractionFailed ? null : {
          validationScore: responseData.validationScore,
          detectedSections: Array.isArray(responseData.detectedSections) ? responseData.detectedSections : [],
        });
        setError(textExtractionFailed ? responseData.message : INVALID_RESUME_MESSAGE);
      } else if (err.response?.status === 413) {
        setStage('error');
        setError('This file is larger than 10MB. Please choose a smaller file.');
      } else if (err.response?.status === 400) {
        setStage('error');
        setError('We could not read this file. Please upload an uncorrupted PDF or DOCX document.');
      } else {
        setStage('error');
        setError('We could not validate this document right now. Please try again.');
      }
      return null;
    }
  };

  const handleValidate = async () => {
    if (!file) {
      setError('Please choose a resume file first.');
      return null;
    }

    const extension = file.name.toLowerCase().split('.').pop();
    if (!['pdf', 'docx'].includes(extension)) {
      setStage('error');
      setError('Please choose a PDF or DOCX file.');
      return null;
    }
    if (file.size > 10 * 1024 * 1024) {
      setStage('error');
      setError('This file is larger than 10MB. Please choose a smaller file.');
      return null;
    }
    return validateSelectedFile();
  };

  const handleAnalyze = async () => {
    if (!file) {
      setError('Please choose a resume file first.');
      return;
    }

    const effectiveRole = targetRole === 'Other' ? customRole.trim() : targetRole;
    if (!effectiveRole) {
      setError('Enter the career role you want to target.');
      return;
    }

    let resumeToAnalyze = validatedResume;
    if (!resumeToAnalyze?.id || stage !== 'valid') {
      resumeToAnalyze = await handleValidate();
      if (!resumeToAnalyze?.id) return;
    }

    setError('');
    setStage('analyzing');
    try {
      const analyzeRes = await analyzeResume({ resumeId: resumeToAnalyze.id, targetRole: effectiveRole, experienceLevel });
      const { parsedData, atsResult } = analyzeRes.data || {};

      let suggestions = [];
      try {
        const resumeText = JSON.stringify(parsedData || {});
        const suggestRes = await generateResumeSuggestions({ resumeText, targetRole: effectiveRole });
        suggestions = suggestRes.data?.data?.suggestions || [];
      } catch {
        // Suggestions are optional; the validated ATS analysis remains usable.
      }

      const analysis = buildAnalysis({
        resume: validatedResume,
        parsedData,
        atsResult,
        suggestions,
      });

      localStorage.setItem('skillbridge_target_role', effectiveRole);
      sessionStorage.setItem('skillbridge_resume_analysis', JSON.stringify(analysis));
      navigate('/dashboard/analysis');
    } catch (err) {
      if (err.response?.status === 422 || err.response?.data?.isResume === false) {
        setValidatedResume(null);
        setStage('invalid');
        setError(INVALID_RESUME_MESSAGE);
      } else {
        setStage('valid');
        setError('We could not complete ATS analysis right now. Please try again.');
      }
    }
  };

  const isBusy = ['uploading', 'extracting', 'validating', 'analyzing'].includes(stage);
  const progress = {
    uploading: { value: uploadProgress, label: `Uploading document… ${uploadProgress}%` },
    extracting: { value: 55, label: 'Extracting document text…' },
    validating: { value: 80, label: 'Checking whether this is a resume…' },
    analyzing: { value: 92, label: `Analyzing resume for ${targetRole === 'Other' ? customRole || 'your target role' : targetRole}…` },
  }[stage];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-700">Resume workspace</p>
        <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Upload your resume</h1>
        <p className="mt-1.5 text-sm text-slate-500 sm:text-base">Get a role-specific ATS review and practical suggestions to strengthen your application.</p>
      </div>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.8fr)]">
        <Card className="p-5 sm:p-7">
          <div className="mb-5">
            <h2 className="text-base font-bold text-slate-900">Resume file</h2>
            <p className="mt-1 text-sm text-slate-500">PDF or DOCX · Maximum file size 10 MB</p>
          </div>
          <div
            className={`rounded-2xl border-2 border-dashed px-5 py-10 text-center transition-colors sm:px-8 ${dragActive ? 'border-blue-500 bg-blue-50' : 'border-slate-300 bg-slate-50/80 hover:border-slate-400'}`}
            aria-label="Resume file drop area"
            onDragOver={(event) => { event.preventDefault(); setDragActive(true); }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(event) => {
              event.preventDefault();
              setDragActive(false);
              handleFile(event.dataTransfer.files?.[0]);
            }}
          >
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
              <FileUp size={23} />
            </div>
            <h3 className="mt-4 text-base font-semibold text-slate-900">Drag and drop your resume here</h3>
            <p className="mt-1.5 text-sm text-slate-500">or choose a file from your device</p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <label className="cursor-pointer">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.docx"
                  className="sr-only"
                  onChange={(event) => {
                    handleFile(event.target.files?.[0]);
                    event.target.value = '';
                  }}
                />
                <span className="inline-flex items-center justify-center rounded-lg bg-gradient-to-r from-primary-600 to-secondary-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:brightness-110">
                  Browse files
                </span>
              </label>
            </div>
          </div>

          {file && (
            <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex items-center justify-between gap-3 text-sm">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700"><FileText size={18} /></div>
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-slate-900">{file.name}</p>
                    <p className="text-slate-500">{(file.name.split('.').pop() || '').toUpperCase()} · {(file.size / (1024 * 1024)).toFixed(2)} MB · {stage === 'valid' ? 'validated' : 'ready to upload'}</p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {stage === 'valid' && <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">Validated</span>}
                  {!isBusy && <button type="button" onClick={() => { setFile(null); setValidatedResume(null); setStage('idle'); setError(''); setUploadProgress(0); }} aria-label="Remove selected resume" className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"><Trash2 size={16} /></button>}
                </div>
              </div>

              {progress && <div className="mt-4"><ProgressBar value={progress.value} color="primary" label={progress.label} showValue={false} /></div>}

              {stage === 'valid' && (
                <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800" role="status">
                  <div className="flex items-center gap-2 font-semibold"><CheckCircle2 size={18} /> Resume detected</div>
                  <p className="mt-1">Your resume has been successfully validated. You can now continue with ATS analysis.</p>
                  {validationDetails?.detectedSections?.length > 0 && <p className="mt-2 text-xs text-emerald-700">Detected: {validationDetails.detectedSections.join(', ')}</p>}
                </div>
              )}

              {stage === 'invalid' && (
                <div className="mt-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700" role="alert">
                  <AlertCircle size={18} className="mt-0.5 shrink-0" />
                  <div>
                    <p>{error || INVALID_RESUME_MESSAGE}</p>
                    {validationDetails && (
                      <p className="mt-2 text-xs text-rose-600">
                        Text check: {Number.isFinite(validationDetails.validationScore) ? `${validationDetails.validationScore}/100` : 'inconclusive'}.
                        {' '}Detected: {validationDetails.detectedSections.length ? validationDetails.detectedSections.join(', ') : 'no clear resume sections'}.
                      </p>
                    )}
                  </div>
                </div>
              )}

              {stage === 'error' && error && <p className="mt-4 text-sm text-rose-600" role="alert">{error}</p>}

              {(stage === 'error' || stage === 'invalid') && (
                <div className="mt-4 flex flex-wrap gap-3">
                  {stage === 'invalid'
                    ? <Button variant="outline" onClick={() => fileInputRef.current?.click()}>Choose another file</Button>
                    : <Button icon={FileUp} onClick={handleValidate} disabled={!file || isBusy}>Retry upload</Button>}
                  {stage === 'error' && <Button variant="outline" onClick={handleValidate} disabled={!file || isBusy}>Try again</Button>}
                </div>
              )}
            </div>
          )}
          {!file && error && <p className="mt-4 text-sm text-rose-600" role="alert">{error}</p>}
          {file && stage === 'valid' && error && <p className="mt-4 text-sm text-rose-600" role="alert">{error}</p>}
        </Card>

        <Card className="p-5 sm:p-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.15em] text-violet-700">Personalize analysis</p>
            <h2 className="mt-1 text-lg font-bold text-slate-900">Target role</h2>
            <p className="mt-1 text-sm text-slate-500">Your resume is compared with the skills expected for this role.</p>
          </div>
          <div className="mt-5">
            <label htmlFor="upload-target-role" className="mb-2 block text-sm font-medium text-slate-700">Career goal</label>
            <RoleCombobox id="upload-target-role" value={targetRole} onChange={(role) => { setTargetRole(role); setError(''); }} disabled={isBusy} />
          </div>
          {targetRole === 'Other' && (
            <label htmlFor="upload-custom-role" className="mt-4 block text-sm font-medium text-slate-700">
              Custom Role
              <input
                id="upload-custom-role"
                type="text"
                maxLength={100}
                value={customRole}
                onChange={(event) => { setCustomRole(event.target.value); setError(''); }}
                placeholder="Enter your desired career role"
                disabled={isBusy}
                className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-100 disabled:cursor-not-allowed disabled:bg-slate-50"
              />
            </label>
          )}
          <div className="mt-4">
            <label htmlFor="experience-level" className="mb-2 block text-sm font-medium text-slate-700">Experience level</label>
            <select id="experience-level" value={experienceLevel} onChange={(event) => setExperienceLevel(event.target.value)} disabled={isBusy} className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-50 disabled:bg-slate-50">
              <option>Entry level</option>
              <option>Mid-level</option>
              <option>Senior</option>
              <option>Career changer</option>
            </select>
          </div>
          <div className="mt-6 rounded-xl bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Analysis includes</p>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li className="flex items-center gap-2"><CheckCircle2 size={15} className="text-teal-600" /> ATS compatibility score</li>
              <li className="flex items-center gap-2"><CheckCircle2 size={15} className="text-teal-600" /> Role-specific skill gaps</li>
              <li className="flex items-center gap-2"><CheckCircle2 size={15} className="text-teal-600" /> Actionable improvement tips</li>
            </ul>
          </div>
          <div className="mt-5">
            <Button icon={stage === 'analyzing' || ['uploading', 'extracting', 'validating'].includes(stage) ? LoaderCircle : ArrowRight} onClick={handleAnalyze} disabled={isBusy || !file || (targetRole === 'Other' && !customRole.trim())} fullWidth>
              {stage === 'analyzing' ? 'Analyzing resume…' : isBusy ? progress?.label || 'Processing…' : 'Analyze Resume'}
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
