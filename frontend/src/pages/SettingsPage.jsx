import { useState } from 'react';
import toast from 'react-hot-toast';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Input from '../components/ui/Input';
import { useAuth } from '../context/AuthContext';

export default function SettingsPage() {
  const { user, updateUser } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [status, setStatus] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    setStatus('');
    try {
      await updateUser({ name, email });
      setStatus('Changes saved successfully.');
      toast.success('Account preferences saved!');
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Unable to save changes.';
      setStatus(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-primary-600">Settings</p>
        <h1 className="mt-2 text-3xl font-bold text-slate-900">Customize your experience</h1>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card className="p-6">
          <h2 className="text-xl font-semibold text-slate-900">Account preferences</h2>
          <div className="mt-6 space-y-4">
            <Input label="Display name" value={name} onChange={(e) => setName(e.target.value)} />
            <Input label="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <Button onClick={handleSave} disabled={saving}>{saving ? 'Saving…' : 'Save changes'}</Button>
            {status && <p className="text-sm text-slate-600">{status}</p>}
          </div>
        </Card>
        <Card className="p-6">
          <h2 className="text-xl font-semibold text-slate-900">Notifications</h2>
          <div className="mt-6 space-y-3 text-sm text-slate-600">
            <label className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"><span>New job matches</span><input type="checkbox" className="h-4 w-4 rounded border-slate-300 text-primary-600" defaultChecked /></label>
            <label className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"><span>Resume analysis updates</span><input type="checkbox" className="h-4 w-4 rounded border-slate-300 text-primary-600" defaultChecked /></label>
            <label className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"><span>Interview prep reminders</span><input type="checkbox" className="h-4 w-4 rounded border-slate-300 text-primary-600" /></label>
          </div>
        </Card>
      </div>
    </div>
  );
}
