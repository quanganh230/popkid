import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Spinner, Card } from '../components/UI';
import { StatIcon } from '../components/Icons';

const CATEGORY_COLORS = {
  Surveys: 'from-blue-500 to-blue-600',
  Contests: 'from-yellow-500 to-orange-500',
  Points: 'from-purple-500 to-pink-500',
};

export default function AchievementsPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    api.myAchievements()
      .then(d => setData(d))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [user]);

  if (!user) return (
    <div className="max-w-3xl mx-auto px-4 py-16 text-center">
      <div className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
        <StatIcon name="Star" cls="w-10 h-10 text-gray-400" />
      </div>
      <p className="text-gray-500">Vui lòng đăng nhập để xem thành tựu.</p>
    </div>
  );

  if (loading) return <Spinner />;
  if (!data) return null;

  const { achievements, unlocked_count, total_count } = data;
  const unlocked = achievements.filter(a => a.unlocked);
  const locked = achievements.filter(a => !a.unlocked);
  const progress = total_count > 0 ? Math.round((unlocked_count / total_count) * 100) : 0;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Thành tựu của tôi</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Thu thập huy hiệu để leo rank!</p>
      </div>

      {/* Progress overview */}
      <Card className="p-6 mb-8 bg-gradient-to-r from-green-600 to-emerald-600 text-white border-0 overflow-hidden relative">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full blur-3xl" />
        </div>
        <div className="relative flex items-center justify-between">
          <div>
            <p className="text-sm text-green-100 mb-1">Tiến độ tổng thể</p>
            <p className="text-4xl font-extrabold">{unlocked_count} / {total_count}</p>
            <p className="text-sm text-green-200 mt-1">{progress}% hoàn thành</p>
          </div>
          <div className="relative w-24 h-24">
            <svg className="w-24 h-24 -rotate-90" viewBox="0 0 36 36">
              <circle cx="18" cy="18" r="15.9" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="3" />
              <circle cx="18" cy="18" r="15.9" fill="none" stroke="white" strokeWidth="3"
                strokeDasharray={`${progress}, 100`} strokeLinecap="round" />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-lg font-bold">{progress}%</span>
            </div>
          </div>
        </div>
      </Card>

      {/* Unlocked */}
      {unlocked.length > 0 && (
        <div className="mb-8">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <StatIcon name="Star" cls="w-5 h-5 text-yellow-500" /> Đã mở khóa ({unlocked.length})
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {unlocked.map(a => (
              <Card key={a.id}
                className="p-4 text-center hover:shadow-xl transition-all duration-300 border border-yellow-200 dark:border-yellow-800 bg-gradient-to-br from-yellow-50 to-amber-50 dark:from-yellow-900/20 dark:to-amber-900/10">
                <div className="w-16 h-16 mx-auto mb-3 rounded-2xl bg-gradient-to-br from-yellow-400 to-amber-500 flex items-center justify-center text-3xl shadow-lg shadow-yellow-200 dark:shadow-yellow-900">
                  {a.icon}
                </div>
                <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-1">{a.name}</h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-2 line-clamp-2">{a.description}</p>
                {a.points_bonus > 0 && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-yellow-600 dark:text-yellow-400 bg-yellow-100 dark:bg-yellow-900/30 px-2 py-0.5 rounded-full">
                    <StatIcon name="Star" cls="w-3 h-3" /> +{a.points_bonus} pts
                  </span>
                )}
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Locked */}
      {locked.length > 0 && (
        <div>
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <StatIcon name="Lock" cls="w-5 h-5 text-gray-400" /> Đang khóa ({locked.length})
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {locked.map(a => (
              <Card key={a.id} className="p-4 text-center opacity-75 hover:opacity-100 transition-opacity">
                <div className="w-16 h-16 mx-auto mb-3 rounded-2xl bg-gray-100 dark:bg-gray-700 flex items-center justify-center text-3xl relative">
                  <span className="grayscale">{a.icon}</span>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-6 h-6 bg-black/60 rounded-full flex items-center justify-center">
                      <StatIcon name="Lock" cls="w-3 h-3 text-white" />
                    </div>
                  </div>
                </div>
                <h3 className="text-sm font-semibold text-gray-600 dark:text-gray-300 mb-1">{a.name}</h3>
                <p className="text-xs text-gray-400 dark:text-gray-500 mb-3 line-clamp-2">{a.description}</p>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-gray-400">
                    <span>Tiến độ</span>
                    <span>{a.current} / {a.criteria_value}</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
                    <div className="bg-green-500 h-1.5 rounded-full transition-all duration-500"
                      style={{ width: `${a.progress}%` }} />
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
