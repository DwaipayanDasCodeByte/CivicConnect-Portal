import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { trackTicket, getBackendUrl } from '../services/api';

// Fix for default markers in Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const statusBadge = (status) => {
  if (status === 'Resolved') return 'bg-emerald-100 text-emerald-800 border border-emerald-200';
  if (status === 'Escalated') return 'bg-rose-100 text-rose-800 border border-rose-200';
  if (status === 'In Progress') return 'bg-amber-100 text-amber-900 border border-amber-200';
  return 'bg-red-100 text-red-800 border border-red-200'; // Received / Pending
};

const markerColor = (status) => {
  if (status === 'Resolved') return '#16a34a';
  if (status === 'Escalated') return '#dc2626';
  if (status === 'In Progress') return '#d97706';
  return '#2563eb';
};

const TrackTicket = () => {
  const [trackingId, setTrackingId] = useState('');
  const [ticketData, setTicketData] = useState(null);
  const [status, setStatus] = useState({ loading: false, error: null });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    if (id) {
      setTrackingId(id);
      searchTicket(id);
    }
  }, []);

  const searchTicket = async (idToSearch) => {
    if (!idToSearch) return;
    setStatus({ loading: true, error: null });
    setTicketData(null);

    try {
      const response = await trackTicket(idToSearch.trim());
      setTicketData(response);
      setStatus({ loading: false, error: null });
    } catch (err) {
      setStatus({ loading: false, error: 'Ticket not found. Please check your ID.' });
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    searchTicket(trackingId);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      className="max-w-4xl mx-auto py-10 px-4"
    >
      <div className="rounded-3xl bg-white p-8 shadow-xl border border-slate-200">
        <h2 className="text-3xl font-bold text-slate-900 mb-4">Track Your Issue</h2>
        <p className="text-slate-600 mb-8">
          Enter the ticket ID you received when you submitted your report. You will see the status, assigned department, and escalation details.
        </p>

        <form onSubmit={handleSearch} className="grid gap-4 md:grid-cols-[1fr_auto] mb-6">
          <input
            type="text"
            value={trackingId}
            onChange={(e) => setTrackingId(e.target.value)}
            placeholder="Enter your Tracking ID"
            className="rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
          />
          <button
            type="submit"
            disabled={status.loading}
            className="btn-primary w-full md:w-auto"
          >
            {status.loading ? 'Searching...' : 'Track Ticket'}
          </button>
        </form>

        {status.error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-red-700">
            {status.error}
          </div>
        )}

        {ticketData && (
          <div className="mt-6 space-y-6">
            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6 shadow-sm">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Tracking ID</p>
                  <h3 className="mt-2 text-2xl font-semibold text-slate-900">{ticketData.trackingId}</h3>
                </div>
                <div className="text-right">
                  <p className="text-sm text-slate-500">Department</p>
                  <p className="mt-2 text-lg font-semibold text-slate-900">{ticketData.department}</p>
                </div>
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Issue</p>
                <h4 className="mt-2 text-xl font-semibold text-slate-900">{ticketData.title}</h4>
                <p className="mt-3 text-slate-600">{ticketData.description}</p>
                <div className="mt-4 text-sm text-slate-500">
                  <p><strong>Category:</strong> {ticketData.category}</p>
                  <p className="mt-2"><strong>Location:</strong> {ticketData.location}</p>
                </div>
              </div>

              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Status</p>
                <span className={`inline-flex rounded-full px-3 py-1 text-sm font-semibold ${
                  ticketData.status === 'Resolved' ? 'bg-green-100 text-green-700' :
                  ticketData.status === 'Escalated' ? 'bg-red-100 text-red-700' :
                  ticketData.status === 'In Progress' ? 'bg-yellow-100 text-yellow-700' :
                  'bg-blue-100 text-blue-700'
                }`}>
                  {ticketData.status}
                </span>

                <div className="mt-6 space-y-3 text-slate-600">
                  <p><strong>Last updated:</strong> {new Date(ticketData.updatedAt).toLocaleString()}</p>
                  <p><strong>SLA deadline:</strong> {ticketData.slaDeadline ? new Date(ticketData.slaDeadline).toLocaleString() : 'N/A'}</p>
                </div>

                {ticketData.isEscalated && (
                  <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    ⚠️ This ticket has exceeded its SLA and has been escalated to a higher authority.
                  </div>
                )}
              </div>
            </div>

            {ticketData.latitude && ticketData.longitude && (
              <div className="rounded-3xl overflow-hidden border border-slate-200 shadow-sm">
                <div className="bg-slate-900 px-6 py-4 text-white">
                  <p className="text-sm uppercase tracking-[0.24em] text-slate-300">Geographic Location</p>
                </div>
                <div className="h-[300px] w-full">
                  <MapContainer
                    center={[ticketData.latitude, ticketData.longitude]}
                    zoom={15}
                    scrollWheelZoom={false}
                    className="h-full w-full"
                  >
                    <TileLayer
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      attribution="&copy; OpenStreetMap contributors"
                    />
                    <CircleMarker
                      center={[ticketData.latitude, ticketData.longitude]}
                      pathOptions={{ color: markerColor(ticketData.status), fillOpacity: 0.7 }}
                      radius={12}
                    >
                      <Popup>
                        <div className="space-y-1 text-sm">
                          <p className="font-semibold">{ticketData.title}</p>
                          <p className="text-slate-600">{ticketData.status}</p>
                          <p className="text-slate-500">{ticketData.location}</p>
                        </div>
                      </Popup>
                    </CircleMarker>
                  </MapContainer>
                </div>
              </div>
            )}

            {ticketData.photoUrl && (
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Photo evidence</p>
                <img
                  src={getBackendUrl(ticketData.photoUrl)}
                  alt="Issue evidence"
                  className="mt-4 w-full rounded-2xl object-cover"
                />
              </div>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default TrackTicket;