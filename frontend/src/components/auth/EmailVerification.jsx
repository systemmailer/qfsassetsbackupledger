import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  MarkEmailReadOutlined,
  RefreshOutlined,
  ArrowBackOutlined,
  ShieldOutlined,
} from '@mui/icons-material';
import axios from '../../api/axios';

const EmailVerification = ({ email, onVerified, onBack }) => {
  const [verificationCode, setVerificationCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [isResending, setIsResending] = useState(false);
  const [countdown, setCountdown] = useState(60);
  const [canResend, setCanResend] = useState(false);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(c => c - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setCanResend(true);
    }
  }, [countdown]);

  const handleVerify = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    try {
      const response = await axios.post('auth/verify-email', { email, code: verificationCode });
      if (response.data.success) onVerified();
      else setError('Invalid verification code. Please try again.');
    } catch (err) {
      setError(err.response?.data?.message || 'Verification failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    setIsResending(true);
    setError('');
    try {
      await axios.post('auth/resend-verification', { email });
      setCountdown(60);
      setCanResend(false);
    } catch {
      setError('Failed to resend code. Please try again.');
    } finally {
      setIsResending(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="w-full"
    >
      {/* Header */}
      <div className="text-center mb-8">
        <motion.div
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.1, type: 'spring' }}
          className="w-16 h-16 rounded-2xl bg-gradient-to-br from-qfs-cyan/20 to-qfs-purple/20 border border-qfs-cyan/30 flex items-center justify-center mx-auto mb-5"
        >
          <MarkEmailReadOutlined style={{ fontSize: 30, color: '#00f5ff' }} />
        </motion.div>
        <h2 className="text-2xl font-black text-white mb-2 font-display">Verify Your Email</h2>
        <p className="text-sm text-white/50 leading-relaxed">
          We sent a 6-digit code to{' '}
          <span className="text-qfs-cyan font-semibold">{email}</span>
        </p>
      </div>

      <form onSubmit={handleVerify} className="space-y-5">
        {/* Code input */}
        <div>
          <label className="block mb-2 text-xs font-bold text-white/50 uppercase tracking-wider text-center">
            Enter 6-Digit Code
          </label>
          <input
            type="text"
            value={verificationCode}
            onChange={e => setVerificationCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
            placeholder="• • • • • •"
            className="w-full px-4 py-4 rounded-xl bg-white/5 border border-white/10 text-white text-2xl font-black font-mono text-center tracking-[0.5em] placeholder-white/15 focus:outline-none focus:border-qfs-cyan/50 focus:bg-white/8 transition-all duration-200"
            maxLength={6}
            required
          />
          {/* Progress dots */}
          <div className="flex justify-center gap-2 mt-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <motion.div
                key={i}
                animate={{
                  backgroundColor: i < verificationCode.length ? '#00f5ff' : 'rgba(255,255,255,0.1)',
                  scale: i < verificationCode.length ? 1.2 : 1,
                }}
                transition={{ duration: 0.15 }}
                className="w-2 h-2 rounded-full"
              />
            ))}
          </div>
        </div>

        {/* Error */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm"
          >
            <span className="text-base">⚠</span>
            {error}
          </motion.div>
        )}

        {/* Security note */}
        <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-qfs-cyan/5 border border-qfs-cyan/15">
          <ShieldOutlined style={{ fontSize: 14, color: '#00f5ff' }} />
          <p className="text-[11px] text-white/40">
            This code expires in 10 minutes. Never share it with anyone.
          </p>
        </div>

        {/* Verify button */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          type="submit"
          disabled={isLoading || verificationCode.length !== 6}
          className="w-full py-3.5 rounded-xl font-bold text-sm text-qfs-bg bg-qfs-cyan hover:brightness-110 transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-[0_0_25px_rgba(0,245,255,0.2)]"
        >
          {isLoading ? (
            <>
              <div className="w-4 h-4 border-2 border-qfs-bg/50 border-t-qfs-bg rounded-full animate-spin" />
              Verifying…
            </>
          ) : (
            'Verify & Activate Account'
          )}
        </motion.button>

        {/* Resend */}
        <div className="text-center">
          <p className="text-xs text-white/35 mb-2">Didn't receive the code?</p>
          <button
            type="button"
            onClick={handleResend}
            disabled={!canResend || isResending}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-qfs-cyan hover:text-white disabled:text-white/25 disabled:cursor-not-allowed transition-colors duration-200"
          >
            <RefreshOutlined style={{ fontSize: 14 }} className={isResending ? 'animate-spin' : ''} />
            {isResending ? 'Resending…' : canResend ? 'Resend Code' : `Resend in ${countdown}s`}
          </button>
        </div>

        {/* Back */}
        <button
          type="button"
          onClick={onBack}
          className="w-full py-3 rounded-xl text-sm font-semibold text-white/50 border border-white/10 bg-white/3 hover:bg-white/8 hover:text-white transition-all duration-200 flex items-center justify-center gap-2"
        >
          <ArrowBackOutlined fontSize="small" />
          Back to Sign Up
        </button>
      </form>
    </motion.div>
  );
};

export default EmailVerification;
