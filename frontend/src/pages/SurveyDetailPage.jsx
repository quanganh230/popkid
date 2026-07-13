import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Spinner, Badge } from '../components/UI';
import { StatIcon } from '../components/Icons';

export default function SurveyDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [survey, setSurvey] = useState(null);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.getSurvey(id).then(s => {
      setSurvey(s);
      const init = {};
      (s.questions || []).forEach(q => {
        init[q.id] = q.question_type === 'checkbox' ? [] : '';
      });
      setAnswers(init);
    }).catch(console.error).finally(() => setLoading(false));
  }, [id]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const ans = Object.entries(answers)
        .filter(([, v]) => v !== '' && (!Array.isArray(v) || v.length > 0))
        .map(([question_id, answer_text]) => ({
          question_id: Number(question_id),
          answer_text: Array.isArray(answer_text) ? answer_text.join('|||') : answer_text,
        }));
      await api.respondSurvey(id, ans);
      setDone(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <Spinner />;

  if (!survey) return (
    <div className="max-w-3xl mx-auto px-4 py-20 text-center">
      <p className="text-gray-500 dark:text-gray-400">Survey not found.</p>
      <Link to="/surveys" className="mt-3 inline-flex items-center gap-1 text-sm text-green-brand hover:text-green-deep transition-colors">
        <StatIcon name="ChevronLeft" cls="w-4 h-4" /> Back
      </Link>
    </div>
  );

  if (done || survey.is_active !== 1) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-green-50 dark:bg-green-900/30 flex items-center justify-center">
          <StatIcon name={done ? 'PartyPopper' : 'Lock'} cls="w-10 h-10 text-green-brand" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
          {done ? 'Survey Completed!' : 'Survey Unavailable'}
        </h2>
        <p className="text-gray-500 dark:text-gray-400 mb-8 text-sm">
          {done ? 'Thank you for participating! Reward points have been added to your account.' : 'This survey is currently not open.'}
        </p>
        <Link to="/surveys"
          className="inline-flex items-center gap-2 px-6 py-2.5 bg-green-brand text-white text-sm font-semibold rounded-lg shadow-green-sm hover:bg-green-deep transition-colors">
          <StatIcon name="ChevronLeft" cls="w-4 h-4" /> Back to List
        </Link>
      </div>
    );
  }

  const questions = survey.questions || [];
  const catColors = {
    Environment: { bg: 'bg-emerald-50 dark:bg-emerald-900/30', text: 'text-emerald-600 dark:text-emerald-400' },
    Facilities:  { bg: 'bg-blue-50 dark:bg-blue-900/30',       text: 'text-blue-600 dark:text-blue-400' },
    Academic:    { bg: 'bg-violet-50 dark:bg-violet-900/30',  text: 'text-violet-600 dark:text-violet-400' },
    Wellbeing:   { bg: 'bg-pink-50 dark:bg-pink-900/30',     text: 'text-pink-600 dark:text-pink-400' },
  };
  const cat = survey.category || 'Environment';
  const catColor = catColors[cat] || catColors.Environment;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back */}
      <Link to="/surveys"
        className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-green-brand dark:hover:text-green-brand mb-6 transition-colors">
        <StatIcon name="ChevronLeft" cls="w-4 h-4" /> Back
      </Link>

      {/* Survey hero card */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden mb-6">
        <div className="bg-green-brand p-6">
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span className={`text-xs font-semibold px-2.5 py-1 rounded-md bg-white/20 text-white`}>
              {survey.category || 'Survey'}
            </span>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-white/20 text-white flex items-center gap-1">
              <StatIcon name="Star" cls="w-3 h-3" /> +{survey.points || 50} pts
            </span>
          </div>
          <h1 className="text-xl font-bold text-white mb-2 leading-snug">{survey.title}</h1>
          <p className="text-green-100 text-sm leading-relaxed">{survey.description}</p>
          <div className="flex flex-wrap gap-4 mt-3 text-sm text-green-200">
            <span className="flex items-center gap-1.5"><StatIcon name="User" cls="w-4 h-4" /> {survey.creator_name || 'Admin'}</span>
            <span className="flex items-center gap-1.5"><StatIcon name="Clipboard" cls="w-4 h-4" /> {questions.length} questions</span>
          </div>
        </div>
      </div>

      {/* Questions form */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
        <form onSubmit={handleSubmit} className="divide-y divide-gray-100 dark:divide-gray-700">
          {error && (
            <div className="p-4 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 text-sm flex items-start gap-2" role="alert">
              <StatIcon name="AlertCircle" cls="w-4 h-4 mt-0.5 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {questions.map((q, i) => (
            <div key={q.id} className="p-5">
              <div className="flex gap-2.5 mb-3">
                <div className="w-7 h-7 rounded-md bg-green-50 dark:bg-green-900/30 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-xs font-bold text-green-brand">{i + 1}</span>
                </div>
                <span className="text-sm font-semibold text-gray-900 dark:text-white leading-relaxed">{q.question_text}</span>
              </div>

              {q.question_type === 'text' && (
                <textarea
                  value={answers[q.id] || ''}
                  onChange={e => setAnswers(p => ({ ...p, [q.id]: e.target.value }))}
                  rows={4}
                  className="w-full px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-brand focus:border-transparent resize-none transition-colors"
                  placeholder="Type your answer here..."
                />
              )}

              {(q.question_type === 'radio' || q.question_type === 'single_choice') && (q.options || []).map((opt, oi) => (
                <label key={oi}
                  className="flex items-center gap-3 py-2.5 px-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50 cursor-pointer group transition-colors"
                >
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
                    answers[q.id] === opt ? 'border-green-brand bg-green-brand' : 'border-gray-300 dark:border-gray-600 group-hover:border-green-400'
                  }`}>
                    {answers[q.id] === opt && <div className="w-2 h-2 bg-white rounded-full" />}
                  </div>
                  <input type="radio" name={`q_${q.id}`} value={opt} checked={answers[q.id] === opt}
                    onChange={() => setAnswers(p => ({ ...p, [q.id]: opt }))}
                    className="sr-only" />
                  <span className="text-sm text-gray-700 dark:text-gray-200">{opt}</span>
                </label>
              ))}

              {(q.question_type === 'checkbox' || q.question_type === 'multiple_choice') && (q.options || []).map((opt, oi) => {
                const vals = Array.isArray(answers[q.id]) ? answers[q.id] : [];
                return (
                  <label key={oi}
                    className="flex items-center gap-3 py-2.5 px-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50 cursor-pointer group transition-colors"
                  >
                    <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
                      vals.includes(opt) ? 'border-green-brand bg-green-brand' : 'border-gray-300 dark:border-gray-600'
                    }`}>
                      {vals.includes(opt) && <StatIcon name="Check" cls="w-3 h-3 text-white" />}
                    </div>
                    <input type="checkbox" checked={vals.includes(opt)}
                      onChange={e => {
                        const cur = Array.isArray(answers[q.id]) ? answers[q.id] : [];
                        const next = e.target.checked ? [...cur, opt] : cur.filter(v => v !== opt);
                        setAnswers(p => ({ ...p, [q.id]: next }));
                      }}
                      className="sr-only" />
                    <span className="text-sm text-gray-700 dark:text-gray-200">{opt}</span>
                  </label>
                );
              })}
            </div>
          ))}

          <div className="p-5 flex flex-col sm:flex-row gap-3">
            {!user ? (
              <Link to="/login"
                className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-green-brand text-white font-semibold text-sm rounded-lg shadow-green-sm hover:bg-green-deep transition-colors">
                <StatIcon name="LogIn" cls="w-4 h-4" /> Sign in to participate
              </Link>
            ) : (
              <button type="submit" disabled={submitting}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-green-brand text-white font-semibold text-sm rounded-lg shadow-green-sm hover:bg-green-deep transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                {submitting ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" aria-hidden="true" />
                    Submitting...
                  </>
                ) : (
                  <><StatIcon name="Check" cls="w-4 h-4" /> Submit Answer (+{survey.points || 50} pts)</>
                )}
              </button>
            )}
            <Link to="/surveys"
              className="flex items-center justify-center gap-2 py-2.5 px-5 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 font-medium text-sm rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
              <StatIcon name="X" cls="w-4 h-4" /> Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
