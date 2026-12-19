import React, { useEffect, useState } from 'react';
import { apiService } from '../services/api';

const SKILL_OPTIONS = ['Electrical', 'Plumbing', 'Mechanical', 'Carpentry'];

export default function AuthPage({ onAuthSuccess }) {
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [cooldown, setCooldown] = useState(0); // 120 seconds = 2 minutes
  const [customSkill, setCustomSkill] = useState('');
  const [role, setRole] = useState('user'); // user | worker | admin
  const [mode, setMode] = useState('login'); // login | signup
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    mobile: '',
    address: '',
    password: '',
    experience: '',
    bio: '',
    skills: [],
  });

  // Countdown timer effect
  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  // Format seconds to MM:SS
  const formatTime = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const toggleSkill = (skill) => {
    setForm((prev) => ({
      ...prev,
      skills: prev.skills.includes(skill)
        ? prev.skills.filter((s) => s !== skill)
        : [...prev.skills, skill],
    }));
  };

  const addCustomSkill = () => {
    const trimmed = customSkill.trim();
    if (!trimmed) return;
    const alreadyExists = form.skills.some(
      (s) => s.toLowerCase() === trimmed.toLowerCase()
    );
    if (!alreadyExists) {
      setForm((prev) => ({
        ...prev,
        skills: [...prev.skills, trimmed],
      }));
    }
    setCustomSkill('');
  };

  const handleResendOtp = async () => {
    if (cooldown > 0) return;
    setError('');
    setMessage('');
    setLoading(true);
    try {
      await apiService.sendOtp(form.email, form.mobile);
      setCooldown(120); // restart 2-minute timer
      setMessage('Naya OTP aapke Email par bhej diya gaya hai.');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    if (mode === 'signup' && role === 'worker' && form.skills.length === 0) {
      setError('Kam se kam ek skill select ya add karein.');
      return;
    }

    setLoading(true);

    try {
      if (mode === 'login' || role === 'admin') {
        const res = await apiService.login(form.email, form.password, role);
        localStorage.setItem('quickfix_token', res.token || '');
        onAuthSuccess(res.data);
      } else {
        if (!otpSent) {
          await apiService.sendOtp(form.email, form.mobile);
          setOtpSent(true);
          setCooldown(120); // start 2-minute timer
          setMessage('OTP aapke Email par bhej diya gaya hai.');
        } else {
          await apiService.verifyOtp(form.email, otp);
          await apiService.signupUser({ ...form, role });
          setMessage(
            role === 'worker'
              ? 'Worker registered! Waiting for Admin approval. Ab aap login kar sakte hain.'
              : 'Account created! Ab aap login kar sakte hain.'
          );
          setOtpSent(false);
          setOtp('');
          setCooldown(0);
          setCustomSkill('');
          setMode('login');
        }
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Preset ke alawa jo custom skills add kiye gaye hain
  const addedCustomSkills = form.skills.filter(
    (s) => !SKILL_OPTIONS.includes(s)
  );

  return (
    <div className="mx-auto max-w-md px-4 py-10">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-lg">
        {/* Swappable Role Tabs */}
        <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1 text-xs font-semibold">
          {['user', 'worker', 'admin'].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => {
                setRole(r);
                if (r === 'admin') setMode('login');
                setOtpSent(false);
                setOtp('');
                setCooldown(0);
                setError('');
                setMessage('');
              }}
              className={`rounded-lg py-2 capitalize transition ${
                role === r ? 'bg-white text-blue-600 shadow' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {r}
            </button>
          ))}
        </div>

        <h2 className="mt-5 text-xl font-bold text-slate-900 capitalize">
          {role} {mode === 'login' ? 'Login' : 'Registration'}
        </h2>

        {role !== 'admin' && (
          <button
            type="button"
            onClick={() => {
              setMode(mode === 'login' ? 'signup' : 'login');
              setOtpSent(false);
              setOtp('');
              setCooldown(0);
              setError('');
              setMessage('');
            }}
            className="mt-1 text-xs font-medium text-blue-600 hover:underline"
          >
            {mode === 'login' ? 'New here? Create an account' : 'Already have an account? Login'}
          </button>
        )}

        {error && <p className="mt-4 rounded-xl bg-red-50 p-3 text-xs text-red-700">{error}</p>}
        {message && <p className="mt-4 rounded-xl bg-emerald-50 p-3 text-xs text-emerald-700">{message}</p>}

        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          {mode === 'signup' && role !== 'admin' && (
            <>
              <input
                required
                placeholder="Full Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
              />
              <input
                required
                placeholder="Mobile Number"
                value={form.mobile}
                onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
              />
              <input
                required
                placeholder="Address"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
              />
            </>
          )}

          <input
            required
            type="email"
            placeholder="Email Address"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
          />
          <input
            required
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
          />

          {mode === 'signup' && role === 'worker' && (
            <div className="space-y-3 rounded-xl bg-slate-50 p-3">
              <p className="text-xs font-semibold text-slate-700">Select Your Skills:</p>
              <div className="flex flex-wrap gap-2">
                {SKILL_OPTIONS.map((skill) => (
                  <button
                    type="button"
                    key={skill}
                    onClick={() => toggleSkill(skill)}
                    className={`rounded-lg px-3 py-1 text-xs font-medium transition ${
                      form.skills.includes(skill)
                        ? 'bg-blue-600 text-white'
                        : 'border border-slate-200 bg-white text-slate-700'
                    }`}
                  >
                    {skill}
                  </button>
                ))}
                {addedCustomSkills.map((skill) => (
                  <button
                    type="button"
                    key={skill}
                    onClick={() => toggleSkill(skill)}
                    className="rounded-lg bg-blue-600 px-3 py-1 text-xs font-medium text-white transition hover:bg-blue-700"
                  >
                    {skill} ×
                  </button>
                ))}
              </div>

              {/* Add custom skill input */}
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Other skill (e.g. AC Repair, Painting)"
                  value={customSkill}
                  onChange={(e) => setCustomSkill(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addCustomSkill();
                    }
                  }}
                  className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-blue-500"
                />
                <button
                  type="button"
                  onClick={addCustomSkill}
                  className="rounded-xl bg-slate-800 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-900"
                >
                  + Add
                </button>
              </div>

              <input
                required
                placeholder="Experience (e.g. 4 Years)"
                value={form.experience}
                onChange={(e) => setForm({ ...form, experience: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none"
              />
              <textarea
                placeholder="Short bio about your work..."
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none"
              />
            </div>
          )}

          {mode === 'signup' && role !== 'admin' && otpSent && (
            <div className="space-y-2">
              <input
                required
                placeholder="Enter 6-digit OTP"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                className="w-full rounded-xl border border-blue-300 bg-blue-50 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
              />
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500">
                  {cooldown > 0 ? `Resend OTP in ${formatTime(cooldown)}` : 'OTP nahi mila?'}
                </span>
                <button
                  type="button"
                  disabled={cooldown > 0 || loading}
                  onClick={handleResendOtp}
                  className="font-semibold text-blue-600 hover:underline disabled:cursor-not-allowed disabled:text-slate-400"
                >
                  Resend OTP
                </button>
              </div>
            </div>
          )}

          <button
            disabled={loading}
            className="w-full rounded-xl bg-blue-600 py-2.5 text-sm font-semibold text-white shadow hover:bg-blue-700 disabled:opacity-60"
          >
            {loading
              ? 'Please wait...'
              : mode === 'login' || role === 'admin'
              ? 'Sign In'
              : otpSent
              ? 'Verify OTP & Register'
              : 'Send OTP'}
          </button>
        </form>
      </div>
    </div>
  );
}