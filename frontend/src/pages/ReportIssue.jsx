import React, { useState } from 'react';
import { reportIssue } from '../services/api';

const ReportIssue = () => {
  const [formData, setFormData] = useState({
    title: '',
    category: '',
    description: '',
    location: '',
  });
  const [status, setStatus] = useState({ loading: false, error: null, successId: null });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ loading: true, error: null, successId: null });
    
    try {
      const response = await reportIssue(formData);
      // Assuming the backend returns the newly created ticket ID
      setStatus({ loading: false, error: null, successId: response.trackingId });
      setFormData({ title: '', category: '', description: '', location: '' }); // Reset form
    } catch (err) {
      setStatus({ loading: false, error: 'Failed to submit issue. Please try again.', successId: null });
    }
  };

  return (
    <div className="max-w-2xl mx-auto bg-white p-8 rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Report a Civic Issue</h2>
      
      {status.successId && (
        <div className="mb-6 p-4 bg-green-100 text-green-700 rounded-md">
          Issue reported successfully! Your Tracking ID is: <strong>{status.successId}</strong>
        </div>
      )}

      {status.error && (
        <div className="mb-6 p-4 bg-red-100 text-red-700 rounded-md">
          {status.error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Issue Title</label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            required
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            placeholder="e.g., Broken Streetlight on Main St"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Category</label>
          <select
            name="category"
            value={formData.category}
            onChange={handleChange}
            required
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          >
            <option value="" disabled>Select a category...</option>
            <option value="Electricity">Electricity & Lighting</option>
            <option value="Water">Water & Sewage</option>
            <option value="Roads">Roads & Public Works</option>
            <option value="Sanitation">Sanitation & Garbage</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Location Details</label>
          <input
            type="text"
            name="location"
            value={formData.location}
            onChange={handleChange}
            required
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            placeholder="e.g., Landmark, Street Name, Pincode"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Description</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            required
            rows={4}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            placeholder="Please provide any additional details..."
          />
        </div>

        <button
          type="submit"
          disabled={status.loading}
          className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
        >
          {status.loading ? 'Submitting...' : 'Submit Issue'}
        </button>
      </form>
    </div>
  );
};

export default ReportIssue;