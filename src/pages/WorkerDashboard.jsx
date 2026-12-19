import React, { useEffect, useState } from 'react';
import {
  Briefcase,
  CheckCircle2,
  Clock,
  Phone,
  Mail,
  MapPin,
  RefreshCw,
  Calendar,
  History,
  Check,
  X,
  User,
  FileText,
  Bell,
} from 'lucide-react';
import { apiService } from '../services/api';
import { registerForNotifications } from '../utils/notifications.js';

const STATUS_BADGE = {
  Requested: 'bg-blue-50 text-blue-700',
  Completed: 'bg-emerald-50 text-emerald-700',
  Cancelled: 'bg-red-50 text-red-700',
};

export default function WorkerDashboard({ user }) {
  const [profile, setProfile] = useState(user);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [notifStatus, setNotifStatus] = useState('idle'); // 'idle' | 'enabled' | 'denied'

  const loadProfile = async () => {
    try {
      if (apiService.getWorkerProfile) {
        const fresh = await apiService.getWorkerProfile();
        if (fresh) {
          setProfile(fresh);
          const saved = localStorage.getItem('user');
          if (saved) {
            try {
              const parsed = JSON.parse(saved);
              localStorage.setItem(
                'user',
                JSON.stringify({ ...parsed, ...fresh })
              );
            } catch {
              localStorage.setItem('user', JSON.stringify(fresh));
            }
          }
        }
      }
    } catch {
      // Ignore silently if /worker/me endpoint isn't configured yet
    }
  };

  const loadBookings = async () => {
    setLoading(true);
    setError('');
    try {
      const [data] = await Promise.all([
        apiService.getWorkerBookings(),
        loadProfile(),
      ]);
      setBookings(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Failed to load bookings.');
    } finally {
      setLoading(false);
    }
  };

  // Register FCM token and save it to backend via callback
  const setupNotifications = async () => {
    try {
      if (typeof window === 'undefined' || !('Notification' in window)) return;

      if (Notification.permission === 'denied') {
        setNotifStatus('denied');
        return;
      }

      if (typeof registerForNotifications === 'function') {
        await registerForNotifications(async (token) => {
          try {
            await apiService.saveFcmToken(token, 'worker');
            console.log('Worker FCM token DB mein save ho gaya!');
            setNotifStatus('enabled');
          } catch (err) {
            console.error('Worker FCM token DB save failed:', err);
          }
        });
      }
    } catch (err) {
      console.error('FCM registration failed:', err);
    }
  };

  useEffect(() => {
    if (user) {
      setProfile((prev) => (prev?._id === user._id ? prev : user));
    }
    loadBookings();
    setupNotifications();
  }, [user?._id]);

  const handleStatusChange = async (bookingId, status) => {
    setActionId(bookingId);
    setError('');
    setMessage('');
    try {
      await apiService.updateBookingStatus(bookingId, status);
      setBookings((prev) =>
        prev.map((b) => (b._id === bookingId ? { ...b, status } : b))
      );
      setMessage(`Booking marked as ${status}.`);
    } catch (err) {
      setError(err.message || 'Failed to update booking status.');
    } finally {
      setActionId(null);
    }
  };

  const getInitials = (name = '') =>
    name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((n) => n[0].toUpperCase())
      .join('') || 'WK';

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      {/* Worker Profile Hero Card */}
      <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 p-6 text-white shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-lg font-bold text-blue-200 ring-1 ring-white/20">
              {getInitials(profile?.name)}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-bold sm:text-2xl">{profile?.name}</h1>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    profile?.approved
                      ? 'bg-emerald-500/20 text-emerald-200 ring-1 ring-emerald-400/30'
                      : 'bg-amber-500/20 text-amber-200 ring-1 ring-amber-400/30'
                  }`}
                >
                  {profile?.approved ? (
                    <>
                      <CheckCircle2 className="h-3 w-3" /> Verified &amp; Live
                    </>
                  ) : (
                    <>
                      <Clock className="h-3 w-3" /> Pending Admin Approval
                    </>
                  )}
                </span>
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-300">
                <span className="inline-flex items-center gap-1">
                  <Mail className="h-3 w-3" /> {profile?.email}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Phone className="h-3 w-3" /> {profile?.mobile}
                </span>
                {profile?.address && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3 w-3" /> {profile.address}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {notifStatus !== 'enabled' && (
              <button
                onClick={setupNotifications}
                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300/30 bg-amber-500/20 px-3 py-2 text-xs font-semibold text-amber-100 transition hover:bg-amber-500/30"
              >
                <Bell className="h-3.5 w-3.5" />
                {notifStatus === 'denied' ? 'Alerts Blocked' : 'Enable Alerts'}
              </button>
            )}
            <button
              onClick={loadBookings}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/20 disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="mt-6 grid grid-cols-3 gap-3">
          <div className="rounded-2xl bg-white/10 px-4 py-3 backdrop-blur-sm">
            <p className="text-[11px] font-medium text-blue-200">Total Requests</p>
            <p className="mt-0.5 text-xl font-bold">{bookings.length}</p>
          </div>
          <div className="rounded-2xl bg-white/10 px-4 py-3 backdrop-blur-sm">
            <p className="text-[11px] font-medium text-blue-200">Experience</p>
            <p className="mt-0.5 text-xl font-bold">{profile?.experience || 'N/A'}</p>
          </div>
          <div className="rounded-2xl bg-white/10 px-4 py-3 backdrop-blur-sm">
            <p className="text-[11px] font-medium text-blue-200">Skills</p>
            <p className="mt-0.5 text-xl font-bold">{(profile?.skills || []).length}</p>
          </div>
        </div>
      </div>

      {/* Approval Banner */}
      {!profile?.approved && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs font-medium text-amber-800">
          Your account is pending Admin approval. Once approved, your profile will be visible to users.
        </div>
      )}

      {/* Alerts */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
          {error}
        </div>
      )}
      {message && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-700">
          {message}
        </div>
      )}

      {/* Skills Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
          <Briefcase className="h-5 w-5 text-blue-600" />
          Your Registered Skills
        </h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {(profile?.skills || []).map((skill) => (
            <span
              key={skill}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700"
            >
              {skill}
            </span>
          ))}
        </div>
        {profile?.bio && <p className="mt-3 text-xs text-slate-600">{profile.bio}</p>}
      </div>

      {/* Incoming Bookings with Full User Details */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
          <History className="h-5 w-5 text-blue-600" />
          Bookings for You ({bookings.length})
        </h2>
        <p className="mt-0.5 text-xs text-slate-500">
          Full user details (name, mobile, address, and problem note) appear here.
        </p>

        <div className="mt-4 space-y-3">
          {loading ? (
            <p className="py-10 text-center text-sm text-slate-500">
              Loading bookings...
            </p>
          ) : bookings.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 py-10 text-center">
              <p className="text-sm font-medium text-slate-700">No bookings yet</p>
              <p className="mt-1 text-xs text-slate-500">
                When users book your service, their details will appear here.
              </p>
            </div>
          ) : (
            bookings.map((b, idx) => {
              const status = b.status || 'Requested';
              const isBusy = actionId === b._id;
              return (
                <div
                  key={b._id || b.id || idx}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 text-xs md:flex-row md:items-start"
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-slate-900">{b.service}</span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                          STATUS_BADGE[status] || STATUS_BADGE.Requested
                        }`}
                      >
                        {status}
                      </span>
                      <span className="inline-flex items-center gap-1 text-slate-500">
                        <Calendar className="h-3 w-3" /> {b.date}
                      </span>
                    </div>

                    {/* Full User Details */}
                    <div className="space-y-1 text-slate-700">
                      <p className="flex items-center gap-1.5 font-semibold">
                        <User className="h-3.5 w-3.5 text-blue-600" />
                        {b.userName || 'User'}
                      </p>
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-slate-600">
                        {b.userMobile && (
                          <span className="inline-flex items-center gap-1 font-medium text-slate-800">
                            <Phone className="h-3.5 w-3.5 text-emerald-600" /> {b.userMobile}
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1">
                          <Mail className="h-3.5 w-3.5 text-slate-400" /> {b.userEmail}
                        </span>
                      </div>
                      {b.userAddress && (
                        <p className="flex items-start gap-1.5 text-slate-700">
                          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-500" />
                          <span>{b.userAddress}</span>
                        </p>
                      )}
                      {b.problemNote && (
                        <p className="flex items-start gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-slate-700">
                          <FileText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-500" />
                          <span>{b.problemNote}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex shrink-0 flex-wrap gap-2">
                    {b.userMobile && (
                      <a
                        href={`tel:${b.userMobile}`}
                        className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-[11px] font-semibold text-white transition hover:bg-blue-700"
                      >
                        <Phone className="h-3.5 w-3.5" /> Call User
                      </a>
                    )}
                    {status === 'Requested' && (
                      <>
                        <button
                          disabled={isBusy}
                          onClick={() => handleStatusChange(b._id, 'Completed')}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-[11px] font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                        >
                          <Check className="h-3.5 w-3.5" />
                          {isBusy ? 'Saving...' : 'Complete'}
                        </button>
                        <button
                          disabled={isBusy}
                          onClick={() => handleStatusChange(b._id, 'Cancelled')}
                          className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-3 py-1.5 text-[11px] font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
                        >
                          <X className="h-3.5 w-3.5" />
                          {isBusy ? 'Saving...' : 'Cancel'}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}