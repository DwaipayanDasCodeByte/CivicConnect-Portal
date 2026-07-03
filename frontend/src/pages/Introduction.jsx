import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

const Introduction = () => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -24 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8"
    >
      <section className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] items-center">
        <div className="space-y-8">
          <div className="inline-flex items-center rounded-full bg-glacier/80 px-4 py-2 text-sm font-semibold text-slate-900 shadow-sm">
            Civic service reporting for every resident
          </div>
          <div className="space-y-6">
            <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
              CivicConnect makes city issue reporting fast, transparent, and reliable.
            </h1>
            <p className="max-w-2xl text-lg leading-8 text-slate-600">
              Report infrastructure problems, monitor ticket progress, and help your municipality resolve issues faster with a modern digital service portal.
            </p>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <Link to="/report" className="btn-primary inline-flex justify-center px-6 py-3">
                Report an issue
              </Link>
              <Link to="/track" className="btn-secondary inline-flex justify-center px-6 py-3">
                Track a ticket
              </Link>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="text-sm uppercase tracking-[0.3em] text-slate-500">Fast access</p>
              <h2 className="mt-4 text-2xl font-semibold text-slate-900">One form</h2>
              <p className="mt-3 text-slate-600">Submit civic complaints without navigating department directories or call centers.</p>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="text-sm uppercase tracking-[0.3em] text-slate-500">Transparent status</p>
              <h2 className="mt-4 text-2xl font-semibold text-slate-900">Real-time tracking</h2>
              <p className="mt-3 text-slate-600">Every report receives a ticket ID and progress updates from the municipality.</p>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="text-sm uppercase tracking-[0.3em] text-slate-500">Smarter service</p>
              <h2 className="mt-4 text-2xl font-semibold text-slate-900">Data-driven action</h2>
              <p className="mt-3 text-slate-600">The portal routes issues to the right department and supports SLA escalation automatically.</p>
            </div>
          </div>
        </div>

        <div className="rounded-[2rem] bg-gradient-to-br from-blue-700 via-royal to-slate-900 p-8 text-white shadow-2xl">
          <div className="rounded-[1.75rem] bg-slate-950/10 p-8 backdrop-blur-sm">
            <p className="text-sm uppercase tracking-[0.38em] text-blue-200">About CivicConnect</p>
            <h2 className="mt-5 text-3xl font-bold">A citizen-focused portal built for smarter cities.</h2>
            <p className="mt-4 text-slate-200 leading-8">
              CivicConnect brings citizens and city managers together. It simplifies reporting, improves accountability, and turns everyday civic issues into measurable results.
            </p>

            <div className="mt-8 space-y-4">
              <div className="rounded-3xl bg-white/10 p-5">
                <p className="text-sm uppercase tracking-[0.3em] text-blue-100">Citizen-friendly</p>
                <p className="mt-2 text-slate-200">Designed for everyone, with simple forms and clear updates.</p>
              </div>
              <div className="rounded-3xl bg-white/10 p-5">
                <p className="text-sm uppercase tracking-[0.3em] text-blue-100">Municipal ready</p>
                <p className="mt-2 text-slate-200">Supports administration workflows and escalations for timely resolution.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-16 rounded-3xl bg-white p-10 shadow-xl border border-slate-200">
        <div className="grid gap-10 lg:grid-cols-3">
          <div className="space-y-4">
            <p className="text-sm uppercase tracking-[0.35em] text-slate-500">How it works</p>
            <h3 className="text-3xl font-bold text-slate-900">Report, track, and resolve with confidence.</h3>
          </div>

          <div className="space-y-4">
            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
              <p className="text-sm font-semibold text-slate-800">1. Report your issue</p>
              <p className="mt-3 text-slate-600">Tell us what happened, where it happened, and attach a photo if available.</p>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
              <p className="text-sm font-semibold text-slate-800">2. Get a tracking ID</p>
              <p className="mt-3 text-slate-600">Receive an instant ticket number so you can follow updates in the portal.</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
              <p className="text-sm font-semibold text-slate-800">3. See progress</p>
              <p className="mt-3 text-slate-600">Track the ticket and know when the city has assigned or resolved the issue.</p>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
              <p className="text-sm font-semibold text-slate-800">4. Stay informed</p>
              <p className="mt-3 text-slate-600">Escalations are handled automatically if a ticket stays open too long.</p>
            </div>
          </div>
        </div>
      </section>
    </motion.div>
  );
};

export default Introduction;
