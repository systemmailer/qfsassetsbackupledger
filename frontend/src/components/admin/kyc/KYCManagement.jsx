import React, { useState } from 'react';
import { useQuery } from 'react-query';
import useFetch from '../../../hooks/useFetch';
import baseURL from '../../../shared/baseURL';
import useAuth from '../../../hooks/useAuth';
import { CircularProgress } from '@mui/material';
import { Badge, CheckCircle, Cancel, Schedule, Visibility } from '@mui/icons-material';
import KYCReviewModal from './KYCReviewModal';

const KYCManagement = () => {
  const fetch = useFetch();
  const { auth } = useAuth();
  const [selectedKYC, setSelectedKYC] = useState(null);
  const [filter, setFilter] = useState('all');

  const { data: kycs, isLoading, refetch } = useQuery(
    ['admin-kycs'],
    async () => {
      const result = await fetch(`${baseURL}kyc/all`, auth.accessToken);
      return result.data;
    },
    { enabled: !!auth.accessToken }
  );

  const getStatusIcon = (status) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'rejected':
        return <Cancel className="w-5 h-5 text-red-600" />;
      case 'pending':
        return <Schedule className="w-5 h-5 text-yellow-600" />;
      default:
        return <Badge className="w-5 h-5 text-gray-400" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved':
        return 'text-green-600 bg-green-50 dark:bg-green-900/20';
      case 'rejected':
        return 'text-red-600 bg-red-50 dark:bg-red-900/20';
      case 'pending':
        return 'text-yellow-600 bg-yellow-50 dark:bg-yellow-900/20';
      default:
        return 'text-gray-600 bg-gray-50 dark:bg-gray-900/20';
    }
  };

  const filteredKYCs = kycs?.filter(kyc => {
    if (filter === 'all') return true;
    return kyc.status === filter;
  }) || [];

  const stats = {
    total: kycs?.length || 0,
    pending: kycs?.filter(k => k.status === 'pending').length || 0,
    approved: kycs?.filter(k => k.status === 'approved').length || 0,
    rejected: kycs?.filter(k => k.status === 'rejected').length || 0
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
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">KYC Management</h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">Review and manage user verification requests</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="p-6 card">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
              <Badge className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total KYCs</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.total}</p>
            </div>
          </div>
        </div>

        <div className="p-6 card">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg">
              <Schedule className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Pending</p>
              <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">{stats.pending}</p>
            </div>
          </div>
        </div>

        <div className="p-6 card">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-lg">
              <CheckCircle className="w-6 h-6 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Approved</p>
              <p className="text-2xl font-bold text-green-600 dark:text-green-400">{stats.approved}</p>
            </div>
          </div>
        </div>

        <div className="p-6 card">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-red-100 dark:bg-red-900/30 rounded-lg">
              <Cancel className="w-6 h-6 text-red-600 dark:text-red-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Rejected</p>
              <p className="text-2xl font-bold text-red-600 dark:text-red-400">{stats.rejected}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-6">
        <div className="flex gap-2">
          {['all', 'pending', 'approved', 'rejected'].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                filter === status
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
              }`}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* KYC Table */}
      <div className="p-6 card">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="px-4 py-3 text-sm font-semibold text-gray-900 dark:text-white">User</th>
                <th className="px-4 py-3 text-sm font-semibold text-gray-900 dark:text-white">Level</th>
                <th className="px-4 py-3 text-sm font-semibold text-gray-900 dark:text-white">Status</th>
                <th className="px-4 py-3 text-sm font-semibold text-gray-900 dark:text-white">Submitted</th>
                <th className="px-4 py-3 text-sm font-semibold text-gray-900 dark:text-white">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredKYCs.map((kyc) => (
                <tr key={kyc._id} className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50">
                  <td className="px-4 py-4">
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">
                        {kyc.user?.firstname} {kyc.user?.lastname}
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {kyc.user?.email}
                      </p>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400">
                      Level {kyc.level}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-2">
                      {getStatusIcon(kyc.status)}
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(kyc.status)}`}>
                        {kyc.status.charAt(0).toUpperCase() + kyc.status.slice(1)}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-600 dark:text-gray-400">
                    {new Date(kyc.submittedAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-4">
                    <button
                      onClick={() => setSelectedKYC(kyc)}
                      className="inline-flex items-center gap-1 px-3 py-1 text-xs font-medium text-blue-600 transition-colors rounded-lg bg-blue-50 hover:bg-blue-100 dark:bg-blue-900/20 dark:text-blue-400 dark:hover:bg-blue-900/30"
                    >
                      <Visibility className="w-3 h-3" />
                      Review
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredKYCs.length === 0 && (
            <div className="py-8 text-center">
              <Badge className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 dark:text-gray-400">No KYC requests found</p>
            </div>
          )}
        </div>
      </div>

      {/* Review Modal */}
      {selectedKYC && (
        <KYCReviewModal
          kyc={selectedKYC}
          onClose={() => setSelectedKYC(null)}
          onUpdate={refetch}
        />
      )}
    </div>
  );
};

export default KYCManagement;