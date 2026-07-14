import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Spinner, Card, Badge } from '../components/UI';
import { StatIcon } from '../components/Icons';

const ACTION_LABELS = {
  survey_response: { label: 'Phản hồi khảo sát', color: 'bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400', icon: 'Clipboard' },
  survey_create: { label: 'Tạo khảo sát', color: 'bg-green-50 text-green-600 dark:bg-green-900/30 dark:text-green-400', icon: 'Plus' },
  contest_create: { label: 'Tạo cuộc thi', color: 'bg-yellow-50 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400', icon: 'Trophy' },
  contest_participate: { label: 'Tham gia cuộc thi', color: 'bg-orange-50 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400', icon: 'Send' },
  login: { label: 'Đăng nhập', color: 'bg-purple-50 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400', icon: 'LogIn' },
  achievement_unlock: { label: 'Mở khóa thành tựu', color: 'bg-pink-50 text-pink-600 dark:bg-pink-900/30 dark:text-pink-400', icon: 'Star' },
  comment_create: { label: 'Bình luận', color: 'bg-cyan-50 text-cyan-600 dark:bg-cyan-900/30 dark:text-cyan-400', icon: 'Message' },
};

const ACTION_FILTERS = ['all', 'survey_response', 'survey_create', 'contest_create', 'contest_participate', 'login', 'achievement_unlock'];

export default function ActivityLogPage() {
  const { user } = useAuth();
  const [logs, setLogs] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [offset, setOffset] = useState(0);
  const limit = 30;

  useEffect(() => {
    if (!user || user.role !== 'admin') return;
    loadData();
  }, [user, filter, offset]);

  async function loadData() {
    setLoading(true);
    try {
      const [l, s] = await Promise.all([
        api.listActivityLogs({ action: filter !== 'all' ? filter : undefined, limit, offset }),
        api.activityLogSummary(),
      ]);
      setLogs(Array.isArray(l) ? l : []);
      setSummary(s);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }

  if (!user || user.role !== 'admin') return (
    <div className="max-w-3xl mx-auto px-4 py-16 text-center">
      <p className="text-red-500 font-medium">Bạn không có quyền truy cập trang này.</p>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Nhật ký hoạt động</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Theo dõi tất cả hành động trên hệ thống</p>
      </div>

      {/* Summary stats */}
      {summary && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card className="p-4 text-center">
            <p className="text-3xl font-bold text-gray-900 dark:text-white">{summary.total}</p>
            <p className="text-sm text-gray-500 mt-1">Tổng sự kiện</p>
          </Card>
          <Card className="p-4 text-center">
            <p className="text-3xl font-bold text-green-600">{summary.today}</p>
            <p className="text-sm text-gray-500 mt-1">Hôm nay</p>
          </Card>
          <Card className="p-4 text-center">
            <p className="text-3xl font-bold text-blue-600">{summary.byAction?.[0]?.action || '—'}</p>
            <p className="text-sm text-gray-500 mt-1">Phổ biến nhất</p>
          </Card>
          <Card className="p-4 text-center">
            <p className="text-3xl font-bold text-purple-600">{summary.byEntity?.length || 0}</p>
            <p className="text-sm text-gray-500 mt-1">Loại thực thể</p>
          </Card>
        </div>
      )}

      {/* Action breakdown */}
      {summary && (
        <Card className="p-5 mb-6">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Phân bố hành động</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
            {summary.byAction?.map(item => {
              const cfg = ACTION_LABELS[item.action] || { label: item.action, color: 'bg-gray-50 text-gray-600', icon: 'Activity' };
              const max = summary.byAction[0]?.count || 1;
              return (
                <div key={item.action} className={`px-3 py-2 rounded-xl ${cfg.color}`}>
                  <p className="text-xs font-medium">{cfg.label}</p>
                  <p className="text-lg font-bold">{item.count}</p>
                  <div className="w-full bg-white/30 rounded-full h-1 mt-1.5">
                    <div className="bg-current h-1 rounded-full" style={{ width: `${(item.count / max) * 100}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* Filter */}
      <div className="flex flex-wrap gap-2 mb-6">
        {ACTION_FILTERS.map(f => (
          <button key={f} onClick={() => { setFilter(f); setOffset(0); }}
            className={`px-4 py-1.5 text-xs font-medium rounded-xl transition-all ${
              filter === f
                ? 'bg-green-600 text-white shadow'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
            }`}>
            {f === 'all' ? 'Tất cả' : (ACTION_LABELS[f]?.label || f)}
          </button>
        ))}
      </div>

      {/* Log table */}
      {loading ? <Spinner /> : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-800/50">
                <tr>
                  <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Hành động</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Người dùng</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Loại</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Thời gian</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">IP</th>
                </tr>
              </thead>
              <tbody>
                {logs.length === 0 ? (
                  <tr><td colSpan={5} className="py-12 text-center text-gray-400">Không có dữ liệu</td></tr>
                ) : logs.map(log => {
                  const cfg = ACTION_LABELS[log.action] || { label: log.action, color: 'bg-gray-100 text-gray-600', icon: 'Activity' };
                  return (
                    <tr key={log.id} className="border-t border-gray-100 dark:border-gray-700/50 hover:bg-gray-50 dark:hover:bg-gray-800/30">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${cfg.color}`}>
                            <StatIcon name={cfg.icon} cls="w-3.5 h-3.5" />
                          </div>
                          <span className="font-medium text-gray-900 dark:text-white text-xs">{cfg.label}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-gray-600 dark:text-gray-300 text-xs">
                        {log.user_name || log.user_email || <span className="text-gray-400 italic">Hệ thống</span>}
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 bg-gray-100 dark:bg-gray-700 rounded text-xs text-gray-600 dark:text-gray-300 font-mono">
                          {log.entity_type || '—'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-gray-400 text-xs whitespace-nowrap">
                        {new Date(log.created_at).toLocaleString('vi-VN')}
                      </td>
                      <td className="py-3 px-4 text-gray-400 text-xs font-mono">
                        {log.ip_address || '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {/* Pagination */}
          <div className="flex items-center justify-between p-4 border-t border-gray-100 dark:border-gray-700/50">
            <button onClick={() => setOffset(Math.max(0, offset - limit))}
              disabled={offset === 0}
              className="px-4 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-30 transition-colors">
              ← Trước
            </button>
            <span className="text-sm text-gray-500">
              {offset + 1}–{offset + logs.length}
            </span>
            <button onClick={() => setOffset(offset + limit)}
              disabled={logs.length < limit}
              className="px-4 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-30 transition-colors">
              Sau →
            </button>
          </div>
        </Card>
      )}
    </div>
  );
}
