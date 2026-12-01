import React, { useState } from 'react'
import usePost from "../../../hooks/usePost";
import useAuth from "../../../hooks/useAuth";
import baseURL from '../../../shared/baseURL';
import Modal from '@mui/material/Modal';
import { useForm } from "react-hook-form";
import { ToastContainer, toast } from "react-toastify";
import { useQueryClient, useMutation } from "react-query";
import { useNavigate } from 'react-router-dom';
import { CircularProgress } from '@mui/material';
import { Close, Add, AccountBalance } from '@mui/icons-material';
import VaultKeyPrompt from '../subcomponents/VaultKeyPrompt';

const CreateDepositMethod = ({ open, handleClose }) => {
  const queryClient = useQueryClient();
  const post = usePost();
  const { auth } = useAuth();
  const url = `${baseURL}depositmethod`;
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [vaultOpen, setVaultOpen] = useState(false);
  const [pendingData, setPendingData] = useState(null);

  const { register, handleSubmit, reset, formState: { errors } } = useForm({ mode: 'all' });

  const createMethod = async ([data, vaultKey]) => {
    setIsLoading(true);
    if (!auth?.accessToken) { navigate('/login'); return; }
    const formData = new FormData();
    for (const key in data) formData.append(key, data[key]);
    try {
      await post(url, formData, auth.accessToken, { 'x-vault-key': vaultKey });
    } catch (err) {
      setIsLoading(false);
      toast.error(err.response?.data?.message || err.response?.data?.error || err.message);
      throw err;
    }
  };

  const { mutate } = useMutation(createMethod, {
    onSuccess: () => {
      setIsLoading(false);
      queryClient.invalidateQueries('depositmethods');
      toast.success('Deposit Method Created Successfully');
      reset();
      setTimeout(handleClose, 2000);
    },
    onError: () => setIsLoading(false)
  });

  const onSubmit = (data) => {
    setPendingData(data);
    setVaultOpen(true);
  };

  const onVaultConfirm = (vaultKey) => {
    setVaultOpen(false);
    mutate([pendingData, vaultKey]);
  };

  return (
    <>
    <Modal open={open} onClose={handleClose} className="flex items-center justify-center p-4">
      <div className="bg-white dark:bg-midnight rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-800 w-full max-w-lg max-h-[92vh] overflow-hidden">
        <ToastContainer />

        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-4 relative flex items-center gap-3">
          <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
            <AccountBalance className="text-white" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white">Create Deposit Method</h3>
            <p className="text-blue-100 text-sm">Add a new payment method for deposits</p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="absolute top-4 right-4 w-8 h-8 bg-white/20 hover:bg-white/30 rounded-lg flex items-center justify-center transition-colors"
          >
            <Close className="text-white" fontSize="small" />
          </button>
        </div>

        {/* Form */}
        <div className="p-6 overflow-y-auto max-h-[calc(92vh-88px)]">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">

            {/* Name */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-1">
                Method Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                {...register('name', { required: 'Method name is required' })}
                className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 dark:text-white placeholder-gray-400 transition-colors"
                placeholder="e.g., Bitcoin, USDT (TRC20)"
              />
              {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
            </div>

            {/* Coin Symbol + Network */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-1">
                  Coin Symbol
                </label>
                <input
                  type="text"
                  {...register('coinSymbol')}
                  className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 dark:text-white placeholder-gray-400 transition-colors"
                  placeholder="e.g., BTC, USDT, ETH"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-1">
                  Network
                </label>
                <input
                  type="text"
                  {...register('network')}
                  className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 dark:text-white placeholder-gray-400 transition-colors"
                  placeholder="e.g., TRC20, ERC20, BEP20"
                />
              </div>
            </div>

            {/* Wallet Address */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-1">
                Wallet Address <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                {...register('value', { required: 'Wallet address is required' })}
                className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 dark:text-white font-mono text-sm placeholder-gray-400 transition-colors"
                placeholder="Enter wallet address"
              />
              {errors.value && <p className="mt-1 text-xs text-red-600">{errors.value.message}</p>}
            </div>

            {/* Min / Max */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-1">
                  Min. Amount ($) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  {...register('minAmount', { required: 'Required', min: { value: 0, message: 'Must be positive' } })}
                  className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 dark:text-white placeholder-gray-400 transition-colors"
                  placeholder="100"
                />
                {errors.minAmount && <p className="mt-1 text-xs text-red-600">{errors.minAmount.message}</p>}
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-1">
                  Max. Amount ($) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  {...register('maxAmount', { required: 'Required', min: { value: 0, message: 'Must be positive' } })}
                  className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 dark:text-white placeholder-gray-400 transition-colors"
                  placeholder="50000"
                />
                {errors.maxAmount && <p className="mt-1 text-xs text-red-600">{errors.maxAmount.message}</p>}
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-1">
                Description / Instructions
              </label>
              <textarea
                rows={3}
                {...register('description')}
                className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 dark:text-white placeholder-gray-400 transition-colors resize-none"
                placeholder="Any special instructions for users making deposits with this method"
              />
            </div>

            {/* isActive toggle */}
            <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
              <div>
                <p className="text-sm font-semibold text-gray-900 dark:text-white">Active</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">Users can see and use this method</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" defaultChecked {...register('isActive')} className="sr-only peer" />
                <div className="w-11 h-6 bg-gray-300 peer-focus:ring-2 peer-focus:ring-blue-500 rounded-full peer dark:bg-gray-600 peer-checked:bg-blue-600 transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-5" />
              </label>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 px-6 py-3 text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 rounded-xl font-semibold shadow-lg transition-all disabled:cursor-not-allowed"
            >
              {isLoading ? <CircularProgress size={20} style={{ color: 'white' }} /> : <><Add fontSize="small" /> Create Deposit Method</>}
            </button>
          </form>
        </div>
      </div>
    </Modal>

    <VaultKeyPrompt
      open={vaultOpen}
      onConfirm={onVaultConfirm}
      onCancel={() => { setVaultOpen(false); setIsLoading(false); }}
    />
    </>
  );
};

export default CreateDepositMethod;
