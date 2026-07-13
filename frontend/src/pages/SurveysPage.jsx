import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Spinner, Empty, Badge, Card } from '../components/UI';
import { StatIcon } from '../components/Icons';

const CATEGORIES = ['Environment', 'Facilities', 'Academic', 'Wellbeing'];

const catMeta = {
  Environment: { label: 'Environment',    bg: 'bg-emerald-50 dark:bg-emerald-900/30',  text: 'text-emerald-600 dark:text-emerald-400' },
  Facilities:  { label: 'Facilities', bg: 'bg-blue-50 dark:bg-blue-900/30',       text: 'text-blue-600 dark:text-blue-400' },
  Academic:    { label: 'Academic',        bg: 'bg-violet-50 dark:bg-violet-900/30', text: 'text-violet-600 dark:text-violet-400' },
  Wellbeing:   { label: 'Wellbeing',           bg: 'bg-pink-50 dark:bg-pink-900/30',    text: 'text-pink-600 dark:text-pink-400' },
};

export default function SurveysPage() {
  const [surveys, setSurveys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [category, setCategory] = useState('all');

  useEffect(() => {
    api.listSurveys().then(s => { if (Array.isArray(s)) setSurveys(s); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filtered = surveys.filter(s => {
    if (filter === 'active' && s.is_active !== 1) return false;
    if (filter === 'closed' && s.is_active !== 0) return false;
    if (category !== 'all' && s.category !== category) return false;
    return true;
  });

  if (loading) return <Spinner />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Surveys</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{filtered.length} surveys</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-7">
        {/* Status filter */}
        <div className="flex gap-0.5 bg-gray-100 dark:bg-gray-800 rounded-lg p-0.5">
          {[['all', 'All'], ['active', 'Active'], ['closed', 'Closed']].map(([f, label]) => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-4 py-1.5 text-sm rounded-md font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-green-brand ${
                filter === f
                  ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                  : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
              }`}>
              {label}
            </button>
          ))}
        </div>
        {/* Category select */}
        <select value={category} onChange={e => setCategory(e.target.value)}
          className="px-3 py-1.5 text-sm border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-green-brand focus:border-transparent">
          <option value="all">All categories</option>
          {CATEGORIES.map(c => <option key={c} value={c}>{catMeta[c]?.label || c}</option>)}
        </select>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <Empty title="No surveys found" description="Try adjusting your filters." icon="📋" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((s, i) => {
            const cat = s.category || 'Environment';
            const m = catMeta[cat] || catMeta.Environment;
            return (
              <Card
                key={s.id}
                className="p-5 card-lift border border-gray-100 dark:border-gray-700/50 animate-fade-up"
                style={{ animationDelay: `${i * 50}ms` }}
              >
                <div className="flex items-start justify-between gap-2 mb-3">
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-md ${m.bg} ${m.text}`}>{m.label}</span>
                  <span className={`text-xs font-semibold px-2 py-1 rounded-md flex-shrink-0 flex items-center gap-1 ${
                    s.is_active ? 'bg-green-50 dark:bg-green-900/30 text-green-brand' : 'bg-gray-100 dark:bg-gray-700 text-gray-500'
                  }`}>
                    <StatIcon name="Star" cls="w-3 h-3" /> +{s.points || 50}
                  </span>
                </div>
                <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-1.5 line-clamp-2 leading-snug">{s.title}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-4 line-clamp-2 leading-relaxed">{s.description}</p>
                <div className="flex items-center gap-3 text-xs text-gray-400 mb-4">
                  <span className="flex items-center gap-1"><StatIcon name="User" cls="w-3 h-3" /> {s.creator_name || 'Admin'}</span>
                  <span className="flex items-center gap-1"><StatIcon name="Clipboard" cls="w-3 h-3" /> {s.question_count || 0}</span>
                  <span className="flex items-center gap-1"><StatIcon name="Check" cls="w-3 h-3" /> {s.response_count || 0}</span>
                  <Badge color={s.is_active ? 'green' : 'gray'}>{s.is_active ? 'Open' : 'Closed'}</Badge>
                </div>
                <Link to={`/surveys/${s.id}`}
                  className={`flex items-center justify-center gap-2 w-full py-2 text-sm font-semibold rounded-lg transition-colors ${
                    s.is_active === 1
                      ? 'bg-green-brand text-white shadow-green-sm hover:bg-green-deep'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-600'
                  }`}>
                  {s.is_active === 1
                    ? <><StatIcon name="Clipboard" cls="w-4 h-4" /> Participate</>
                    : <><StatIcon name="Search" cls="w-4 h-4" /> View Details</>}
                </Link>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
