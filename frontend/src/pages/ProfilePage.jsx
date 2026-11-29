import { useEffect, useState } from 'react';
import {
  Award,
  BadgeCheck,
  BookOpen,
  BriefcaseBusiness,
  Check,
  ExternalLink,
  FileBadge,
  Github,
  GraduationCap,
  Linkedin,
  Mail,
  MapPin,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  UploadCloud,
  UserRound,
  X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import Button from '../components/ui/Button';
import { getUserProfile } from '../services/mockApi';

const cardClassName = 'rounded-2xl border border-white/10 bg-[#111827] p-5 shadow-lg shadow-black/10 sm:p-6';
const inputClassName = 'w-full rounded-xl border border-white/10 bg-[#0B0F19] px-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-500/30';

const emptyEntryValues = {
  education: { degree: '', institute: '', year: '', grade: '' },
  experience: { role: '', company: '', duration: '', description: '' },
  certifications: { name: '', issuer: '', year: '', credentialLink: '' },
};

const entryFields = {
  education: [
    { key: 'degree', label: 'Degree or program', required: true },
    { key: 'institute', label: 'Institute', required: true },
    { key: 'year', label: 'Year', type: 'number', required: true },
    { key: 'grade', label: 'Grade or GPA' },
  ],
  experience: [
    { key: 'role', label: 'Role', required: true },
    { key: 'company', label: 'Company', required: true },
    { key: 'duration', label: 'Duration', placeholder: 'e.g. Jan 2023 – Present', required: true },
    { key: 'description', label: 'Description', as: 'textarea', rows: 3 },
  ],
  certifications: [
    { key: 'name', label: 'Certification name', required: true },
    { key: 'issuer', label: 'Issuer', required: true },
    { key: 'year', label: 'Year', type: 'number', required: true },
    { key: 'credentialLink', label: 'Credential link', type: 'url', placeholder: 'https://...' },
  ],
};

const entryTitles = {
  education: 'Education',
  experience: 'Experience',
  certifications: 'Certification',
};

function ProfileCard({ icon: Icon, title, action, children, className = '' }) {
  return (
    <section className={`${cardClassName} ${className}`}>
      <div className="mb-5 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary-500/20 to-secondary-500/20 text-primary-300">
            <Icon size={19} />
          </span>
          <h2 className="truncate text-lg font-semibold text-white">{title}</h2>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function FormField({ id, label, error, as = 'input', type = 'text', className = '', ...props }) {
  const Element = as;
  const errorId = error ? `${id}-error` : undefined;

  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-slate-300">{label}</label>
      <Element
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={errorId}
        className={`${inputClassName} ${error ? 'border-rose-500/70 focus:border-rose-400 focus:ring-rose-500/20' : ''} ${className}`}
        {...(as === 'input' ? { type } : {})}
        {...props}
      />
      {error && <p id={errorId} className="text-xs text-rose-400">{error}</p>}
    </div>
  );
}

function SkillChip({ skill, onRemove }) {
  return (
    <span className="inline-flex max-w-full items-center gap-2 rounded-full border border-primary-400/20 bg-primary-500/10 py-1 pl-3 pr-1.5 text-sm text-primary-100">
      <span className="truncate">{skill.name}</span>
      <span className="rounded-full bg-white/5 px-1.5 py-0.5 text-[10px] leading-none text-slate-400">
        {skill.source === 'resume' ? 'Resume' : 'Added'}
      </span>
      <button
        type="button"
        onClick={() => onRemove(skill.id)}
        aria-label={`Remove ${skill.name}`}
        className="rounded-full p-1 text-slate-400 transition hover:bg-rose-500/15 hover:text-rose-300 focus:outline-none focus:ring-2 focus:ring-primary-400"
      >
        <X size={13} />
      </button>
    </span>
  );
}

function TimelineItem({ icon: Icon, title, subtitle, description, href, onEdit, onDelete, isLast = false }) {
  return (
    <div className="relative flex gap-3 pb-5 last:pb-0">
      <div className="relative flex w-9 shrink-0 justify-center">
        <span className="z-10 flex h-9 w-9 items-center justify-center rounded-xl border border-primary-400/20 bg-primary-500/10 text-primary-300">
          <Icon size={16} />
        </span>
      </div>
      {!isLast && <span className="absolute bottom-0 left-[17px] top-9 w-px bg-white/10" />}
      <div className="min-w-0 flex-1 rounded-xl border border-white/10 bg-[#0B0F19]/60 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="break-words text-sm font-semibold text-slate-100">{title}</h3>
            {subtitle && <p className="mt-1 break-words text-xs text-slate-400">{subtitle}</p>}
          </div>
          <div className="flex shrink-0 items-center gap-1">
            {href && (
              <a
                href={href}
                target="_blank"
                rel="noreferrer"
                aria-label={`Open link for ${title}`}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-white/5 hover:text-primary-300"
              >
                <ExternalLink size={15} />
              </a>
            )}
            <button type="button" onClick={onEdit} aria-label={`Edit ${title}`} className="rounded-lg p-2 text-slate-400 transition hover:bg-white/5 hover:text-primary-300">
              <Pencil size={15} />
            </button>
            <button type="button" onClick={onDelete} aria-label={`Delete ${title}`} className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-500/10 hover:text-rose-300">
              <Trash2 size={15} />
            </button>
          </div>
        </div>
        {description && <p className="mt-3 whitespace-pre-line text-sm leading-6 text-slate-300">{description}</p>}
      </div>
    </div>
  );
}

function EmptyState({ icon: Icon, message, actionLabel, onAction }) {
  return (
    <div className="flex flex-col items-center rounded-xl border border-dashed border-white/10 bg-[#0B0F19]/40 px-4 py-8 text-center">
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/5 text-slate-400">
        <Icon size={20} />
      </span>
      <p className="mt-3 max-w-xs text-sm text-slate-400">{message}</p>
      <Button size="sm" icon={Plus} onClick={onAction} className="mt-4">
        {actionLabel}
      </Button>
    </div>
  );
}

function Modal({ isOpen, title, onClose, children, size = 'max-w-xl' }) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div role="dialog" aria-modal="true" aria-labelledby="profile-modal-title" className={`my-auto w-full ${size} rounded-2xl border border-white/10 bg-[#111827] shadow-2xl shadow-black/40`}>
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4 sm:px-6">
          <h2 id="profile-modal-title" className="text-lg font-semibold text-white">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close dialog" className="rounded-lg p-2 text-slate-400 transition hover:bg-white/5 hover:text-white">
            <X size={18} />
          </button>
        </div>
        <div className="max-h-[75vh] overflow-y-auto p-5 sm:p-6">{children}</div>
      </div>
    </div>
  );
}

function ProfileLoadingSkeleton() {
  return (
    <div className="animate-pulse space-y-6" aria-label="Loading profile">
      <div className="space-y-3">
        <div className="h-3 w-24 rounded bg-white/10" />
        <div className="h-8 w-64 max-w-full rounded bg-white/10" />
      </div>
      <div className={`${cardClassName} flex flex-col gap-5 sm:flex-row sm:items-center`}>
        <div className="h-20 w-20 shrink-0 rounded-full bg-white/10" />
        <div className="flex-1 space-y-3">
          <div className="h-5 w-48 max-w-full rounded bg-white/10" />
          <div className="h-3 w-64 max-w-full rounded bg-white/10" />
          <div className="h-2 w-full rounded bg-white/10" />
        </div>
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className={`${cardClassName} space-y-4`}>
            <div className="h-5 w-36 rounded bg-white/10" />
            <div className="h-16 rounded-xl bg-white/5" />
            <div className="h-16 rounded-xl bg-white/5" />
          </div>
        ))}
      </div>
    </div>
  );
}

function normalizeSkills(resumeProfile) {
  const rawSkills = Array.isArray(resumeProfile?.skills) ? resumeProfile.skills : [];
  const technical = [];
  const soft = [];

  rawSkills.forEach((skill, index) => {
    const name = typeof skill === 'string' ? skill : skill?.name;
    if (!name?.trim()) return;
    const category = String(skill?.category || skill?.type || '').toLowerCase().includes('soft') ? 'soft' : 'technical';
    const normalized = {
      id: `resume-${category}-${index}-${name.toLowerCase().replace(/\s+/g, '-')}`,
      name: name.trim(),
      category,
      source: 'resume',
    };
    (category === 'soft' ? soft : technical).push(normalized);
  });

  const rawSoftSkills = Array.isArray(resumeProfile?.softSkills)
    ? resumeProfile.softSkills
    : Array.isArray(resumeProfile?.soft_skills)
      ? resumeProfile.soft_skills
      : [];
  rawSoftSkills.forEach((skill, index) => {
    const name = typeof skill === 'string' ? skill : skill?.name;
    if (name?.trim()) {
      soft.push({
        id: `resume-soft-extra-${index}-${name.toLowerCase().replace(/\s+/g, '-')}`,
        name: name.trim(),
        category: 'soft',
        source: 'resume',
      });
    }
  });

  return [...technical, ...soft];
}

function normalizeEntries(kind, values = []) {
  if (!Array.isArray(values)) return [];
  return values.map((value, index) => {
    const item = typeof value === 'string' ? { value } : value || {};
    const id = item._id || item.id || `${kind}-${index}`;

    if (kind === 'education') {
      return {
        id,
        degree: item.degree || item.title || item.name || item.value || 'Education',
        institute: item.institute || item.institution || item.school || '',
        year: item.year || item.graduationYear || item.endYear || '',
        grade: item.grade || item.gpa || '',
      };
    }
    if (kind === 'experience') {
      return {
        id,
        role: item.role || item.title || item.position || item.value || 'Experience',
        company: item.company || item.organization || '',
        duration: item.duration || item.period || '',
        description: item.description || '',
      };
    }
    return {
      id,
      name: item.name || item.title || item.value || 'Certification',
      issuer: item.issuer || item.provider || '',
      year: item.year || '',
      credentialLink: item.credentialLink || item.url || '',
    };
  });
}

function isValidUrl(value) {
  if (!value.trim()) return true;
  try {
    const url = new URL(value.includes('://') ? value : `https://${value}`);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

function externalHref(value) {
  if (!value) return '';
  return value.includes('://') ? value : `https://${value}`;
}

function SocialLink({ icon: Icon, label, href, onMissing }) {
  const className = 'flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 text-slate-300 transition hover:border-primary-400/40 hover:bg-primary-500/10 hover:text-primary-200';
  if (href) {
    return (
      <a href={externalHref(href)} target="_blank" rel="noreferrer" aria-label={`Open ${label} profile`} className={className}>
        <Icon size={17} />
      </a>
    );
  }
  return (
    <button type="button" onClick={onMissing} aria-label={`Add ${label} profile link`} title={`Add ${label} link`} className={`${className} border-dashed text-slate-500`}>
      <Icon size={17} />
    </button>
  );
}

export default function ProfilePage() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [resumeProfile, setResumeProfile] = useState(null);
  const [skills, setSkills] = useState([]);
  const [skillCategory, setSkillCategory] = useState('technical');
  const [skillDraft, setSkillDraft] = useState('');
  const [skillError, setSkillError] = useState('');
  const [entries, setEntries] = useState({ education: [], experience: [], certifications: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [profileForm, setProfileForm] = useState({ name: '', headline: '', location: '', linkedin: '', github: '' });
  const [profileErrors, setProfileErrors] = useState({});
  const [editor, setEditor] = useState(null);
  const [editorErrors, setEditorErrors] = useState({});
  const [photoError, setPhotoError] = useState('');

  useEffect(() => {
    let ignore = false;
    getUserProfile()
      .then((response) => {
        if (ignore) return;
        const nextUser = response.data?.user;
        if (!nextUser) {
          setError('Unable to load your profile right now.');
          return;
        }

        const nextResume = response.data?.resumeProfile || null;
        setUser(nextUser);
        setResumeProfile(nextResume);
        setProfile({
          name: nextUser.name || '',
          headline: nextUser.headline || nextUser.title || nextUser.jobTitle || '',
          location: nextUser.location || '',
          linkedin: nextUser.linkedin || nextUser.linkedinUrl || '',
          github: nextUser.github || nextUser.githubUrl || '',
          avatar: nextUser.avatar || nextUser.profilePicture || nextUser.photoURL || '',
        });
        setSkills(normalizeSkills(nextResume));
        setEntries({
          education: normalizeEntries('education', nextResume?.education),
          experience: normalizeEntries('experience', nextResume?.experience),
          certifications: normalizeEntries('certifications', nextResume?.certifications),
        });
      })
      .catch((loadError) => {
        if (!ignore) setError(loadError?.response?.data?.message || 'Unable to load your profile right now.');
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => { ignore = true; };
  }, []);

  const openProfileEditor = () => {
    setProfileForm({
      name: profile.name,
      headline: profile.headline,
      location: profile.location,
      linkedin: profile.linkedin,
      github: profile.github,
    });
    setProfileErrors({});
    setProfileModalOpen(true);
  };

  const updateProfileField = (field, value) => {
    setProfileForm((current) => ({ ...current, [field]: value }));
    setProfileErrors((current) => ({ ...current, [field]: '' }));
  };

  const handleProfileSave = (event) => {
    event.preventDefault();
    const errors = {};
    if (!profileForm.name.trim()) errors.name = 'Name is required.';
    if (!isValidUrl(profileForm.linkedin)) errors.linkedin = 'Enter a valid LinkedIn URL.';
    if (!isValidUrl(profileForm.github)) errors.github = 'Enter a valid GitHub URL.';
    setProfileErrors(errors);
    if (Object.keys(errors).length) return;

    setProfile((current) => ({
      ...current,
      ...profileForm,
      name: profileForm.name.trim(),
      headline: profileForm.headline.trim(),
      location: profileForm.location.trim(),
      linkedin: profileForm.linkedin.trim(),
      github: profileForm.github.trim(),
    }));
    setProfileModalOpen(false);
    // TODO: Persist profile fields through the profile API and sync the authenticated user context.
    toast.success('Profile updated successfully');
  };

  const handlePhotoChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setPhotoError('Choose an image file for your profile photo.');
      event.target.value = '';
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setPhotoError('Choose an image smaller than 5 MB.');
      event.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setProfile((current) => ({ ...current, avatar: reader.result }));
        setPhotoError('');
        // TODO: Upload the selected profile image to the backend.
      } else {
        setPhotoError('Unable to preview this image. Please try another file.');
      }
    };
    reader.onerror = () => setPhotoError('Unable to preview this image. Please try another file.');
    reader.readAsDataURL(file);
    event.target.value = '';
  };

  const handleAddSkill = (event) => {
    event.preventDefault();
    const name = skillDraft.trim();
    if (!name) {
      setSkillError('Enter a skill to add.');
      return;
    }
    const alreadyExists = skills.some((skill) => (
      skill.category === skillCategory && skill.name.toLowerCase() === name.toLowerCase()
    ));
    if (alreadyExists) {
      setSkillError('That skill is already in this section.');
      return;
    }

    setSkills((current) => [...current, {
      id: `manual-${skillCategory}-${Date.now()}-${name.toLowerCase().replace(/\s+/g, '-')}`,
      name,
      category: skillCategory,
      source: 'manual',
    }]);
    setSkillDraft('');
    setSkillError('');
    // TODO: Save custom skill changes with the profile API.
  };

  const removeSkill = (id) => {
    setSkills((current) => current.filter((skill) => skill.id !== id));
    // TODO: Persist removed skill changes with the profile API.
  };

  const openEntryEditor = (kind, item = null) => {
    const values = item
      ? Object.fromEntries(Object.keys(emptyEntryValues[kind]).map((key) => [key, item[key] || '']))
      : { ...emptyEntryValues[kind] };
    setEditor({ kind, id: item?.id || null, values });
    setEditorErrors({});
  };

  const updateEditorField = (field, value) => {
    setEditor((current) => ({ ...current, values: { ...current.values, [field]: value } }));
    setEditorErrors((current) => ({ ...current, [field]: '' }));
  };

  const handleEntrySave = (event) => {
    event.preventDefault();
    if (!editor) return;

    const requiredFields = entryFields[editor.kind].filter((field) => field.required).map((field) => field.key);
    const errors = {};
    requiredFields.forEach((field) => {
      if (!String(editor.values[field] || '').trim()) errors[field] = 'This field is required.';
    });
    if (editor.kind === 'certifications' && !isValidUrl(editor.values.credentialLink || '')) {
      errors.credentialLink = 'Enter a valid credential URL.';
    }
    setEditorErrors(errors);
    if (Object.keys(errors).length) return;

    const savedEntry = { ...editor.values, id: editor.id || `${editor.kind}-${Date.now()}` };
    setEntries((current) => ({
      ...current,
      [editor.kind]: editor.id
        ? current[editor.kind].map((item) => (item.id === editor.id ? savedEntry : item))
        : [...current[editor.kind], savedEntry],
    }));
    setEditor(null);
    // TODO: Persist education, experience, and certification changes with the profile API.
    toast.success(`${entryTitles[editor.kind]} ${editor.id ? 'updated' : 'added'} successfully`);
  };

  const deleteEntry = (kind, id) => {
    setEntries((current) => ({
      ...current,
      [kind]: current[kind].filter((item) => item.id !== id),
    }));
    // TODO: Persist entry deletions with the profile API.
    toast.success(`${entryTitles[kind]} removed`);
  };

  if (loading) return <ProfileLoadingSkeleton />;

  if (error || !user || !profile) {
    return (
      <div className="rounded-2xl border border-rose-500/20 bg-[#111827] p-8 text-center">
        <p role="alert" className="text-sm text-rose-300">{error || 'Unable to load your profile right now.'}</p>
      </div>
    );
  }

  const visibleSkills = skills.filter((skill) => skill.category === skillCategory);
  const initials = profile.name.trim().split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase() || 'U';
  const completionFields = [
    Boolean(profile.name.trim()),
    Boolean(profile.headline.trim()),
    Boolean(profile.location.trim()),
    Boolean(profile.avatar),
    Boolean(profile.linkedin || profile.github),
    skills.length > 0,
    entries.education.length > 0,
    entries.experience.length > 0,
    entries.certifications.length > 0,
  ];
  const completeness = Math.round((completionFields.filter(Boolean).length / completionFields.length) * 100);
  const score = 82;
  const recommendedRoles = ['Frontend Developer', 'Product Designer', 'Full-stack Developer'];
  const missingSkills = ['TypeScript', 'Communication', 'System design'];
  // TODO: Replace these preview insights with the latest resume-analysis API response.

  return (
    <div className="space-y-6 text-slate-100">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-primary-300">Profile</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-white">Your professional identity</h1>
        <p className="mt-2 text-sm text-slate-400">Showcase your experience and make your next career move.</p>
      </div>

      <ProfileCard icon={UserRound} title="Profile overview" className="p-5 sm:p-7">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
          <div className="flex min-w-0 flex-1 flex-col gap-5 sm:flex-row sm:items-center">
            <div className="relative h-24 w-24 shrink-0">
              {profile.avatar ? (
                <img src={profile.avatar} alt={`${profile.name} profile`} className="h-24 w-24 rounded-full border border-white/10 object-cover" />
              ) : (
                <div className="flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-primary-500 to-secondary-500 text-2xl font-semibold text-white">
                  {initials}
                </div>
              )}
              <label htmlFor="profile-photo-upload" className="absolute bottom-0 right-0 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border-2 border-[#111827] bg-[#1F2937] text-slate-100 transition hover:bg-primary-600" title="Change profile photo">
                <UploadCloud size={15} />
              </label>
              <input id="profile-photo-upload" type="file" accept="image/*" className="sr-only" aria-label="Upload profile photo" onChange={handlePhotoChange} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="break-words text-2xl font-semibold text-white">{profile.name}</h2>
                <span className="inline-flex items-center gap-1 rounded-full border border-primary-400/20 bg-primary-500/10 px-2.5 py-1 text-xs font-medium capitalize text-primary-200">
                  <BadgeCheck size={13} /> {user.role || 'User'}
                </span>
              </div>
              <p className="mt-1 text-sm font-medium text-primary-200">
                {profile.headline || 'Add a professional headline to introduce yourself'}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-400">
                {user.email && <span className="inline-flex items-center gap-1.5"><Mail size={14} />{user.email}</span>}
                <span className="inline-flex items-center gap-1.5"><MapPin size={14} />{profile.location || 'Location not added yet'}</span>
              </div>
              <div className="mt-4 flex items-center gap-2">
                <SocialLink icon={Linkedin} label="LinkedIn" href={profile.linkedin} onMissing={openProfileEditor} />
                <SocialLink icon={Github} label="GitHub" href={profile.github} onMissing={openProfileEditor} />
                {photoError && <p role="alert" className="ml-1 text-xs text-rose-400">{photoError}</p>}
              </div>
            </div>
          </div>
          <Button icon={Pencil} onClick={openProfileEditor} className="shrink-0 self-start">
            Edit profile
          </Button>
        </div>

        <div className="mt-7 border-t border-white/10 pt-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-slate-200">Profile completeness</p>
              <p className="mt-1 text-xs text-slate-500">Complete more sections to strengthen your profile.</p>
            </div>
            <span className="text-sm font-semibold text-primary-200">{completeness}%</span>
          </div>
          <div
            className="mt-3 h-2 overflow-hidden rounded-full bg-white/10"
            role="progressbar"
            aria-label="Profile completeness"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={completeness}
          >
            <div className="h-full rounded-full bg-gradient-to-r from-primary-500 to-secondary-500 transition-all" style={{ width: `${completeness}%` }} />
          </div>
        </div>
      </ProfileCard>

      <div className="grid gap-6 xl:grid-cols-2">
        <ProfileCard icon={Sparkles} title="Skills">
          <div role="tablist" aria-label="Skill categories" className="flex gap-2 border-b border-white/10 pb-3">
            {[
              { key: 'technical', label: 'Technical Skills' },
              { key: 'soft', label: 'Soft Skills' },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={skillCategory === tab.key}
                onClick={() => { setSkillCategory(tab.key); setSkillError(''); }}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition ${skillCategory === tab.key ? 'bg-primary-500/15 text-primary-200' : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'}`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <form onSubmit={handleAddSkill} className="mt-4 flex flex-col gap-2 sm:flex-row">
            <input
              value={skillDraft}
              onChange={(event) => { setSkillDraft(event.target.value); setSkillError(''); }}
              placeholder={`Add a ${skillCategory === 'technical' ? 'technical' : 'soft'} skill`}
              aria-label="New skill"
              className={inputClassName}
            />
            <Button type="submit" icon={Plus} className="shrink-0">Add skill</Button>
          </form>
          {skillError && <p className="mt-2 text-xs text-rose-400">{skillError}</p>}
          <div className="mt-5 flex flex-wrap gap-2">
            {visibleSkills.map((skill) => <SkillChip key={skill.id} skill={skill} onRemove={removeSkill} />)}
            {!visibleSkills.length && (
              <p className="w-full rounded-xl border border-dashed border-white/10 px-4 py-6 text-center text-sm text-slate-500">
                {skillCategory === 'technical' ? 'No technical skills yet. Add one above or upload a resume.' : 'No soft skills yet. Add a skill that reflects how you work.'}
              </p>
            )}
          </div>
          <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-primary-300" />Auto-detected from resume</span>
            <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-slate-400" />Manually added</span>
          </div>
        </ProfileCard>

        <ProfileCard icon={Sparkles} title="Resume insights">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div
              className="mx-auto flex h-28 w-28 shrink-0 items-center justify-center rounded-full sm:mx-0"
              style={{ background: `conic-gradient(#818cf8 ${score * 3.6}deg, rgba(255,255,255,0.08) 0deg)` }}
              role="img"
              aria-label={`Latest ATS score: ${score} out of 100`}
            >
              <div className="flex h-20 w-20 flex-col items-center justify-center rounded-full bg-[#111827]">
                <span className="text-2xl font-bold text-white">{score}</span>
                <span className="text-[10px] uppercase tracking-wider text-slate-500">ATS score</span>
              </div>
            </div>
            <div className="min-w-0 flex-1 space-y-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Recommended roles</p>
                <ul className="mt-2 space-y-1.5">
                  {recommendedRoles.map((role) => <li key={role} className="flex items-center gap-2 text-sm text-slate-200"><Check size={14} className="text-emerald-400" />{role}</li>)}
                </ul>
              </div>
            </div>
          </div>
          <div className="mt-5 border-t border-white/10 pt-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Skills to strengthen</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {missingSkills.map((skill) => (
                <span key={skill} className="rounded-full border border-amber-400/15 bg-amber-400/5 px-3 py-1 text-xs text-amber-200">{skill}</span>
              ))}
            </div>
          </div>
          {resumeProfile?.sourceFileName && <p className="mt-3 truncate text-xs text-slate-500">Based on {resumeProfile.sourceFileName}</p>}
          <Button icon={ExternalLink} iconPosition="right" onClick={() => navigate('/dashboard/analysis')} className="mt-5 w-full sm:w-auto">
            View full analysis
          </Button>
        </ProfileCard>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <ProfileCard
          icon={GraduationCap}
          title="Education"
          action={<Button size="sm" icon={Plus} onClick={() => openEntryEditor('education')}>Add</Button>}
        >
          {entries.education.length ? (
            <div className="space-y-1">
              {entries.education.map((item, index) => (
                <TimelineItem
                  key={item.id}
                  icon={GraduationCap}
                  title={item.degree}
                  subtitle={[item.institute, item.year, item.grade].filter(Boolean).join(' · ')}
                  isLast={index === entries.education.length - 1}
                  onEdit={() => openEntryEditor('education', item)}
                  onDelete={() => deleteEntry('education', item.id)}
                />
              ))}
            </div>
          ) : (
            <EmptyState icon={BookOpen} message="Add your education to highlight the foundation behind your skills." actionLabel="Add education" onAction={() => openEntryEditor('education')} />
          )}
        </ProfileCard>

        <ProfileCard
          icon={BriefcaseBusiness}
          title="Experience"
          action={<Button size="sm" icon={Plus} onClick={() => openEntryEditor('experience')}>Add</Button>}
        >
          {entries.experience.length ? (
            <div className="space-y-1">
              {entries.experience.map((item, index) => (
                <TimelineItem
                  key={item.id}
                  icon={BriefcaseBusiness}
                  title={item.role}
                  subtitle={[item.company, item.duration].filter(Boolean).join(' · ')}
                  description={item.description}
                  isLast={index === entries.experience.length - 1}
                  onEdit={() => openEntryEditor('experience', item)}
                  onDelete={() => deleteEntry('experience', item.id)}
                />
              ))}
            </div>
          ) : (
            <EmptyState icon={BriefcaseBusiness} message="Show the impact you have made in your current and past roles." actionLabel="Add experience" onAction={() => openEntryEditor('experience')} />
          )}
        </ProfileCard>

        <ProfileCard
          icon={Award}
          title="Certifications"
          action={<Button size="sm" icon={Plus} onClick={() => openEntryEditor('certifications')}>Add</Button>}
        >
          {entries.certifications.length ? (
            <div className="space-y-1">
              {entries.certifications.map((item, index) => (
                <TimelineItem
                  key={item.id}
                  icon={FileBadge}
                  title={item.name}
                  subtitle={[item.issuer, item.year].filter(Boolean).join(' · ')}
                  href={item.credentialLink ? externalHref(item.credentialLink) : ''}
                  isLast={index === entries.certifications.length - 1}
                  onEdit={() => openEntryEditor('certifications', item)}
                  onDelete={() => deleteEntry('certifications', item.id)}
                />
              ))}
            </div>
          ) : (
            <EmptyState icon={Award} message="Add certifications to make your professional profile stand out." actionLabel="Add certification" onAction={() => openEntryEditor('certifications')} />
          )}
        </ProfileCard>
      </div>

      {resumeProfile?.sourceFileName && (
        <p className="text-xs text-slate-500">Resume data sourced from {resumeProfile.sourceFileName}</p>
      )}

      <Modal isOpen={profileModalOpen} title="Edit profile" onClose={() => setProfileModalOpen(false)}>
        <form onSubmit={handleProfileSave} noValidate className="space-y-4">
          <FormField
            id="profile-name"
            label="Name"
            value={profileForm.name}
            onChange={(event) => updateProfileField('name', event.target.value)}
            error={profileErrors.name}
            autoComplete="name"
          />
          <FormField
            id="profile-headline"
            label="Headline"
            placeholder="e.g. Product designer focused on accessible experiences"
            value={profileForm.headline}
            onChange={(event) => updateProfileField('headline', event.target.value)}
          />
          <FormField
            id="profile-location"
            label="Location"
            placeholder="City, country"
            value={profileForm.location}
            onChange={(event) => updateProfileField('location', event.target.value)}
          />
          <FormField
            id="profile-linkedin"
            label="LinkedIn URL"
            type="url"
            placeholder="https://linkedin.com/in/your-name"
            value={profileForm.linkedin}
            onChange={(event) => updateProfileField('linkedin', event.target.value)}
            error={profileErrors.linkedin}
          />
          <FormField
            id="profile-github"
            label="GitHub URL"
            type="url"
            placeholder="https://github.com/your-name"
            value={profileForm.github}
            onChange={(event) => updateProfileField('github', event.target.value)}
            error={profileErrors.github}
          />
          <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
            <Button variant="ghost" onClick={() => setProfileModalOpen(false)} className="text-slate-300 hover:bg-white/5 hover:text-white">Cancel</Button>
            <Button type="submit">Save profile</Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(editor)}
        title={`${editor?.id ? 'Edit' : 'Add'} ${entryTitles[editor?.kind] || 'entry'}`}
        onClose={() => setEditor(null)}
      >
        {editor && (
          <form onSubmit={handleEntrySave} noValidate className="space-y-4">
            {entryFields[editor.kind].map((field) => (
              <FormField
                key={field.key}
                id={`entry-${editor.kind}-${field.key}`}
                label={field.label}
                as={field.as}
                rows={field.rows}
                type={field.type || 'text'}
                min={field.type === 'number' ? '1900' : undefined}
                placeholder={field.placeholder}
                required={field.required}
                value={editor.values[field.key]}
                onChange={(event) => updateEditorField(field.key, event.target.value)}
                error={editorErrors[field.key]}
              />
            ))}
            <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
              <Button variant="ghost" onClick={() => setEditor(null)} className="text-slate-300 hover:bg-white/5 hover:text-white">Cancel</Button>
              <Button type="submit">{editor.id ? 'Save changes' : `Add ${entryTitles[editor.kind].toLowerCase()}`}</Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
