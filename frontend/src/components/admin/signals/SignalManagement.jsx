import React, { useState } from 'react';
import { useQuery } from 'react-query';
import useFetch from '../../../hooks/useFetch';
import baseURL from '../../../shared/baseURL';
import useAuth from '../../../hooks/useAuth';
import { CircularProgress } from '@mui/material';
import { TrendingUp, Add, Schedule, Group, AttachMoney } from '@mui/icons-material';
import CreateSignalModal from './CreateSignalModal';
import SignalCard from './AdminSignalCard';

const SignalManagement = () => {
  const fetch = useFetch();
  const { auth } = useAuth();
  const [showCreateModal, setShowCreateModal] = useState(false);

  const { data: signals, isLoading, refetch } = useQuery(
    ['admin-signals'],
    async () => {
      const result = await fetch(`${baseURL}signal/active`, auth.accessToken);
      return result.data;
    },
    {
      refetchInterval: 30000,
      enabled: !!auth.accessToken
    }
  );

  const stats = {
    total: signals?.length || 0,
    active: signals?.filter(s => s.status === 'active').length || 0,
    scheduled: signals?.filter(s => s.status === 'scheduled').length || 0,
    totalParticipants: signals?.reduce((sum, s) => sum + s.totalParticipants, 0) || 0,
    totalVolume: signals?.reduce((sum, s) => sum + s.totalVolume, 0) || 0
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <CircularProgress />
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Signal Management</h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400">Create and manage trading signals</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 btn-primary"
        >
          <Add className="w-5 h-5" />
          Create Signal
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
        <div className="p-6 card">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
              <TrendingUp className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Signals</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.total}</p>
            </div>
          </div>
        </div>

        <div className="p-6 card">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-lg">
              <TrendingUp className="w-6 h-6 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Active</p>
              <p className="text-2xl font-bold text-green-600 dark:text-green-400">{stats.active}</p>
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
              <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">{stats.scheduled}</p>
            </div>
          </div>
        </div>

        <div className="p-6 card">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
              <Group className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Participants</p>
              <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">{stats.totalParticipants}</p>
            </div>
          </div>
        </div>

        <div className="p-6 card">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg">
              <AttachMoney className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Volume</p>
              <p className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
                ${stats.totalVolume.toLocaleString()}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Signals Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {signals?.map((signal) => (
          <SignalCard key={signal._id} signal={signal} onUpdate={refetch} />
        ))}
      </div>

      {(!signals || signals.length === 0) && (
        <div className="text-center py-12">
          <TrendingUp className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">No Signals Created</h3>
          <p className="text-gray-600 dark:text-gray-400 mb-4">Create your first trading signal to get started</p>
          <button
            onClick={() => setShowCreateModal(true)}
            className="btn-primary"
          >
            Create Signal
          </button>
        </div>
      )}

      {/* Create Signal Modal */}
      {showCreateModal && (
        <CreateSignalModal
          onClose={() => setShowCreateModal(false)}
          onUpdate={refetch}
        />
      )}
    </div>
  );
};

export default SignalManagement;