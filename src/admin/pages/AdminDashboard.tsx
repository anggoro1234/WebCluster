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

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalUnits: 0,
    availableUnits: 0,
    bookedUnits: 0,
    soldUnits: 0,
    totalInquiries: 0,
    conversionRate: 0,
  });

  useEffect(() => {
    const applyStats = (data: { units?: Array<{ status?: string }> }) => {
      const units = Array.isArray(data?.units) ? data.units : [];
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

    fetch('/data.json')
      .then((res) => {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(applyStats)
      .catch(() => applyStats(bundledData));
  }, []);

  const statCards = [
    {
      label: 'Total Unit',
      value: stats.totalUnits,
      icon: '🏘️',
      color: 'bg-blue-500',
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

  const recentActivity = [
    { id: 1, type: 'booking', message: 'Unit A1 dipesan oleh customer', time: '2 jam lalu' },
    { id: 2, type: 'sold', message: 'Unit B3 terjual', time: '5 jam lalu' },
    { id: 3, type: 'inquiry', message: 'Inquiry baru dari WhatsApp', time: '1 hari lalu' },
    { id: 4, type: 'update', message: 'Harga unit type 36/72 diupdate', time: '2 hari lalu' },
  ];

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

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Activity */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-md p-6 border border-gray-100">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Aktivitas Terbaru</h2>
          <div className="space-y-4">
            {recentActivity.map((activity) => (
              <motion.div
                key={activity.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white ${
                  activity.type === 'booking' ? 'bg-yellow-500' :
                  activity.type === 'sold' ? 'bg-purple-500' :
                  activity.type === 'inquiry' ? 'bg-blue-500' :
                  'bg-green-500'
                }`}>
                  {activity.type === 'booking' ? '📋' :
                   activity.type === 'sold' ? '🎉' :
                   activity.type === 'inquiry' ? '💬' : '✏️'}
                </div>
                <div className="flex-1">
                  <p className="text-gray-900 font-medium">{activity.message}</p>
                  <p className="text-sm text-gray-500 mt-1">{activity.time}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Quick Stats */}
        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Ringkasan</h2>
          <div className="space-y-6">
            {/* Conversion Rate */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-600">Conversion Rate</span>
                <span className="text-sm font-bold text-gray-900">
                  {stats.conversionRate.toFixed(1)}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${stats.conversionRate}%` }}
                  transition={{ duration: 1, ease: "easeOut" }}
                  className="bg-gradient-to-r from-[#1a3a2e] to-[#2d5a46] h-2 rounded-full"
                />
              </div>
            </div>

            {/* Unit Distribution */}
            <div>
              <h3 className="text-sm font-medium text-gray-600 mb-3">Distribusi Unit</h3>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Tersedia</span>
                  <span className="text-sm font-semibold text-green-600">{stats.availableUnits}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Dipesan</span>
                  <span className="text-sm font-semibold text-yellow-600">{stats.bookedUnits}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Terjual</span>
                  <span className="text-sm font-semibold text-purple-600">{stats.soldUnits}</span>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="pt-4 border-t border-gray-200">
              <h3 className="text-sm font-medium text-gray-600 mb-3">Quick Actions</h3>
              <div className="space-y-2">
                <button className="w-full px-4 py-2 bg-[#1a3a2e] text-white rounded-lg hover:bg-[#2d5a46] transition-colors text-sm">
                  Tambah Unit Baru
                </button>
                <button className="w-full px-4 py-2 border border-[#1a3a2e] text-[#1a3a2e] rounded-lg hover:bg-gray-50 transition-colors text-sm">
                  Export Data
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
