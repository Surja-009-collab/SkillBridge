import { Mail, ShieldCheck, User } from 'lucide-react';
import { useEffect, useState } from 'react';
import Card from '../components/ui/Card';
import { PageLoader } from '../components/ui/Loader';
import Table from '../components/ui/Table';
import { useAuth } from '../context/AuthContext';
import { getAllUsers } from '../services/mockApi';

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const [users, setUsers] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;
    getAllUsers()
      .then((res) => {
        if (!ignore) setUsers(res.data?.users || []);
      })
      .catch((err) => {
        if (!ignore) setError(err.response?.data?.message || 'Unable to load user list right now.');
      });
    return () => { ignore = true; };
  }, []);

  if (users === null && !error) return <PageLoader />;

  const adminUsersCount = (users || []).filter((item) => item.role === 'admin').length;
  const rows = (users || []).map((item) => ({
    name: (
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
          {(item.name || '?').slice(0, 1).toUpperCase()}
        </div>
        <div>
          <p className="font-semibold text-slate-900">{item.name}</p>
          <p className="text-xs text-slate-500">{item.email}</p>
        </div>
      </div>
    ),
    role: (
      <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${item.role === 'admin' ? 'bg-primary-50 text-primary-700' : 'bg-slate-100 text-slate-600'}`}>
        {item.role}
      </span>
    ),
    joined: <span className="text-slate-600">{new Date(item.createdAt).toLocaleDateString()}</span>,
  }));

  return (
    <div className="space-y-6">
      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <Card className="p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-600 to-secondary-600 text-white">
              <ShieldCheck size={20} />
            </div>
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-primary-600">Admin dashboard</p>
              <h1 className="text-3xl font-bold text-slate-900">Welcome back, {user?.name || 'Admin'}</h1>
            </div>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
              <p className="text-sm text-slate-500">Total users</p>
              <p className="mt-3 text-3xl font-semibold text-slate-900">{users?.length ?? 0}</p>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
              <p className="text-sm text-slate-500">Admin accounts</p>
              <p className="mt-3 text-3xl font-semibold text-slate-900">{adminUsersCount}</p>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
              <p className="text-sm text-slate-500">Your role</p>
              <p className="mt-3 text-3xl font-semibold text-slate-900">{user?.role || 'admin'}</p>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-secondary-600 to-primary-600 text-white">
              <User size={20} />
            </div>
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-primary-600">Admin profile</p>
              <h2 className="text-2xl font-semibold text-slate-900">{user?.name || 'Admin User'}</h2>
            </div>
          </div>

          <div className="mt-8 space-y-4">
            <div className="rounded-3xl border border-slate-200 bg-white p-5">
              <p className="text-sm text-slate-500">Email</p>
              <p className="mt-2 text-slate-900 font-medium flex items-center gap-2"><Mail size={16} />{user?.email || 'Not set'}</p>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-white p-5">
              <p className="text-sm text-slate-500">Role</p>
              <p className="mt-2 text-slate-900 font-medium capitalize">{user?.role || 'admin'}</p>
            </div>
          </div>
        </Card>
      </div>

      <Card className="p-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-primary-600">Users</p>
            <h2 className="text-xl font-semibold text-slate-900">Registered users</h2>
          </div>
          <div className="rounded-full bg-slate-100 px-4 py-2 text-sm text-slate-600">{users?.length ?? 0} total</div>
        </div>

        {error && <p className="mt-4 text-sm text-rose-600">{error}</p>}

        {!error && !!rows.length && (
          <div className="mt-6">
            <Table headers={['User', 'Role', 'Joined']} rows={rows} getRowKey={(row, index) => index} />
          </div>
        )}

        {!error && !rows.length && (
          <p className="mt-6 text-sm text-slate-500">No users found.</p>
        )}
      </Card>
    </div>
  );
}
