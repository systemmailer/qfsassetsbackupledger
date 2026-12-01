import React, { useState } from 'react';
import { useMutation } from 'react-query';
import useAxiosPrivate from '../../../hooks/useAxiosPrivate';
import { toast } from 'react-toastify';
import { Close, TrendingUp } from '@mui/icons-material';
import { useForm } from 'react-hook-form';

const CreateSignalModal = ({ onClose, onUpdate }) => {
  const axiosPrivate = useAxiosPrivate();
  
  const { register, handleSubmit, formState: { errors } } = useForm();

  const createMutation = useMutation(
    async (data) => {
      const formattedData = {
        ...data,
        entryPrice: parseFloat(data.entryPrice),
        targetPrice: data.targetPrice ? parseFloat(data.targetPrice) : undefined,
        stopLoss: data.stopLoss ? parseFloat(data.stopLoss) : undefined,
        roi: parseFloat(data.roi)
      };
      const response = await axiosPrivate.post('/signal/create', formattedData);
      return response.data;
    },
    {
      onSuccess: (data) => {
        toast.success('Trading signal created successfully! Users can now join this signal.');
        setTimeout(() => {
          onUpdate();
          onClose();
        }, 1500);
      },
      onError: (error) => {
        const errorMessage = error.response?.data?.error || 'Failed to create signal. Please check your inputs and try again.';
        toast.error(errorMessage);
      }
    }
  );

  const onSubmit = (data) => {
    // Validate dates
    const openTime = new Date(data.openTime);
    const closeTime = new Date(data.closeTime);
    const now = new Date();
    
    if (openTime <= now) {
      toast.error('Open time must be in the future');
      return;
    }
    
    if (closeTime <= openTime) {
      toast.error('Close time must be after open time');
      return;
    }
    
    createMutation.mutate(data);
  };

  // Get current datetime for min values
  const now = new Date();
  const minDateTime = new Date(now.getTime() + 5 * 60000).toISOString().slice(0, 16); // 5 minutes from now

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto border border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-gray-800 dark:to-gray-800">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl shadow-lg">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent dark:from-blue-400 dark:to-indigo-400">Create Trading Signal</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          >
            <Close className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                Signal Title *
              </label>
              <input
                type="text"
                {...register('title', { required: 'Signal title is required' })}
                className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                placeholder="e.g., BTC Breakout Signal"
              />
              {errors.title && <p className="text-red-500 text-sm mt-1">{errors.title.message}</p>}
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                Description
              </label>
              <textarea
                {...register('description')}
                rows={3}
                className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 resize-none"
                placeholder="Signal description and analysis..."
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                Trading Pair *
              </label>
              <input
                type="text"
                {...register('pair', { required: 'Trading pair is required' })}
                className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                placeholder="e.g., BTC/USD, EUR/USD"
              />
              {errors.pair && <p className="text-red-500 text-sm mt-1">{errors.pair.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                ROI Percentage *
              </label>
              <div className="relative">
                <input
                  type="number"
                  {...register('roi', { required: 'ROI percentage is required', min: { value: 0.1, message: 'ROI must be at least 0.1%' }, max: { value: 100, message: 'ROI cannot exceed 100%' } })}
                  step="0.1"
                  min="0"
                  max="100"
                  className="w-full px-4 py-3 pr-8 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                  placeholder="5.0"
                />
                {errors.roi && <p className="text-red-500 text-sm mt-1">{errors.roi.message}</p>}
                <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 dark:text-gray-400">%</span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                Entry Price *
              </label>
              <input
                type="number"
                {...register('entryPrice', { required: 'Entry price is required', min: { value: 0.01, message: 'Entry price must be greater than 0' } })}
                step="0.01"
                min="0"
                className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                placeholder="0.00"
              />
              {errors.entryPrice && <p className="text-red-500 text-sm mt-1">{errors.entryPrice.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                Target Price
              </label>
              <input
                type="number"
                {...register('targetPrice')}
                step="0.01"
                min="0"
                className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                placeholder="0.00"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                Stop Loss
              </label>
              <input
                type="number"
                {...register('stopLoss')}
                step="0.01"
                min="0"
                className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                placeholder="0.00"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                Open Time *
              </label>
              <input
                type="datetime-local"
                {...register('openTime', { required: 'Open time is required' })}
                min={minDateTime}
                className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-gray-900 dark:text-white"
              />
              {errors.openTime && <p className="text-red-500 text-sm mt-1">{errors.openTime.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                Close Time *
              </label>
              <input
                type="datetime-local"
                {...register('closeTime', { required: 'Close time is required' })}
                min={minDateTime}
                className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-gray-900 dark:text-white"
              />
              {errors.closeTime && <p className="text-red-500 text-sm mt-1">{errors.closeTime.message}</p>}
            </div>
          </div>

          <div className="p-5 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl border border-blue-200 dark:border-blue-800">
            <h3 className="font-bold text-blue-900 dark:text-blue-300 mb-3 flex items-center gap-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              Signal Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div className="space-y-2">
                <p className="text-blue-800 dark:text-blue-400">• Signal visible immediately after creation</p>
                <p className="text-blue-800 dark:text-blue-400">• Auto-opens at specified time</p>
              </div>
              <div className="space-y-2">
                <p className="text-blue-800 dark:text-blue-400">• Profits calculated using ROI percentage</p>
                <p className="text-blue-800 dark:text-blue-400">• Auto-closes if not manually closed</p>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-4 pt-6 border-t border-gray-200 dark:border-gray-700">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl transition-all duration-200 font-medium"
            >
              Cancel
            </button>
            
            <button
              type="submit"
              disabled={createMutation.isLoading}
              className="px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl font-semibold transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {createMutation.isLoading ? 'Creating...' : 'Create Signal'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateSignalModal;