import React, { useState } from 'react';
import { useQuery } from 'react-query';
import useFetch from '../../../hooks/useFetch';
import baseURL from '../../../shared/baseURL';
import useAuth from '../../../hooks/useAuth';
import { CircularProgress } from '@mui/material';
import { CheckCircle, Cancel, Schedule, Lock, Refresh } from '@mui/icons-material';
import KYCLevel1 from './KYCLevel1';
import KYCLevel2 from './KYCLevel2';
import KYCLevel3 from './KYCLevel3';

const KYCDashboard = () => {
  const fetch = useFetch();
  const { auth } = useAuth();
  const [showResubmitForm, setShowResubmitForm] = useState(false);
  
  const { data: kycStatus, isLoading } = useQuery(
    ['kyc-status'],
    async () => {
      const result = await fetch(`${baseURL}kyc/status`, auth.accessToken);
      return result.data;
    },
    { enabled: !!auth.accessToken }
  );

  const getStatusIcon = (status) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="w-6 h-6 text-green-600" />;
      case 'rejected':
        return <Cancel className="w-6 h-6 text-red-600" />;
      case 'pending':
        return <Schedule className="w-6 h-6 text-yellow-600" />;
      default:
        return <Lock className="w-6 h-6 text-gray-400" />;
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

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <CircularProgress />
      </div>
    );
  }

  const currentLevel = kycStatus?.level || 0;
  const status = kycStatus?.status || 'none';

  return (
    <div className="min-h-screen pt-20 md:ml-8 bg-gray-50 dark:bg-gray-900">
      <div className="px-4 py-8 mx-auto max-w-7xl sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">KYC Verification</h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400">Complete your identity verification to unlock all features</p>
        </div>

        {/* KYC Progress */}
        <div className="mb-8 p-6 card">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">Verification Progress</h2>
          
          <div className="space-y-4">
            {[1, 2, 3].map((level) => (
              <div key={level} className="flex items-center gap-4 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                <div className="flex-shrink-0">
                  {getStatusIcon(currentLevel >= level ? (currentLevel === level ? status : 'approved') : 'none')}
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 dark:text-white">
                    Level {level} - {level === 1 ? 'Personal Information' : level === 2 ? 'Identity Verification' : 'Address Verification'}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {level === 1 ? 'Basic personal details and address' : 
                     level === 2 ? 'Government ID and selfie verification' : 
                     'Proof of address document'}
                  </p>
                </div>
                <div className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(currentLevel >= level ? (currentLevel === level ? status : 'approved') : 'none')}`}>
                  {currentLevel > level ? 'Completed' : 
                   currentLevel === level ? (status === 'pending' ? 'Under Review' : status === 'approved' ? 'Approved' : status === 'rejected' ? 'Rejected' : 'In Progress') : 
                   'Locked'}
                </div>
              </div>
            ))}
          </div>

          {/* Access Levels */}
          <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <h3 className="font-semibold text-blue-900 dark:text-blue-300 mb-2">Access Levels</h3>
            <ul className="text-sm text-blue-800 dark:text-blue-400 space-y-1">
              <li>• Level 1: Basic trading access</li>
              <li>• Level 2: Increased limits and signal trading</li>
              <li>• Level 3: Full access including withdrawals</li>
            </ul>
          </div>
        </div>

        {/* KYC Forms */}
        {currentLevel === 0 && <KYCLevel1 onNext={() => window.location.reload()} />}
        {currentLevel === 1 && status === 'approved' && <KYCLevel2 onNext={() => window.location.reload()} />}
        {currentLevel === 2 && status === 'approved' && <KYCLevel3 onNext={() => window.location.reload()} />}
        
        {status === 'pending' && (
          <div className="p-6 card text-center">
            <Schedule className="w-16 h-16 text-yellow-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Under Review</h3>
            <p className="text-gray-600 dark:text-gray-400">Your KYC Level {currentLevel} is being reviewed. We'll notify you once it's processed.</p>
          </div>
        )}

        {status === 'rejected' && !showResubmitForm && (
          <div className="p-6 card text-center">
            <Cancel className="w-16 h-16 text-red-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Verification Rejected</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">Your KYC Level {currentLevel} was rejected. Please review the feedback and resubmit with corrected information.</p>
            {kycStatus?.adminNotes && (
              <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-lg mb-4">
                <h4 className="font-semibold text-red-800 dark:text-red-400 mb-2">Admin Feedback:</h4>
                <p className="text-sm text-red-800 dark:text-red-400">{kycStatus.adminNotes}</p>
              </div>
            )}
            <button
              onClick={() => setShowResubmitForm(true)}
              className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
            >
              <Refresh className="w-5 h-5" />
              Resubmit Level {currentLevel} KYC
            </button>
          </div>
        )}

        {/* Resubmit Forms */}
        {status === 'rejected' && showResubmitForm && (
          <div className="space-y-6">
            <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
              <h3 className="font-semibold text-yellow-800 dark:text-yellow-300 mb-2">Resubmitting KYC Level {currentLevel}</h3>
              <p className="text-sm text-yellow-700 dark:text-yellow-400">Please correct the issues mentioned in the admin feedback and resubmit your information.</p>
              <button
                onClick={() => setShowResubmitForm(false)}
                className="mt-2 text-sm text-yellow-600 hover:text-yellow-800 dark:text-yellow-400 dark:hover:text-yellow-200"
              >
                ← Back to status
              </button>
            </div>
            
            {currentLevel === 1 && <KYCLevel1 onNext={() => { setShowResubmitForm(false); window.location.reload(); }} />}
            {currentLevel === 2 && <KYCLevel2 onNext={() => { setShowResubmitForm(false); window.location.reload(); }} />}
            {currentLevel === 3 && <KYCLevel3 onNext={() => { setShowResubmitForm(false); window.location.reload(); }} />}
          </div>
        )}

        {currentLevel === 3 && status === 'approved' && (
          <div className="p-6 card text-center">
            <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Verification Complete</h3>
            <p className="text-gray-600 dark:text-gray-400">Congratulations! Your identity is fully verified. You now have access to all platform features.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default KYCDashboard;