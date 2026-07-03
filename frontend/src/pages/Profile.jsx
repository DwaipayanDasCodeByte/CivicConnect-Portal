import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { io } from 'socket.io-client';
import { AuthContext } from '../context/AuthContext';
import { getProfile, updateProfile, changePassword, deleteAccount, getBackendUrl, getMyTickets } from '../services/api';

const socketUrl = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/api\/?$/, '');

// Fix for default markers in Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const markerColor = (status) => {
  if (status === 'Resolved') return '#16a34a';
  if (status === 'Escalated') return '#dc2626';
  if (status === 'In Progress') return '#d97706';
  return '#2563eb';
};

const Profile = () => {
  const navigate = useNavigate();
  const { user, updateUser, logout } = useContext(AuthContext);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    profilePic: null,
  });
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  
  // Dashboard & Tickets states
  const [activeTab, setActiveTab] = useState('dashboard');
  const [myTickets, setMyTickets] = useState([]);
  const [loadingTickets, setLoadingTickets] = useState(true);

  useEffect(() => {
    if (user) {
      fetchProfile();
      if (user.role !== 'Admin') {
        fetchMyTickets();
      }
    } else {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (user && user.role !== 'Admin') {
      const socket = io(socketUrl, { transports: ['websocket'] });

      socket.on('connect', () => {
        console.log('Connected to citizen socket');
      });

      socket.on('ticket-updated', ({ ticket }) => {
        setMyTickets((prev) =>
          prev.map((t) => (t.trackingId === ticket.trackingId ? { ...t, ...ticket } : t))
        );

        if (ticket.status === 'Resolved') {
          fetchProfile();
          toast.success(`🎉 Your reported issue "${ticket.title}" has been resolved! You earned 50 civic points!`);
        } else {
          toast.info(`🔔 Status updated: Issue "${ticket.title}" is now "${ticket.status}"`);
        }
      });

      return () => {
        socket.disconnect();
      };
    }
  }, [user]);

  const fetchMyTickets = async () => {
    try {
      setLoadingTickets(true);
      const data = await getMyTickets();
      setMyTickets(data);
    } catch (err) {
      console.error('Failed to load user tickets:', err.message);
    } finally {
      setLoadingTickets(false);
    }
  };

  const fetchProfile = async () => {
    if (!user) return;
    try {
      const data = await getProfile();
      setProfile(data);
      setFormData({
        name: data.name,
        email: data.email,
        profilePic: null,
      });
    } catch (error) {
      const status = error.response?.status;
      if (status === 401) {
        toast.error('Session expired. Please log in again.');
        logout();
        navigate('/login');
      } else {
        toast.error('Failed to load profile');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    setFormData(prev => ({ ...prev, profilePic: e.target.files[0] }));
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordData(prev => ({ ...prev, [name]: value }));
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setUpdating(true);

    const submitData = new FormData();
    submitData.append('name', formData.name);
    submitData.append('email', formData.email);
    if (formData.profilePic) {
      submitData.append('profilePic', formData.profilePic);
    }

    try {
      const updatedUser = await updateProfile(submitData);
      setProfile(updatedUser);
      updateUser(updatedUser); // Update context
      toast.success('Profile updated successfully');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setUpdating(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }

    setChangingPassword(true);

    try {
      await changePassword({
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      });
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
      toast.success('Password changed successfully');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to change password');
    } finally {
      setChangingPassword(false);
    }
  };

  const handleDeleteAccount = async () => {
    setDeleting(true);

    try {
      await deleteAccount();
      toast.success('Account deleted successfully');
      logout();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete account');
    } finally {
      setDeleting(false);
      setShowDeleteConfirm(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto py-10 px-4">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-slate-200 rounded w-1/4"></div>
          <div className="h-64 bg-slate-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      className="max-w-4xl mx-auto py-10 px-4"
    >
      {/* Page Header */}
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-slate-900">
          {profile?.role === 'Admin' ? 'Admin Profile' : 'Citizen Service Dashboard'}
        </h2>
        <p className="mt-2 text-slate-600">
          {profile?.role === 'Admin' 
            ? 'Manage your municipal admin account and settings.' 
            : 'Track your reported issues, earn civic badges, and check your contribution points.'}
        </p>
      </div>

      {/* Tab Controls (Only shown for Citizens) */}
      {profile?.role !== 'Admin' && (
        <div className="flex border-b border-slate-200 mb-8 gap-6">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`pb-4 text-base sm:text-lg font-bold border-b-2 transition-all ${
              activeTab === 'dashboard' ? 'border-royal text-royal' : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            My Civic Dashboard
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`pb-4 text-base sm:text-lg font-bold border-b-2 transition-all ${
              activeTab === 'settings' ? 'border-royal text-royal' : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            Account Settings
          </button>
        </div>
      )}

      {/* RENDER TAB CONTENTS */}
      {(profile?.role === 'Admin' || activeTab === 'settings') ? (
        // ACCOUNT SETTINGS TAB
        <div className="space-y-8">
          <div className="grid gap-8 lg:grid-cols-2">
            {/* Profile Information */}
            <div className="rounded-3xl bg-white p-8 shadow-xl border border-slate-200">
              <h3 className="text-2xl font-bold text-slate-900 mb-6">Profile Information</h3>

              <div className="mb-6 flex items-center gap-4">
                <div className="w-20 h-20 rounded-full bg-slate-200 overflow-hidden">
                  {profile?.profilePic ? (
                    <img
                      src={getBackendUrl(profile.profilePic)}
                      alt="Profile"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-400 text-2xl font-bold bg-slate-100">
                      {profile?.name?.charAt(0)?.toUpperCase()}
                    </div>
                  )}
                </div>
                <div>
                  <p className="font-semibold text-slate-900">{profile?.name}</p>
                  <p className="text-slate-600 text-sm">{profile?.email}</p>
                  <p className="text-xs text-slate-400 capitalize mt-0.5">{profile?.role}</p>
                </div>
              </div>

              <form onSubmit={handleUpdateProfile} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Name</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Email</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Profile Picture</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                  />
                  <p className="text-xs text-slate-500 mt-1">Max 5MB. JPG, PNG, GIF only.</p>
                </div>

                <button
                  type="submit"
                  disabled={updating}
                  className="w-full btn-primary"
                >
                  {updating ? 'Updating...' : 'Update Profile'}
                </button>
              </form>
            </div>

            {/* Password Change */}
            <div className="rounded-3xl bg-white p-8 shadow-xl border border-slate-200">
              <h3 className="text-2xl font-bold text-slate-900 mb-6">Change Password</h3>

              <form onSubmit={handleChangePassword} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Current Password</label>
                  <input
                    type="password"
                    name="currentPassword"
                    value={passwordData.currentPassword}
                    onChange={handlePasswordChange}
                    className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">New Password</label>
                  <input
                    type="password"
                    name="newPassword"
                    value={passwordData.newPassword}
                    onChange={handlePasswordChange}
                    className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Confirm New Password</label>
                  <input
                    type="password"
                    name="confirmPassword"
                    value={passwordData.confirmPassword}
                    onChange={handlePasswordChange}
                    className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={changingPassword}
                  className="w-full btn-primary"
                >
                  {changingPassword ? 'Changing...' : 'Change Password'}
                </button>
              </form>
            </div>
          </div>

          {/* Account Actions */}
          <div className="rounded-3xl bg-slate-50 p-8 border border-slate-200">
            <h3 className="text-2xl font-bold text-slate-900 mb-4">Account Actions</h3>
            <p className="text-slate-600 mb-6">Manage your account settings and session.</p>

            <button
              onClick={logout}
              className="bg-slate-600 text-white px-6 py-3 rounded-lg hover:bg-slate-700 transition-colors font-semibold"
            >
              Logout
            </button>
          </div>

          {/* Delete Account */}
          <div className="rounded-3xl bg-red-50 p-8 border border-red-200">
            <h3 className="text-2xl font-bold text-red-900 mb-4">Danger Zone</h3>
            <p className="text-red-700 mb-6">Once you delete your account, there is no going back. This action cannot be undone.</p>

            {!showDeleteConfirm ? (
              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 transition-colors font-semibold"
              >
                Delete Account
              </button>
            ) : (
              <div className="space-y-4">
                <p className="text-red-700 font-semibold">Are you sure you want to delete your account?</p>
                <div className="flex gap-4">
                  <button
                    onClick={handleDeleteAccount}
                    disabled={deleting}
                    className="bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 transition-colors font-semibold"
                  >
                    {deleting ? 'Deleting...' : 'Yes, Delete Account'}
                  </button>
                  <button
                    onClick={() => setShowDeleteConfirm(false)}
                    className="bg-slate-600 text-white px-6 py-3 rounded-lg hover:bg-slate-700 transition-colors font-semibold"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        // DASHBOARD TAB (CITIZEN EXCLUSIVE)
        <div className="space-y-8">
          {/* Stats & Badges Grid */}
          <div className="grid gap-6 md:grid-cols-2">
            {/* Points Summary & Transaction History */}
            <div className="rounded-3xl bg-white p-6 shadow-md border border-slate-200 flex flex-col min-h-[260px]">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-sm uppercase tracking-[0.2em] text-slate-500 font-semibold">My Civic Contribution</p>
                  <p className="mt-2 text-4xl font-extrabold text-royal">{profile?.points || 0} Points</p>
                </div>
                <div className="rounded-2xl bg-blue-50 p-3 text-royal">
                  <svg className="w-10 h-10" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                </div>
              </div>
              
              <h4 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-2 mb-2">Points Ledger</h4>
              <div className="flex-grow overflow-y-auto max-h-36 pr-1 divide-y divide-slate-100">
                {profile?.pointsHistory && profile.pointsHistory.length > 0 ? (
                  profile.pointsHistory.map((history, idx) => (
                    <div key={idx} className="py-2 flex items-center justify-between text-xs sm:text-sm">
                      <div className="text-slate-600 truncate max-w-[240px]">{history.reason}</div>
                      <div className="font-bold text-emerald-600">+{history.points} pts</div>
                    </div>
                  ))
                ) : (
                  <p className="text-slate-400 text-xs py-4 text-center">No reward transactions logged yet.</p>
                )}
              </div>
            </div>

            {/* Badges Grid */}
            <div className="rounded-3xl bg-white p-6 shadow-md border border-slate-200 flex flex-col min-h-[260px]">
              <p className="text-sm uppercase tracking-[0.2em] text-slate-500 font-semibold mb-4">Earned Badges</p>
              <div className="grid grid-cols-2 gap-4 overflow-y-auto max-h-56 pr-1 flex-grow">
                {profile?.badges && profile.badges.length > 0 ? (
                  profile.badges.map((badge, idx) => (
                    <div key={idx} className="bg-slate-50 border border-slate-100 rounded-2xl p-4 text-center flex flex-col items-center justify-center">
                      <div className="text-2xl mb-1">🏆</div>
                      <p className="font-bold text-xs text-slate-800">{badge.name}</p>
                      <p className="text-[10px] text-slate-500 mt-1 line-clamp-2" title={badge.description}>
                        {badge.description}
                      </p>
                    </div>
                  ))
                ) : (
                  <div className="col-span-2 text-center py-10">
                    <p className="text-slate-400 text-sm">No badges unlocked yet. Keep reporting verified issues to gain them!</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Interactive Map with User's Pins */}
          {myTickets.length > 0 && (
            <div className="rounded-3xl overflow-hidden border border-slate-200 shadow-md">
              <div className="bg-slate-900 px-6 py-4 text-white">
                <h3 className="text-lg font-bold">My Map of Civic Issues</h3>
                <p className="mt-0.5 text-xs text-slate-300">An interactive log showing pins where you dropped reported tickets.</p>
              </div>
              <div className="h-[320px] w-full z-10">
                <MapContainer
                  center={[myTickets[0].latitude || 17.6868, myTickets[0].longitude || 83.2185]}
                  zoom={12}
                  scrollWheelZoom={false}
                  className="h-full w-full"
                >
                  <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution="&copy; OpenStreetMap contributors"
                  />
                  {myTickets
                    .filter((t) => t.latitude && t.longitude)
                    .map((t) => (
                      <CircleMarker
                        key={t.trackingId}
                        center={[t.latitude, t.longitude]}
                        pathOptions={{ color: markerColor(t.status), fillOpacity: 0.7 }}
                        radius={10}
                      >
                        <Popup>
                          <div className="space-y-1 text-xs">
                            <p className="font-bold text-slate-900">{t.title}</p>
                            <p className="text-slate-600 font-semibold">{t.department}</p>
                            <p className="text-slate-500">Urgency: {t.urgency}</p>
                            <p className="text-slate-400 truncate">{t.location}</p>
                            <span className="inline-block rounded-full bg-slate-100 px-2 py-0.5 mt-1 font-bold">{t.status}</span>
                          </div>
                        </Popup>
                      </CircleMarker>
                    ))}
                </MapContainer>
              </div>
            </div>
          )}

          {/* User reported ticket listing */}
          <div className="rounded-3xl bg-white p-6 shadow-md border border-slate-200 overflow-x-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-slate-900">Issues Reported By Me</h3>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                {myTickets.length} Reported Issues
              </span>
            </div>

            {loadingTickets ? (
              <div className="py-8 text-center text-slate-500 animate-pulse">Loading reported tickets...</div>
            ) : myTickets.length === 0 ? (
              <div className="py-12 text-center text-slate-500 space-y-4">
                <p className="text-sm">You haven't reported any civic issues yet. Make your first ticket now!</p>
                <a href="/report" className="btn-primary inline-block">Report an Issue</a>
              </div>
            ) : (
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-slate-600 uppercase tracking-[0.16em]">
                  <tr>
                    <th className="px-4 py-3">Tracking ID</th>
                    <th className="px-4 py-3">Issue details</th>
                    <th className="px-4 py-3">Urgency</th>
                    <th className="px-4 py-3">Department</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Last Updated</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white text-slate-700">
                  {myTickets.map((t) => (
                    <tr key={t.trackingId} className="hover:bg-slate-50">
                      <td className="px-4 py-4 font-semibold text-royal">
                        <a href={`/track?id=${t.trackingId}`} className="hover:underline hover:text-blue-800">
                          {t.trackingId}
                        </a>
                      </td>
                      <td className="px-4 py-4">
                        <div>
                          <p className="font-bold text-slate-800">{t.title}</p>
                          <p className="text-xs text-slate-400 mt-1 max-w-[200px] truncate" title={t.location}>
                            {t.location}
                          </p>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          t.urgency === 'High' ? 'bg-red-100 text-red-700' :
                          t.urgency === 'Medium' ? 'bg-yellow-100 text-yellow-700' :
                          'bg-green-100 text-green-700'
                        }`}>
                          {t.urgency}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-slate-500">{t.department}</td>
                      <td className="px-4 py-4">
                        <span className={`rounded-full px-3 py-1 text-xs font-semibold border ${
                          t.status === 'Resolved' ? 'bg-emerald-100 text-emerald-800 border-emerald-200' :
                          t.status === 'Escalated' ? 'bg-rose-100 text-rose-800 border-rose-200' :
                          t.status === 'In Progress' ? 'bg-amber-100 text-amber-900 border-amber-200' :
                          'bg-red-100 text-red-800 border-red-200'
                        }`}>
                          {t.status}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-slate-400 text-xs">
                        {new Date(t.updatedAt).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default Profile;