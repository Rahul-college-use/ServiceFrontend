import React, { useEffect, useState } from 'react';
import {
  Phone,
  MessageCircle,
  Mail,
  User,
  History,
  Search,
  MapPin,
  Briefcase,
  CheckCircle2,
  Wrench,
  RefreshCw,
  X,
  AlertTriangle,
  Headphones,
} from 'lucide-react';
import { apiService } from '../services/api';
import { registerForNotifications } from '../utils/notifications'; // Apna exact file path check karein

const HELPLINE_NUMBER = '1800-123-4567'; // Yahan apna asli helpline number daalein

export default function UserDashboard({ user, services }) {
  const [selectedService, setSelectedService] = useState('All');
  const [search, setSearch] = useState('');
  const [workers, setWorkers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  // Booking Form Modal state
  const [bookingWorker, setBookingWorker] = useState(null);
  const [bookingForm, setBookingForm] = useState({
    userName: user.name || '',
    userMobile: user.mobile || '',
    userAddress: user.address || '',
    problemNote: '',
  });
  const [submitting, setSubmitting] = useState(false);

  // Complaint Form state
  const [complaint, setComplaint] = useState({ subject: '', message: '' });
  const [sendingComplaint, setSendingComplaint] = useState(false);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [workersData, bookingsData] = await Promise.all([
        apiService.getWorkers(true),
        apiService.getUserBookings().catch(() => []),
      ]);
      setWorkers(Array.isArray(workersData) ? workersData : []);
      setBookings(Array.isArray(bookingsData) ? bookingsData : []);
    } catch (err) {
      setError(err.message || 'Data load karne me samasya aayi.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();

    // FCM Token generate karke Backend par save karein
    if (user?.email) {
      registerForNotifications((token) => {
        apiService
          .saveFcmToken(token, 'user')
          .then(() => console.log('User FCM token DB mein save ho gaya!'))
          .catch((err) => console.error('User FCM token save failed:', err));
      });
    }
  }, [user.email]);

  const activeBookings = bookings.filter((b) => (b.status || 'Requested') === 'Requested');
  const historyBookings = bookings.filter((b) => (b.status || 'Requested') !== 'Requested');
  const limitReached = activeBookings.length >= 2;

  const filteredWorkers = workers.filter((w) => {
    const matchesService =
      selectedService === 'All' || (w.skills || []).includes(selectedService);
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      w.name?.toLowerCase().includes(q) ||
      w.address?.toLowerCase().includes(q) ||
      (w.skills || []).some((s) => s.toLowerCase().includes(q));
    return matchesService && matchesSearch;
  });

  const handleConfirmBooking = async (e) => {
    e.preventDefault();
    if (!bookingWorker) return;
    setSubmitting(true);
    setError('');
    setMessage('');
    try {
      const bk = await apiService.createBooking({
        userName: bookingForm.userName,
        userEmail: user.email,
        userMobile: bookingForm.userMobile,
        userAddress: bookingForm.userAddress,
        problemNote: bookingForm.problemNote,
        service:
          selectedService === 'All'
            ? bookingWorker.skills?.[0] || 'General'
            : selectedService,
        workerName: bookingWorker.name,
        workerMobile: bookingWorker.mobile,
      });
      setBookings((prev) => [bk, ...prev]);
      setMessage(`${bookingWorker.name} ko aapki booking request bhej di gayi hai!`);
      setBookingWorker(null);
      setBookingForm((prev) => ({ ...prev, problemNote: '' }));
    } catch (err) {
      setError(err.message || 'Booking karne me samasya aayi.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelBooking = async (id) => {
    setError('');
    setMessage('');
    try {
      await apiService.cancelBooking(id);
      setBookings((prev) =>
        prev.map((b) => (b._id === id ? { ...b, status: 'Cancelled' } : b))
      );
      setMessage('Booking cancel ho gayi.');
    } catch (err) {
      setError(err.message || 'Booking cancel karne me samasya aayi.');
    }
  };

  const handleComplaintSubmit = async (e) => {
    e.preventDefault();
    if (!complaint.subject.trim() || !complaint.message.trim()) return;
    setSendingComplaint(true);
    setError('');
    setMessage('');
    try {
      await apiService.createComplaint({
        userName: user.name,
        userEmail: user.email,
        userMobile: user.mobile,
        subject: complaint.subject,
        message: complaint.message,
      });
      setComplaint({ subject: '', message: '' });
      setMessage('Aapki complaint Admin ko bhej di gayi hai.');
    } catch (err) {
      setError(err.message || 'Complaint bhejne me samasya aayi.');
    } finally {
      setSendingComplaint(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      {/* Header */}
      <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 p-6 text-white shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-lg font-bold text-blue-200">
              <User className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold sm:text-2xl">{user.name}</h1>
              <p className="text-xs text-slate-300">
                {user.email} • {user.mobile} • {user.address}
              </p>
            </div>
          </div>
          <button
            onClick={loadData}
            className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold hover:bg-white/20"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
        <div className="mt-5 grid grid-cols-3 gap-3 text-center">
          <div className="rounded-2xl bg-white/10 p-3">
            <p className="text-[11px] text-blue-200">Active (Processing)</p>
            <p className="text-xl font-bold">{activeBookings.length} / 2</p>
          </div>
          <div className="rounded-2xl bg-white/10 p-3">
            <p className="text-[11px] text-blue-200">Verified Workers</p>
            <p className="text-xl font-bold">{workers.length}</p>
          </div>
          <div className="rounded-2xl bg-white/10 p-3">
            <p className="text-[11px] text-blue-200">Past History</p>
            <p className="text-xl font-bold">{historyBookings.length}</p>
          </div>
        </div>
      </div>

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

      {/* Active / Processing Bookings */}
      {activeBookings.length > 0 && (
        <div className="rounded-2xl border border-blue-200 bg-blue-50/50 p-6">
          <h2 className="text-lg font-bold text-slate-900">
            Processing Bookings ({activeBookings.length}/2)
          </h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {activeBookings.map((b) => (
              <div
                key={b._id}
                className="rounded-2xl border border-blue-100 bg-white p-4 shadow-sm"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-bold text-slate-900">{b.service}</p>
                    <p className="text-xs text-slate-500">
                      Worker: {b.workerName} ({b.workerMobile})
                    </p>
                  </div>
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-semibold text-amber-700">
                    Processing
                  </span>
                </div>
                {b.userAddress && (
                  <p className="mt-2 text-xs text-slate-600">
                    <MapPin className="mr-1 inline h-3.5 w-3.5 text-slate-400" />
                    {b.userAddress}
                  </p>
                )}
                {b.problemNote && (
                  <p className="mt-1 text-xs text-slate-500">Note: {b.problemNote}</p>
                )}
                <div className="mt-4 grid grid-cols-3 gap-2">
                  <a
                    href={`tel:${b.workerMobile}`}
                    className="inline-flex items-center justify-center gap-1 rounded-xl bg-blue-600 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                  >
                    <Phone className="h-3.5 w-3.5" /> Call
                  </a>
                  <a
                    href={`https://wa.me/91${b.workerMobile}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-1 rounded-xl bg-emerald-600 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                  >
                    <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
                  </a>
                  <button
                    onClick={() => handleCancelBooking(b._id)}
                    className="inline-flex items-center justify-center gap-1 rounded-xl bg-red-600 py-2 text-xs font-semibold text-white hover:bg-red-700"
                  >
                    <X className="h-3.5 w-3.5" /> Cancel
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Hide Workers if 2 Active Bookings Reached */}
      {limitReached ? (
        <div className="flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-800">
          <AlertTriangle className="h-6 w-6 shrink-0" />
          <div>
            <p className="font-bold">Maximum 2 Active Bookings Limit Reached</p>
            <p className="text-xs">
              Naya worker book karne ke liye upar di gayi processing bookings me se kisi ek ko complete ya cancel hone dein.
            </p>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <Wrench className="h-5 w-5 text-blue-600" /> Browse Verified Workers
            </h2>
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search worker, skill..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {['All', ...services.map((s) => s.name)].map((name) => (
              <button
                key={name}
                onClick={() => setSelectedService(name)}
                className={`rounded-xl px-4 py-2 text-xs font-semibold ${
                  selectedService === name
                    ? 'bg-blue-600 text-white'
                    : 'border border-slate-200 bg-slate-50 text-slate-700'
                }`}
              >
                {name}
              </button>
            ))}
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredWorkers.map((w) => (
              <div
                key={w._id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/50 p-5"
              >
                <div>
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-bold text-slate-900">{w.name}</h3>
                      <p className="text-xs text-slate-500">
                        <Briefcase className="mr-1 inline h-3 w-3" />
                        {w.experience} • {w.address}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                      <CheckCircle2 className="h-3 w-3" /> Verified
                    </span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {(w.skills || []).map((s) => (
                      <span
                        key={s}
                        className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px]"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
                <button
                  onClick={() => setBookingWorker(w)}
                  className="mt-4 w-full rounded-xl bg-indigo-600 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  Book Service (Form)
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Helpline & Complaint Box */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
            <Headphones className="h-5 w-5 text-blue-600" /> Helpline &amp; Raise Complaint
          </h2>
          <a
            href={`tel:${HELPLINE_NUMBER}`}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
          >
            <Phone className="h-3.5 w-3.5" /> Helpline: {HELPLINE_NUMBER}
          </a>
        </div>
        <form onSubmit={handleComplaintSubmit} className="mt-4 space-y-3">
          <input
            required
            placeholder="Subject (e.g. Worker late / Overcharging)"
            value={complaint.subject}
            onChange={(e) => setComplaint({ ...complaint, subject: e.target.value })}
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs outline-none focus:border-blue-500"
          />
          <textarea
            required
            rows={3}
            placeholder="Apni problem detail me likhein (ye sidha Admin ke paas jayegi)..."
            value={complaint.message}
            onChange={(e) => setComplaint({ ...complaint, message: e.target.value })}
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs outline-none focus:border-blue-500"
          />
          <button
            disabled={sendingComplaint}
            className="rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
          >
            {sendingComplaint ? 'Sending...' : 'Send Complaint to Admin'}
          </button>
        </form>
      </div>

      {/* Past History */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
          <History className="h-5 w-5 text-blue-600" /> Past Service History
        </h2>
        <div className="mt-4 space-y-2">
          {historyBookings.length === 0 ? (
            <p className="text-xs text-slate-500">Koi completed ya cancelled booking nahi hai.</p>
          ) : (
            historyBookings.map((b) => (
              <div
                key={b._id}
                className="flex flex-wrap items-center justify-between rounded-xl bg-slate-50 px-4 py-3 text-xs"
              >
                <span>
                  <b>{b.service}</b> — {b.workerName} ({b.workerMobile})
                </span>
                <span className="font-semibold text-slate-600">
                  {b.date} • {b.status}
                </span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Booking Form Modal */}
      {bookingWorker && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">
                Book {bookingWorker.name}
              </h3>
              <button onClick={() => setBookingWorker(null)}>
                <X className="h-5 w-5 text-slate-500" />
              </button>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Yeh poori detail seedha worker ke paas jayegi.
            </p>
            <form onSubmit={handleConfirmBooking} className="mt-4 space-y-3">
              <input
                required
                placeholder="Your Full Name"
                value={bookingForm.userName}
                onChange={(e) => setBookingForm({ ...bookingForm, userName: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
              />
              <input
                required
                placeholder="Your Mobile Number"
                value={bookingForm.userMobile}
                onChange={(e) => setBookingForm({ ...bookingForm, userMobile: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
              />
              <textarea
                required
                rows={2}
                placeholder="Complete Address (House no, Street, Area)"
                value={bookingForm.userAddress}
                onChange={(e) => setBookingForm({ ...bookingForm, userAddress: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
              />
              <textarea
                rows={2}
                placeholder="Problem details (e.g. Fan not working, Pipe leak)"
                value={bookingForm.problemNote}
                onChange={(e) => setBookingForm({ ...bookingForm, problemNote: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
              />
              <button
                disabled={submitting}
                className="w-full rounded-xl bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
              >
                {submitting ? 'Submitting...' : 'Confirm Booking'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}