import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { BigIcon } from '../components/Icons';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'student',
    student_staff_id: '',
    class_name: '',
    major: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPwd, setShowPwd] = useState(false);

  function update(k, v) { setForm(prev => ({ ...prev, [k]: v })); }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) { setError('Passwords do not match'); return; }
    if (form.password.length < 6) { setError('Password must be at least 6 characters'); return; }
    if (!form.full_name.trim()) { setError('Please enter your full name'); return; }
    if (!form.email.trim()) { setError('Please enter your email'); return; }
    setLoading(true);
    try {
      const { confirmPassword, ...data } = form;
      await register(data);
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const roles = [
    { value: 'student',   label: 'Student',   desc: 'Take surveys & join contests', icon: 'GraduationCap' },
    { value: 'lecturer',  label: 'Staff',  desc: 'Manage & create surveys',     icon: 'Award' },
  ];

  const fieldCls = 'w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-brand focus:border-transparent transition-colors';
  const labelCls = 'block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5';

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center bg-gray-50 dark:bg-gray-950 px-4 py-10">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-7">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-green-brand rounded-xl shadow-green mb-4">
            <span className="text-white text-2xl font-bold">G</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Create an Account</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Join us in protecting the environment</p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-7">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-sm p-3 rounded-lg flex items-start gap-2" role="alert">
                <BigIcon name="AlertCircle" cls="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Role selection */}
            <div className="grid grid-cols-2 gap-3">
              {roles.map(r => (
                <button
                  key={r.value}
                  type="button"
                  onClick={() => update('role', r.value)}
                  className={`p-4 rounded-lg border-2 text-left transition-colors focus:outline-none focus:ring-2 focus:ring-green-brand focus:ring-offset-2 ${
                    form.role === r.value
                      ? 'border-green-brand bg-green-50 dark:bg-green-900/20'
                      : 'border-gray-200 dark:border-gray-700 hover:border-green-300 dark:hover:border-green-700'
                  }`}
                >
                  <div className="w-9 h-9 rounded-lg bg-green-surface dark:bg-green-900/40 flex items-center justify-center mb-2">
                    <BigIcon name={r.icon} cls="w-5 h-5 text-green-brand" />
                  </div>
                  <div className="text-sm font-semibold text-gray-900 dark:text-white">{r.label}</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 leading-snug">{r.desc}</div>
                </button>
              ))}
            </div>

            {/* Fields */}
            <div>
              <label htmlFor="full_name" className={labelCls}>Full Name <span className="text-red-500" aria-hidden="true">*</span></label>
              <input
                id="full_name"
                value={form.full_name}
                onChange={e => update('full_name', e.target.value)}
                required
                placeholder="John Doe"
                className={fieldCls}
              />
            </div>

            <div>
              <label htmlFor="email" className={labelCls}>Email <span className="text-red-500" aria-hidden="true">*</span></label>
              <input
                id="email"
                type="email"
                value={form.email}
                onChange={e => update('email', e.target.value)}
                required
                placeholder="your@email.com"
                className={fieldCls}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="password" className={labelCls}>Password <span className="text-red-500" aria-hidden="true">*</span></label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPwd ? 'text' : 'password'}
                    value={form.password}
                    onChange={e => update('password', e.target.value)}
                    required
                    placeholder="••••••••"
                    className={`${fieldCls} pr-10`}
                  />
                  <button type="button" onClick={() => setShowPwd(!showPwd)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                    aria-label={showPwd ? 'Hide password' : 'Show password'}
                  >
                    {showPwd ? <BigIcon name="EyeOff" cls="w-4 h-4" /> : <BigIcon name="Eye" cls="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="confirmPassword" className={labelCls}>Confirm <span className="text-red-500" aria-hidden="true">*</span></label>
                <input
                  id="confirmPassword"
                  type={showPwd ? 'text' : 'password'}
                  value={form.confirmPassword}
                  onChange={e => update('confirmPassword', e.target.value)}
                  required
                  placeholder="••••••••"
                  className={fieldCls}
                />
              </div>
            </div>

            {form.role === 'student' ? (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="student_staff_id" className={labelCls}>Student ID</label>
                    <input id="student_staff_id" value={form.student_staff_id} onChange={e => update('student_staff_id', e.target.value)}
                      placeholder="SV001" className={fieldCls} />
                  </div>
                  <div>
                    <label htmlFor="class_name" className={labelCls}>Class</label>
                    <input id="class_name" value={form.class_name} onChange={e => update('class_name', e.target.value)}
                      placeholder="CS2024" className={fieldCls} />
                  </div>
                </div>
                <div>
                  <label htmlFor="major" className={labelCls}>Major</label>
                  <input id="major" value={form.major} onChange={e => update('major', e.target.value)}
                    placeholder="Computer Science" className={fieldCls} />
                </div>
              </>
            ) : (
              <>
                <div>
                  <label htmlFor="student_staff_id" className={labelCls}>Staff ID</label>
                  <input id="student_staff_id" value={form.student_staff_id} onChange={e => update('student_staff_id', e.target.value)}
                    placeholder="GV001" className={fieldCls} />
                </div>
                <div>
                  <label htmlFor="major" className={labelCls}>Department</label>
                  <input id="major" value={form.major} onChange={e => update('major', e.target.value)}
                    placeholder="IT Department" className={fieldCls} />
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-2.5 bg-green-brand text-white font-semibold rounded-lg shadow-green hover:bg-green-deep transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm mt-2"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" aria-hidden="true" />
                  Creating account...
                </>
              ) : (
                <>
                  <BigIcon name="UserPlus" cls="w-4 h-4" />
                  Create Account
                </>
              )}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-gray-500 dark:text-gray-400">
            Already have an account?{' '}
            <Link to="/login" className="text-green-brand font-semibold hover:text-green-deep transition-colors">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
