import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Spinner, Card } from '../components/UI';
import { StatIcon } from '../components/Icons';

const TYPE_COLORS = {
  survey: 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400',
  contest: 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400',
  achievement: 'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400',
  reward: 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400',
  system: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400',
};

const TYPE_ICONS = {
  survey: 'Clipboard',
  contest: 'Trophy',
  achievement: 'Star',
  reward: 'Gift',
  system: 'Bell',
};

export default function NotificationsPage() {
  const { user } = useAuth();
  const [notifs, setNotifs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    api.listNotifications()
      .then(n => setNotifs(Array.isArray(n) ? n : []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [user]);

  async function markAllRead() {
    try {
      await api.markAllRead();
      setNotifs(prev => prev.map(n => ({ ...n, is_read: 1 })));
    } catch (e) { console.error(e); }
  }

  async function markRead(id) {
    try {
      await api.markRead(id);
      setNotifs(prev => prev.map(n => n.id === id ? { ...n, is_read: 1 } : n));
    } catch (e) { console.error(e); }
  }

  async function deleteNotif(id) {
    try {
      await api.deleteNotification(id);
      setNotifs(prev => prev.filter(n => n.id !== id));
    } catch (e) { console.error(e); }
  }

  if (!user) return (
    <div className="max-w-2xl mx-auto px-4 py-16 text-center">
      <div className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
        <StatIcon name="Bell" cls="w-10 h-10 text-gray-400" />
      </div>
      <p className="text-gray-500">Vui lòng đăng nhập để xem thông báo.</p>
    </div>
  );

  if (loading) return <Spinner />;

  const unread = notifs.filter(n => !n.is_read).length;

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Thông báo</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {unread > 0 ? `${unread} thông báo chưa đọc` : 'Tất cả đã đọc'}
          </p>
        </div>
        {unread > 0 && (
          <button onClick={markAllRead}
            className="px-4 py-2 text-sm font-medium text-green-600 hover:text-green-700 border border-green-200 rounded-xl hover:bg-green-50 dark:hover:bg-green-900/20 transition-colors">
            Đánh dấu tất cả đã đọc
          </button>
        )}
      </div>

      {notifs.length === 0 ? (
        <div className="text-center py-16">
          <div className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
            <StatIcon name="Bell" cls="w-10 h-10 text-gray-300 dark:text-gray-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-200 mb-1">Không có thông báo nào</h3>
          <p className="text-sm text-gray-400">Bạn sẽ nhận thông báo khi có cập nhật mới.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifs.map(n => {
            const typeCls = TYPE_COLORS[n.type] || TYPE_COLORS.system;
            const icon = TYPE_ICONS[n.type] || 'Bell';
            return (
              <div key={n.id}
                className={`bg-white dark:bg-gray-800 rounded-2xl border transition-all duration-200 overflow-hidden ${
                  n.is_read
                    ? 'border-gray-200 dark:border-gray-700'
                    : 'border-green-300 dark:border-green-800 ring-1 ring-green-100 dark:ring-green-900'
                }`}
              >
                <div className="flex items-start gap-4 p-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${typeCls}`}>
                    <StatIcon name={icon} cls="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <h3 className={`text-sm font-semibold ${n.is_read ? 'text-gray-500 dark:text-gray-400' : 'text-gray-900 dark:text-white'}`}>
                          {n.title}
                        </h3>
                        {!n.is_read && (
                          <span className="w-2 h-2 bg-green-500 rounded-full flex-shrink-0" />
                        )}
                      </div>
                      <div className="flex items-center gap-1 flex-shrink-0">
                        {!n.is_read && (
                          <button onClick={() => markRead(n.id)}
                            className="p-1.5 text-xs text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                            title="Đánh dấu đã đọc">
                            <StatIcon name="Check" cls="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button onClick={() => deleteNotif(n.id)}
                          className="p-1.5 text-xs text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                          title="Xóa">
                          <StatIcon name="X" cls="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5 leading-relaxed">{n.message}</p>
                    <div className="flex items-center gap-3 mt-2">
                      <span className="text-xs text-gray-400 flex items-center gap-1">
                        <StatIcon name="Clock" cls="w-3 h-3" />
                        {new Date(n.created_at).toLocaleString('vi-VN')}
                      </span>
                      {n.link && (
                        <Link to={n.link}
                          className="text-xs font-medium text-green-600 hover:text-green-700 flex items-center gap-1">
                          Xem chi tiết <StatIcon name="ChevronRight" cls="w-3 h-3" />
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
