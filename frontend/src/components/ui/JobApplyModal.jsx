import { useMemo, useState } from 'react';
import Button from './Button';
import { Textarea } from './Input';
import Modal from './Modal';

export default function JobApplyModal({ isOpen, onClose, onSubmit, job }) {
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const title = useMemo(() => job?.title || 'Job', [job]);
  const company = useMemo(() => job?.company || '', [job]);

  const handleSubmit = async () => {
    if (!job) return;
    if (!message.trim()) {
      setError('Please enter a short message or cover note.');
      return;
    }

    setError('');
    setSubmitting(true);

    try {
      await onSubmit({
        jobId: job.id,
        jobTitle: job.title,
        company: job.company,
        location: job.location,
        salary: job.salary,
        type: job.type,
        experience: job.experience,
        applyUrl: job.applyUrl || '',
        message: message.trim()
      });
      setMessage('');
    } catch (submitError) {
      setError(submitError.message || 'Unable to submit your application right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Apply for ${title} at ${company}`} size="md" showFooter={false}>
      <div className="space-y-4">
        <div className="rounded-2xl bg-slate-50 p-4">
          <p className="text-sm text-slate-600">Your application will be recorded in SkillBridge and a notification will be created when it is submitted.</p>
        </div>

        <div className="grid gap-4">
          <div className="space-y-2">
            <p className="text-sm font-semibold text-slate-700">Job</p>
            <p className="text-slate-900">{job?.title} at {job?.company}</p>
            <p className="text-sm text-slate-500">{job?.location} · {job?.type} · {job?.experience}</p>
          </div>

          <Textarea
            label="Cover note"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={6}
            placeholder="Write a short note to summarize your interest and relevant experience."
            error={error}
          />

          <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
            <Button variant="outline" size="sm" onClick={onClose}>Cancel</Button>
            <Button size="sm" loading={submitting} onClick={handleSubmit}>Submit application</Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
