import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Spinner, Badge, Card } from '../components/UI';
import { StatIcon } from '../components/Icons';

const STAT_ICONS = [
  { icon: 'Clipboard', bg: 'bg-green-50 dark:bg-green-900/30',  text: 'text-green-brand' },
  { icon: 'Check',    bg: 'bg-blue-50 dark:bg-blue-900/30',   text: 'text-blue-600' },
  { icon: 'Users',    bg: 'bg-purple-50 dark:bg-purple-900/30', text: 'text-purple-600' },
  { icon: 'Trophy',   bg: 'bg-yellow-50 dark:bg-yellow-900/30', text: 'text-yellow-600' },
];

function StatCard({ label, value, icon }) {
  return (
    <Card className="p-5 card-lift">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">{label}</p>
          <p className={`text-2xl font-bold ${icon.text}`}>{value ?? 0}</p>
        </div>
        <div className={`w-11 h-11 ${icon.bg} rounded-lg flex items-center justify-center flex-shrink-0`}>
          <StatIcon name={icon.icon} cls="w-5 h-5" />
        </div>
      </div>
    </Card>
  );
}

const catMeta = {
  Environment: { label: 'Environment',  bg: 'bg-emerald-50 dark:bg-emerald-900/30',  text: 'text-emerald-600 dark:text-emerald-400',  border: 'border-emerald-200 dark:border-emerald-800' },
  Facilities:  { label: 'Facilities', bg: 'bg-blue-50 dark:bg-blue-900/30',      text: 'text-blue-600 dark:text-blue-400',       border: 'border-blue-200 dark:border-blue-800' },
  Academic:    { label: 'Academic',        bg: 'bg-violet-50 dark:bg-violet-900/30', text: 'text-violet-600 dark:text-violet-400',    border: 'border-violet-200 dark:border-violet-800' },
  Wellbeing:  { label: 'Wellbeing',           bg: 'bg-pink-50 dark:bg-pink-900/30',    text: 'text-pink-600 dark:text-pink-400',       border: 'border-pink-200 dark:border-pink-800' },
};

function SurveyCard({ survey, index }) {
  const cat = survey.category || 'Environment';
  const m = catMeta[cat] || catMeta.Environment;
  return (
    <Card
      className="p-5 card-lift animate-fade-up border border-gray-100 dark:border-gray-700/50"
      style={{ animationDelay: `${index * 60}ms` }}
    >
      <div className="flex items-start justify-between gap-2 mb-3">
        <span className={`text-xs font-semibold px-2.5 py-1 rounded-md ${m.bg} ${m.text}`}>
          {m.label}
        </span>
        <span className={`text-xs font-semibold px-2.5 py-1 rounded-md bg-green-50 dark:bg-green-900/30 text-green-brand flex items-center gap-1 flex-shrink-0`}>
          <StatIcon name="Star" cls="w-3 h-3" /> +{survey.points || 50}
        </span>
      </div>
      <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-1.5 line-clamp-2 leading-snug group-hover:text-green-brand">
        {survey.title}
      </h3>
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-4 line-clamp-2 leading-relaxed">{survey.description}</p>
      <div className="flex items-center gap-3 text-xs text-gray-400 mb-4">
        <span className="flex items-center gap-1"><StatIcon name="User" cls="w-3.5 h-3.5" /> {survey.creator_name || 'Admin'}</span>
        <span className="flex items-center gap-1"><StatIcon name="Clipboard" cls="w-3.5 h-3.5" /> {survey.question_count || 0}</span>
        <span className="flex items-center gap-1"><StatIcon name="Check" cls="w-3.5 h-3.5" /> {survey.response_count || 0}</span>
      </div>
      <Link
        to={`/surveys/${survey.id}`}
        className="flex items-center justify-center gap-2 w-full py-2 bg-green-brand text-white text-sm font-semibold rounded-lg shadow-green-sm hover:bg-green-deep transition-colors"
      >
        Take Survey
      </Link>
    </Card>
  );
}

const statusMeta = {
  upcoming: { label: 'Upcoming',      bg: 'bg-blue-50 dark:bg-blue-900/30',   text: 'text-blue-600 dark:text-blue-400',   dot: 'bg-blue-500' },
  ongoing:  { label: 'Ongoing', bg: 'bg-green-50 dark:bg-green-900/30', text: 'text-green-brand dark:text-green-400', dot: 'bg-green-brand' },
  finished: { label: 'Ended', bg: 'bg-gray-100 dark:bg-gray-700',    text: 'text-gray-500 dark:text-gray-400',    dot: 'bg-gray-400' },
};

function ContestCard({ contest, index }) {
  const cfg = statusMeta[contest.status] || statusMeta.upcoming;
  return (
    <Card
      className="p-5 card-lift animate-fade-up border border-gray-100 dark:border-gray-700/50"
      style={{ animationDelay: `${index * 60}ms` }}
    >
      <div className="flex items-start justify-between gap-2 mb-3">
        <span className={`text-xs font-semibold px-2.5 py-1 rounded-md ${cfg.bg} ${cfg.text}`}>{cfg.label}</span>
        <div className={`w-2 h-2 rounded-full ${cfg.dot} mt-1.5 flex-shrink-0`} />
      </div>
      <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-1.5 line-clamp-2 leading-snug">{contest.title}</h3>
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-3 line-clamp-2 leading-relaxed">{contest.description}</p>
      {contest.prize && (
        <div className="flex items-center gap-1.5 text-xs font-semibold text-yellow-600 dark:text-yellow-400 mb-3">
          <StatIcon name="Gift" cls="w-3.5 h-3.5" /> {contest.prize}
        </div>
      )}
      <div className="text-xs text-gray-400 mb-4 flex items-center gap-1">
        <StatIcon name="Calendar" cls="w-3.5 h-3.5" />
        {contest.start_date ? new Date(contest.start_date).toLocaleDateString('en-US') : ''}
        {contest.end_date ? ` → ${new Date(contest.end_date).toLocaleDateString('en-US')}` : ''}
      </div>
      <Link
        to="/contests"
        className="flex items-center justify-center gap-2 w-full py-2 border-2 border-green-brand text-green-brand text-sm font-semibold rounded-lg hover:bg-green-brand hover:text-white transition-colors"
      >
        View Details
      </Link>
    </Card>
  );
}

export default function HomePage() {
  const { user } = useAuth();
  const [surveys, setSurveys] = useState([]);
  const [contests, setContests] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.listSurveys(),
      api.listContests(),
      user?.role === 'admin' ? api.getSurveyStats() : Promise.resolve(null),
    ])
      .then(([s, c, st]) => {
        setSurveys(Array.isArray(s) ? s : []);
        setContests(Array.isArray(c) ? c : []);
        setStats(st);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [user]);

  if (loading) return <Spinner />;

  const activeSurveys = Array.isArray(surveys) ? surveys.filter(s => s.is_active === 1).slice(0, 6) : [];
  const upcomingContests = Array.isArray(contests)
    ? contests.filter(c => c.status === 'upcoming' || c.status === 'ongoing').slice(0, 3)
    : [];

  const statItems = [
    { label: 'Total Surveys', value: stats?.total,           ...STAT_ICONS[0] },
    { label: 'Total Responses', value: stats?.totalResponses, ...STAT_ICONS[1] },
    { label: 'Users',    value: stats?.totalUsers,       ...STAT_ICONS[2] },
    { label: 'Contests',      value: contests.length,        ...STAT_ICONS[3] },
  ];

  const categoryCards = [
    { cat: 'Environment', ...catMeta.Environment, desc: `${surveys.filter(s => s.category === 'Environment').length} surveys`, icon: 'Leaf' },
    { cat: 'Facilities',  ...catMeta.Facilities,  desc: `${surveys.filter(s => s.category === 'Facilities').length} surveys`, icon: 'Building' },
    { cat: 'Academic',    ...catMeta.Academic,    desc: `${surveys.filter(s => s.category === 'Academic').length} surveys`, icon: 'Book' },
    { cat: 'Wellbeing',   ...catMeta.Wellbeing,  desc: `${surveys.filter(s => s.category === 'Wellbeing').length} surveys`, icon: 'Heart' },
  ];

  return (
    <div className="bg-gray-50 dark:bg-gray-950 min-h-full">
      {/* Hero */}
      <div className="bg-green-brand">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
          <div className="inline-flex items-center gap-2 bg-white/15 text-white/90 text-sm font-medium px-4 py-1.5 rounded-full mb-6">
            <span className="w-2 h-2 bg-green-300 rounded-full" />
            Vietnam's #1 Environmental Survey Platform
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 leading-tight tracking-tight">
            Environmental Survey<br />
            <span className="text-green-200">Platform</span>
          </h1>
          <p className="text-base text-green-100 max-w-xl mx-auto mb-8 leading-relaxed">
            Participate in surveys, contests, and events to help protect our green planet. Every voice matters.
          </p>
          <div className="flex justify-center gap-3 flex-wrap">
            {user ? (
              <>
                <Link to="/surveys"
                  className="flex items-center gap-2 px-7 py-2.5 bg-white text-green-brand font-semibold text-sm rounded-lg shadow-green hover:bg-gray-50 transition-colors">
                  <StatIcon name="Clipboard" cls="w-4 h-4" /> Take a Survey
                </Link>
                <Link to="/contests"
                  className="flex items-center gap-2 px-7 py-2.5 border-2 border-white/40 text-white font-semibold text-sm rounded-lg hover:bg-white/10 transition-colors">
                  <StatIcon name="Trophy" cls="w-4 h-4" /> Contests
                </Link>
              </>
            ) : (
              <>
                <Link to="/register"
                  className="flex items-center gap-2 px-7 py-2.5 bg-white text-green-brand font-semibold text-sm rounded-lg shadow-green hover:bg-gray-50 transition-colors">
                  Join Now
                </Link>
                <Link to="/login"
                  className="flex items-center gap-2 px-7 py-2.5 border-2 border-white/40 text-white font-semibold text-sm rounded-lg hover:bg-white/10 transition-colors">
                  Log In
                </Link>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Stats */}
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
            {statItems.map((item, i) => (
              <StatCard key={i} {...item} />
            ))}
          </div>
        )}

        {/* Featured Surveys */}
        <div className="mb-12">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">Featured Surveys</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Complete surveys to earn reward points</p>
            </div>
            <Link to="/surveys"
              className="text-sm font-semibold text-green-brand hover:text-green-deep flex items-center gap-1 transition-colors">
              View all <StatIcon name="ChevronRight" cls="w-4 h-4" />
            </Link>
          </div>
          {activeSurveys.length === 0 ? (
            <Card className="p-12 text-center">
              <p className="text-gray-500 dark:text-gray-400">No surveys available yet.</p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {activeSurveys.map((s, i) => <SurveyCard key={s.id} survey={s} index={i} />)}
            </div>
          )}
        </div>

        {/* Categories */}
        <div className="mb-12">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-5">Browse by Category</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {categoryCards.map(c => (
              <Card key={c.cat} className="p-5 card-lift cursor-pointer border border-gray-100 dark:border-gray-700/50">
                <div className={`w-10 h-10 ${c.bg} rounded-lg flex items-center justify-center mb-3`}>
                  <StatIcon name={c.icon} cls={`w-5 h-5 ${c.text}`} />
                </div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-0.5 text-sm">{c.label}</h3>
                <p className="text-xs text-gray-500 dark:text-gray-400">{c.desc}</p>
              </Card>
            ))}
          </div>
        </div>

        {/* Contests */}
        <div>
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">Featured Contests</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Join to win exciting prizes</p>
            </div>
            <Link to="/contests"
              className="text-sm font-semibold text-green-brand hover:text-green-deep flex items-center gap-1 transition-colors">
              View all <StatIcon name="ChevronRight" cls="w-4 h-4" />
            </Link>
          </div>
          {upcomingContests.length === 0 ? (
            <Card className="p-12 text-center">
              <p className="text-gray-500 dark:text-gray-400">No contests available yet.</p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {upcomingContests.map((c, i) => <ContestCard key={c.id} contest={c} index={i} />)}
            </div>
          )}
        </div>

        {/* CTA for non-users */}
        {!user && (
          <div className="mt-12 bg-green-brand rounded-xl p-8 md:p-10 text-center">
            <h2 className="text-xl md:text-2xl font-bold text-white mb-2">Ready to help protect the environment?</h2>
            <p className="text-green-100 text-sm max-w-md mx-auto mb-6">
              Sign up for free to take surveys, earn reward points, and enter contests for a chance to win prizes.
            </p>
            <Link to="/register"
              className="inline-flex items-center gap-2 px-7 py-2.5 bg-white text-green-brand font-semibold text-sm rounded-lg shadow-green hover:bg-gray-50 transition-colors">
              Sign Up Free <StatIcon name="ChevronRight" cls="w-4 h-4" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
