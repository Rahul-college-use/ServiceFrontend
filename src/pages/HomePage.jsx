import React from 'react';
import {
  Zap,
  Droplets,
  Wrench,
  Hammer,
  CheckCircle2,
  Bell,
  ArrowRight,
  ShieldCheck,
  PhoneCall,
  Smartphone,
  UserCheck,
  Briefcase,
  Settings,
} from 'lucide-react';

const iconMap = {
  zap: Zap,
  droplets: Droplets,
  wrench: Wrench,
  hammer: Hammer,
};

export default function HomePage({ services = [], onGetStarted, onOpenTerms }) {
  return (
    <div className="mx-auto max-w-6xl space-y-14 px-4 py-10">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 px-6 py-14 text-white shadow-xl md:px-12 md:py-16">
        <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-blue-600/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-indigo-500/15 blur-3xl" />

        <div className="relative z-10">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-xs font-medium text-blue-200 backdrop-blur-sm">
            <Bell className="h-3.5 w-3.5" />
            New Update: Direct WhatsApp &amp; Call Connect is live
          </span>

          <h1 className="mt-5 max-w-2xl text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
            Verified Home Services at Your Doorstep.
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
            Book admin-approved electricians, plumbers, and mechanics instantly. Transparent skill profiles, direct mobile contact, and dedicated portals for Users, Workers, and Admins.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <button
              onClick={onGetStarted}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 transition hover:bg-blue-500"
            >
              Get Started <ArrowRight className="h-4 w-4" />
            </button>
            <button
              onClick={onOpenTerms}
              className="rounded-xl border border-white/20 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/15"
            >
              Read Terms &amp; Conditions
            </button>
          </div>

          {/* Quick Trust Strip */}
          <div className="mt-10 grid grid-cols-1 gap-3 border-t border-white/10 pt-6 sm:grid-cols-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-blue-300">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold">Admin Verified</p>
                <p className="text-xs text-slate-400">Manually approved worker profiles</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-emerald-300">
                <PhoneCall className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold">One-Tap Connect</p>
                <p className="text-xs text-slate-400">Call, WhatsApp &amp; SMS directly</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-indigo-300">
                <Smartphone className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold">PWA Enabled</p>
                <p className="text-xs text-slate-400">Installable on Android &amp; iOS</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Services Preview */}
      <section>
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Popular Services</h2>
            <p className="mt-1 text-sm text-slate-500">
              Log in as a User to browse approved workers and connect directly.
            </p>
          </div>
          <button
            onClick={onGetStarted}
            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
          >
            View all workers <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {services.length === 0 ? (
            <div className="col-span-full rounded-2xl border border-dashed border-slate-200 bg-white py-10 text-center text-sm text-slate-500">
              Services load ho rahi hain...
            </div>
          ) : (
            services.map((svc) => {
              const Icon = iconMap[svc.icon] || Wrench;
              return (
                <button
                  type="button"
                  key={svc.id || svc._id || svc.name}
                  onClick={onGetStarted}
                  className="group rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md"
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 transition group-hover:bg-blue-600 group-hover:text-white">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 font-bold text-slate-900">{svc.name}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500">
                    {svc.description}
                  </p>
                </button>
              );
            })
          )}
        </div>
      </section>

      {/* How It Works */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
        <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">How QuickFix Works</h2>
        <div className="mt-6 grid gap-6 md:grid-cols-3">
          {[
            {
              step: '01',
              title: 'Choose Your Service',
              desc: 'Sign up or log in with email OTP verification and pick electrical, plumbing, or mechanical help.',
            },
            {
              step: '02',
              title: 'Pick a Verified Worker',
              desc: 'Browse only admin-approved professionals with their experience, area, and skill list.',
            },
            {
              step: '03',
              title: 'Connect Instantly',
              desc: 'Reach out directly via Call, WhatsApp, or SMS and track your booking history in one place.',
            },
          ].map((item) => (
            <div key={item.step} className="rounded-2xl bg-slate-50 p-5">
              <span className="text-xs font-extrabold tracking-widest text-blue-600">
                STEP {item.step}
              </span>
              <h3 className="mt-2 font-bold text-slate-900">{item.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Dedicated Portals Overview */}
      <section className="grid gap-4 md:grid-cols-3">
        {[
          {
            icon: UserCheck,
            title: 'For Users',
            text: 'Search verified workers by skill, contact via Call/WhatsApp/SMS, and keep your service history.',
            color: 'bg-blue-50 text-blue-600',
          },
          {
            icon: Briefcase,
            title: 'For Workers',
            text: 'Register with your skills and experience, track admin approval status, and reach local customers.',
            color: 'bg-emerald-50 text-emerald-600',
          },
          {
            icon: Settings,
            title: 'For Admins',
            text: 'Review worker profiles, approve or reject applications, and manage service categories easily.',
            color: 'bg-indigo-50 text-indigo-600',
          },
        ].map((portal) => {
          const PortalIcon = portal.icon;
          return (
            <div
              key={portal.title}
              className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${portal.color}`}>
                <PortalIcon className="h-5 w-5" />
              </span>
              <h3 className="font-bold text-slate-900">{portal.title}</h3>
              <p className="text-xs leading-relaxed text-slate-500">{portal.text}</p>
            </div>
          );
        })}
      </section>

      {/* Highlights */}
      <section className="grid gap-4 md:grid-cols-3">
        {[
          {
            title: 'Admin Verified Workers',
            text: 'Every worker skill profile goes through Admin approval before appearing to users.',
          },
          {
            title: 'Direct Call & WhatsApp',
            text: 'Connect with plumbers and electricians immediately with one tap.',
          },
          {
            title: 'PWA Ready',
            text: 'Install QuickFix directly on your mobile phone for fast app-like access.',
          },
        ].map((item) => (
          <div
            key={item.title}
            className="flex gap-3 rounded-2xl border border-slate-200 bg-white p-5"
          >
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
            <div>
              <h3 className="font-semibold text-slate-900">{item.title}</h3>
              <p className="mt-1 text-xs text-slate-500">{item.text}</p>
            </div>
          </div>
        ))}
      </section>

      {/* Footer */}
      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-6 text-xs text-slate-500">
        <p>© {new Date().getFullYear()} QuickFix. All rights reserved.</p>
        <p><a href="https://rgrahulkumardev-one.vercel.app/">Managed by Rahul Kumar.</a></p>
        <div className="flex items-center gap-4">
          <button onClick={onOpenTerms} className="hover:text-slate-900 hover:underline">
            Terms &amp; Conditions
          </button>
          <button onClick={onGetStarted} className="font-semibold text-blue-600 hover:underline">
            Login / Sign Up
          </button>
        </div>
      </footer>
    </div>
  );
}