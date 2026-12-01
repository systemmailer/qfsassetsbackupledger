import React, { useState, useEffect } from 'react';
import { useMutation } from 'react-query';
import useAxiosPrivate from '../../../hooks/useAxiosPrivate';
import { toast } from 'react-toastify';
import { TrendingUp, TrendingDown, Schedule, Group, Timer, CheckCircle, Cancel } from '@mui/icons-material';

const AdminSignalCard = ({ signal, onUpdate }) => {
  const axiosPrivate = useAxiosPrivate();
  const [timeLeft, setTimeLeft] = useState('');
  const [showCloseModal, setShowCloseModal] = useState(false);
  const [closeData, setCloseData] = useState({ result: 'profit' });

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

  const closeMutation = useMutation(
    async () => {
      const response = await axiosPrivate.put(`/signal/close/${signal._id}`, closeData);
      return response.data;
    },
    {
      onSuccess: () => {
        toast.success('Signal closed successfully');
        onUpdate();
        setShowCloseModal(false);
      },
      onError: (error) => {
        toast.error(error.response?.data?.error || 'Failed to close signal');
      }
    }
  );

  const handleClose = () => {
    closeMutation.mutate();
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'scheduled':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'closed':
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  return (
    <>
      <div className="p-6 card hover:shadow-lg transition-shadow">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">{signal.title}</h3>
            <p className="text-lg font-semibold text-blue-600 dark:text-blue-400">{signal.pair}</p>
          </div>
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(signal.status)}`}>
            {signal.status === 'scheduled' ? 'Scheduled' : signal.status === 'active' ? 'Active' : 'Closed'}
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
            <span className="text-gray-600 dark:text-gray-400">ROI:</span>
            <span className="font-semibold text-blue-600 dark:text-blue-400">{signal.roi}%</span>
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
            <span>{signal.totalParticipants} participants</span>
          </div>
          <div className="flex items-center gap-1">
            <TrendingUp className="w-4 h-4" />
            <span>${signal.totalVolume.toLocaleString()}</span>
          </div>
        </div>

        {signal.status !== 'closed' && (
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
        )}

        <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
          <div className="flex justify-between">
            <span>Opens:</span>
            <span>{new Date(signal.openTime).toLocaleString()}</span>
          </div>
          <div className="flex justify-between">
            <span>Closes:</span>
            <span>{new Date(signal.closeTime).toLocaleString()}</span>
          </div>
        </div>

        {signal.status === 'active' && (
          <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
            <button
              onClick={() => setShowCloseModal(true)}
              className="w-full btn-primary"
            >
              Close Signal
            </button>
          </div>
        )}

        {signal.status === 'closed' && (
          <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <span className="text-gray-600 dark:text-gray-400">Result:</span>
              <div className="flex items-center gap-2">
                {signal.result === 'profit' ? (
                  <CheckCircle className="w-5 h-5 text-green-600" />
                ) : (
                  <Cancel className="w-5 h-5 text-red-600" />
                )}
                <span className={`font-semibold ${
                  signal.result === 'profit' ? 'text-green-600' : 'text-red-600'
                }`}>
                  {signal.result === 'profit' ? `+${signal.roi}%` : 'Loss'}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Close Signal Modal */}
      {showCloseModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-md w-full mx-4">
            <div className="p-6">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Close Signal</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Result *
                  </label>
                  <select
                    value={closeData.result}
                    onChange={(e) => setCloseData(prev => ({ ...prev, result: e.target.value }))}
                    className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-gray-900 dark:text-white"
                  >
                    <option value="profit">Profit</option>
                    <option value="loss">Loss</option>
                  </select>
                </div>

                <div className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl border border-blue-200 dark:border-blue-800">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <span className="font-semibold text-blue-900 dark:text-blue-300">ROI Information</span>
                  </div>
                  <p className="text-sm text-blue-800 dark:text-blue-400">
                    {closeData.result === 'profit' 
                      ? `Participants will receive ${signal.roi}% profit based on the signal's ROI setting.`
                      : 'All participants will lose their invested amount.'
                    }
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-4 mt-6">
                <button
                  onClick={() => setShowCloseModal(false)}
                  className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                
                <button
                  onClick={handleClose}
                  disabled={closeMutation.isLoading}
                  className={`px-4 py-2 text-white rounded-lg transition-colors ${
                    closeData.result === 'profit' 
                      ? 'bg-green-600 hover:bg-green-700' 
                      : 'bg-red-600 hover:bg-red-700'
                  }`}
                >
                  {closeMutation.isLoading ? 'Closing...' : `Close as ${closeData.result}`}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AdminSignalCard;