import React from 'react';
import { useAuth } from '../context/AuthContext';
import { StatIcon } from '../components/Icons';

const ROLE_LABELS = { admin: 'Administrator', lecturer: 'Staff', student: 'Student' };
const ROLE_COLORS = {
  admin:    'bg-yellow-50 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400',
  lecturer: 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400',
  student:  'bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-400',
};

const fields = [
  { label: 'Full Name',        key: 'full_name',        icon: 'User' },
  { label: 'Email',            key: 'email',             icon: 'Mail' },
  { label: 'Role',            key: 'role',             icon: 'Shield' },
  { label: 'Student / Staff ID', key: 'student_staff_id', icon: 'IdCard', fallback: '—' },
  { label: 'Class',           key: 'class_name',        icon: 'Building', fallback: '—' },
  { label: 'Major',           key: 'major',             icon: 'Book', fallback: '—' },
  { label: 'Join Date',       key: 'created_at',       icon: 'Calendar', fallback: '—', format: 'date' },
];

export default function ProfilePage() {
  const { user } = useAuth();
  if (!user) return null;

  const getValue = (f) => {
    let val = user[f.key];
    if (val == null || val === '') val = f.fallback;
    if (f.format === 'date' && val) {
      return new Date(val).toLocaleDateString('en-US', { day: '2-digit', month: 'long', year: 'numeric' });
    }
    if (f.key === 'role') return ROLE_LABELS[val] || val;
    return val || '—';
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My Profile</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Your account information</p>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
        {/* Profile header */}
        <div className="bg-green-brand p-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center text-white text-2xl font-bold shadow-green-sm flex-shrink-0">
              {user.full_name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div className="min-w-0">
              <h2 className="text-xl font-bold text-white truncate">{user.full_name}</h2>
              <p className="text-green-100 text-sm truncate">{user.email}</p>
              <div className="flex flex-wrap items-center gap-2 mt-2">
                <span className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-md backdrop-blur-sm ${ROLE_COLORS[user.role] || ROLE_COLORS.student}`}>
                  <StatIcon name="Shield" cls="w-3 h-3" />
                  {ROLE_LABELS[user.role] || user.role}
                </span>
                {user.total_points > 0 && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-yellow-400/20 text-yellow-100 text-xs font-semibold rounded-md backdrop-blur-sm">
                    <StatIcon name="Star" cls="w-3 h-3" /> {user.total_points} pts
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Fields */}
        <div className="p-6">
          <dl className="divide-y divide-gray-100 dark:divide-gray-700">
            {fields.map(({ label, key, icon }) => (
              <div key={key} className="flex items-center justify-between py-3.5 first:pt-0 last:pb-0">
                <dt className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-lg bg-gray-50 dark:bg-gray-700 flex items-center justify-center text-gray-400 flex-shrink-0">
                    <StatIcon name={icon} cls="w-4 h-4" />
                  </span>
                  <span className="text-sm text-gray-500 dark:text-gray-400">{label}</span>
                </dt>
                <dd className="text-sm font-medium text-gray-900 dark:text-white text-right ml-4">{getValue({ key, fallback: '—', format: fields.find(f => f.key === key)?.format })}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}
