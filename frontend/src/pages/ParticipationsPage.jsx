import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Spinner } from '../components/UI';
import { StatIcon } from '../components/Icons';

export default function ParticipationsPage() {
  const { user } = useAuth();
  const [participations, setParticipations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      api.myContests()
        .then(p => { if (Array.isArray(p)) setParticipations(p); })
        .catch(console.error)
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [user]);

  if (!user) return (
    <div className="max-w-3xl mx-auto px-4 py-20 text-center">
      <div className="w-16 h-16 mx-auto mb-4 rounded-xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
        <StatIcon name="Lock" cls="w-8 h-8 text-gray-400" />
      </div>
      <p className="text-gray-500 dark:text-gray-400 mb-5 text-sm">Please sign in to view your participation history.</p>
      <Link to="/login"
        className="inline-flex items-center gap-2 px-6 py-2.5 bg-green-brand text-white text-sm font-semibold rounded-lg shadow-green-sm hover:bg-green-deep transition-colors">
        <StatIcon name="LogIn" cls="w-4 h-4" /> Sign In
      </Link>
    </div>
  );

  if (loading) return <Spinner />;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-7">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My Rewards</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Your contest and event participation history</p>
      </div>

      {participations.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-16 h-16 mx-auto mb-4 rounded-xl bg-yellow-50 dark:bg-yellow-900/30 flex items-center justify-center">
            <StatIcon name="Trophy" cls="w-8 h-8 text-yellow-600 dark:text-yellow-400" />
          </div>
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">No rewards yet</h3>
          <p className="text-gray-500 dark:text-gray-400 mb-6 text-sm">Join contests to earn rewards!</p>
          <Link to="/contests"
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-green-brand text-white text-sm font-semibold rounded-lg shadow-green-sm hover:bg-green-deep transition-colors">
            Explore Contests <StatIcon name="ChevronRight" cls="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {participations.map((p, i) => (
            <div
              key={p.id}
              className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5 card-lift animate-fade-up"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-4 flex-1 min-w-0">
                  <div className="w-11 h-11 bg-yellow-50 dark:bg-yellow-900/30 rounded-lg flex items-center justify-center flex-shrink-0">
                    <StatIcon name="Trophy" cls="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-1">{p.contest_title}</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2 leading-relaxed">{p.submission_text}</p>
                    <p className="text-xs text-gray-400 mt-2 flex items-center gap-1">
                      <StatIcon name="Calendar" cls="w-3 h-3" />
                      Submitted: {p.submitted_at ? new Date(p.submitted_at).toLocaleString('en-US') : '—'}
                    </p>
                  </div>
                </div>
                <span className="flex-shrink-0 px-2.5 py-1 bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs font-semibold rounded-md flex items-center gap-1">
                  <StatIcon name="CheckCircle" cls="w-3 h-3" /> Submitted
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
