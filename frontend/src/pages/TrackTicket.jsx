import React, { useState } from 'react';
import { trackTicket } from '../services/api';

const TrackTicket = () => {
  const [trackingId, setTrackingId] = useState('');
  const [ticketData, setTicketData] = useState(null);
  const [status, setStatus] = useState({ loading: false, error: null });

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!trackingId.trim()) return;

    setStatus({ loading: true, error: null });
    setTicketData(null);

    try {
      const response = await trackTicket(trackingId);
      setTicketData(response);
      setStatus({ loading: false, error: null });
    } catch (err) {
      setStatus({ loading: false, error: 'Ticket not found. Please check your ID.' });
    }
  };

  return (
    <div className="max-w-xl mx-auto bg-white p-8 rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Track Your Issue</h2>

      <form onSubmit={handleSearch} className="flex gap-4 mb-8">
        <input
          type="text"
          value={trackingId}
          onChange={(e) => setTrackingId(e.target.value)}
          placeholder="Enter your Tracking ID"
          className="flex-1 rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
        />
        <button
          type="submit"
          disabled={status.loading}
          className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
        >
          {status.loading ? 'Searching...' : 'Track'}
        </button>
      </form>

      {status.error && (
        <div className="p-4 bg-red-100 text-red-700 rounded-md">{status.error}</div>
      )}

      {ticketData && (
        <div className="border border-gray-200 rounded-lg p-6 bg-gray-50">
          <h3 className="text-xl font-semibold mb-2">{ticketData.title}</h3>
          <p className="text-gray-600 mb-4"><strong>Category:</strong> {ticketData.category}</p>
          
          <div className="relative pt-4">
            <div className="flex mb-2 items-center justify-between">
              <div>
                <span className={`text-xs font-semibold inline-block py-1 px-2 uppercase rounded-full ${
                  ticketData.status === 'Resolved' ? 'text-green-600 bg-green-200' : 
                  ticketData.status === 'In Progress' ? 'text-yellow-600 bg-yellow-200' : 
                  'text-blue-600 bg-blue-200'
                }`}>
                  {ticketData.status}
                </span>
              </div>
              <div className="text-right">
                <span className="text-xs font-semibold inline-block text-gray-600">
                  Last Updated: {new Date(ticketData.updatedAt).toLocaleDateString()}
                </span>
              </div>
            </div>
            {ticketData.isEscalated && (
              <div className="mt-4 p-2 bg-red-50 border border-red-200 text-red-600 text-sm rounded">
                ⚠️ This ticket has breached SLA and has been escalated to higher authorities.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default TrackTicket;