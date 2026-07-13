import React from 'react';

/* ─── Spinner ─── */
export function Spinner({ size = 'md' }) {
  const sizeCls = { sm: 'w-4 h-4', md: 'w-8 h-8', lg: 'w-12 h-12' }[size];
  return (
    <div className="flex justify-center items-center py-16" role="status" aria-label="Loading">
      <div
        className={`${sizeCls} border-2 border-green-200 border-t-green-brand rounded-full`}
        style={{ animation: 'spin 0.7s linear infinite' }}
      />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

/* ─── Empty State ─── */
export function Empty({ title = 'No data available', description, icon }) {
  return (
    <div className="text-center py-20 px-4">
      {icon && (
        <div className="text-5xl mb-4 select-none" aria-hidden="true">{icon}</div>
      )}
      <h3 className="text-base font-semibold text-gray-700 dark:text-gray-200 mb-1">{title}</h3>
      {description && (
        <p className="text-sm text-gray-500 dark:text-gray-400 max-w-xs mx-auto">{description}</p>
      )}
    </div>
  );
}

/* ─── Badge ─── */
export function Badge({ children, color = 'gray', className = '' }) {
  const colors = {
    gray:   'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300',
    green:  'bg-green-50 text-green-700 dark:bg-green-900/40 dark:text-green-300',
    red:    'bg-red-50 text-red-700 dark:bg-red-900/40 dark:text-red-300',
    yellow: 'bg-yellow-50 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300',
    blue:   'bg-blue-50 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
    purple: 'bg-purple-50 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300',
  };
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold ${colors[color] || colors.gray} ${className}`}
    >
      {children}
    </span>
  );
}

/* ─── Card ─── */
export function Card({ children, className = '' }) {
  return (
    <div
      className={`bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 ${className}`}
    >
      {children}
    </div>
  );
}

/* ─── Modal ─── */
export function Modal({ open, onClose, title, children }) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div
        className="bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 w-full max-w-lg max-h-[90vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-5 border-b border-gray-100 dark:border-gray-700">
          <h2 id="modal-title" className="text-base font-semibold text-gray-900 dark:text-white">{title}</h2>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            aria-label="Close"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
              <path d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}
