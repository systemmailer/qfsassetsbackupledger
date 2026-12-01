import React, { useState } from 'react';
import { useQuery } from 'react-query';
import useFetch from '../../../hooks/useFetch';
import baseURL from '../../../shared/baseURL';
import useAuth from '../../../hooks/useAuth';
import { CircularProgress } from '@mui/material';
import { TrendingUp, Schedule, Group, AttachMoney } from '@mui/icons-material';
import SignalCard from './SignalCard';
import SignalTrades from './SignalTrades';

const SignalDashboard = () => {
  const fetch = useFetch();
  const { auth } = useAuth();
  const [activeTab, setActiveTab] = useState('signals');

  const { data: signals, isLoading } = useQuery(
    ['active-signals'],
    async () => {
      const result = await fetch(`${baseURL}signal/active`, auth.accessToken);
      return result.data;
    },
    {
      refetchInterval: 30000,
      enabled: !!auth.accessToken
    }
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <CircularProgress />
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-20 md:ml-8 bg-gray-50 dark:bg-gray-900">
      <div className="px-4 py-8 mx-auto max-w-7xl sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Signal Trading</h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400">Join expert trading signals and maximize your profits</p>
        </div>

        {/* Tabs */}
        <div className="mb-8">
          <div className="border-b border-gray-200 dark:border-gray-700">
            <nav className="-mb-px flex space-x-8">
              <button
                onClick={() => setActiveTab('signals')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'signals'
                    ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
                }`}
              >
                Active Signals
              </button>
              <button
                onClick={() => setActiveTab('trades')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'trades'
                    ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
                }`}
              >
                My Trades
              </button>
            </nav>
          </div>
        </div>

        {activeTab === 'signals' && (
          <div>
            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <div className="p-6 card">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                    <TrendingUp className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Active Signals</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      {signals?.filter(s => s.status === 'active').length || 0}
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-6 card">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg">
                    <Schedule className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Scheduled</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      {signals?.filter(s => s.status === 'scheduled').length || 0}
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-6 card">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-lg">
                    <Group className="w-6 h-6 text-green-600 dark:text-green-400" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Total Participants</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      {signals?.reduce((sum, s) => sum + s.totalParticipants, 0) || 0}
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-6 card">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                    <AttachMoney className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Total Volume</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      ${signals?.reduce((sum, s) => sum + s.totalVolume, 0).toLocaleString() || 0}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Signals Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {signals?.map((signal) => (
                <SignalCard key={signal._id} signal={signal} />
              ))}
            </div>

            {(!signals || signals.length === 0) && (
              <div className="text-center py-12">
                <TrendingUp className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">No Active Signals</h3>
                <p className="text-gray-600 dark:text-gray-400">Check back later for new trading opportunities</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'trades' && <SignalTrades />}
      </div>
    </div>
  );
};

export default SignalDashboard;