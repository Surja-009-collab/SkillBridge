import { ShieldCheck, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import Card from '../components/ui/Card';
import { PageLoader } from '../components/ui/Loader';
import Table from '../components/ui/Table';
import { deleteUser, getAllUsers, updateUser } from '../services/mockApi';

export default function AdminUsersPage() {
  const [users, setUsers] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;
    getAllUsers()
      .then((res) => {
        if (!ignore) setUsers(res.data?.users || []);
      })
      .catch((err) => {
        if (!ignore) setError(err.response?.data?.message || 'Unable to load users right now.');
      });
    return () => { ignore = true; };
  }, []);

  if (users === null && !error) return <PageLoader />;

  const rows = (users || []).map((user) => ({
    name: (
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
          {(user.name || '?').slice(0, 1).toUpperCase()}
        </div>
        <div>
          <p className="font-semibold text-slate-900">{user.name}</p>
          <p className="text-xs text-slate-500">{user.email}</p>
        </div>
      </div>
    ),
    role: (
      <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${user.role === 'admin' ? 'bg-primary-50 text-primary-700' : 'bg-slate-100 text-slate-600'}`}>
        {user.role}
      </span>
    ),
    resumes: <span className="text-slate-600">{user.resumeCount}</span>,
    joined: <span className="text-slate-600">{new Date(user.createdAt).toLocaleDateString()}</span>,
    actions: (
      <div className="flex items-center gap-2">
        <button
          onClick={async () => {
            try {
              const newRole = user.role === 'admin' ? 'user' : 'admin';
              await updateUser(user._id, { role: newRole });
              setUsers((prev) => prev.map((u) => (u._id === user._id ? { ...u, role: newRole } : u)));
            } catch (err) {
              // ignore for now or show toast
            }
          }}
          className="rounded px-2 py-1 text-xs bg-slate-100 hover:bg-slate-200"
        >
          {user.role === 'admin' ? 'Revoke' : 'Make admin'}
        </button>
        <button
          onClick={async () => {
            if (!confirm('Delete this user?')) return;
            try {
              await deleteUser(user._id);
              setUsers((prev) => prev.filter((u) => u._id !== user._id));
            } catch (err) {
              // ignore for now or show toast
            }
          }}
          className="rounded px-2 py-1 text-xs bg-rose-50 text-rose-600 hover:bg-rose-100"
        >
          Delete
        </button>
      </div>
    ),
  }));

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-600 to-secondary-600 text-white"><ShieldCheck size={20} /></div>
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-primary-600">Admin</p>
          <h1 className="text-3xl font-bold text-slate-900">Registered users</h1>
        </div>
      </div>

      <Card className="p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users size={18} className="text-slate-500" />
            <h2 className="text-lg font-semibold text-slate-900">{users?.length || 0} total users</h2>
          </div>
        </div>

        {error && <p className="mt-4 text-sm text-rose-600">{error}</p>}

        {!error && !!rows.length && (
          <div className="mt-6">
            <Table headers={['User', 'Role', 'Resumes', 'Joined', 'Actions']} rows={rows} getRowKey={(row, index) => index} />
          </div>
        )}

        {!error && !rows.length && (
          <p className="mt-6 text-sm text-slate-500">No registered users found.</p>
        )}
      </Card>
    </div>
  );
}
