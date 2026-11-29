import { useRef, useState } from 'react';
import {
  BadgeCheck,
  BellRing,
  BriefcaseBusiness,
  Camera,
  Check,
  Eye,
  EyeOff,
  LockKeyhole,
  MapPin,
  Monitor,
  Moon,
  Sun,
  Trash2,
  UserRound,
} from 'lucide-react';
import toast from 'react-hot-toast';
import Button from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';

const fieldClassName = [
  'w-full rounded-xl border border-white/10 bg-[#0B0F19] px-4 py-2.5 text-sm text-slate-100',
  'placeholder:text-slate-500 transition focus:border-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-500/30',
  'disabled:cursor-not-allowed disabled:opacity-60',
].join(' ');

function SettingsCard({ icon: Icon, title, description, children, className = '', danger = false }) {
  return (
    <section className={`rounded-2xl border bg-[#111827] p-5 shadow-lg shadow-black/10 sm:p-6 ${danger ? 'border-rose-500/30' : 'border-white/10'} ${className}`}>
      <div className="mb-5 flex items-start gap-3">
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${danger ? 'bg-rose-500/10 text-rose-400' : 'bg-gradient-to-br from-primary-500/20 to-secondary-500/20 text-primary-300'}`}>
          <Icon size={19} />
        </div>
        <div>
          <h2 className={`text-lg font-semibold ${danger ? 'text-rose-200' : 'text-white'}`}>{title}</h2>
          <p className="mt-1 text-sm leading-5 text-slate-400">{description}</p>
        </div>
      </div>
      {children}
    </section>
  );
}

function InputField({
  id,
  label,
  error,
  labelAdornment,
  rightAdornment,
  className = '',
  ...props
}) {
  const errorId = error ? `${id}-error` : undefined;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium text-slate-300">{label}</label>
        {labelAdornment}
      </div>
      <div className="relative">
        <input
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={errorId}
          className={`${fieldClassName} ${rightAdornment ? 'pr-12' : ''} ${error ? 'border-rose-500/70 focus:border-rose-400 focus:ring-rose-500/20' : ''} ${className}`}
          {...props}
        />
        {rightAdornment && <div className="absolute inset-y-0 right-2 flex items-center">{rightAdornment}</div>}
      </div>
      {error && <p id={errorId} className="text-xs text-rose-400">{error}</p>}
    </div>
  );
}

function SelectField({ id, label, value, onChange, options }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-sm font-medium text-slate-300">{label}</label>
      <select id={id} value={value} onChange={onChange} className={fieldClassName}>
        {options.map((option) => (
          <option key={option.value} value={option.value} className="bg-[#111827]">
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function ToggleSwitch({ checked, onChange, label, description }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-[#0B0F19]/60 px-4 py-3">
      <div>
        <p className="text-sm font-medium text-slate-200">{label}</p>
        {description && <p className="mt-0.5 text-xs text-slate-500">{description}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-primary-400 focus:ring-offset-2 focus:ring-offset-[#111827] ${checked ? 'bg-gradient-to-r from-primary-500 to-secondary-500' : 'bg-slate-700'}`}
      >
        <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-6' : 'translate-x-1'}`} />
      </button>
    </div>
  );
}

function ConfirmationModal({ onClose, onConfirm }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-account-title"
        className="w-full max-w-md rounded-2xl border border-rose-500/30 bg-[#111827] p-6 shadow-2xl shadow-black/40"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-500/10 text-rose-400">
          <Trash2 size={20} />
        </div>
        <h2 id="delete-account-title" className="mt-4 text-lg font-semibold text-white">Delete your account?</h2>
        <p className="mt-2 text-sm leading-6 text-slate-400">
          This action cannot be undone. Account deletion is not connected yet, so confirming will not remove any data.
        </p>
        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button variant="ghost" onClick={onClose} className="text-slate-300 hover:bg-white/5 hover:text-white">
            Cancel
          </Button>
          <Button variant="danger" onClick={onConfirm}>Confirm delete</Button>
        </div>
      </div>
    </div>
  );
}

function validateProfile(settings) {
  const errors = {};
  if (!settings.name.trim()) errors.name = 'Display name is required.';
  if (!settings.email.trim()) {
    errors.email = 'Email is required.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(settings.email.trim())) {
    errors.email = 'Enter a valid email address.';
  }
  return errors;
}

function getPasswordErrors(password, validateAll) {
  const hasInput = Object.values(password).some(Boolean);
  if (!hasInput && !validateAll) return {};

  const errors = {};
  if ((validateAll || hasInput) && !password.current.trim()) {
    errors.current = 'Current password is required.';
  }
  if ((validateAll || hasInput) && password.new.length < 8) {
    errors.new = 'New password must be at least 8 characters.';
  }
  if ((validateAll || hasInput) && !password.confirm) {
    errors.confirm = 'Please confirm your new password.';
  } else if (password.confirm && password.new !== password.confirm) {
    errors.confirm = 'Passwords do not match.';
  }
  return errors;
}

export default function SettingsPage() {
  const { user, updateUser } = useAuth();
  const [settings, setSettings] = useState(() => ({
    name: user?.name || '',
    email: user?.email || '',
    avatar: user?.avatar || user?.profilePicture || user?.photoURL || '',
    targetRole: '',
    location: '',
    workMode: 'Remote',
    experienceLevel: 'Fresher',
    salaryMin: '',
    salaryMax: '',
    notifications: {
      jobMatches: true,
      resumeUpdates: true,
      interviewReminders: false,
    },
    theme: 'Dark',
  }));
  const savedSettings = useRef(JSON.stringify(settings));
  const photoInput = useRef(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [touched, setTouched] = useState({});
  const [photoError, setPhotoError] = useState('');
  const [password, setPassword] = useState({ current: '', new: '', confirm: '' });
  const [passwordTouched, setPasswordTouched] = useState({});
  const [passwordSubmitted, setPasswordSubmitted] = useState(false);
  const [passwordVisibility, setPasswordVisibility] = useState({});
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  const profileErrors = validateProfile(settings);
  const visibleProfileErrors = Object.fromEntries(
    Object.entries(profileErrors).filter(([field]) => touched[field]),
  );
  const hasPasswordInput = Object.values(password).some(Boolean);
  const passwordErrors = getPasswordErrors(password, passwordSubmitted);
  const visiblePasswordErrors = Object.fromEntries(
    Object.entries(passwordErrors).filter(([field]) => passwordSubmitted || hasPasswordInput || passwordTouched[field]),
  );
  const isDirty = JSON.stringify(settings) !== savedSettings.current;

  const updateSetting = (field, value) => {
    setSettings((current) => ({ ...current, [field]: value }));
    setSaveError('');
  };

  const handlePhotoChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setPhotoError('Choose an image file to use as your profile photo.');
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
        updateSetting('avatar', reader.result);
        setPhotoError('');
      } else {
        setPhotoError('Unable to preview this image. Please try another file.');
      }
    };
    reader.onerror = () => setPhotoError('Unable to preview this image. Please try another file.');
    reader.readAsDataURL(file);
    event.target.value = '';
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setTouched({ name: true, email: true });
    if (Object.keys(profileErrors).length > 0) return;

    const saved = {
      ...settings,
      name: settings.name.trim(),
      email: settings.email.trim(),
    };

    setSaving(true);
    setSaveError('');
    try {
      await updateUser({ name: saved.name, email: saved.email });
      // TODO: Persist avatar, career preferences, notifications, and theme through a settings API.
      setSettings(saved);
      savedSettings.current = JSON.stringify(saved);
      toast.success('Settings saved successfully');
    } catch (error) {
      const message = error?.response?.data?.message || error?.message || 'Unable to save changes.';
      setSaveError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = (field, value) => {
    setPassword((current) => ({ ...current, [field]: value }));
    setPasswordTouched((current) => ({ ...current, [field]: true }));
  };

  const handlePasswordSubmit = (event) => {
    event.preventDefault();
    setPasswordSubmitted(true);
    if (Object.keys(getPasswordErrors(password, true)).length > 0) return;

    // TODO: Send the validated password fields to the backend password-change endpoint.
    toast('Password changes are not persisted until backend support is connected.');
  };

  const handleDeleteConfirm = () => {
    setDeleteModalOpen(false);
    // TODO: Call the backend account-deletion endpoint after adding its confirmation flow.
    toast.error('Account deletion is not connected yet. No changes were made.');
  };

  const setNotification = (key, value) => {
    setSettings((current) => ({
      ...current,
      notifications: { ...current.notifications, [key]: value },
    }));
  };

  const setPasswordFieldVisibility = (field) => {
    setPasswordVisibility((current) => ({ ...current, [field]: !current[field] }));
  };

  const avatarInitial = settings.name.trim().charAt(0).toUpperCase() || 'U';

  return (
    <div className="space-y-6 text-slate-100">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-primary-300">Settings</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-white">Customize your experience</h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-400">
          Manage your profile, career preferences, and how SkillBridge works for you.
        </p>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-2">
        <div className="space-y-6">
          <form onSubmit={handleSave} noValidate className="space-y-6">
            <SettingsCard
              icon={UserRound}
              title="Account preferences"
              description="Keep your profile details up to date."
            >
              <div className="flex flex-col gap-5 border-b border-white/10 pb-5 sm:flex-row sm:items-center">
                <div className="relative h-20 w-20 shrink-0">
                  {settings.avatar ? (
                    <img src={settings.avatar} alt="Profile preview" className="h-20 w-20 rounded-full border border-white/10 object-cover" />
                  ) : (
                    <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-primary-500 to-secondary-500 text-2xl font-semibold text-white">
                      {avatarInitial}
                    </div>
                  )}
                  <span className="absolute bottom-0 right-0 flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#111827] bg-[#1F2937] text-slate-200">
                    <Camera size={13} />
                  </span>
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-200">Profile photo</p>
                  <p className="mt-1 text-xs text-slate-500">JPG, PNG, or GIF. Maximum size 5 MB.</p>
                  <input
                    ref={photoInput}
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    aria-label="Upload profile photo"
                    onChange={handlePhotoChange}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => photoInput.current?.click()}
                    className="mt-3 border-white/15 text-slate-200 hover:bg-white/5"
                  >
                    Change photo
                  </Button>
                  {photoError && <p className="mt-2 text-xs text-rose-400">{photoError}</p>}
                </div>
              </div>

              <div className="mt-5 space-y-4">
                <InputField
                  id="settings-name"
                  label="Display name"
                  autoComplete="name"
                  value={settings.name}
                  onChange={(event) => {
                    updateSetting('name', event.target.value);
                    setTouched((current) => ({ ...current, name: true }));
                  }}
                  onBlur={() => setTouched((current) => ({ ...current, name: true }))}
                  error={visibleProfileErrors.name}
                  required
                />
                <InputField
                  id="settings-email"
                  label="Email"
                  type="email"
                  autoComplete="email"
                  value={settings.email}
                  onChange={(event) => {
                    updateSetting('email', event.target.value);
                    setTouched((current) => ({ ...current, email: true }));
                  }}
                  onBlur={() => setTouched((current) => ({ ...current, email: true }))}
                  error={visibleProfileErrors.email}
                  labelAdornment={(
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
                      <BadgeCheck size={13} /> Verified
                    </span>
                  )}
                  required
                />
                <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center">
                  <Button type="submit" disabled={!isDirty || saving || Object.keys(profileErrors).length > 0} loading={saving}>
                    Save changes
                  </Button>
                  {saveError && <p role="alert" className="text-sm text-rose-400">{saveError}</p>}
                </div>
              </div>
            </SettingsCard>

            <SettingsCard
              icon={BriefcaseBusiness}
              title="Career preferences"
              description="Help us tailor recommendations to your goals."
            >
              <div className="space-y-4">
                <InputField
                  id="settings-target-role"
                  label="Target job role"
                  placeholder="e.g. Product designer"
                  value={settings.targetRole}
                  onChange={(event) => updateSetting('targetRole', event.target.value)}
                />
                <InputField
                  id="settings-location"
                  label="Preferred location"
                  placeholder="City, country, or anywhere"
                  value={settings.location}
                  onChange={(event) => updateSetting('location', event.target.value)}
                  rightAdornment={<MapPin size={16} className="text-slate-500" />}
                />
                <div className="grid gap-4 sm:grid-cols-2">
                  <SelectField
                    id="settings-work-mode"
                    label="Work mode"
                    value={settings.workMode}
                    onChange={(event) => updateSetting('workMode', event.target.value)}
                    options={[
                      { value: 'Remote', label: 'Remote' },
                      { value: 'Hybrid', label: 'Hybrid' },
                      { value: 'Onsite', label: 'Onsite' },
                    ]}
                  />
                  <SelectField
                    id="settings-experience"
                    label="Experience level"
                    value={settings.experienceLevel}
                    onChange={(event) => updateSetting('experienceLevel', event.target.value)}
                    options={[
                      { value: 'Fresher', label: 'Fresher' },
                      { value: '1-3 yrs', label: '1–3 yrs' },
                      { value: '3+ yrs', label: '3+ yrs' },
                    ]}
                  />
                </div>
                <div>
                  <p className="mb-2 text-sm font-medium text-slate-300">Expected salary range</p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <InputField
                      id="settings-salary-min"
                      label="Minimum"
                      type="number"
                      min="0"
                      placeholder="e.g. 50000"
                      value={settings.salaryMin}
                      onChange={(event) => updateSetting('salaryMin', event.target.value)}
                    />
                    <InputField
                      id="settings-salary-max"
                      label="Maximum"
                      type="number"
                      min="0"
                      placeholder="e.g. 80000"
                      value={settings.salaryMax}
                      onChange={(event) => updateSetting('salaryMax', event.target.value)}
                    />
                  </div>
                  <p className="mt-2 text-xs text-slate-500">Enter a range in your preferred annual currency.</p>
                </div>
              </div>
            </SettingsCard>
          </form>

        </div>

        <div className="space-y-6">
          <SettingsCard
            icon={BellRing}
            title="Notifications"
            description="Choose which updates you want to receive."
          >
            <div className="space-y-3">
              <ToggleSwitch
                label="New job matches"
                description="Get notified when relevant roles are found."
                checked={settings.notifications.jobMatches}
                onChange={(value) => setNotification('jobMatches', value)}
              />
              <ToggleSwitch
                label="Resume analysis updates"
                description="Know when your analysis is ready."
                checked={settings.notifications.resumeUpdates}
                onChange={(value) => setNotification('resumeUpdates', value)}
              />
              <ToggleSwitch
                label="Interview prep reminders"
                description="Receive a nudge before your practice sessions."
                checked={settings.notifications.interviewReminders}
                onChange={(value) => setNotification('interviewReminders', value)}
              />
            </div>
          </SettingsCard>

          <SettingsCard
            icon={LockKeyhole}
            title="Security"
            description="Update your password to keep your account secure."
          >
            <form onSubmit={handlePasswordSubmit} noValidate className="space-y-4">
              {[
                { key: 'current', label: 'Current password', autoComplete: 'current-password' },
                { key: 'new', label: 'New password', autoComplete: 'new-password' },
                { key: 'confirm', label: 'Confirm new password', autoComplete: 'new-password' },
              ].map(({ key, label, autoComplete }) => (
                <InputField
                  key={key}
                  id={`settings-password-${key}`}
                  label={label}
                  type={passwordVisibility[key] ? 'text' : 'password'}
                  autoComplete={autoComplete}
                  value={password[key]}
                  onChange={(event) => handlePasswordChange(key, event.target.value)}
                  error={visiblePasswordErrors[key]}
                  rightAdornment={(
                    <button
                      type="button"
                      onClick={() => setPasswordFieldVisibility(key)}
                      aria-label={`${passwordVisibility[key] ? 'Hide' : 'Show'} ${label.toLowerCase()}`}
                      className="rounded-md p-1 text-slate-400 transition hover:text-white focus:outline-none focus:ring-2 focus:ring-primary-400"
                    >
                      {passwordVisibility[key] ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  )}
                />
              ))}
              <p className="text-xs text-slate-500">Use at least 8 characters for your new password.</p>
              <Button type="submit" disabled={!hasPasswordInput || Object.keys(passwordErrors).length > 0} size="sm">
                Update password
              </Button>
            </form>
          </SettingsCard>

          <SettingsCard
            icon={Sun}
            title="Appearance"
            description="Choose how SkillBridge looks on this device."
          >
            <div role="radiogroup" aria-label="Theme preference" className="grid grid-cols-3 gap-2">
              {[
                { value: 'Dark', Icon: Moon },
                { value: 'Light', Icon: Sun },
                { value: 'System', Icon: Monitor },
              ].map(({ value, Icon }) => {
                const selected = settings.theme === value;
                return (
                  <button
                    key={value}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => updateSetting('theme', value)}
                    className={`flex flex-col items-center gap-2 rounded-xl border px-2 py-3 text-xs font-medium transition focus:outline-none focus:ring-2 focus:ring-primary-400 ${selected ? 'border-primary-400/60 bg-primary-500/10 text-primary-200' : 'border-white/10 bg-[#0B0F19]/60 text-slate-400 hover:border-white/20 hover:text-slate-200'}`}
                  >
                    <span className="flex items-center gap-1.5">
                      <Icon size={15} />
                      {value}
                    </span>
                    {selected && <Check size={14} aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
            <p className="mt-3 text-xs text-slate-500">Theme selection is stored in this page until appearance preferences are connected to the backend.</p>
          </SettingsCard>

          <SettingsCard
            icon={Trash2}
            title="Danger zone"
            description="Permanently remove your SkillBridge account and data."
            danger
          >
            <div className="flex flex-col gap-4 rounded-xl border border-rose-500/20 bg-rose-500/[0.04] p-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="max-w-md text-sm leading-5 text-slate-400">
                Account deletion cannot be undone. You will be asked to confirm before continuing.
              </p>
              <Button
                type="button"
                variant="danger"
                size="sm"
                icon={Trash2}
                onClick={() => setDeleteModalOpen(true)}
                className="shrink-0"
              >
                Delete account
              </Button>
            </div>
          </SettingsCard>
        </div>
      </div>

      {deleteModalOpen && (
        <ConfirmationModal
          onClose={() => setDeleteModalOpen(false)}
          onConfirm={handleDeleteConfirm}
        />
      )}
    </div>
  );
}
