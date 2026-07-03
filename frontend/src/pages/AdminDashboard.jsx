import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { getAdminStats, getAllTickets, updateTicketStatus, getBackendUrl } from '../services/api';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { io } from 'socket.io-client';
import { motion, AnimatePresence } from 'framer-motion';

// Fix for default markers in Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const socketUrl = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/api\/?$/, '');

const statusBadge = (status) => {
  if (status === 'Escalated') return 'bg-rose-100 text-rose-800 border border-rose-200';
  if (status === 'Resolved') return 'bg-emerald-100 text-emerald-800 border border-emerald-200';
  if (status === 'In Progress') return 'bg-amber-100 text-amber-900 border border-amber-200';
  return 'bg-red-100 text-red-800 border border-red-200'; // Received / Pending
};

const markerColor = (status) => {
  if (status === 'Escalated') return '#ef4444';
  if (status === 'Resolved') return '#16a34a';
  if (status === 'In Progress') return '#f59e0b';
  return '#3b82f6';
};

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    total: 0,
    resolved: 0,
    escalated: 0,
    inProgress: 0,
    received: 0,
    byDepartment: [],
    recentTickets: [],
  });
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [viewMode, setViewMode] = useState('table');
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [filterCategory, setFilterCategory] = useState('');
  const [filterUrgency, setFilterUrgency] = useState('');

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const [statsData, ticketData] = await Promise.all([getAdminStats(), getAllTickets()]);
        setStats(statsData);
        setTickets(ticketData);
      } catch (err) {
        setError('Unable to load dashboard. Please log in or refresh the page.');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();

    const socket = io(socketUrl, { transports: ['websocket'] });
    socket.on('connect', () => {
      console.log('Connected to dashboard socket');
    });
    socket.on('new-ticket', ({ ticket }) => {
      setTickets((prev) => [ticket, ...prev]);
      setStats((prev) => {
        const updatedDepartments = prev.byDepartment.map((dept) =>
          dept._id === ticket.department ? { ...dept, count: dept.count + 1 } : dept
        );

        if (!updatedDepartments.some((dept) => dept._id === ticket.department)) {
          updatedDepartments.push({ _id: ticket.department, count: 1 });
        }

        return {
          ...prev,
          total: prev.total + 1,
          received: prev.received + 1,
          byDepartment: updatedDepartments
            .sort((a, b) => b.count - a.count)
            .slice(0, 6),
          recentTickets: [ticket, ...prev.recentTickets].slice(0, 5),
        };
      });
      toast.success(`New issue received: ${ticket.trackingId}`);
    });

    socket.on('ticket-updated', ({ ticket }) => {
      setTickets((prev) =>
        prev.map((t) => (t.trackingId === ticket.trackingId ? { ...t, ...ticket } : t))
      );
      setSelectedTicket((prev) => {
        if (prev && prev.trackingId === ticket.trackingId) {
          return { ...prev, ...ticket };
        }
        return prev;
      });
      getAdminStats().then(setStats).catch(console.error);
      toast.info(`Ticket ${ticket.trackingId} status updated: ${ticket.status}`);
    });

    socket.on('connect_error', () => {
      console.warn('Unable to connect to socket server');
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const handleStatusChange = async (ticketId, nextStatus) => {
    const previousStats = stats;
    const previousTickets = tickets;

    setTickets((prev) => prev.map((ticket) =>
      ticket.trackingId === ticketId ? { ...ticket, status: nextStatus } : ticket
    ));
    setSelectedTicket((prev) => {
      if (prev && prev.trackingId === ticketId) {
        return { ...prev, status: nextStatus };
      }
      return prev;
    });

    try {
      await updateTicketStatus(ticketId, nextStatus);
      toast.success(`Ticket ${ticketId} moved to ${nextStatus}`);
      const statsData = await getAdminStats();
      setStats(statsData);
    } catch (err) {
      setStats(previousStats);
      setTickets(previousTickets);
      setSelectedTicket((prev) => {
        if (prev && prev.trackingId === ticketId) {
          const orig = previousTickets.find((t) => t.trackingId === ticketId);
          return orig ? { ...prev, status: orig.status } : prev;
        }
        return prev;
      });
      toast.error('Unable to update ticket status. Please try again.');
    }
  };

  const renderSkeleton = () => (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-3">
        {[...Array(3)].map((_, index) => (
          <div key={index} className="h-32 animate-pulse rounded-3xl bg-slate-200" />
        ))}
      </div>
      <div className="rounded-3xl bg-white p-6 shadow-md border border-slate-200">
        <div className="mb-6 h-6 w-1/3 animate-pulse rounded-full bg-slate-200" />
        {[...Array(4)].map((_, index) => (
          <div key={index} className="mb-4 flex items-center justify-between rounded-2xl bg-slate-100 p-4 animate-pulse">
            <div className="h-4 w-1/4 rounded-full bg-slate-200" />
            <div className="h-4 w-1/6 rounded-full bg-slate-200" />
          </div>
        ))}
      </div>
    </div>
  );

  const filteredTickets = tickets.filter((ticket) => {
    const matchCategory = filterCategory ? ticket.category.toLowerCase() === filterCategory.toLowerCase() : true;
    const matchUrgency = filterUrgency ? (ticket.urgency || 'Medium').toLowerCase() === filterUrgency.toLowerCase() : true;
    return matchCategory && matchUrgency;
  });

  const mapTickets = filteredTickets.filter((ticket) => ticket.latitude && ticket.longitude);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto py-10 px-4">
        <h2 className="mb-8 text-3xl font-bold text-slate-900">City Planner Dashboard</h2>
        {renderSkeleton()}
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      className="max-w-7xl mx-auto py-10 px-4"
    >
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-3xl font-bold text-slate-900">City Planner Dashboard</h2>
          <p className="mt-2 text-slate-600">Monitor issue flow, SLA escalations, and citizen feedback in real time.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => setViewMode('table')}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              viewMode === 'table' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Ticket Table
          </button>
          <button
            onClick={() => setViewMode('map')}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              viewMode === 'map' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Map View
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-red-700">{error}</div>
      )}

      <div className="grid gap-6 md:grid-cols-3 mb-8">
        <div className="rounded-3xl bg-white p-6 shadow-md border border-slate-200">
          <p className="text-sm uppercase tracking-[0.2em] text-slate-500">Total Issues</p>
          <p className="mt-4 text-4xl font-semibold text-slate-900">{stats.total}</p>
        </div>
        <div className="rounded-3xl bg-white p-6 shadow-md border border-slate-200">
          <p className="text-sm uppercase tracking-[0.2em] text-slate-500">Resolved</p>
          <p className="mt-4 text-4xl font-semibold text-emerald-700">{stats.resolved}</p>
        </div>
        <div className="rounded-3xl bg-white p-6 shadow-md border border-slate-200">
          <p className="text-sm uppercase tracking-[0.2em] text-slate-500">Escalations</p>
          <p className="mt-4 text-4xl font-semibold text-rose-700">{stats.escalated}</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2 mb-8">
        <div className="rounded-3xl bg-white p-6 shadow-md border border-slate-200">
          <p className="text-sm uppercase tracking-[0.2em] text-slate-500">Status Breakdown</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-3xl bg-slate-50 p-4">
              <p className="text-sm text-slate-500">Received</p>
              <p className="mt-3 text-3xl font-semibold text-slate-900">{stats.received}</p>
            </div>
            <div className="rounded-3xl bg-slate-50 p-4">
              <p className="text-sm text-slate-500">In Progress</p>
              <p className="mt-3 text-3xl font-semibold text-slate-900">{stats.inProgress}</p>
            </div>
          </div>
        </div>

        <div className="rounded-3xl bg-white p-6 shadow-md border border-slate-200">
          <p className="text-sm uppercase tracking-[0.2em] text-slate-500">Department Load</p>
          <div className="mt-6 space-y-3">
            {stats.byDepartment.length ? (
              stats.byDepartment.map((dept) => (
                <div key={dept._id} className="rounded-2xl bg-slate-50 p-4">
                  <div className="flex items-center justify-between gap-4">
                    <p className="font-medium text-slate-900">{dept._id}</p>
                    <span className="rounded-full bg-blue-100 px-3 py-1 text-sm text-blue-700">{dept.count}</span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-slate-500">No department data available.</p>
            )}
          </div>
        </div>
      </div>

      {/* Filters Panel */}
      <div className="rounded-3xl bg-white p-6 shadow-md border border-slate-200 mb-8">
        <h3 className="text-lg font-bold text-slate-900 mb-4">Filter Records</h3>
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Category</label>
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
            >
              <option value="">All Categories</option>
              <option value="Water">Water & Sanitation</option>
              <option value="Roads">Roads & Infrastructure</option>
              <option value="Electricity">Electricity</option>
              <option value="Garbage">Waste Management</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Urgency Level</label>
            <select
              value={filterUrgency}
              onChange={(e) => setFilterUrgency(e.target.value)}
              className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
            >
              <option value="">All Urgencies</option>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>
          <div className="flex items-end">
            {(filterCategory || filterUrgency) && (
              <button
                onClick={() => {
                  setFilterCategory('');
                  setFilterUrgency('');
                }}
                className="w-full py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold rounded-2xl transition"
              >
                Clear Filters
              </button>
            )}
          </div>
        </div>
      </div>

      {viewMode === 'map' ? (
        <div className="rounded-3xl overflow-hidden border border-slate-200 shadow-md mb-8">
          <div className="bg-slate-950 px-6 py-4 text-white">
            <h3 className="text-xl font-semibold">City Issue Map</h3>
            <p className="mt-1 text-sm text-slate-300">Color-coded markers show live issue status across the city.</p>
          </div>
          <MapContainer
            center={[17.6868, 83.2185]}
            zoom={12}
            scrollWheelZoom={false}
            className="h-[560px] w-full"
          >
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution="&copy; OpenStreetMap contributors"
            />
            {mapTickets.map((ticket) => (
              <CircleMarker
                key={ticket.trackingId}
                center={[ticket.latitude, ticket.longitude]}
                pathOptions={{ color: markerColor(ticket.status), fillOpacity: 0.7 }}
                radius={10}
              >
                <Popup>
                  <div className="space-y-1 text-sm">
                    <p className="font-semibold">{ticket.title}</p>
                    <p>{ticket.department}</p>
                    <p className="text-slate-600">{ticket.status}</p>
                    <p className="text-slate-500">{ticket.location}</p>
                  </div>
                </Popup>
              </CircleMarker>
            ))}
          </MapContainer>
        </div>
      ) : (
        <div className="rounded-3xl bg-white p-6 shadow-md border border-slate-200 overflow-x-auto mb-8">
          <div className="flex items-center justify-between mb-4 gap-4">
            <h3 className="text-xl font-semibold text-slate-900">All Tickets</h3>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-semibold text-slate-700">
              {filteredTickets.length} matching / {tickets.length} total
            </span>
          </div>
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-600 uppercase tracking-[0.16em]">
              <tr>
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Urgency</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Updated</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white text-slate-700">
              {filteredTickets.map((ticket) => (
                <tr key={ticket.trackingId} className="hover:bg-slate-50">
                  <td className="px-4 py-4 font-medium">{ticket.trackingId}</td>
                  <td className="px-4 py-4">{ticket.title}</td>
                  <td className="px-4 py-4">{ticket.department}</td>
                  <td className="px-4 py-4">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      ticket.urgency === 'High' ? 'bg-red-100 text-red-700' :
                      ticket.urgency === 'Medium' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-green-100 text-green-700'
                    }`}>
                      {ticket.urgency || 'Medium'}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusBadge(ticket.status)}`}>
                      {ticket.status}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-slate-500">{new Date(ticket.updatedAt).toLocaleString()}</td>
                  <td className="px-4 py-4 flex flex-wrap gap-2">
                    <button
                      onClick={() => setSelectedTicket(ticket)}
                      className="rounded-full bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                    >
                      View
                    </button>
                    {ticket.status === 'Received' && (
                      <button
                        onClick={() => handleStatusChange(ticket.trackingId, 'In Progress')}
                        className="rounded-full bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                      >
                        Start Progress
                      </button>
                    )}
                    {ticket.status === 'In Progress' && (
                      <button
                        onClick={() => handleStatusChange(ticket.trackingId, 'Resolved')}
                        className="rounded-full bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                      >
                        Mark Resolved
                      </button>
                    )}
                    {ticket.status === 'Escalated' && (
                      <span className="text-xs text-slate-500">Escalated</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <AnimatePresence>
        {selectedTicket && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
          >
            <div className="w-full max-w-3xl overflow-hidden rounded-[2rem] bg-white shadow-2xl">
              <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
                <div>
                  <p className="text-sm uppercase tracking-[0.3em] text-slate-500">Ticket details</p>
                  <h3 className="mt-2 text-2xl font-semibold text-slate-900">{selectedTicket.trackingId}</h3>
                </div>
                <button
                  onClick={() => setSelectedTicket(null)}
                  className="text-slate-500 transition hover:text-slate-900"
                >
                  Close
                </button>
              </div>
              <div className="space-y-6 p-6 text-slate-700">
                <div className="grid gap-6 lg:grid-cols-2">
                  <div className="rounded-3xl bg-slate-50 p-5">
                    <p className="text-sm uppercase tracking-[0.2em] text-slate-500">Issue</p>
                    <h4 className="mt-3 text-xl font-semibold text-slate-900">{selectedTicket.title}</h4>
                    <p className="mt-2 text-slate-600">{selectedTicket.location}</p>
                  </div>
                  <div className="rounded-3xl bg-slate-50 p-5">
                    <p className="text-sm uppercase tracking-[0.2em] text-slate-500">Status</p>
                    <span className={`mt-3 inline-flex rounded-full px-3 py-2 text-sm font-semibold ${statusBadge(selectedTicket.status)}`}>
                      {selectedTicket.status}
                    </span>
                    <div className="mt-4 space-y-2 text-sm text-slate-600">
                      <p><strong>Department:</strong> {selectedTicket.department}</p>
                      <p><strong>Urgency:</strong> {selectedTicket.urgency || 'Medium'}</p>
                      <p><strong>Location:</strong> {selectedTicket.location}</p>
                      <p><strong>Updated:</strong> {new Date(selectedTicket.updatedAt).toLocaleString()}</p>
                    </div>
                  </div>
                </div>
                <div className="grid gap-6 lg:grid-cols-2">
                  <div className="rounded-3xl bg-white p-5 shadow-sm border border-slate-200">
                    <p className="text-sm uppercase tracking-[0.2em] text-slate-500">Category</p>
                    <p className="mt-3 text-lg font-semibold text-slate-900">{selectedTicket.category}</p>
                  </div>
                  <div className="rounded-3xl bg-white p-5 shadow-sm border border-slate-200">
                    <p className="text-sm uppercase tracking-[0.2em] text-slate-500">Coordinates</p>
                    <p className="mt-3 text-lg font-semibold text-slate-900">
                      {selectedTicket.latitude?.toFixed(4)}, {selectedTicket.longitude?.toFixed(4)}
                    </p>
                  </div>
                </div>

                {selectedTicket.photoUrl && (
                  <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
                    <p className="text-sm uppercase tracking-[0.2em] text-slate-500">Photo evidence</p>
                    <img
                      src={getBackendUrl(selectedTicket.photoUrl)}
                      alt="Issue evidence"
                      className="mt-3 max-h-72 w-full rounded-2xl object-contain bg-slate-50 border border-slate-100"
                    />
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default AdminDashboard;