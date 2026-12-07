import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import bundledData from '../../../data.json';

interface DashboardStats {
  totalUnits: number;
  availableUnits: number;
  bookedUnits: number;
  soldUnits: number;
  totalInquiries: number;
  conversionRate: number;
}

interface ActivityLog {
  id: string;
  type:
    | 'unit_update'
    | 'unit_create'
    | 'house_type_update'
    | 'booking'
    | 'sold'
    | 'video_create'
    | 'video_update'
    | 'video_delete'
    | 'article_create'
    | 'article_update'
    | 'article_delete';
  message: string;
  details: {
    unitNumber?: string;
    block?: string;
    houseType?: string;
    oldStatus?: string;
    newStatus?: string;
    changes?: string[];
    videoId?: string;
    articleId?: string;
    title?: string;
    category?: string;
  };
  timestamp: string;
  date: string;
  time: string;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalUnits: 0,
    availableUnits: 0,
    bookedUnits: 0,
    soldUnits: 0,
    totalInquiries: 0,
    conversionRate: 0,
  });

  const [recentActivities, setRecentActivities] = useState<ActivityLog[]>([]);

  useEffect(() => {
    const applyStats = (data: { 
      units?: Array<{ status?: string; house_type_id?: string }>;
    }) => {
      const units = Array.isArray(data?.units) ? data.units : [];
      
      console.log('Dashboard - Units sample:', units.slice(0, 3));
      
      const available = units.filter((u) => String(u.status || '').toLowerCase() === 'available').length;
      const booked = units.filter((u) => String(u.status || '').toLowerCase() === 'booked').length;
      const sold = units.filter((u) => String(u.status || '').toLowerCase() === 'sold').length;

      setStats({
        totalUnits: units.length,
        availableUnits: available,
        bookedUnits: booked,
        soldUnits: sold,
        totalInquiries: 0,
        conversionRate: units.length > 0 ? (sold / units.length) * 100 : 0,
      });
    };

    // Force fresh fetch with cache bypass
    fetch('/data.json?t=' + Date.now())
      .then((res) => {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then((data) => {
        console.log('Fetched data successfully from /data.json');
        applyStats(data);
      })
      .catch((err) => {
        console.error('Fetch failed, using bundled data:', err);
        applyStats(bundledData);
      });

    // Fetch activity logs from API server
    const apiBaseUrl = window.location.hostname === 'localhost' && window.location.port === '5173' 
      ? 'http://localhost:3000'  // Vite dev server talks to API server
      : ''; // Production uses same origin
      
    fetch(`${apiBaseUrl}/api/activity-logs`)
      .then((res) => res.json())
      .then((result) => {
        console.log('Activity logs response:', result);
        if (result.success && Array.isArray(result.data)) {
          setRecentActivities(result.data);
        }
      })
      .catch((err) => {
        console.error('Failed to fetch activity logs:', err);
      });
  }, []);

  const statCards = [
    {
      label: 'Total Unit',
      value: stats.totalUnits,
      icon: '🏘️',
      color: 'bg-[#b8956a]',
    },
    {
      label: 'Unit Tersedia',
      value: stats.availableUnits,
      icon: '✅',
      color: 'bg-green-500',
    },
    {
      label: 'Unit Dipesan',
      value: stats.bookedUnits,
      icon: '📋',
      color: 'bg-yellow-500',
    },
    {
      label: 'Unit Terjual',
      value: stats.soldUnits,
      icon: '🎉',
      color: 'bg-purple-500',
    },
  ];

  const getActivityIcon = (type: ActivityLog['type']) => {
    switch (type) {
      case 'unit_update': return '✏️';
      case 'unit_create': return '➕';
      case 'booking': return '📋';
      case 'sold': return '🎉';
      case 'house_type_update': return '🏠';
      case 'video_create': return '🎬';
      case 'video_update': return '🎥';
      case 'video_delete': return '🗑️';
      case 'article_create': return '📰';
      case 'article_update': return '📝';
      case 'article_delete': return '🗑️';
      default: return '📝';
    }
  };

  const getActivityColor = (type: ActivityLog['type']) => {
    switch (type) {
      case 'booking': return 'bg-yellow-500';
      case 'sold': return 'bg-purple-500';
      case 'unit_create': return 'bg-[#b8956a]';
      case 'house_type_update': return 'bg-green-500';
      case 'video_create': return 'bg-[#1a3a2e]';
      case 'video_update': return 'bg-[#2d5447]';
      case 'video_delete': return 'bg-red-500';
      case 'article_create': return 'bg-[#1a3a2e]';
      case 'article_update': return 'bg-[#b8956a]';
      case 'article_delete': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard Admin</h1>
        <p className="text-gray-600">Selamat datang di panel admin PANGESTU PROPERTY</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white rounded-xl shadow-md p-6 border border-gray-100"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`${stat.color} w-12 h-12 rounded-lg flex items-center justify-center text-2xl`}>
                {stat.icon}
              </div>
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-1">{stat.value}</div>
            <div className="text-sm text-gray-600">{stat.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Activity Section - Full Width */}
      <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
        <h2 className="text-xl font-bold text-gray-900 mb-6">Aktivitas Terbaru</h2>
        
        {recentActivities.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <p>Belum ada aktivitas. Aktivitas akan muncul saat ada perubahan pada unit.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {recentActivities.map((activity) => (
              <motion.div
                key={activity.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors border border-gray-200"
              >
                <div className="flex items-start gap-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white flex-shrink-0 ${getActivityColor(activity.type)}`}>
                    {getActivityIcon(activity.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-gray-900 font-medium text-sm">{activity.message}</p>
                    
                    {activity.details.changes && activity.details.changes.length > 0 && (
                      <div className="mt-2 space-y-1">
                        {activity.details.changes.map((change, idx) => (
                          <div key={idx} className="text-xs text-gray-600 bg-white px-2 py-1 rounded border border-gray-200">
                            {change}
                          </div>
                        ))}
                      </div>
                    )}
                    
                    <div className="mt-2 flex flex-col gap-1 text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        {activity.date}
                      </span>
                      <span className="flex items-center gap-1">
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        {activity.time}
                      </span>
                      {activity.details.houseType && (
                        <span className="inline-block mt-1 px-2 py-0.5 bg-[#f5f0e8] text-[#9d7f56] rounded-full font-medium">
                          {activity.details.houseType}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
