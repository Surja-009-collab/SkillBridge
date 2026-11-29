import { Award, Briefcase, GraduationCap, Mail, Shield, Sparkles, UploadCloud, UserCircle2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import { PageLoader } from '../components/ui/Loader';
import { getUserProfile } from '../services/mockApi';

export default function ProfilePage() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [resumeProfile, setResumeProfile] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;
    getUserProfile()
      .then((res) => {
        if (ignore) return;
        setUser(res.data?.user || null);
        setResumeProfile(res.data?.resumeProfile || null);
      })
      .catch(() => {
        if (!ignore) setError('Unable to load your profile right now.');
      });
    return () => { ignore = true; };
  }, []);

  if (error) {
    return (
      <Card className="p-10 text-center">
        <p className="text-lg font-semibold text-slate-900">{error}</p>
      </Card>
    );
  }

  if (!user) return <PageLoader />;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-primary-600">Profile</p>
        <h1 className="mt-2 text-3xl font-bold text-slate-900">Your professional identity</h1>
      </div>

      <Card className="p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-600 to-secondary-600 text-xl font-semibold text-white">
              {(user.name || '?').split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase()}
            </div>
            <div>
              <h2 className="text-2xl font-semibold text-slate-900">{user.name}</h2>
              <div className="mt-2 flex flex-wrap gap-3 text-sm text-slate-500">
                <span className="flex items-center gap-1"><Mail size={14} /> {user.email}</span>
                <span className="flex items-center gap-1 capitalize"><Shield size={14} /> {user.role}</span>
              </div>
            </div>
          </div>
          <Button icon={UserCircle2} onClick={() => navigate('/dashboard/settings')}>Edit profile</Button>
        </div>
      </Card>

      {!resumeProfile && (
        <Card className="p-8 text-center border-primary-200 bg-primary-50">
          <p className="font-semibold text-slate-900">No resume on file yet</p>
          <p className="mt-2 text-sm text-slate-600">Upload a resume so we can populate your skills, education, and experience here.</p>
          <Button className="mt-4" icon={UploadCloud} onClick={() => navigate('/dashboard/upload')}>Upload resume</Button>
        </Card>
      )}

      {resumeProfile && (
        <>
          <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
            <Card className="p-6">
              <div className="flex items-center gap-2">
                <Sparkles size={18} className="text-primary-600" />
                <h2 className="text-xl font-semibold text-slate-900">Skills</h2>
              </div>
              <div className="mt-5 flex flex-wrap gap-2">
                {resumeProfile.skills.length === 0 && <p className="text-sm text-slate-500">No skills detected yet.</p>}
                {resumeProfile.skills.map((skill) => (
                  <span key={skill} className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-700">{skill}</span>
                ))}
              </div>
            </Card>
            <Card className="p-6">
              <div className="flex items-center gap-2">
                <GraduationCap size={18} className="text-secondary-600" />
                <h2 className="text-xl font-semibold text-slate-900">Education</h2>
              </div>
              <div className="mt-5 space-y-3">
                {resumeProfile.education.length === 0 && <p className="text-sm text-slate-500">No education entries detected yet.</p>}
                {resumeProfile.education.map((item, index) => (
                  <div key={index} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <p className="text-sm text-slate-700">{item}</p>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          <div className="grid gap-6 xl:grid-cols-2">
            <Card className="p-6">
              <div className="flex items-center gap-2">
                <Briefcase size={18} className="text-primary-600" />
                <h2 className="text-xl font-semibold text-slate-900">Experience</h2>
              </div>
              <div className="mt-5 space-y-4">
                {resumeProfile.experience.length === 0 && <p className="text-sm text-slate-500">No experience entries detected yet.</p>}
                {resumeProfile.experience.map((item, index) => (
                  <div key={index} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <p className="text-sm text-slate-600">{item}</p>
                  </div>
                ))}
              </div>
            </Card>
            <Card className="p-6">
              <div className="flex items-center gap-2">
                <Award size={18} className="text-secondary-600" />
                <h2 className="text-xl font-semibold text-slate-900">Certifications</h2>
              </div>
              <div className="mt-5 space-y-3">
                {resumeProfile.certifications.length === 0 && <p className="text-sm text-slate-500">No certifications detected yet.</p>}
                {resumeProfile.certifications.map((item, index) => (
                  <div key={index} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <p className="text-sm text-slate-600">{item}</p>
                  </div>
                ))}
              </div>
            </Card>
          </div>
          <p className="text-xs text-slate-400">Sourced from {resumeProfile.sourceFileName}</p>
        </>
      )}
    </div>
  );
}
