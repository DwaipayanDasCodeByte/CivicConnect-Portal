import React, { useState, useCallback, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useDropzone } from 'react-dropzone';
import { toast } from 'sonner';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { reportIssue } from '../services/api';

// Fix for default markers in Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const LocationMarker = ({ position, setPosition }) => {
  useMapEvents({
    click(e) {
      setPosition(e.latlng);
    },
  });

  return position === null ? null : (
    <Marker position={position}></Marker>
  );
};

const categories = [
  { value: 'Water', label: 'Water & Sanitation' },
  { value: 'Roads', label: 'Roads & Infrastructure' },
  { value: 'Electricity', label: 'Electricity' },
  { value: 'Garbage', label: 'Waste Management' },
];

const ReportIssue = () => {
  const [formData, setFormData] = useState({
    title: '',
    category: '',
    location: '',
    description: '',
    photo: null,
    latitude: '',
    longitude: '',
    urgency: 'Medium',
  });
  const [position, setPosition] = useState(null);
  const [geocoding, setGeocoding] = useState(false);

  useEffect(() => {
    if (position) {
      setFormData((prev) => ({
        ...prev,
        latitude: position.lat.toFixed(6),
        longitude: position.lng.toFixed(6),
      }));

      setGeocoding(true);
      fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${position.lat}&lon=${position.lng}`)
        .then((res) => res.json())
        .then((data) => {
          if (data && data.display_name) {
            setFormData((prev) => ({ ...prev, location: data.display_name }));
          }
        })
        .catch((err) => console.error('Geocoding error:', err))
        .finally(() => setGeocoding(false));
    }
  }, [position]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(null);
  const [error, setError] = useState(null);

  const onDrop = useCallback((acceptedFiles) => {
    if (acceptedFiles.length > 0) {
      setFormData((prev) => ({ ...prev, photo: acceptedFiles[0] }));
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [] },
    maxFiles: 1,
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    const submitData = new FormData();
    submitData.append('title', formData.title);
    submitData.append('category', formData.category);
    submitData.append('location', formData.location);
    submitData.append('description', formData.description);
    submitData.append('urgency', formData.urgency);
    if (formData.latitude) {
      submitData.append('latitude', formData.latitude);
    }
    if (formData.longitude) {
      submitData.append('longitude', formData.longitude);
    }
    if (formData.photo) {
      submitData.append('photo', formData.photo);
    }

    try {
      const response = await reportIssue(submitData);
      setSuccess(`Your report has been submitted. Tracking ID: ${response.ticket.trackingId}`);
      toast.success('Issue submitted successfully. Tracking ID: ' + response.ticket.trackingId);
      setFormData({ title: '', category: '', location: '', description: '', photo: null, latitude: '', longitude: '', urgency: 'Medium' });
      setPosition(null);
      e.target.reset();
    } catch (err) {
      const message = err.response?.data?.message || 'Something went wrong. Please try again.';
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      className="max-w-6xl mx-auto py-10 px-4"
    >
      <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr]">
        <section className="space-y-6">
          <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-blue-900 to-royal p-10 text-white shadow-2xl">
            <p className="text-sm uppercase tracking-[0.35em] text-blue-200">Citizen Service Portal</p>
            <h1 className="mt-4 text-4xl font-bold leading-tight">Report any civic issue in one place.</h1>
            <p className="mt-4 max-w-xl text-slate-200 text-lg leading-8">
              A single, professional portal where citizens can submit complaints without needing to know the responsible department. The system routes issues automatically and gives every report a tracking ID.
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl bg-white/10 p-5">
                <h3 className="font-semibold">No department tagging</h3>
                <p className="mt-2 text-sm text-slate-200">Choose your issue and our routing engine forwards it correctly.</p>
              </div>
              <div className="rounded-2xl bg-white/10 p-5">
                <h3 className="font-semibold">Instant tracking</h3>
                <p className="mt-2 text-sm text-slate-200">Receive a unique ticket ID and monitor progress.</p>
              </div>
            </div>
          </div>

          <div className="rounded-3xl bg-white p-8 shadow-xl border border-slate-200">
            <h2 className="text-3xl font-bold text-slate-900">Submit an issue</h2>
            <p className="mt-2 text-slate-500">Fill the form below and our team will start the resolution workflow immediately.</p>

            {success && (
              <div className="mt-6 rounded-2xl border border-green-200 bg-green-50 p-4 text-green-700">
                {success}
              </div>
            )}
            {error && (
              <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <div>
                <label className="block text-sm font-semibold text-slate-700">Issue Title</label>
                <input
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  required
                  className="mt-2 w-full rounded-2xl border border-slate-300 px-4 py-3 text-slate-900 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                  placeholder="e.g. Pothole on Main Avenue"
                />
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                <div>
                  <label className="block text-sm font-semibold text-slate-700">Category</label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    required
                    className="mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                  >
                    <option value="">Select a category</option>
                    {categories.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700">Urgency Level</label>
                  <select
                    name="urgency"
                    value={formData.urgency}
                    onChange={handleChange}
                    required
                    className="mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700">Location</label>
                  <input
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    required
                    className="mt-2 w-full rounded-2xl border border-slate-300 px-4 py-3 text-slate-900 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                    placeholder="Landmark, street, sector"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700">Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows="5"
                  required
                  className="mt-2 w-full rounded-2xl border border-slate-300 px-4 py-3 text-slate-900 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                  placeholder="Please describe the issue with as much detail as possible."
                />
              </div>

              <div
                {...getRootProps()}
                className={`rounded-2xl border-2 border-dashed p-6 text-center transition ${
                  isDragActive ? 'border-blue-500 bg-blue-50' : 'border-slate-300 bg-slate-50'
                }`}
              >
                <input {...getInputProps()} />
                <p className="text-sm font-semibold text-slate-700">Drag & drop a photo here, or click to browse</p>
                <p className="mt-2 text-sm text-slate-500">A clear image helps us resolve issues faster.</p>
                {formData.photo && (
                  <div className="mt-4 rounded-2xl bg-white p-4 text-left shadow-sm">
                    <p className="text-sm font-medium text-slate-800">Selected file:</p>
                    <p className="mt-1 text-sm text-slate-600">{formData.photo.name}</p>
                  </div>
                )}
              </div>

              <motion.button
                type="submit"
                disabled={loading}
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.98 }}
                className={`btn-primary w-full text-lg ${loading ? 'cursor-wait opacity-80' : ''}`}
              >
                {loading ? 'Submitting issue...' : 'Submit Issue'}
              </motion.button>
            </form>
          </div>
        </section>

        <section className="space-y-6">
          <div className="rounded-3xl bg-white p-8 shadow-xl border border-slate-200 sticky top-24">
            <h3 className="text-xl font-bold text-slate-900 mb-2">Drop a Pin on the Map</h3>
            <p className="text-sm text-slate-500 mb-4">
              Click anywhere on the map to pinpoint the exact location of the issue. The coordinates and address will populate automatically.
            </p>
            <div className="h-[400px] w-full rounded-2xl overflow-hidden border border-slate-200 z-10">
              <MapContainer
                center={[17.6868, 83.2185]}
                zoom={12}
                scrollWheelZoom={false}
                className="h-full w-full"
              >
                <TileLayer
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                />
                <LocationMarker position={position} setPosition={setPosition} />
              </MapContainer>
            </div>
            {formData.latitude && formData.longitude && (
              <div className="mt-4 rounded-2xl bg-slate-50 p-4 border border-slate-100 text-sm space-y-1">
                <p className="text-slate-500 font-semibold uppercase tracking-wider text-xs">Selected Coordinates</p>
                <p className="text-slate-800 font-medium">Latitude: {formData.latitude}</p>
                <p className="text-slate-800 font-medium">Longitude: {formData.longitude}</p>
                {geocoding && <p className="text-blue-600 animate-pulse text-xs mt-1">Finding address via Nominatim...</p>}
              </div>
            )}
          </div>
        </section>
      </div>
    </motion.div>
  );
};

export default ReportIssue;