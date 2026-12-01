import React, { useState } from 'react'
import usePost from "../../../hooks/usePost";
import useAuth from "../../../hooks/useAuth";
import baseURL from '../../../shared/baseURL';
import Modal from '@mui/material/Modal';
import { useForm } from "react-hook-form";
import { ToastContainer, toast } from "react-toastify";
import { useQueryClient, useMutation } from "react-query";
import { CircularProgress } from '@mui/material';
import { AutoGraph, Close } from '@mui/icons-material';

const AddProfit = ({open, handleClose, userId}) => {
  const queryClient = useQueryClient();
  const post = usePost();
  const { auth } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const { register, handleSubmit, reset, formState: { errors } } = useForm({ mode: 'all' });

  const submit = async (data) => {
    setIsLoading(true);
    setError(null);
    try {
      await post(`${baseURL}user/ai-trading-profit/${userId}`, { amount: Number(data.amount) }, auth?.accessToken);
    } catch (err) {
      setIsLoading(false);
      setError(err.response?.data?.error || err.message);
      throw err;
    }
  };

  const { mutate } = useMutation(submit, {
    onSuccess: () => {
      setIsLoading(false);
      queryClient.invalidateQueries('client');
      toast.success('AI trading profit credited successfully');
      reset();
      setTimeout(handleClose, 2000);
    },
    onError: () => setIsLoading(false)
  });

  return (
    <Modal open={open} onClose={handleClose} className="flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 w-full max-w-md overflow-hidden">
        <ToastContainer />

        {/* Header */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 dark:bg-blue-800 rounded-full">
              <AutoGraph className="text-blue-600 dark:text-blue-400" fontSize="small" />
            </div>
            <div>
              <h3 className="text-base font-bold text-gray-900 dark:text-white">AI Trading Profit</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">Credits to main balance + notifies user</p>
            </div>
          </div>
          <button onClick={handleClose} className="p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded-lg transition-colors">
            <Close fontSize="small" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(mutate)} className="p-6 space-y-5">
          <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 text-xs text-blue-700 dark:text-blue-300 space-y-1">
            <p>• Amount is added directly to the user's <strong>main balance</strong></p>
            <p>• Tracked separately under <strong>AI Trading Profit</strong></p>
            <p>• User receives an <strong>in-app notification</strong> with the profit amount</p>
          </div>

          <div>
            <label className="block mb-1.5 text-sm font-medium text-gray-700 dark:text-gray-300">
              Profit Amount (USD)
            </label>
            <input
              type="number"
              step="0.01"
              min="0.01"
              placeholder="e.g. 250.00"
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              {...register('amount', {
                required: 'Amount is required',
                min: { value: 0.01, message: 'Amount must be greater than 0' }
              })}
            />
            {errors.amount && <p className="mt-1 text-xs text-red-500">{errors.amount.message}</p>}
          </div>

          {error && (
            <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
              <p className="text-red-600 dark:text-red-400 text-sm">{error}</p>
            </div>
          )}

          <div className="flex gap-3">
            <button type="button" onClick={handleClose} className="flex-1 py-2.5 text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg font-medium text-sm transition-colors">
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isLoading ? <><CircularProgress size={15} style={{ color: 'white' }} /> Processing...</> : 'Credit Profit'}
            </button>
          </div>
        </form>
      </div>
    </Modal>
  );
};

export default AddProfit;
