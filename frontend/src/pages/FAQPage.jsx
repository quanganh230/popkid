import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { Spinner } from '../components/UI';
import { StatIcon } from '../components/Icons';

const CATEGORY_COLORS = {
  Account:   'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400',
  Surveys:   'bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-400',
  Issues:    'bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400',
  Contests:  'bg-yellow-50 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400',
  Seminars:  'bg-purple-50 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400',
};

export default function FAQPage() {
  const [faqs, setFaqs] = useState([]);
  const [openId, setOpenId] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.listFaqs()
      .then(f => { if (Array.isArray(f)) setFaqs(f); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-7">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Frequently Asked Questions</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Find quick answers to your questions</p>
      </div>

      <div className="space-y-3">
        {faqs.map(faq => {
          const isOpen = openId === faq.id;
          const catCls = CATEGORY_COLORS[faq.category] || CATEGORY_COLORS.Account;
          return (
            <div
              key={faq.id}
              className={`bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden transition-shadow ${
                isOpen ? 'shadow-md ring-2 ring-green-brand/20' : 'hover:shadow-sm'
              }`}
            >
              <button
                className="w-full flex items-center justify-between gap-4 p-5 text-left"
                onClick={() => setOpenId(isOpen ? null : faq.id)}
                aria-expanded={isOpen}
              >
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-green-50 dark:bg-green-900/30 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <StatIcon name="Help" cls="w-4 h-4 text-green-brand" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-900 dark:text-white leading-snug text-left">{faq.question}</p>
                    {faq.category && (
                      <span className={`inline-block mt-1 text-xs font-medium px-2 py-0.5 rounded-md ${catCls}`}>
                        {faq.category}
                      </span>
                    )}
                  </div>
                </div>
                <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors ${
                  isOpen ? 'bg-green-50 dark:bg-green-900/30' : 'bg-gray-100 dark:bg-gray-700'
                }`}>
                  <svg className={`w-4 h-4 text-gray-500 dark:text-gray-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                    fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </button>

              {isOpen && (
                <div className="px-5 pb-5 pl-16 text-sm text-gray-600 dark:text-gray-400 leading-relaxed border-t border-gray-100 dark:border-gray-700 pt-4">
                  {faq.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
