import React, { useEffect, useState } from 'react';
// import { getAdminStats } from '../services/api'; // Ensure this is added to your api.js

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    total: 0,
    resolved: 0,
    escalated: 0,
    recentTickets: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Mocking an API call for demonstration purposes
    const fetchStats = async () => {
      // const data = await getAdminStats();
      // setStats(data);
      
      // Mock Data representing backend aggregation
      setTimeout(() => {
        setStats({
          total: 142,
          resolved: 89,
          escalated: 12,
          recentTickets: [
            { id: 'TKT-001', title: 'Water Pipe Burst', dept: 'Water', status: 'In Progress' },
            { id: 'TKT-002', title: 'Fallen Tree', dept: 'Public Works', status: 'Received' },
            { id: 'TKT-003', title: 'Power Outage Sector 4', dept: 'Electricity', status: 'Escalated' },
          ]
        });
        setLoading(false);
      }, 800);
    };

    fetchStats();
  }, []);

  if (loading) return <div className="text-center mt-20 text-xl">Loading Dashboard...</div>;

  return (
    <div className="max-w-6xl mx-auto">
      <h2 className="text-3xl font-bold mb-8 text-gray-800">City Planner Dashboard</h2>
      
      {/* Top Level Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow border-t-4 border-blue-500">
          <h3 className="text-gray-500 text-sm uppercase tracking-wider">Total Issues Reported</h3>
          <p className="text-4xl font-bold text-gray-800 mt-2">{stats.total}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow border-t-4 border-green-500">
          <h3 className="text-gray-500 text-sm uppercase tracking-wider">Issues Resolved</h3>
          <p className="text-4xl font-bold text-gray-800 mt-2">{stats.resolved}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow border-t-4 border-red-500">
          <h3 className="text-gray-500 text-sm uppercase tracking-wider">SLA Escalations</h3>
          <p className="text-4xl font-bold text-gray-800 mt-2">{stats.escalated}</p>
        </div>
      </div>

      {/* Recent Tickets Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-800">Live Ticket Feed</h3>
        </div>
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 text-gray-600 text-sm uppercase tracking-wider">
              <th className="px-6 py-3 border-b">ID</th>
              <th className="px-6 py-3 border-b">Title</th>
              <th className="px-6 py-3 border-b">Department</th>
              <th className="px-6 py-3 border-b">Status</th>
            </tr>
          </thead>
          <tbody className="text-gray-700">
            {stats.recentTickets.map((ticket) => (
              <tr key={ticket.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 border-b font-medium">{ticket.id}</td>
                <td className="px-6 py-4 border-b">{ticket.title}</td>
                <td className="px-6 py-4 border-b">{ticket.dept}</td>
                <td className="px-6 py-4 border-b">
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    ticket.status === 'Escalated' ? 'bg-red-100 text-red-700' : 'bg-gray-100'
                  }`}>
                    {ticket.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminDashboard;