import { Bookmark, Sparkles } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import JobApplyModal from '../components/ui/JobApplyModal';
import { PageLoader } from '../components/ui/Loader';
import SearchBar from '../components/ui/SearchBar';
import { applyToJob, recommendJobs } from '../services/aiService';

const palette = ['#6366f1', '#7c3aed', '#10b981', '#f59e0b', '#f43f5e', '#64748b'];
const colorForCompany = (company = '') => {
  let hash = 0;
  for (let i = 0; i < company.length; i += 1) hash = company.charCodeAt(i) + ((hash << 5) - hash);
  return palette[Math.abs(hash) % palette.length];
};

export default function CareerMatchPage() {
  const initialSvgData = (initial = 'J', bg = '#6366f1') => {
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='128' height='128'><rect width='100%' height='100%' fill='${bg}' rx='20' ry='20'/><text x='50%' y='55%' font-size='60' font-family='Arial, Helvetica, sans-serif' fill='#fff' text-anchor='middle' dominant-baseline='middle'>${initial}</text></svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  };
  const [jobs, setJobs] = useState(null);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('All roles');
  const [experienceFilter, setExperienceFilter] = useState('All experience');
  const [locationFilter, setLocationFilter] = useState('All locations');
  const [matchFilter, setMatchFilter] = useState(0);
  const [bookmarkedJobs, setBookmarkedJobs] = useState(new Set());

  useEffect(() => {
    let ignore = false;
    recommendJobs({ skills: [], targetRole: localStorage.getItem('skillbridge_target_role') || '' })
      .then((res) => {
        if (ignore) return;
        const list = (res.data?.recommendedJobs || []).map((job) => ({
          id: job._id,
          title: job.title,
          company: job.company,
          salary: job.salary,
          description: job.description,
          experience: job.experience,
          location: job.location || 'Remote',
          type: job.type || 'Full-time',
          applyUrl: job.applyUrl,
          requiredSkills: job.requiredSkills || [],
          matchedSkills: job.matchedSkills || [],
          match: job.matchPercentage ?? 0,
          isSample: job.isSample || false,
          source: job.source || '',
          companyInitial: (job.company || 'J')[0].toUpperCase(),
          companyColor: colorForCompany(job.company),
        }));
        setJobs(list);
      })
      .catch(() => {
        if (!ignore) setError('Unable to load job matches right now.');
      });
    return () => { ignore = true; };
  }, []);

  const { roles, experiences, locations } = useMemo(() => {
    const list = jobs || [];
    return {
      roles: Array.from(new Set(list.map((job) => job.title))).sort(),
      experiences: Array.from(new Set(list.map((job) => job.experience))).sort(),
      locations: Array.from(new Set(list.map((job) => job.location))).sort(),
    };
  }, [jobs]);

  const filtered = useMemo(() => {
    const list = jobs || [];
    const q = query.toLowerCase();
    return list.filter((job) => {
      const matchesQuery = !q || [job.title, job.company, job.location, job.requiredSkills.join(' '), job.description].some((value) => (value || '').toLowerCase().includes(q));
      const matchesRole = roleFilter === 'All roles' || job.title === roleFilter;
      const matchesExperience = experienceFilter === 'All experience' || job.experience === experienceFilter;
      const matchesLocation = locationFilter === 'All locations' || job.location === locationFilter;
      const matchesMatch = job.match >= matchFilter;
      return matchesQuery && matchesRole && matchesExperience && matchesLocation && matchesMatch;
    });
  }, [jobs, query, roleFilter, experienceFilter, locationFilter, matchFilter]);

  const [selectedJob, setSelectedJob] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');

  const toggleBookmark = (jobId) => {
    setBookmarkedJobs((prev) => {
      const next = new Set(prev);
      if (next.has(jobId)) next.delete(jobId); else next.add(jobId);
      return next;
    });
  };

  const openApplyModal = (job) => {
    setSuccessMessage('');
    // kept for backward compatibility but not used for external apply flow
    setSelectedJob(job);
  };

  const closeApplyModal = () => setSelectedJob(null);

  const handleApplySubmit = async (application) => {
    const response = await applyToJob(application);
    setSuccessMessage(response.data?.message || `Application sent to ${application.company}`);
    setSelectedJob(null);
  };

  const openExternalApply = (job) => {
    if (!job) return;
    let url = job.applyUrl || '';

    if (!url) {
      // fallback: search for the job on Google if no direct URL available
      url = `https://www.google.com/search?q=${encodeURIComponent(`${job.title} ${job.company} jobs`)}`;
    } else {
      try {
        // validate URL, add protocol if missing
        // eslint-disable-next-line no-new
        new URL(url);
      } catch (e) {
        url = `https://${url}`;
      }
    }

    try {
      const newWin = window.open(url, '_blank');
      if (newWin) newWin.opener = null;
      else window.location.assign(url);
    } catch (e) {
      // last resort: assign (will open in same tab)
      window.location.assign(url);
    }
  };

  if (jobs === null && !error) return <PageLoader />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-primary-600">Career match</p>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">Discover the best-fit roles for your profile</h1>
          <p className="mt-2 text-slate-600">Filter by role, experience, location, and match strength to find your next opportunity.</p>
        </div>
        <div className="w-full max-w-md">
          <SearchBar placeholder="Search companies or roles" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
      </div>

      {error && (
        <Card className="p-6"><p className="text-sm text-rose-600">{error}</p></Card>
      )}

      {!error && (
        <>
          <Card className="p-6">
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <label className="space-y-2 text-sm">
                <span className="font-semibold text-slate-700">Job role</span>
                <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-slate-700 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100">
                  <option value="All roles">All roles</option>
                  {roles.map((role) => (<option key={role} value={role}>{role}</option>))}
                </select>
              </label>

              <label className="space-y-2 text-sm">
                <span className="font-semibold text-slate-700">Experience</span>
                <select value={experienceFilter} onChange={(e) => setExperienceFilter(e.target.value)} className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-slate-700 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100">
                  <option value="All experience">All experience</option>
                  {experiences.map((experience) => (<option key={experience} value={experience}>{experience}</option>))}
                </select>
              </label>

              <label className="space-y-2 text-sm">
                <span className="font-semibold text-slate-700">Location</span>
                <select value={locationFilter} onChange={(e) => setLocationFilter(e.target.value)} className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-slate-700 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100">
                  <option value="All locations">All locations</option>
                  {locations.map((location) => (<option key={location} value={location}>{location}</option>))}
                </select>
              </label>

              <label className="space-y-2 text-sm">
                <span className="font-semibold text-slate-700">Match percentage</span>
                <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5">
                  <input type="range" min="0" max="100" step="1" value={matchFilter} onChange={(e) => setMatchFilter(Number(e.target.value))} className="w-full accent-primary-600" />
                  <p className="mt-2 text-sm text-slate-500">{matchFilter}% and above</p>
                </div>
              </label>
            </div>
          </Card>

          <div className="grid gap-6 xl:grid-cols-2">
            {filtered.map((job) => {
              const missingSkills = job.requiredSkills.filter((skill) => !job.matchedSkills.includes(skill));
              const isBookmarked = bookmarkedJobs.has(job.id);

              return (
                <Card key={job.id} hover className="p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      {job.companyLogo ? (
                        <img alt={job.company} src={job.companyLogo} onError={(e) => { e.target.onerror = null; e.target.src = initialSvgData(job.companyInitial, job.companyColor); }} className="h-12 w-12 rounded-2xl object-contain shadow-sm" />
                      ) : (
                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl text-sm font-semibold text-white shadow-sm" style={{ background: `linear-gradient(135deg, ${job.companyColor}, #0f172a)` }}>
                          {job.companyInitial}
                        </div>
                      )}
                      <div>
                        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">{job.company}</p>
                        <h3 className="text-lg font-semibold text-slate-900">{job.title}</h3>
                      </div>
                    </div>
                    <button type="button" onClick={() => toggleBookmark(job.id)} className={`rounded-full border p-2 transition-colors ${isBookmarked ? 'border-primary-200 bg-primary-50 text-primary-600' : 'border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-primary-600'}`}>
                      <Bookmark size={16} className={isBookmarked ? 'fill-current' : ''} />
                    </button>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <span className="rounded-full bg-primary-50 px-3 py-1 text-sm font-semibold text-primary-700">{job.match}% match</span>
                    {job.isSample && (
                      <span title="This is sample/recommended data, not a live listing" className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-600">Sample data</span>
                    )}
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-600">{job.location}</span>
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-600">{job.type}</span>
                  </div>

                  <p className="mt-4 text-sm leading-6 text-slate-600">{job.description}</p>

                  <div className="mt-5 grid gap-4 md:grid-cols-2">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Required skills</p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {job.requiredSkills.map((skill) => (
                          <span key={skill} className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-600">{skill}</span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Missing skills</p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {missingSkills.length ? missingSkills.map((skill) => (
                          <span key={skill} className="rounded-full bg-amber-50 px-3 py-1 text-sm text-amber-700">{skill}</span>
                        )) : <span className="text-sm text-slate-500">You already match this role closely.</span>}
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 flex flex-wrap gap-3 text-sm text-slate-600">
                    <div className="rounded-xl bg-slate-50 px-3 py-2"><span className="font-semibold text-slate-900">Salary:</span> {job.salary}</div>
                    <div className="rounded-xl bg-slate-50 px-3 py-2"><span className="font-semibold text-slate-900">Experience:</span> {job.experience}</div>
                  </div>

                  <div className="mt-6 flex flex-wrap gap-3">
                      <Button size="sm" onClick={() => openExternalApply(job)}>Apply now</Button>
                      {job.applyUrl && (
                        <Button variant="outline" size="sm" onClick={() => openExternalApply(job)}>Open job</Button>
                      )}
                      <Button variant="outline" size="sm" icon={Sparkles} onClick={() => window.location.assign('/dashboard/analysis')}>Review fit</Button>
                  </div>
                </Card>
              );
            })}
          </div>

          {!filtered.length && (
            <Card className="p-10 text-center">
              <p className="text-lg font-semibold text-slate-900">No jobs matched your filters yet.</p>
              <p className="mt-2 text-sm text-slate-600">Try widening the match range or changing a filter to see more opportunities.</p>
            </Card>
          )}
        </>
      )}
      {successMessage && (
        <Card className="rounded-3xl border border-emerald-100 bg-emerald-50 p-6 shadow-sm">
          <p className="text-sm font-semibold text-emerald-700">{successMessage}</p>
        </Card>
      )}
      <JobApplyModal isOpen={Boolean(selectedJob)} job={selectedJob} onClose={closeApplyModal} onSubmit={handleApplySubmit} />
    </div>
  );
}
