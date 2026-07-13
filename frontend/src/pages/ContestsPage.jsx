import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Spinner, Empty, Badge, Card, Modal } from '../components/UI';
import { StatIcon } from '../components/Icons';

const statusMeta = {
  upcoming:  { label: 'Upcoming',      bg: 'bg-blue-50 dark:bg-blue-900/30',     text: 'text-blue-600 dark:text-blue-400',   dot: 'bg-blue-500' },
  ongoing:   { label: 'Ongoing', bg: 'bg-green-50 dark:bg-green-900/30',  text: 'text-green-brand dark:text-green-400', dot: 'bg-green-brand' },
  finished:  { label: 'Ended',  bg: 'bg-gray-100 dark:bg-gray-700',       text: 'text-gray-500 dark:text-gray-400',   dot: 'bg-gray-400' },
};

export default function ContestsPage() {
  const { user } = useAuth();
  const [contests, setContests] = useState([]);
  const [participated, setParticipated] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selected, setSelected] = useState(null);
  const [submission, setSubmission] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.listContests()
      .then(c => { if (Array.isArray(c)) setContests(c); })
      .catch(console.error)
      .finally(() => setLoading(false));
    if (user) {
      api.myContests()
        .then(p => { if (Array.isArray(p)) setParticipated(new Set(p.map(x => x.contest_id))); })
        .catch(console.error);
    }
  }, [user]);

  function openParticipate(c) {
    setSelected(c);
    setSubmission('');
    setError('');
    setShowModal(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!submission.trim()) { setError('Please enter your submission content'); return; }
    setSubmitting(true);
    try {
      await api.participateContest(selected.id, { submission_text: submission });
      setParticipated(prev => new Set([...prev, selected.id]));
      setShowModal(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <Spinner />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-7">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Contests</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Join for a chance to win exciting prizes</p>
      </div>

      {contests.length === 0 ? (
        <Empty title="No contests available" icon="🏆" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {contests.map((c, i) => {
            const cfg = statusMeta[c.status] || statusMeta.upcoming;
            return (
              <Card
                key={c.id}
                className="p-5 card-lift border border-gray-100 dark:border-gray-700/50 animate-fade-up"
                style={{ animationDelay: `${i * 50}ms` }}
              >
                <div className="flex items-start justify-between gap-2 mb-3">
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-md ${cfg.bg} ${cfg.text}`}>{cfg.label}</span>
                  <div className={`w-2.5 h-2.5 rounded-full ${cfg.dot} mt-1.5 flex-shrink-0`} />
                </div>
                <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-1.5 line-clamp-2 leading-snug">{c.title}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-3 line-clamp-3 leading-relaxed">{c.description}</p>
                {c.prize && (
                  <div className="flex items-center gap-1.5 text-sm font-semibold text-yellow-600 dark:text-yellow-400 mb-3">
                    <StatIcon name="Gift" cls="w-4 h-4" /> {c.prize}
                  </div>
                )}
                <div className="text-xs text-gray-400 mb-4 flex items-center gap-1">
                  <StatIcon name="Calendar" cls="w-3 h-3" />
                  {c.start_date ? new Date(c.start_date).toLocaleDateString('en-US') : ''}
                  {c.end_date ? ` → ${new Date(c.end_date).toLocaleDateString('en-US')}` : ''}
                </div>
                {user ? (
                  participated.has(c.id) ? (
                    <div className="flex items-center justify-center gap-1.5 py-2 text-sm font-semibold text-green-brand bg-green-50 dark:bg-green-900/20 rounded-lg">
                      <StatIcon name="CheckCircle" cls="w-4 h-4" /> Submitted
                    </div>
                  ) : c.status === 'finished' ? (
                    <div className="py-2 text-sm font-medium text-gray-400 bg-gray-50 dark:bg-gray-700 rounded-lg text-center">
                      Contest has ended
                    </div>
                  ) : (
                    <button onClick={() => openParticipate(c)}
                      className="flex items-center justify-center gap-1.5 w-full py-2 bg-green-brand text-white text-sm font-semibold rounded-lg shadow-green-sm hover:bg-green-deep transition-colors">
                      <StatIcon name="Send" cls="w-4 h-4" /> Join Now
                    </button>
                  )
                ) : (
                  <Link to="/login"
                    className="flex items-center justify-center gap-1.5 w-full py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-sm font-medium rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
                    <StatIcon name="LogIn" cls="w-4 h-4" /> Sign in to join
                  </Link>
                )}
              </Card>
            );
          })}
        </div>
      )}

      {/* Participation modal */}
      <Modal open={showModal} onClose={() => setShowModal(false)} title={`Join: ${selected?.title}`}>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-sm p-3 rounded-lg flex items-start gap-2" role="alert">
              <StatIcon name="AlertCircle" cls="w-4 h-4 mt-0.5 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}
          <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{selected?.description}</p>
          {selected?.prize && (
            <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-3 text-sm flex items-center gap-2">
              <StatIcon name="Gift" cls="w-4 h-4 text-yellow-600" />
              <span className="font-semibold text-yellow-700 dark:text-yellow-400">Prize: </span>
              <span className="text-yellow-600 dark:text-yellow-300">{selected.prize}</span>
            </div>
          )}
          <div>
            <label htmlFor="submission" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 flex items-center gap-1">
              <StatIcon name="Message" cls="w-4 h-4" /> Submission Content
            </label>
            <textarea
              id="submission"
              value={submission}
              onChange={e => setSubmission(e.target.value)}
              required
              rows={6}
              placeholder="Enter your submission here..."
              className="w-full px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-brand focus:border-transparent resize-none transition-colors"
            />
          </div>
          <div className="flex gap-3">
            <button type="button" onClick={() => setShowModal(false)}
              className="px-4 py-2.5 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 text-sm font-medium transition-colors flex items-center gap-1.5">
              <StatIcon name="X" cls="w-4 h-4" /> Cancel
            </button>
            <button type="submit" disabled={submitting}
              className="flex-1 py-2.5 bg-green-brand text-white font-semibold rounded-lg hover:bg-green-deep disabled:opacity-50 disabled:cursor-not-allowed text-sm flex items-center justify-center gap-2 transition-colors">
              {submitting ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" aria-hidden="true" />
                  Submitting...
                </>
              ) : (
                <><StatIcon name="Send" cls="w-4 h-4" /> Submit Entry</>
              )}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
