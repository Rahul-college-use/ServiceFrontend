import React, { useEffect, useState } from 'react';
import {
  Check,
  X,
  Shield,
  Users,
  UserCheck,
  Clock,
  CheckCircle2,
  Wrench,
  Search,
  RefreshCw,
  Phone,
  Mail,
  MapPin,
  History,
  Calendar,
  Headphones,
  FileText,
} from 'lucide-react';
import { apiService } from '../services/api';

const ICON_OPTIONS = [
  { value: 'wrench', label: 'Wrench (Mechanical)' },
  { value: 'zap', label: 'Zap (Electrical)' },
  { value: 'droplets', label: 'Droplets (Plumbing)' },
  { value: 'hammer', label: 'Hammer (Carpentry)' },
];

const STATUS_BADGE = {
  Requested: 'bg-blue-50 text-blue-700',
  Completed: 'bg-emerald-50 text-emerald-700',
  Cancelled: 'bg-red-50 text-red-700',
};

export default function AdminDashboard({ services = [], onRefreshServices }) {
  const [activeTab, setActiveTab] = useState('workers'); // workers | users | bookings | complaints | services
  const [workers, setWorkers] = useState([]);
  const [users, setUsers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState(null);
  const [addingService, setAddingService] = useState(false);
  const [filter, setFilter] = useState('all'); // all | pending | approved
  const [bookingFilter, setBookingFilter] = useState('all'); // all | Requested | Completed | Cancelled
  const [complaintFilter, setComplaintFilter] = useState('all'); // all | Open | Resolved
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [newSvc, setNewSvc] = useState({ name: '', description: '', icon: 'wrench' });

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [workersData, usersData, bookingsData, complaintsData] = await Promise.all([
        apiService.getWorkers(false).catch((err) => {
          console.error('Workers API error:', err);
          return [];
        }),
        apiService.getAllUsers().catch((err) => {
          console.error('Users API error:', err);
          return [];
        }),
        apiService.getAllBookings().catch((err) => {
          console.error('Bookings API error:', err);
          setError(`Bookings load failed: ${err.message}`);
          return [];
        }),
        apiService.getAllComplaints().catch((err) => {
          console.error('Complaints API error:', err);
          return [];
        }),
      ]);
      setWorkers(Array.isArray(workersData) ? workersData : []);
      setUsers(Array.isArray(usersData) ? usersData : []);
      setBookings(Array.isArray(bookingsData) ? bookingsData : []);
      setComplaints(Array.isArray(complaintsData) ? complaintsData : []);
    } catch (err) {
      setError(err.message || 'Data load karne me samasya aayi.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleApproval = async (workerId, approved, workerName) => {
    setActionId(workerId);
    setError('');
    setMessage('');
    try {
      await apiService.updateWorkerApproval(workerId, approved);
      setWorkers((prev) =>
        prev.map((w) => (w._id === workerId ? { ...w, approved } : w))
      );
      setMessage(
        `${workerName} ko ${approved ? 'Approve' : 'Reject'} kar diya gaya.`
      );
    } catch (err) {
      setError(err.message || 'Status update karne me error aaya.');
    } finally {
      setActionId(null);
    }
  };

  const handleResolveComplaint = async (id) => {
    setActionId(id);
    setError('');
    setMessage('');
    try {
      await apiService.resolveComplaint(id);
      setComplaints((prev) =>
        prev.map((c) => (c._id === id ? { ...c, status: 'Resolved' } : c))
      );
      setMessage('Complaint ko Resolved mark kar diya gaya.');
    } catch (err) {
      setError(err.message || 'Complaint update karne me error aaya.');
    } finally {
      setActionId(null);
    }
  };

  const handleAddService = async (e) => {
    e.preventDefault();
    if (!newSvc.name.trim() || !newSvc.description.trim()) return;
    setAddingService(true);
    setError('');
    setMessage('');
    try {
      await apiService.addService({
        name: newSvc.name.trim(),
        description: newSvc.description.trim(),
        icon: newSvc.icon,
      });
      setNewSvc({ name: '', description: '', icon: 'wrench' });
      setMessage(`Service "${newSvc.name.trim()}" add ho gayi.`);
      if (onRefreshServices) onRefreshServices();
    } catch (err) {
      setError(err.message || 'Service add karne me error aaya.');
    } finally {
      setAddingService(false);
    }
  };

  const totalWorkers = workers.length;
  const approvedCount = workers.filter((w) => w.approved).length;
  const pendingCount = totalWorkers - approvedCount;
  const openComplaintsCount = complaints.filter((c) => c.status !== 'Resolved').length;

  const filteredWorkers = workers.filter((w) => {
    const matchesFilter =
      filter === 'all' ||
      (filter === 'approved' && w.approved) ||
      (filter === 'pending' && !w.approved);

    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      w.name?.toLowerCase().includes(q) ||
      w.email?.toLowerCase().includes(q) ||
      w.mobile?.toLowerCase().includes(q) ||
      (w.skills || []).some((s) => s.toLowerCase().includes(q));

    return matchesFilter && matchesSearch;
  });

  const filteredUsers = users.filter((u) => {
    const q = search.trim().toLowerCase();
    return (
      !q ||
      u.name?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q) ||
      u.mobile?.toLowerCase().includes(q) ||
      u.address?.toLowerCase().includes(q)
    );
  });

  const filteredBookings = bookings.filter((b) => {
    const matchesStatus =
      bookingFilter === 'all' ||
      (b.status || 'Requested').toLowerCase() === bookingFilter.toLowerCase();
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      b.service?.toLowerCase().includes(q) ||
      b.userName?.toLowerCase().includes(q) ||
      b.userEmail?.toLowerCase().includes(q) ||
      b.userMobile?.toLowerCase().includes(q) ||
      b.workerName?.toLowerCase().includes(q) ||
      b.workerMobile?.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const filteredComplaints = complaints.filter((c) => {
    const status = c.status || 'Open';
    const matchesStatus =
      complaintFilter === 'all' || status.toLowerCase() === complaintFilter.toLowerCase();
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      c.subject?.toLowerCase().includes(q) ||
      c.message?.toLowerCase().includes(q) ||
      c.userName?.toLowerCase().includes(q) ||
      c.userEmail?.toLowerCase().includes(q) ||
      c.userMobile?.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 text-white shadow">
            <Shield className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
              Admin Panel
            </h1>
            <p className="text-xs text-slate-500">
              Worker approvals, registered users, bookings, complaints &amp; services
            </p>
          </div>
        </div>
        <button
          onClick={loadData}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-60"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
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

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium">Total Workers</span>
            <Users className="h-4 w-4 text-blue-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{totalWorkers}</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium">Approved</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-emerald-700">{approvedCount}</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium">Users</span>
            <UserCheck className="h-4 w-4 text-indigo-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{users.length}</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium">Bookings</span>
            <History className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{bookings.length}</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium">Open Complaints</span>
            <Headphones className="h-4 w-4 text-red-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-red-600">{openComplaintsCount}</p>
        </div>
      </div>

      {/* Main Section Tabs */}
      <div className="flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm">
        {[
          { key: 'workers', label: `Workers (${totalWorkers})`, icon: Users },
          { key: 'users', label: `Users (${users.length})`, icon: UserCheck },
          { key: 'bookings', label: `Bookings (${bookings.length})`, icon: History },
          { key: 'complaints', label: `Complaints (${complaints.length})`, icon: Headphones },
          { key: 'services', label: `Services (${services.length})`, icon: Wrench },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.key}
              onClick={() => {
                setActiveTab(tab.key);
                setSearch('');
              }}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                activeTab === tab.key
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* WORKERS TAB */}
      {activeTab === 'workers' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-slate-900">
              Workers List ({filteredWorkers.length})
            </h2>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search name, skill, mobile..."
                  className="w-56 rounded-xl border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs outline-none focus:border-blue-500 focus:bg-white"
                />
              </div>

              <div className="flex rounded-xl bg-slate-100 p-1 text-xs font-semibold">
                {[
                  { key: 'all', label: 'All' },
                  { key: 'pending', label: `Pending (${pendingCount})` },
                  { key: 'approved', label: 'Approved' },
                ].map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => setFilter(tab.key)}
                    className={`rounded-lg px-3 py-1 transition ${
                      filter === tab.key
                        ? 'bg-white text-blue-600 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-5 space-y-3">
            {loading ? (
              <p className="py-10 text-center text-sm text-slate-500">
                Workers load ho rahe hain...
              </p>
            ) : filteredWorkers.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-200 py-10 text-center text-sm text-slate-500">
                Koi worker nahi mila.
              </p>
            ) : (
              filteredWorkers.map((w) => {
                const isBusy = actionId === w._id;
                return (
                  <div
                    key={w._id}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-100 bg-slate-50/70 p-4 transition hover:border-slate-200 hover:bg-slate-50 md:flex-row md:items-center"
                  >
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-bold text-slate-900">{w.name}</h3>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            w.approved
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-amber-100 text-amber-700'
                          }`}
                        >
                          {w.approved ? 'Approved' : 'Pending'}
                        </span>
                        {w.experience && (
                          <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-medium text-blue-700">
                            {w.experience}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <Phone className="h-3.5 w-3.5" /> {w.mobile}
                        </span>
                        {w.email && (
                          <span className="inline-flex items-center gap-1">
                            <Mail className="h-3.5 w-3.5" /> {w.email}
                          </span>
                        )}
                        {w.address && (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5" /> {w.address}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {(w.skills || []).map((skill) => (
                          <span
                            key={skill}
                            className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-700"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>

                      {w.bio && (
                        <p className="max-w-2xl text-xs text-slate-600">{w.bio}</p>
                      )}
                    </div>

                    <div className="flex shrink-0 gap-2">
                      <button
                        disabled={isBusy || w.approved}
                        onClick={() => handleApproval(w._id, true, w.name)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Check className="h-3.5 w-3.5" />
                        {isBusy ? 'Updating...' : 'Approve'}
                      </button>
                      <button
                        disabled={isBusy || !w.approved}
                        onClick={() => handleApproval(w._id, false, w.name)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <X className="h-3.5 w-3.5" />
                        {isBusy ? 'Updating...' : 'Reject'}
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* USERS TAB */}
      {activeTab === 'users' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-slate-900">
              Registered Users ({filteredUsers.length})
            </h2>

            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, email, mobile..."
                className="w-60 rounded-xl border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs outline-none focus:border-blue-500 focus:bg-white"
              />
            </div>
          </div>

          <div className="mt-5 space-y-2.5">
            {loading ? (
              <p className="py-10 text-center text-sm text-slate-500">
                Users load ho rahe hain...
              </p>
            ) : filteredUsers.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-200 py-10 text-center text-sm text-slate-500">
                Koi user nahi mila.
              </p>
            ) : (
              filteredUsers.map((u, idx) => (
                <div
                  key={u._id || u.id || idx}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 px-4 py-3 text-xs"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-slate-900">{u.name}</span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold capitalize ${
                          u.role === 'admin'
                            ? 'bg-indigo-100 text-indigo-700'
                            : 'bg-blue-50 text-blue-700'
                        }`}
                      >
                        {u.role || 'user'}
                      </span>
                      {u.isVerified && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                          <CheckCircle2 className="h-3 w-3" /> Verified
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Mail className="h-3 w-3" /> {u.email}
                      </span>
                      {u.mobile && (
                        <span className="inline-flex items-center gap-1">
                          <Phone className="h-3 w-3" /> {u.mobile}
                        </span>
                      )}
                      {u.address && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3 w-3" /> {u.address}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* BOOKINGS TAB */}
      {activeTab === 'bookings' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-slate-900">
              All Platform Bookings ({filteredBookings.length})
            </h2>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search service, user, worker..."
                  className="w-56 rounded-xl border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs outline-none focus:border-blue-500 focus:bg-white"
                />
              </div>

              <div className="flex rounded-xl bg-slate-100 p-1 text-xs font-semibold">
                {['all', 'Requested', 'Completed', 'Cancelled'].map((status) => (
                  <button
                    key={status}
                    onClick={() => setBookingFilter(status)}
                    className={`rounded-lg px-3 py-1 capitalize transition ${
                      bookingFilter === status
                        ? 'bg-white text-blue-600 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-5 space-y-2.5">
            {loading ? (
              <p className="py-10 text-center text-sm text-slate-500">
                Bookings load ho rahi hain...
              </p>
            ) : filteredBookings.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-200 py-10 text-center text-sm text-slate-500">
                Koi booking nahi mili.
              </p>
            ) : (
              filteredBookings.map((b, idx) => {
                const status = b.status || 'Requested';
                return (
                  <div
                    key={b._id || b.id || idx}
                    className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 px-4 py-3 text-xs"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-slate-900">{b.service}</span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                            STATUS_BADGE[status] || STATUS_BADGE.Requested
                          }`}
                        >
                          {status}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-slate-600">
                        <span className="inline-flex items-center gap-1">
                          <UserCheck className="h-3 w-3 text-blue-600" />
                          User: <b>{b.userName || 'N/A'}</b> ({b.userEmail}
                          {b.userMobile ? ` • ${b.userMobile}` : ''})
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Users className="h-3 w-3 text-emerald-600" />
                          Worker: <b>{b.workerName}</b> ({b.workerMobile})
                        </span>
                      </div>

                      {b.userAddress && (
                        <p className="inline-flex items-center gap-1 text-slate-500">
                          <MapPin className="h-3 w-3 text-red-500" /> {b.userAddress}
                        </p>
                      )}
                      {b.problemNote && (
                        <p className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-slate-600">
                          <FileText className="h-3 w-3 text-indigo-500" /> {b.problemNote}
                        </p>
                      )}
                    </div>

                    <span className="inline-flex items-center gap-1 text-slate-500">
                      <Calendar className="h-3.5 w-3.5" /> {b.date}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* COMPLAINTS TAB */}
      {activeTab === 'complaints' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-slate-900">
              User Complaints &amp; Helpline ({filteredComplaints.length})
            </h2>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search subject, user..."
                  className="w-56 rounded-xl border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs outline-none focus:border-blue-500 focus:bg-white"
                />
              </div>

              <div className="flex rounded-xl bg-slate-100 p-1 text-xs font-semibold">
                {['all', 'Open', 'Resolved'].map((status) => (
                  <button
                    key={status}
                    onClick={() => setComplaintFilter(status)}
                    className={`rounded-lg px-3 py-1 capitalize transition ${
                      complaintFilter === status
                        ? 'bg-white text-blue-600 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-5 space-y-3">
            {loading ? (
              <p className="py-10 text-center text-sm text-slate-500">
                Complaints load ho rahi hain...
              </p>
            ) : filteredComplaints.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-200 py-10 text-center text-sm text-slate-500">
                Koi complaint nahi aayi hai.
              </p>
            ) : (
              filteredComplaints.map((c) => {
                const isOpen = (c.status || 'Open') !== 'Resolved';
                return (
                  <div
                    key={c._id}
                    className="flex flex-wrap items-start justify-between gap-4 rounded-xl border border-slate-100 bg-slate-50 p-4 text-xs"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-slate-900">{c.subject}</span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                            isOpen
                              ? 'bg-amber-100 text-amber-700'
                              : 'bg-emerald-100 text-emerald-700'
                          }`}
                        >
                          {c.status || 'Open'}
                        </span>
                        <span className="inline-flex items-center gap-1 text-slate-400">
                          <Calendar className="h-3 w-3" /> {c.date}
                        </span>
                      </div>
                      <p className="text-slate-700">{c.message}</p>
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-slate-500">
                        <span>
                          User: <b>{c.userName}</b>
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Mail className="h-3 w-3" /> {c.userEmail}
                        </span>
                        {c.userMobile && (
                          <span className="inline-flex items-center gap-1">
                            <Phone className="h-3 w-3" /> {c.userMobile}
                          </span>
                        )}
                      </div>
                    </div>

                    {isOpen && (
                      <button
                        disabled={actionId === c._id}
                        onClick={() => handleResolveComplaint(c._id)}
                        className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                      >
                        <Check className="h-3.5 w-3.5" />
                        {actionId === c._id ? 'Saving...' : 'Mark Resolved'}
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* SERVICES TAB */}
      {activeTab === 'services' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">Add New Service Category</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Nayi service add karte hi woh Home page aur User Dashboard par dikhne lagegi.
          </p>

          <form onSubmit={handleAddService} className="mt-4 grid gap-3 md:grid-cols-4">
            <input
              required
              placeholder="Service Name (e.g. Painting)"
              value={newSvc.name}
              onChange={(e) => setNewSvc({ ...newSvc, name: e.target.value })}
              className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
            />
            <input
              required
              placeholder="Short description"
              value={newSvc.description}
              onChange={(e) => setNewSvc({ ...newSvc, description: e.target.value })}
              className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 md:col-span-2"
            />
            <select
              value={newSvc.icon}
              onChange={(e) => setNewSvc({ ...newSvc, icon: e.target.value })}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            >
              {ICON_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <button
              disabled={addingService}
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60 md:col-span-4 md:w-fit"
            >
              {addingService ? 'Adding...' : '+ Add Service'}
            </button>
          </form>

          <div className="mt-5">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
              Current Services ({services.length})
            </p>
            <div className="flex flex-wrap gap-2">
              {services.map((s) => (
                <span
                  key={s.id || s._id || s.name}
                  className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700"
                >
                  {s.name}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}