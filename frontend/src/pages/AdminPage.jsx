import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Spinner, Empty, Badge, Card, Modal } from '../components/UI';
import { StatIcon } from '../components/Icons';

/* ─── Stat Card ─── */
function StatCard({ label, value, icon, color }) {
  return (
    <Card className="p-5 card-lift">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-0.5">{label}</p>
          <p className="text-2xl font-bold" style={{ color: 'rgba(214, 214, 214, 1)' }}>{value ?? 0}</p>
        </div>
        <div className={`w-11 h-11 rounded-lg flex items-center justify-center flex-shrink-0 ${color}`}>
          <StatIcon name={icon} cls="w-5 h-5" />
        </div>
      </div>
    </Card>
  );
}

/* ─── Admin Sidebar ─── */
function Sidebar({ tab, setTab, counts }) {
  const tabs = [
    { key: 'dashboard', label: 'Overview', icon: 'Chart' },
    { key: 'surveys',   label: 'Surveys', icon: 'Clipboard', count: counts.surveys },
    { key: 'contests',  label: 'Contests',   icon: 'Trophy',    count: counts.contests },
    { key: 'faqs',      label: 'FAQs',   icon: 'Help',     count: counts.faqs },
    { key: 'users',     label: 'Users', icon: 'Users',     count: counts.users },
  ];

  return (
    <aside className="w-52 flex-shrink-0 hidden md:block">
      <div className="space-y-0.5">
        {tabs.map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-green-brand ${
              tab === t.key
                ? 'bg-green-brand text-white shadow-green-sm'
                : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
            }`}
          >
            <StatIcon name={t.icon} cls="w-4 h-4 flex-shrink-0" />
            <span className="flex-1 text-left">{t.label}</span>
            {t.count !== undefined && (
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                tab === t.key ? 'bg-white/20 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400'
              }`}>
                {t.count}
              </span>
            )}
          </button>
        ))}
      </div>
    </aside>
  );
}

/* ─── Shared input styles ─── */
const inputCls = 'w-full px-3 py-2.5 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-brand focus:border-transparent transition-colors';
const labelCls = 'block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5';

export default function AdminPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState('dashboard');
  const [surveys, setSurveys] = useState([]);
  const [contests, setContests] = useState([]);
  const [users, setUsers] = useState([]);
  const [faqs, setFaqs] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [modalData, setModalData] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const [surveyForm, setSurveyForm] = useState({ title: '', description: '', category: '', is_active: 1, points: 50, questions: [] });
  const [qList, setQList] = useState([]);
  const [contestForm, setContestForm] = useState({ title: '', description: '', start_date: '', end_date: '', prize: '', status: 'upcoming' });
  const [faqForm, setFaqForm] = useState({ question: '', answer: '', category: '', order_num: 0 });

  useEffect(() => {
    if (!user || user.role !== 'admin') return;
    loadData();
  }, [user, tab]);

  async function loadData() {
    setLoading(true);
    try {
      const [s, c, u, f, st] = await Promise.all([
        api.listSurveys(), api.listContests(), api.getUsers(), api.listFaqs(), api.getSurveyStats(),
      ]);
      setSurveys(Array.isArray(s) ? s : []);
      setContests(Array.isArray(c) ? c : []);
      setUsers(Array.isArray(u) ? u : []);
      setFaqs(Array.isArray(f) ? f : []);
      setStats(st);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }

  function openSurveyModal(s = null) {
    setIsEditing(!!s);
    if (s) {
      setSurveyForm({ title: s.title, description: s.description, category: s.category || '', is_active: s.is_active, points: s.points || 50 });
      setQList(s.questions || []);
    } else {
      setSurveyForm({ title: '', description: '', category: '', is_active: 1, points: 50, questions: [] });
      setQList([]);
    }
    setError(''); setShowModal(true);
  }

  function addQuestion() { setQList(prev => [...prev, { question_text: '', question_type: 'text', options: [], order_num: prev.length }]); }
  function updateQ(i, field, value) { setQList(prev => prev.map((q, idx) => idx === i ? { ...q, [field]: value } : q)); }

  async function saveSurvey(e) {
    e.preventDefault();
    setSaving(true); setError('');
    try {
      if (isEditing) await api.updateSurvey(modalData?.id, { ...surveyForm, questions: qList });
      else await api.createSurvey({ ...surveyForm, questions: qList });
      setShowModal(false); loadData();
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  }

  function openContestModal(c = null) {
    setIsEditing(!!c);
    setContestForm(c
      ? { title: c.title, description: c.description, start_date: c.start_date || '', end_date: c.end_date || '', prize: c.prize || '', status: c.status }
      : { title: '', description: '', start_date: '', end_date: '', prize: '', status: 'upcoming' });
    setError(''); setShowModal(true);
  }

  async function saveContest(e) {
    e.preventDefault();
    setSaving(true); setError('');
    try {
      if (isEditing) await api.updateContest(modalData?.id, contestForm);
      else await api.createContest(contestForm);
      setShowModal(false); loadData();
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  }

  function openFaqModal(f = null) {
    setIsEditing(!!f);
    setFaqForm(f
      ? { question: f.question, answer: f.answer, category: f.category || '', order_num: f.order_num || 0 }
      : { question: '', answer: '', category: '', order_num: 0 });
    setError(''); setShowModal(true);
  }

  async function saveFaq(e) {
    e.preventDefault();
    setSaving(true); setError('');
    try {
      if (isEditing) await api.updateFaq(modalData?.id, faqForm);
      else await api.createFaq(faqForm);
      setShowModal(false); loadData();
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  }

  async function deleteItem(type, id) {
    if (!window.confirm('Are you sure you want to delete this item?')) return;
    try {
      if (type === 'survey') await api.deleteSurvey(id);
      else if (type === 'contest') await api.deleteContest(id);
      else if (type === 'faq') await api.deleteFaq(id);
      loadData();
    } catch (err) { alert(err.message); }
  }

  const counts = { surveys: surveys.length, contests: contests.length, faqs: faqs.length, users: users.length };
  const roleColors = { admin: 'bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300', lecturer: 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300', student: 'bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300' };
  const roleLabels = { admin: 'Admin', lecturer: 'Staff', student: 'Student' };

  if (!user || user.role !== 'admin') return (
    <div className="max-w-3xl mx-auto px-4 py-20 text-center">
      <p className="text-red-600 dark:text-red-400 font-medium">You do not have permission to access this page.</p>
      <Link to="/" className="mt-3 inline-block text-sm text-green-brand hover:text-green-deep transition-colors">← Go back</Link>
    </div>
  );

  if (loading) return <Spinner />;

  /* ─── Mobile tab bar ─── */
  const mobileTabs = [
    { key: 'dashboard', label: 'Overview', icon: 'Chart' },
    { key: 'surveys',   label: 'Surveys', icon: 'Clipboard' },
    { key: 'contests',  label: 'Contests',  icon: 'Trophy' },
    { key: 'faqs',      label: 'FAQs',  icon: 'Help' },
    { key: 'users',     label: 'Users', icon: 'Users' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Admin Panel</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Welcome, {user.full_name}</p>
        </div>
        {tab !== 'dashboard' && (
          <button
            onClick={() => { setModalData(null); setIsEditing(false); if (tab === 'surveys') openSurveyModal(); else if (tab === 'contests') openContestModal(); else if (tab === 'faqs') openFaqModal(); }}
            className="flex items-center gap-2 px-4 py-2 bg-green-brand text-white text-sm font-semibold rounded-lg shadow-green-sm hover:bg-green-deep transition-colors"
          >
            <StatIcon name="Plus" cls="w-4 h-4" /> Add New
          </button>
        )}
      </div>

      {/* Mobile tabs */}
      <div className="flex gap-1 mb-6 overflow-x-auto pb-1 md:hidden">
        {mobileTabs.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-green-brand ${
              tab === t.key ? 'bg-green-brand text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300'
            }`}>
            <StatIcon name={t.icon} cls="w-3.5 h-3.5" /> {t.label}
          </button>
        ))}
      </div>

      <div className="flex gap-8">
        <Sidebar tab={tab} setTab={setTab} counts={counts} />

        <div className="flex-1 min-w-0">
          {/* ── Dashboard ── */}
          {tab === 'dashboard' && stats && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard label="Total Surveys" value={stats.total}          icon="Clipboard" color="bg-green-50 dark:bg-green-900/30 text-green-brand" />
                <StatCard label="Total Responses" value={stats.totalResponses} icon="Check"    color="bg-blue-50 dark:bg-blue-900/30 text-blue-600" />
                <StatCard label="Users"    value={stats.totalUsers}      icon="Users"    color="bg-purple-50 dark:bg-purple-900/30 text-purple-600" />
                <StatCard label="Contests"      value={contests.length}       icon="Trophy"   color="bg-yellow-50 dark:bg-yellow-900/30 text-yellow-600" />
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <Card className="p-5">
                  <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-200 mb-4 flex items-center gap-2">
                    <StatIcon name="Clipboard" cls="w-4 h-4 text-green-brand" /> Recent Surveys
                  </h3>
                  {surveys.slice(0, 5).length === 0 ? (
                    <p className="text-sm text-gray-400">No surveys yet.</p>
                  ) : surveys.slice(0, 5).map(s => (
                    <div key={s.id} className="flex items-center justify-between py-2.5 border-b border-gray-100 dark:border-gray-700 last:border-0">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-8 h-8 bg-green-50 dark:bg-green-900/30 rounded-lg flex items-center justify-center flex-shrink-0">
                          <StatIcon name="Clipboard" cls="w-4 h-4 text-green-brand" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{s.title}</p>
                          <p className="text-xs text-gray-400">{s.response_count || 0} responses · {s.category || ''}</p>
                        </div>
                      </div>
                      <Badge color={s.is_active ? 'green' : 'gray'}>{s.is_active ? 'Open' : 'Closed'}</Badge>
                    </div>
                  ))}
                </Card>
                <Card className="p-5">
                  <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-200 mb-4 flex items-center gap-2">
                    <StatIcon name="Trophy" cls="w-4 h-4 text-yellow-600" /> Recent Contests
                  </h3>
                  {contests.slice(0, 5).length === 0 ? (
                    <p className="text-sm text-gray-400">No contests yet.</p>
                  ) : contests.slice(0, 5).map(c => (
                    <div key={c.id} className="flex items-center justify-between py-2.5 border-b border-gray-100 dark:border-gray-700 last:border-0">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-8 h-8 bg-yellow-50 dark:bg-yellow-900/30 rounded-lg flex items-center justify-center flex-shrink-0">
                          <StatIcon name="Trophy" cls="w-4 h-4 text-yellow-600" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{c.title}</p>
                          <p className="text-xs text-gray-400">{c.status}</p>
                        </div>
                      </div>
                      <Badge color={c.status === 'ongoing' ? 'yellow' : c.status === 'upcoming' ? 'blue' : 'gray'}>
                        {c.status === 'ongoing' ? 'Ongoing' : c.status === 'upcoming' ? 'Upcoming' : 'Ended'}
                      </Badge>
                    </div>
                  ))}
                </Card>
              </div>
            </div>
          )}

          {/* ── Surveys ── */}
          {tab === 'surveys' && (
            <div className="space-y-3">
              {surveys.length === 0 ? <Empty title="No surveys" icon="📋" /> : surveys.map(s => (
                <Card key={s.id} className="p-5 card-lift">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <h3 className="text-sm font-semibold text-gray-900 dark:text-white">{s.title}</h3>
                        <Badge color={s.is_active ? 'green' : 'gray'}>{s.is_active ? 'Open' : 'Closed'}</Badge>
                        {s.is_featured === 1 && <Badge color="yellow">Featured</Badge>}
                        {s.category && <Badge color="gray">{s.category}</Badge>}
                      </div>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mb-2 line-clamp-2">{s.description}</p>
                      <div className="flex flex-wrap gap-4 text-xs text-gray-400">
                        <span className="flex items-center gap-1"><StatIcon name="Clipboard" cls="w-3 h-3" /> {s.question_count} questions</span>
                        <span className="flex items-center gap-1"><StatIcon name="Check" cls="w-3 h-3" /> {s.response_count} responses</span>
                        <span className="flex items-center gap-1"><StatIcon name="Star" cls="w-3 h-3" /> {s.points || 50} pts</span>
                        <span className="flex items-center gap-1"><StatIcon name="User" cls="w-3 h-3" /> {s.creator_name || 'Admin'}</span>
                      </div>
                    </div>
                    <div className="flex gap-2 flex-shrink-0">
                      <button onClick={() => { setModalData(s); openSurveyModal(s); }}
                        className="px-3 py-1.5 text-xs font-medium border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 transition-colors inline-flex items-center gap-1">
                        <StatIcon name="Edit" cls="w-3 h-3" /> Edit
                      </button>
                      <button onClick={() => deleteItem('survey', s.id)}
                        className="px-3 py-1.5 text-xs font-medium text-red-600 border border-red-200 dark:border-red-800 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors inline-flex items-center gap-1">
                        <StatIcon name="Trash" cls="w-3 h-3" /> Delete
                      </button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}

          {/* ── Contests ── */}
          {tab === 'contests' && (
            <div className="space-y-3">
              {contests.length === 0 ? <Empty title="No contests" icon="🏆" /> : contests.map(c => (
                <Card key={c.id} className="p-5 card-lift">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <h3 className="text-sm font-semibold text-gray-900 dark:text-white">{c.title}</h3>
                        <Badge color={c.status === 'ongoing' ? 'yellow' : c.status === 'upcoming' ? 'blue' : 'gray'}>
                          {{ upcoming: 'Upcoming', ongoing: 'Ongoing', finished: 'Ended' }[c.status] || c.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mb-2 line-clamp-2">{c.description}</p>
                      <div className="flex flex-wrap gap-4 text-xs text-gray-400">
                        {c.prize && <span className="flex items-center gap-1"><StatIcon name="Gift" cls="w-3 h-3" /> {c.prize}</span>}
                        {c.start_date && <span className="flex items-center gap-1"><StatIcon name="Calendar" cls="w-3 h-3" /> {new Date(c.start_date).toLocaleDateString('en-US')}</span>}
                        {c.end_date && <span>→ {new Date(c.end_date).toLocaleDateString('en-US')}</span>}
                      </div>
                    </div>
                    <div className="flex gap-2 flex-shrink-0">
                      <button onClick={() => { setModalData(c); openContestModal(c); }}
                        className="px-3 py-1.5 text-xs font-medium border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 transition-colors inline-flex items-center gap-1">
                        <StatIcon name="Edit" cls="w-3 h-3" /> Edit
                      </button>
                      <button onClick={() => deleteItem('contest', c.id)}
                        className="px-3 py-1.5 text-xs font-medium text-red-600 border border-red-200 dark:border-red-800 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors inline-flex items-center gap-1">
                        <StatIcon name="Trash" cls="w-3 h-3" /> Delete
                      </button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}

          {/* ── FAQs ── */}
          {tab === 'faqs' && (
            <div className="space-y-3">
              {faqs.length === 0 ? <Empty title="No FAQs" icon="❓" /> : faqs.map(f => (
                <Card key={f.id} className="p-5 card-lift">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <h3 className="text-sm font-semibold text-gray-900 dark:text-white">{f.question}</h3>
                        {f.category && <Badge color="green">{f.category}</Badge>}
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">{f.answer}</p>
                    </div>
                    <div className="flex gap-2 flex-shrink-0">
                      <button onClick={() => { setModalData(f); openFaqModal(f); }}
                        className="px-3 py-1.5 text-xs font-medium border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 transition-colors inline-flex items-center gap-1">
                        <StatIcon name="Edit" cls="w-3 h-3" /> Edit
                      </button>
                      <button onClick={() => deleteItem('faq', f.id)}
                        className="px-3 py-1.5 text-xs font-medium text-red-600 border border-red-200 dark:border-red-800 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors inline-flex items-center gap-1">
                        <StatIcon name="Trash" cls="w-3 h-3" /> Delete
                      </button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}

          {/* ── Users ── */}
          {tab === 'users' && (
            <Card className="overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
                      <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400 whitespace-nowrap">#</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400 whitespace-nowrap">Name</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400 whitespace-nowrap">Email</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400 whitespace-nowrap">Role</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400 whitespace-nowrap">ID</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400 whitespace-nowrap">Points</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400 whitespace-nowrap">Created</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map(u => (
                      <tr key={u.id} className="border-t border-gray-100 dark:border-gray-700/50 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                        <td className="py-3 px-4 text-gray-400">{u.id}</td>
                        <td className="py-3 px-4 font-medium text-gray-900 dark:text-white whitespace-nowrap">{u.full_name}</td>
                        <td className="py-3 px-4 text-gray-500 dark:text-gray-400">{u.email}</td>
                        <td className="py-3 px-4"><Badge color={u.role === 'admin' ? 'purple' : u.role === 'lecturer' ? 'blue' : 'green'}>{roleLabels[u.role] || u.role}</Badge></td>
                        <td className="py-3 px-4 text-gray-500 dark:text-gray-400 font-mono text-xs">{u.student_staff_id || '—'}</td>
                        <td className="py-3 px-4 text-gray-700 dark:text-gray-300">{u.total_points ?? 0}</td>
                        <td className="py-3 px-4 text-gray-400">{u.created_at ? new Date(u.created_at).toLocaleDateString('en-US') : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </div>
      </div>

      {/* ── Survey Modal ── */}
      <Modal open={showModal && tab === 'surveys'} onClose={() => setShowModal(false)} title={isEditing ? 'Edit Survey' : 'Create New Survey'}>
        <form onSubmit={saveSurvey} className="space-y-4">
          {error && <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-sm p-3 rounded-lg flex items-start gap-2" role="alert"><StatIcon name="AlertCircle" cls="w-4 h-4 mt-0.5 flex-shrink-0" /> {error}</div>}
          <div className="space-y-3">
            <div>
              <label className={labelCls}>Title <span className="text-red-500">*</span></label>
              <input value={surveyForm.title} onChange={e => setSurveyForm(p => ({ ...p, title: e.target.value }))} required className={inputCls} placeholder="Survey title" />
            </div>
            <div>
              <label className={labelCls}>Description</label>
              <textarea value={surveyForm.description} onChange={e => setSurveyForm(p => ({ ...p, description: e.target.value }))} rows={2} className={`${inputCls} resize-none`} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelCls}>Category</label>
                <select value={surveyForm.category} onChange={e => setSurveyForm(p => ({ ...p, category: e.target.value }))} className={inputCls}>
                  <option value="">—</option>
                  {['Environment','Facilities','Academic','Wellbeing'].map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className={labelCls}>Reward Points</label>
                <input type="number" value={surveyForm.points} onChange={e => setSurveyForm(p => ({ ...p, points: Number(e.target.value) }))} className={inputCls} />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <input type="checkbox" id="is_active" checked={surveyForm.is_active === 1} onChange={e => setSurveyForm(p => ({ ...p, is_active: e.target.checked ? 1 : 0 }))}
                className="w-4 h-4 text-green-brand rounded border-gray-300 dark:border-gray-600" />
              <label htmlFor="is_active" className="text-sm text-gray-700 dark:text-gray-300 cursor-pointer">Survey is active</label>
            </div>
          </div>

          {/* Questions */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Questions ({qList.length})</label>
              <button type="button" onClick={addQuestion} className="text-xs text-green-brand hover:text-green-deep font-semibold inline-flex items-center gap-1 transition-colors">
                <StatIcon name="Plus" cls="w-3 h-3" /> Add
              </button>
            </div>
            {qList.map((q, i) => (
              <div key={i} className="border border-gray-200 dark:border-gray-700 rounded-lg p-3 mb-2 bg-gray-50 dark:bg-gray-900">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-gray-500">Q{i + 1}</span>
                  <button type="button" onClick={() => setQList(prev => prev.filter((_, idx) => idx !== i))}
                    className="text-red-500 text-xs hover:underline inline-flex items-center gap-1"><StatIcon name="X" cls="w-3 h-3" /> Remove</button>
                </div>
                <input value={q.question_text} onChange={e => updateQ(i, 'question_text', e.target.value)}
                  placeholder="Question content" className={`${inputCls} mb-2`} />
                <select value={q.question_type} onChange={e => updateQ(i, 'question_type', e.target.value)} className={`${inputCls} mb-2`}>
                  <option value="text">Essay</option>
                  <option value="radio">Single choice</option>
                  <option value="checkbox">Multiple choice</option>
                </select>
                {(q.question_type === 'radio' || q.question_type === 'checkbox') && (
                  <input placeholder="Options, separated by commas" value={(q.options || []).join(', ')}
                    onChange={e => updateQ(i, 'options', e.target.value.split(',').map(s => s.trim()).filter(Boolean))}
                    className={inputCls} />
                )}
              </div>
            ))}
          </div>

          <div className="flex gap-3 pt-1">
            <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 text-sm font-medium transition-colors">Cancel</button>
            <button type="submit" disabled={saving}
              className="flex-1 py-2 bg-green-brand text-white font-semibold rounded-lg hover:bg-green-deep disabled:opacity-50 text-sm inline-flex items-center justify-center gap-2 transition-colors">
              <StatIcon name="Check" cls="w-4 h-4" /> {saving ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </Modal>

      {/* ── Contest Modal ── */}
      <Modal open={showModal && tab === 'contests'} onClose={() => setShowModal(false)} title={isEditing ? 'Edit Contest' : 'Create New Contest'}>
        <form onSubmit={saveContest} className="space-y-4">
          {error && <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-sm p-3 rounded-lg flex items-start gap-2" role="alert"><StatIcon name="AlertCircle" cls="w-4 h-4 mt-0.5 flex-shrink-0" /> {error}</div>}
          <div className="space-y-3">
            <div>
              <label className={labelCls}>Title <span className="text-red-500">*</span></label>
              <input value={contestForm.title} onChange={e => setContestForm(p => ({ ...p, title: e.target.value }))} required className={inputCls} placeholder="Contest title" />
            </div>
            <div>
              <label className={labelCls}>Description</label>
              <textarea value={contestForm.description} onChange={e => setContestForm(p => ({ ...p, description: e.target.value }))} rows={3} className={`${inputCls} resize-none`} />
            </div>
            <div>
              <label className={labelCls}>Prize</label>
              <input value={contestForm.prize} onChange={e => setContestForm(p => ({ ...p, prize: e.target.value }))} className={inputCls} placeholder="e.g., 1st place - 500,000 VND" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelCls}>Start Date</label>
                <input type="date" value={contestForm.start_date} onChange={e => setContestForm(p => ({ ...p, start_date: e.target.value }))} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>End Date</label>
                <input type="date" value={contestForm.end_date} onChange={e => setContestForm(p => ({ ...p, end_date: e.target.value }))} className={inputCls} />
              </div>
            </div>
            <div>
              <label className={labelCls}>Status</label>
              <select value={contestForm.status} onChange={e => setContestForm(p => ({ ...p, status: e.target.value }))} className={inputCls}>
                <option value="upcoming">Upcoming</option>
                <option value="ongoing">Ongoing</option>
                <option value="finished">Ended</option>
              </select>
            </div>
          </div>
          <div className="flex gap-3 pt-1">
            <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 text-sm font-medium transition-colors">Cancel</button>
            <button type="submit" disabled={saving}
              className="flex-1 py-2 bg-green-brand text-white font-semibold rounded-lg hover:bg-green-deep disabled:opacity-50 text-sm inline-flex items-center justify-center gap-2 transition-colors">
              <StatIcon name="Check" cls="w-4 h-4" /> {saving ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </Modal>

      {/* ── FAQ Modal ── */}
      <Modal open={showModal && tab === 'faqs'} onClose={() => setShowModal(false)} title={isEditing ? 'Edit FAQ' : 'Create New FAQ'}>
        <form onSubmit={saveFaq} className="space-y-4">
          {error && <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-sm p-3 rounded-lg flex items-start gap-2" role="alert"><StatIcon name="AlertCircle" cls="w-4 h-4 mt-0.5 flex-shrink-0" /> {error}</div>}
          <div className="space-y-3">
            <div>
              <label className={labelCls}>Question <span className="text-red-500">*</span></label>
              <input value={faqForm.question} onChange={e => setFaqForm(p => ({ ...p, question: e.target.value }))} required className={inputCls} placeholder="FAQ question" />
            </div>
            <div>
              <label className={labelCls}>Answer <span className="text-red-500">*</span></label>
              <textarea value={faqForm.answer} onChange={e => setFaqForm(p => ({ ...p, answer: e.target.value }))} rows={4} required className={`${inputCls} resize-none`} placeholder="Detailed answer" />
            </div>
            <div>
              <label className={labelCls}>Category</label>
              <input value={faqForm.category} onChange={e => setFaqForm(p => ({ ...p, category: e.target.value }))} className={inputCls} placeholder="e.g., Account, Surveys" />
            </div>
          </div>
          <div className="flex gap-3 pt-1">
            <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 text-sm font-medium transition-colors">Cancel</button>
            <button type="submit" disabled={saving}
              className="flex-1 py-2 bg-green-brand text-white font-semibold rounded-lg hover:bg-green-deep disabled:opacity-50 text-sm inline-flex items-center justify-center gap-2 transition-colors">
              <StatIcon name="Check" cls="w-4 h-4" /> {saving ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
