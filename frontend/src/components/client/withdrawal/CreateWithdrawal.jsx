import React, { useState } from 'react';
import Modal from '@mui/material/Modal';
import { CircularProgress } from '@mui/material';
import { ToastContainer, toast } from 'react-toastify';
import { useQuery, useQueryClient } from 'react-query';
import { useNavigate } from 'react-router-dom';
import useAuth from '../../../hooks/useAuth';
import usePost from '../../../hooks/usePost';
import useAxiosPrivate from '../../../hooks/useAxiosPrivate';
import baseURL from '../../../shared/baseURL';
import { CloseOutlined, EmailOutlined, InfoOutlined } from '@mui/icons-material';

const COINS = [
  { symbol: 'BTC',  name: 'Bitcoin',  color: '#f7931a' },
  { symbol: 'ETH',  name: 'Ethereum', color: '#627eea' },
  { symbol: 'USDT', name: 'Tether',   color: '#26a17b' },
  { symbol: 'BNB',  name: 'BNB',      color: '#f3ba2f' },
  { symbol: 'SOL',  name: 'Solana',   color: '#9945ff' },
  { symbol: 'XRP',  name: 'XRP',      color: '#00aae4' },
  { symbol: 'USDC', name: 'USD Coin', color: '#2775ca' },
  { symbol: 'ADA',  name: 'Cardano',  color: '#3cc8c8' },
  { symbol: 'DOGE', name: 'Dogecoin', color: '#c2a633' },
  { symbol: 'TRX',  name: 'TRON',     color: '#ef0027' },
  { symbol: 'LTC',  name: 'Litecoin', color: '#bfbbbb' },
  { symbol: 'MATIC',name: 'Polygon',  color: '#8247e5' },
];

const WALLET_LABELS = {
  metamask: 'MetaMask', trust_wallet: 'Trust Wallet', ledger: 'Ledger',
  trezor: 'Trezor', phantom: 'Phantom', coinbase: 'Coinbase',
  exodus: 'Exodus', binance: 'Binance', other: 'Other',
};

const inputCls = 'w-full px-3 py-2.5 bg-white/5 border border-white/10 text-white text-sm rounded-xl outline-none focus:border-emerald-500/50 transition-colors placeholder-white/20';

export default function CreateWithdrawal({ open, handleClose }) {
  const { auth } = useAuth();
  const post = usePost();
  const axiosPrivate = useAxiosPrivate();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [selectedWalletId, setSelectedWalletId] = useState('');
  const [selectedCoin, setSelectedCoin]         = useState('');
  const [amount, setAmount]                     = useState('');
  const [address, setAddress]                   = useState('');
  const [step, setStep]                         = useState(1);
  const [verificationCode, setVerificationCode] = useState('');
  const [isLoading, setIsLoading]               = useState(false);
  const [isSending, setIsSending]               = useState(false);
  const [isVerifying, setIsVerifying]           = useState(false);

  const { data: walletsData } = useQuery(
    ['my-wallets'],
    async () => (await axiosPrivate.get(`${baseURL}walletlink/mine`)).data,
    { enabled: open && !!auth?.accessToken, staleTime: 30000 }
  );
  const linkedWallets = (walletsData?.wallets || []).filter(w => w.status === 'active');

  const reset = () => {
    setSelectedWalletId(''); setSelectedCoin(''); setAmount(''); setAddress('');
    setStep(1); setVerificationCode(''); setIsLoading(false); setIsSending(false); setIsVerifying(false);
  };

  const close = () => { reset(); handleClose(); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedCoin)   { toast.error('Please select a coin'); return; }
    if (!address.trim()) { toast.error('Please enter a destination address'); return; }
    setIsSending(true);
    try {
      await post(`${baseURL}withdrawal/send-verification`, { email: auth?.user?.email }, auth?.accessToken);
      toast.success('Verification code sent to your email');
      setStep(2);
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Failed to send verification code');
    } finally { setIsSending(false); }
  };

  const handleVerify = async () => {
    if (verificationCode.length !== 6) { toast.error('Enter a valid 6-digit code'); return; }
    setIsVerifying(true);
    try {
      await post(`${baseURL}withdrawal/verify-code`, { email: auth?.user?.email, code: verificationCode }, auth?.accessToken);
      setIsLoading(true);
      const formData = new FormData();
      formData.append('amount', amount);
      formData.append('address', address);
      formData.append('coin', selectedCoin);
      formData.append('linkedWallet', selectedWalletId);
      formData.append('user', auth?.user?._id);
      formData.append('verificationCode', verificationCode);
      await post(`${baseURL}withdrawal`, formData, auth?.accessToken);
      toast.success('Withdrawal initiated!');
      queryClient.invalidateQueries('transactions');
      setTimeout(() => { close(); navigate('/user'); }, 2000);
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Something went wrong');
    } finally { setIsVerifying(false); setIsLoading(false); }
  };

  return (
    <Modal open={open} onClose={close}>
      <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <ToastContainer theme="dark" />
        <div className="bg-[#0d0d18] border border-white/10 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">

          {/* Header */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-white/8">
            <p className="text-sm font-bold text-white">Withdraw Funds</p>
            <button onClick={close} className="w-7 h-7 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center text-white/40 hover:text-white transition-colors">
              <CloseOutlined style={{ fontSize: 15 }} />
            </button>
          </div>

          <div className="p-5 space-y-5">

            {/* Step 2: Verification */}
            {step === 2 && (
              <div className="space-y-4">
                <div className="flex items-start gap-3 p-4 bg-emerald-500/5 border border-emerald-500/15 rounded-xl">
                  <EmailOutlined style={{ fontSize: 16, color: '#10b981', flexShrink: 0, marginTop: 1 }} />
                  <div>
                    <p className="text-xs font-bold text-emerald-400 mb-0.5">Email Verification</p>
                    <p className="text-xs text-white/40">A 6-digit code was sent to <span className="text-white/60">{auth?.user?.email}</span></p>
                  </div>
                </div>

                <input
                  type="text" maxLength={6} value={verificationCode}
                  onChange={e => setVerificationCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="000000"
                  className="w-full px-4 py-4 text-center text-2xl font-mono tracking-[0.5em] bg-white/5 border border-white/10 text-white rounded-xl outline-none focus:border-emerald-500/50 transition-colors placeholder-white/15"
                />

                <div className="flex gap-3">
                  <button onClick={() => setStep(1)} className="flex-1 py-2.5 text-white/50 bg-white/5 hover:bg-white/10 border border-white/8 rounded-xl text-sm font-medium transition-colors">
                    Back
                  </button>
                  <button onClick={handleVerify} disabled={isVerifying || isLoading || verificationCode.length !== 6}
                    className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold rounded-xl transition-colors disabled:opacity-40 flex items-center justify-center gap-2">
                    {(isVerifying || isLoading) && <CircularProgress size={14} style={{ color: '#fff' }} />}
                    Verify & Withdraw
                  </button>
                </div>
              </div>
            )}

            {/* Step 1: Form */}
            {step === 1 && (
              <form onSubmit={handleSubmit} className="space-y-5">

                {/* Linked wallets */}
                {linkedWallets.length > 0 && (
                  <div>
                    <label className="block text-xs font-semibold text-white/40 mb-2">
                      Linked Wallet <span className="text-white/20 font-normal">(optional)</span>
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {linkedWallets.map(w => (
                        <button key={w._id} type="button"
                          onClick={() => setSelectedWalletId(prev => prev === w._id ? '' : w._id)}
                          className={`p-3 rounded-xl border text-left transition-all ${
                            selectedWalletId === w._id
                              ? 'border-emerald-500/40 bg-emerald-500/8'
                              : 'border-white/8 bg-white/3 hover:border-white/15'
                          }`}>
                          <p className="text-xs font-semibold text-white capitalize">{WALLET_LABELS[w.walletType] || w.walletType?.replace(/_/g, ' ')}</p>
                          <p className="text-[10px] text-white/30 capitalize mt-0.5">{w.securityType?.replace(/_/g, ' ')}</p>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Coin selector */}
                <div>
                  <label className="block text-xs font-semibold text-white/40 mb-2">Select Coin <span className="text-red-400">*</span></label>
                  <div className="grid grid-cols-4 gap-2">
                    {COINS.map(c => (
                      <button key={c.symbol} type="button" onClick={() => setSelectedCoin(c.symbol)}
                        className={`p-2.5 rounded-xl border flex flex-col items-center gap-1.5 transition-all ${
                          selectedCoin === c.symbol
                            ? 'border-emerald-500/40 bg-emerald-500/8'
                            : 'border-white/8 bg-white/3 hover:border-white/15'
                        }`}>
                        <div className="w-7 h-7 rounded-full flex items-center justify-center text-[9px] font-black"
                          style={{ background: `${c.color}18`, border: `1.5px solid ${c.color}50`, color: c.color }}>
                          {c.symbol.slice(0, 4)}
                        </div>
                        <span className="text-[10px] font-semibold text-white/60">{c.symbol}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Amount */}
                <div>
                  <label className="block text-xs font-semibold text-white/40 mb-1.5">Amount <span className="text-red-400">*</span></label>
                  <input required type="number" step="0.01" min="0" value={amount}
                    onChange={e => setAmount(e.target.value)}
                    placeholder="Enter withdrawal amount"
                    className={inputCls} />
                </div>

                {/* Destination address */}
                <div>
                  <label className="block text-xs font-semibold text-white/40 mb-1.5">
                    Destination Address {selectedCoin && <span className="text-emerald-400">({selectedCoin})</span>} <span className="text-red-400">*</span>
                  </label>
                  <input required type="text" value={address} onChange={e => setAddress(e.target.value)}
                    placeholder={`Enter your ${selectedCoin || 'crypto'} receiving address`}
                    className={`${inputCls} font-mono`} />
                </div>

                <div className="flex items-start gap-2.5 p-3 bg-white/3 border border-white/8 rounded-xl">
                  <InfoOutlined style={{ fontSize: 13, color: 'rgba(255,255,255,0.25)', flexShrink: 0, marginTop: 1 }} />
                  <p className="text-[10px] text-white/30 leading-relaxed">A verification code will be sent to your email to confirm this withdrawal.</p>
                </div>

                <div className="flex gap-3">
                  <button type="button" onClick={close} className="flex-1 py-2.5 text-white/50 bg-white/5 hover:bg-white/10 border border-white/8 rounded-xl text-sm font-medium transition-colors">
                    Cancel
                  </button>
                  <button type="submit" disabled={isSending}
                    className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold rounded-xl transition-colors disabled:opacity-40 flex items-center justify-center gap-2">
                    {isSending && <CircularProgress size={14} style={{ color: '#fff' }} />}
                    Continue
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}
