import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { useMutation, useQueryClient } from 'react-query';
import { toast, ToastContainer } from 'react-toastify';
import { CircularProgress } from '@mui/material';
import {
  SupportAgentOutlined,
  EmailOutlined,
  ShieldOutlined,
  Send,
  ExpandMoreOutlined,
  ExpandLessOutlined,
  HexagonOutlined,
  AccessTimeOutlined,
  VerifiedUserOutlined,
  PublicOutlined,
  CheckCircleOutline,
} from '@mui/icons-material';
import usePost from '../../hooks/usePost';
import baseURL from '../../shared/baseURL';

const FAQS = [
  {
    q: 'How does QFS Assets Backup Ledger protect my assets?',
    a: 'QFS uses Kyber-1024 post-quantum encryption to encrypt your assets, then shards and distributes them across 12 global nodes. Even if multiple nodes are compromised, your assets remain fully protected and recoverable.',
  },
  {
    q: 'What happens if I lose my wallet or seed phrase?',
    a: 'If you\'ve linked your wallet to QFS, our zero-knowledge recovery protocol lets you recover your assets without exposing your private credentials. Recovery is instant and fully verifiable on-chain.',
  },
  {
    q: 'Which blockchains does QFS support?',
    a: 'QFS supports 50+ blockchain networks including Bitcoin, Ethereum, Solana, BNB Chain, Polygon, Avalanche, Tron, Cosmos, and all major EVM-compatible chains.',
  },
  {
    q: 'How does the $100M coverage work?',
    a: 'Every asset in your QFS vault is covered under our policy underwritten by Lloyd\'s of London. In the event of a verified breach attributable to QFS infrastructure, you are made whole — no deductibles.',
  },
  {
    q: 'How do I request a QFS card?',
    a: 'Log into your dashboard, navigate to the Card section, fill in your details and select your card type. Once approved, you\'ll receive a unique card reference code.',
  },
  {
    q: 'How long does asset recovery take?',
    a: 'Recovery of virtual assets is near-instant. Physical card delivery takes 5–10 business days. All recovery operations are logged on-chain for full auditability.',
  },
];

function FAQItem({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={`border rounded-xl transition-colors duration-200 ${open ? 'border-emerald-500/25 bg-emerald-500/3' : 'border-white/8 bg-white/3'}`}>
      <button onClick={() => setOpen(v => !v)}
        className="w-full flex items-center justify-between px-5 py-4 text-left gap-4">
        <span className="text-sm font-bold text-white">{q}</span>
        {open
          ? <ExpandLessOutlined style={{ fontSize: 18, color: '#10b981', flexShrink: 0 }} />
          : <ExpandMoreOutlined style={{ fontSize: 18, color: 'rgba(255,255,255,0.3)', flexShrink: 0 }} />
        }
      </button>
      {open && (
        <div className="px-5 pb-4">
          <p className="text-sm text-white/50 leading-relaxed">{a}</p>
        </div>
      )}
    </div>
  );
}

export default function Support() {
  const post = usePost();
  const queryClient = useQueryClient();
  const [isLoading, setIsLoading] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm({ mode: 'all' });

  const sendMessage = async (data) => {
    setIsLoading(true);
    const formData = new FormData();
    for (const key in data) formData.append(key, data[key]);
    try {
      await post(`${baseURL}messagereq`, formData);
      toast.success('Message sent! Our team will respond within 1 hour.');
      setTimeout(() => reset(), 2000);
    } catch (err) {
      toast.error(err.response?.data?.error || err.message);
    } finally { setIsLoading(false); }
  };

  const { mutate } = useMutation(sendMessage, {
    onSuccess: () => queryClient.invalidateQueries('/support'),
  });

  const inputCls = 'w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-sm placeholder-white/25 focus:outline-none focus:border-emerald-500/50 transition-colors duration-200';
  const labelCls = 'block mb-1.5 text-xs font-semibold text-white/50';

  return (
    <div className="bg-qfs-bg text-white pt-20 min-h-screen">
      <ToastContainer theme="dark" />

      {/* Breadcrumb */}
      <div className="px-6 md:px-12 pb-8">
        <nav className="flex items-center gap-2 text-sm">
          <Link to="/" className="text-emerald-400 hover:text-emerald-300 font-medium transition-colors">Home</Link>
          <span className="text-white/20">/</span>
          <span className="text-white/50">Support</span>
        </nav>
      </div>

      {/* Hero */}
      <section className="relative max-w-7xl mx-auto px-6 md:px-12 pb-20 overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[250px] bg-emerald-500/5 rounded-full blur-[100px] pointer-events-none" />
        <motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}
          className="text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-2 mb-6 rounded-full border border-emerald-500/25 bg-emerald-500/5">
            <HexagonOutlined style={{ fontSize: 13, color: '#10b981' }} />
            <span className="text-xs font-bold text-emerald-400 tracking-widest uppercase">24/7 Support</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-black leading-tight mb-6 font-display">
            Real people,{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-qfs-cyan">
              ready to help
            </span>
          </h1>
          <p className="text-lg text-white/50 leading-relaxed">
            Our security specialists are available around the clock. Whether you need help with asset recovery, wallet linking, or anything else — we respond within 1 hour.
          </p>
        </motion.div>
      </section>

      {/* Contact channels */}
      <section className="border-t border-white/8 py-16 px-6 md:px-12 bg-qfs-navy">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-16">
            {[
              {
                icon: <SupportAgentOutlined fontSize="large" />,
                title: 'Live Chat',
                value: 'Instant response',
                sub: 'Available 24/7 in your dashboard',
                color: '#10b981',
              },
              {
                icon: <EmailOutlined fontSize="large" />,
                title: 'Email Support',
                value: 'support@qfsassetsbackupledger.com',
                sub: 'Response within 1 hour',
                color: '#a855f7',
              },
              {
                icon: <ShieldOutlined fontSize="large" />,
                title: 'Emergency Recovery',
                value: 'Priority line',
                sub: 'For urgent asset recovery cases',
                color: '#f59e0b',
              },
            ].map((c, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                className="p-6 rounded-2xl border border-white/8 bg-white/3 text-center hover:border-white/15 transition-colors duration-300">
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4"
                  style={{ background: `${c.color}15`, border: `1px solid ${c.color}30`, color: c.color }}>
                  {c.icon}
                </div>
                <h3 className="text-base font-bold text-white mb-1">{c.title}</h3>
                <p className="text-sm font-semibold mb-1" style={{ color: c.color }}>{c.value}</p>
                <p className="text-xs text-white/35">{c.sub}</p>
              </motion.div>
            ))}
          </div>

          {/* Form + FAQ */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">

            {/* Contact form */}
            <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} transition={{ duration: 0.7 }}>
              <div className="p-7 rounded-2xl border border-white/8 bg-white/3">
                <h2 className="text-xl font-black text-white mb-2">Send a message</h2>
                <p className="text-sm text-white/40 mb-6">Describe your issue and a specialist will respond within 1 hour.</p>

                <form onSubmit={handleSubmit(d => mutate(d))} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls}>Full Name *</label>
                      <input {...register('name', { required: 'Required' })} className={inputCls} placeholder="John Doe" />
                      {errors.name && <p className="text-red-400 text-xs mt-1">{errors.name.message}</p>}
                    </div>
                    <div>
                      <label className={labelCls}>Email *</label>
                      <input type="email" {...register('email', { required: 'Required' })} className={inputCls} placeholder="you@example.com" />
                      {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email.message}</p>}
                    </div>
                  </div>
                  <div>
                    <label className={labelCls}>Phone</label>
                    <input {...register('phone')} className={inputCls} placeholder="+1 234 567 8900" />
                  </div>
                  <div>
                    <label className={labelCls}>Subject *</label>
                    <select {...register('subject', { required: 'Required' })} className={inputCls}>
                      <option value="" style={{ background: '#0a0a1f' }}>Select a topic…</option>
                      <option value="asset_recovery" style={{ background: '#0a0a1f' }}>Asset Recovery</option>
                      <option value="wallet_linking" style={{ background: '#0a0a1f' }}>Wallet Linking</option>
                      <option value="card_request" style={{ background: '#0a0a1f' }}>Card Request</option>
                      <option value="insurance_claim" style={{ background: '#0a0a1f' }}>Coverage Claim</option>
                      <option value="account" style={{ background: '#0a0a1f' }}>Account Issue</option>
                      <option value="other" style={{ background: '#0a0a1f' }}>Other</option>
                    </select>
                    {errors.subject && <p className="text-red-400 text-xs mt-1">{errors.subject.message}</p>}
                  </div>
                  <div>
                    <label className={labelCls}>Message *</label>
                    <textarea {...register('message', { required: 'Required' })} rows={5}
                      className={`${inputCls} resize-none`}
                      placeholder="Describe your issue in detail. Include any reference codes if applicable." />
                    {errors.message && <p className="text-red-400 text-xs mt-1">{errors.message.message}</p>}
                  </div>
                  <button type="submit" disabled={isLoading}
                    className="w-full py-3.5 rounded-xl font-bold text-sm text-white bg-emerald-600 hover:bg-emerald-500 transition-colors duration-200 disabled:opacity-50 flex items-center justify-center gap-2">
                    {isLoading
                      ? <><CircularProgress size={15} style={{ color: '#fff' }} />Sending…</>
                      : <><Send style={{ fontSize: 15 }} />Send Message</>
                    }
                  </button>
                </form>
              </div>
            </motion.div>

            {/* FAQ */}
            <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} transition={{ duration: 0.7 }}>
              <h2 className="text-xl font-black text-white mb-2">Frequently asked questions</h2>
              <p className="text-sm text-white/40 mb-6">Quick answers to the most common questions.</p>
              <div className="space-y-3">
                {FAQS.map((f, i) => <FAQItem key={i} q={f.q} a={f.a} />)}
              </div>
            </motion.div>

          </div>
        </div>
      </section>

      {/* Bottom trust bar */}
      <section className="py-12 px-6 md:px-12 border-t border-white/8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {[
              { icon: <AccessTimeOutlined style={{ fontSize: 28, color: '#10b981' }} />,    label: '< 1 Hour',  sub: 'Average response time' },
              { icon: <VerifiedUserOutlined style={{ fontSize: 28, color: '#f59e0b' }} />,  label: '$100M',     sub: 'Asset coverage' },
              { icon: <PublicOutlined style={{ fontSize: 28, color: '#00f5ff' }} />,        label: '24/7',      sub: 'Global support team' },
              { icon: <CheckCircleOutline style={{ fontSize: 28, color: '#10b981' }} />,    label: '100%',      sub: 'Recovery success rate' },
            ].map((s, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                className="flex flex-col items-center gap-2">
                {s.icon}
                <p className="text-xl font-black text-white">{s.label}</p>
                <p className="text-xs text-white/35">{s.sub}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

    </div>
  );
}
