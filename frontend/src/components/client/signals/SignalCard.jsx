import React, { useState, useEffect } from 'react';
import { useMutation, useQueryClient } from 'react-query';
import useAxiosPrivate from '../../../hooks/useAxiosPrivate';
import { toast } from 'react-toastify';
import { TrendingUp, Schedule, Group, Timer, Lock } from '@mui/icons-material';
import useAuth from '../../../hooks/useAuth';

const SignalCard = ({ signal }) => {
  const axiosPrivate = useAxiosPrivate();
  const queryClient = useQueryClient();
  const { auth } = useAuth();
  const [amount, setAmount] = useState('');
  const [timeLeft, setTimeLeft] = useState('');

  useEffect(() => {
    const updateCountdown = () => {
      const now = new Date().getTime();
      const targetTime = signal.status === 'scheduled' 
        ? new Date(signal.openTime).getTime()
        : new Date(signal.closeTime).getTime();
      
      const difference = targetTime - now;
      
      if (difference > 0) {
        const hours = Math.floor(difference / (1000 * 60 * 60));
        const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((difference % (1000 * 60)) / 1000);
        
        setTimeLeft(`${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`);
      } else {
        setTimeLeft('00:00:00');
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    
    return () => clearInterval(interval);
  }, [signal.openTime, signal.closeTime, signal.status]);

  const joinMutation = useMutation(
    async () => {
      const response = await axiosPrivate.post(`/signal/join/${signal._id}`, { amount: parseFloat(amount) });
      return response.data;
    },
    {
      onSuccess: () => {
        toast.success('Successfully joined signal!');
        queryClient.invalidateQueries(['active-signals']);
        setAmount('');
      },
      onError: (error) => {
        toast.error(error.response?.data?.error || 'Failed to join signal');
      }
    }
  );

  const handleJoin = (e) => {
    e.preventDefault();
    if (!amount || parseFloat(amount) <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }
    joinMutation.mutate();
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'scheduled':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  const canJoin = signal.status === 'active' && auth.user?.kycLevel >= 2;

  return (
    <div className="p-6 card hover:shadow-lg transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white">{signal.title}</h3>
          <p className="text-lg font-semibold text-blue-600 dark:text-blue-400">{signal.pair}</p>
        </div>
        <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(signal.status)}`}>
          {signal.status === 'scheduled' ? 'Scheduled' : 'Active'}
        </span>
      </div>

      {signal.description && (
        <p className="text-gray-600 dark:text-gray-400 mb-4">{signal.description}</p>
      )}

      <div className="space-y-3 mb-6">
        <div className="flex justify-between">
          <span className="text-gray-600 dark:text-gray-400">Entry Price:</span>
          <span className="font-semibold text-gray-900 dark:text-white">${signal.entryPrice}</span>
        </div>
        
        <div className="flex justify-between">
          <span className="text-gray-600 dark:text-gray-400">Expected ROI:</span>
          <span className="font-semibold text-blue-600 dark:text-blue-400">+{signal.roi}%</span>
        </div>
        
        {signal.targetPrice && (
          <div className="flex justify-between">
            <span className="text-gray-600 dark:text-gray-400">Target:</span>
            <span className="font-semibold text-green-600 dark:text-green-400">${signal.targetPrice}</span>
          </div>
        )}
        
        {signal.stopLoss && (
          <div className="flex justify-between">
            <span className="text-gray-600 dark:text-gray-400">Stop Loss:</span>
            <span className="font-semibold text-red-600 dark:text-red-400">${signal.stopLoss}</span>
          </div>
        )}
      </div>

      <div className="flex items-center gap-4 mb-6 text-sm text-gray-600 dark:text-gray-400">
        <div className="flex items-center gap-1">
          <Group className="w-4 h-4" />
          <span>{signal.totalParticipants}</span>
        </div>
        <div className="flex items-center gap-1">
          <TrendingUp className="w-4 h-4" />
          <span>${signal.totalVolume.toLocaleString()}</span>
        </div>
      </div>

      <div className="mb-6">
        <div className="flex items-center gap-2 mb-2">
          <Timer className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          <span className="font-semibold text-gray-900 dark:text-white">
            {signal.status === 'scheduled' ? 'Opens in:' : 'Closes in:'}
          </span>
        </div>
        <div className="text-2xl font-mono font-bold text-blue-600 dark:text-blue-400">
          {timeLeft}
        </div>
      </div>

      {signal.status === 'scheduled' && (
        <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg mb-4">
          <div className="flex items-center gap-2 text-yellow-800 dark:text-yellow-300">
            <Schedule className="w-5 h-5" />
            <span className="font-medium">Signal will open at:</span>
          </div>
          <p className="text-sm text-yellow-700 dark:text-yellow-400 mt-1">
            {new Date(signal.openTime).toLocaleString()}
          </p>
        </div>
      )}

      {!canJoin && signal.status === 'active' && (
        <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-lg mb-4">
          <div className="flex items-center gap-2 text-red-800 dark:text-red-300">
            <Lock className="w-5 h-5" />
            <span className="font-medium">KYC Level 2 Required</span>
          </div>
          <p className="text-sm text-red-700 dark:text-red-400 mt-1">
            Complete your identity verification to join signals
          </p>
        </div>
      )}

      {canJoin && (
        <form onSubmit={handleJoin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Investment Amount ($)
            </label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              min="1"
              step="0.01"
              placeholder="Enter amount"
              className="input-field"
              required
            />
          </div>
          
          <button
            type="submit"
            disabled={joinMutation.isLoading}
            className="w-full btn-primary"
          >
            {joinMutation.isLoading ? 'Joining...' : 'Join Signal'}
          </button>
        </form>
      )}

      {signal.status === 'scheduled' && (
        <div className="text-center">
          <button disabled className="w-full btn-secondary opacity-50 cursor-not-allowed">
            Signal Not Open Yet
          </button>
        </div>
      )}
    </div>
  );
};

export default SignalCard;