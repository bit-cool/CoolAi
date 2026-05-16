import React from 'react';

export function DashboardPage() {
  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard</h1>
      <p className="text-gray-600 mb-8">Welcome to the CoolAi Admin Dashboard</p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Total Users', value: '12,345', change: '+12%' },
          { label: 'Active Users', value: '8,902', change: '+8%' },
          { label: 'Total Posts', value: '4,521', change: '+5%' },
          { label: 'Revenue', value: '$45,231', change: '+15%' },
        ].map((stat, i) => (
          <div key={i} className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <p className="text-sm text-gray-500 font-medium mb-1">{stat.label}</p>
          <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
          <p className="text-sm text-green-600 mt-2">{stat.change} from last month</p>
        </div>
        ))}
      </div>
    </div>
  );
}
