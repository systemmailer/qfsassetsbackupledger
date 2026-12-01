import React, { useState, useEffect } from 'react';
import useAuth from '../../../hooks/useAuth';
import baseURL from '../../../shared/baseURL';
import Modal from '@mui/material/Modal';
import { useForm } from 'react-hook-form';
import { ToastContainer, toast } from 'react-toastify';
import { useQueryClient, useMutation } from 'react-query';
import { useNavigate } from 'react-router-dom';
import { CircularProgress } from '@mui/material';
import useFetch from '../../../hooks/useFetch';
import useAxiosPrivate from '../../../hooks/useAxiosPrivate';
import { CloseOutlined, ContentCopyOutlined, CheckOutlined, WarningAmberOutlined, InfoOutlined } from '@mui/icons-material';

const STEPS = ['Send Crypto', 'Enter Details', 'Review & Submit'];

const inputCls = 'w-full px-3 py-2.5 bg-white/5 border border-white/10 text-white text-sm rounded-xl outline-none focus:border-emerald-500/50 transition-colors placeholder-white/20 font-mono';

const CreateDeposit = ({ open, handleClose, methodId }) => {
  const queryClient = useQueryClient();
  const { auth } = useAuth();
  const navigate = useNavigate();
  const fetch = useFetch();
  const axiosPrivate = useAxiosPrivate();

  const [step, setStep] = useState(1);
  const [methodDetails, setMethodDetails] = useState(null);
  const [copied, setCopied] = useState(false);
  const [proofFile, setProofFile] = useState(null);
  const [proofPreview, setProofPreview] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const { register, handleSubmit, watch, formState: { errors }, reset } = useForm({ mode: 'all' });
  const watchedAmount = watch('amount');
  const watchedTxHash = watch('txHash');

  useEffect(() => {
    if (!open) { setStep(1); setProofFile(null); setProofPreview(null); reset(); return; }
    if (methodId) {
      fetch(`${baseURL}depositmethod/${methodId}`).then(res => setMethodDetails(res.data));
    }
  }, [open, methodId]);

  const copyAddress = () => {
    navigator.clipboard.writeText(methodDetails?.value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleProofChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setProofFile(file);
    setProofPreview(URL.createObjectURL(file));
  };

  const submitDeposit = async (data) => {
    setIsLoading(true);
    const formData = new FormData();
    formData.append('amount', data.amount);
    formData.append('user', auth?.user?._id);
    formData.append('depositMethod', methodId);
    formData.append('txHash', data.txHash || '');
    formData.append('coinSymbol', methodDetails?.coinSymbol || '');
    formData.append('network', methodDetails?.network || '');
    if (proofFile) formData.append('proofOfPayment', proofFile);
    return axiosPrivate.post(`${baseURL}deposit`, formData, {
      headers: { 'Content-Type': 'multipart/form-data', 'Authorization': `Bearer ${auth?.accessToken}` }
    });
  };

  const { mutate } = useMutation(submitDeposit, {
    onSuccess: () => {
      setIsLoading(false);
      queryClient.invalidateQueries('deposits');
      toast.success('Deposit submitted! Awaiting confirmation.');
      setTimeout(() => { handleClose(); navigate('/user/deposits'); }, 2500);
    },
    onError: (err) => {
      setIsLoading(false);
      toast.error(err?.response?.data?.error || 'Deposit failed. Please try again.');
    }
  });

  // Step indicator
  const StepBar = () => (
    <div className="flex items-center mb-6">
      {STEPS.map((label, i) => {
        const num = i + 1;
        const done = step > num;
        const active = step === num;
        return (
          <React.Fragment key={num}>
            <div className="flex flex-col items-center gap-1 flex-shrink-0">
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                done ? 'bg-emerald-500 text-white' : active ? 'bg-emerald-500/20 border border-emerald-500/50 text-emerald-400' : 'bg-white/5 border border-white/10 text-white/30'
              }`}>
                {done ? '✓' : num}
              </div>
              <span className={`text-[9px] font-semibold whitespace-nowrap ${active ? 'text-emerald-400' : 'text-white/25'}`}>{label}</span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={`flex-1 h-px mx-2 mb-4 ${step > num ? 'bg-emerald-500' : 'bg-white/8'}`} />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );

  return (
    <Modal open={open} onClose={handleClose}>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
        <ToastContainer theme="dark" />
        <div className="w-full max-w-lg max-h-[92vh] overflow-y-auto bg-[#0d0d18] border border-white/10 rounded-2xl">

          {/* Header */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-white/8">
            <div>
              <p className="text-sm font-bold text-white">Make a Deposit</p>
              {methodDetails?.name && <p className="text-xs text-white/35 mt-0.5">{methodDetails.name}</p>}
            </div>
            <button onClick={handleClose} className="w-7 h-7 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center text-white/40 hover:text-white transition-colors">
              <CloseOutlined style={{ fontSize: 15 }} />
            </button>
          </div>

          <div className="p-5">
            <StepBar />

            {/* Step 1 */}
            {step === 1 && (
              <div className="space-y-4">
                <div className="flex items-start gap-3 p-3.5 bg-amber-500/8 border border-amber-500/20 rounded-xl">
                  <WarningAmberOutlined style={{ fontSize: 16, color: '#fbbf24', flexShrink: 0, marginTop: 1 }} />
                  <p className="text-xs text-amber-300/80 leading-relaxed">
                    Only send <span className="font-bold text-amber-300">{methodDetails?.coinSymbol || methodDetails?.name}</span> to this address. Sending any other asset will result in permanent loss.
                  </p>
                </div>

                <div className="bg-white/3 border border-white/8 rounded-xl divide-y divide-white/6">
                  <div className="flex items-center justify-between px-4 py-3">
                    <span className="text-xs text-white/40">Network</span>
                    <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">{methodDetails?.network || 'N/A'}</span>
                  </div>
                  <div className="flex items-center justify-between px-4 py-3">
                    <span className="text-xs text-white/40">Deposit Limits</span>
                    <span className="text-xs font-semibold text-white">${methodDetails?.minAmount?.toLocaleString()} – ${methodDetails?.maxAmount?.toLocaleString()}</span>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold text-white/40 mb-2">Wallet Address</p>
                  <div className="flex items-center gap-2 p-3 bg-white/3 border border-white/8 rounded-xl">
                    <p className="flex-1 font-mono text-xs text-white/70 break-all">{methodDetails?.value}</p>
                    <button onClick={copyAddress}
                      className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${
                        copied ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400' : 'bg-white/5 border-white/10 text-white/50 hover:text-white hover:bg-white/10'
                      }`}>
                      {copied ? <><CheckOutlined style={{ fontSize: 12 }} />Copied</> : <><ContentCopyOutlined style={{ fontSize: 12 }} />Copy</>}
                    </button>
                  </div>
                </div>

                {methodDetails?.description && (
                  <div className="flex items-start gap-2.5 p-3.5 bg-white/3 border border-white/8 rounded-xl">
                    <InfoOutlined style={{ fontSize: 14, color: 'rgba(255,255,255,0.3)', flexShrink: 0, marginTop: 1 }} />
                    <p className="text-xs text-white/50 leading-relaxed">{methodDetails.description}</p>
                  </div>
                )}

                <button type="button" disabled={!methodDetails} onClick={() => setStep(2)}
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold rounded-xl transition-colors disabled:opacity-40">
                  I've Sent the Crypto →
                </button>
              </div>
            )}

            {/* Step 2 */}
            {step === 2 && (
              <form className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-white/40 mb-1.5">Amount (USD) <span className="text-red-400">*</span></label>
                  <input type="number" step="0.01"
                    placeholder={`Min $${methodDetails?.minAmount} – Max $${methodDetails?.maxAmount}`}
                    className={inputCls}
                    {...register('amount', {
                      required: 'Amount is required',
                      min: { value: methodDetails?.minAmount, message: `Minimum is $${methodDetails?.minAmount}` },
                      max: { value: methodDetails?.maxAmount, message: `Maximum is $${methodDetails?.maxAmount}` },
                    })}
                  />
                  {errors.amount && <p className="text-red-400 text-xs mt-1">{errors.amount.message}</p>}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-white/40 mb-1.5">Transaction Hash <span className="text-white/20 font-normal">(recommended)</span></label>
                  <input type="text" placeholder="Paste your transaction hash" className={inputCls} {...register('txHash')} />
                  <p className="text-[10px] text-white/25 mt-1">Found in your wallet's transaction history after sending</p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-white/40 mb-1.5">Proof of Payment <span className="text-white/20 font-normal">(screenshot)</span></label>
                  <label className="flex flex-col items-center justify-center w-full h-28 border border-dashed border-white/15 rounded-xl cursor-pointer hover:border-emerald-500/40 transition-colors bg-white/3">
                    {proofPreview
                      ? <img src={proofPreview} alt="proof" className="h-full w-full object-contain rounded-xl p-1" />
                      : <div className="text-center">
                          <svg className="w-7 h-7 text-white/20 mx-auto mb-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                          <p className="text-xs text-white/30">Click to upload screenshot</p>
                        </div>
                    }
                    <input type="file" accept="image/*" className="hidden" onChange={handleProofChange} />
                  </label>
                </div>

                <div className="flex gap-3 pt-1">
                  <button type="button" onClick={() => setStep(1)} className="flex-1 py-2.5 text-white/50 bg-white/5 hover:bg-white/10 border border-white/8 rounded-xl text-sm font-medium transition-colors">← Back</button>
                  <button type="button" disabled={!watchedAmount || !!errors.amount} onClick={() => setStep(3)}
                    className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold rounded-xl transition-colors disabled:opacity-40">
                    Review →
                  </button>
                </div>
              </form>
            )}

            {/* Step 3 */}
            {step === 3 && (
              <form onSubmit={handleSubmit((d) => mutate(d))} className="space-y-4">
                <div className="bg-white/3 border border-white/8 rounded-xl divide-y divide-white/6">
                  <div className="px-4 py-2.5 flex justify-between items-center">
                    <span className="text-xs text-white/40">Method</span>
                    <span className="text-xs font-semibold text-white">{methodDetails?.name}</span>
                  </div>
                  <div className="px-4 py-2.5 flex justify-between items-center">
                    <span className="text-xs text-white/40">Network</span>
                    <span className="text-xs font-semibold text-emerald-400">{methodDetails?.network || 'N/A'}</span>
                  </div>
                  <div className="px-4 py-2.5 flex justify-between items-center">
                    <span className="text-xs text-white/40">Amount</span>
                    <span className="text-sm font-black text-emerald-400">${Number(watchedAmount).toLocaleString()}</span>
                  </div>
                  <div className="px-4 py-2.5 flex justify-between items-center">
                    <span className="text-xs text-white/40">TxHash</span>
                    <span className="font-mono text-xs text-white/50 max-w-[180px] truncate">{watchedTxHash || '—'}</span>
                  </div>
                  <div className="px-4 py-2.5 flex justify-between items-center">
                    <span className="text-xs text-white/40">Proof</span>
                    <span className="text-xs text-white/50">{proofFile ? proofFile.name : '—'}</span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 p-3.5 bg-emerald-500/5 border border-emerald-500/15 rounded-xl">
                  <InfoOutlined style={{ fontSize: 14, color: '#10b981', flexShrink: 0, marginTop: 1 }} />
                  <p className="text-xs text-emerald-300/70 leading-relaxed">Your deposit will be reviewed and credited within 5–60 minutes after blockchain confirmation.</p>
                </div>

                <div className="flex gap-3 pt-1">
                  <button type="button" onClick={() => setStep(2)} className="flex-1 py-2.5 text-white/50 bg-white/5 hover:bg-white/10 border border-white/8 rounded-xl text-sm font-medium transition-colors">← Back</button>
                  <button type="submit" disabled={isLoading}
                    className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold rounded-xl transition-colors disabled:opacity-40 flex items-center justify-center gap-2">
                    {isLoading ? <><CircularProgress size={14} style={{ color: 'white' }} /> Submitting...</> : 'Submit Deposit'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default CreateDeposit;
