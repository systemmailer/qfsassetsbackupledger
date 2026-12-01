import React from 'react'
import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react';
import useFetch from '../../../hooks/useFetch';
import useAuth from '../../../hooks/useAuth';
import { useParams } from 'react-router-dom';
import baseURL from '../../../shared/baseURL';
import { CircularProgress } from '@mui/material';
import { useQuery } from 'react-query';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowBackOutlined, ContentCopyOutlined, CheckCircleOutlined, PendingOutlined, CancelOutlined } from '@mui/icons-material';

const TransactionDetails = () => {
  const { t } = useTranslation();
  const { auth } = useAuth();
  const fetch = useFetch();
  const url = `${baseURL}transaction`;
  const { id } = useParams();
  const navigate = useNavigate();

  const [transaction, setTransaction] = useState(null)
  const fetchTransaction = async () => {
    try {
      const result = await fetch(`${url}/${id}`, auth.accessToken);
        setTransaction(result.data);
        return result.data
    } catch (error) {
      toast.error("Error fetching transaction's details");
    }
  };
  
  
  const { data, isError, isLoading, isSuccess } = useQuery(
    ["transaction"],
     fetchTransaction,
    { keepPreviousData: true,
        staleTime: 10000,
        refetchOnMount:"always",
        onSuccess: () => {
          setTimeout(() => {
          }, 2000)
        }
    }
  );
  let createdAt = transaction?.createdAt;
  let date = createdAt?.slice(0, 10);
  let time = createdAt?.slice(11, 19);
  let dateTime = `${date} ${time}`;

  const [copied, setCopied] = useState(false);

  const copyToClipboard = () => {
    const value = transaction?.depositMethod?.value || transaction?.address || 'N/A';
    navigator.clipboard.writeText(value).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Completed':
      case 'Approved':
        return <CheckCircleOutlined className="w-5 h-5 text-green-500" />;
      case 'Pending':
        return <PendingOutlined className="w-5 h-5 text-yellow-500" />;
      case 'Declined':
      case 'Failed':
        return <CancelOutlined className="w-5 h-5 text-red-500" />;
      default:
        return <PendingOutlined className="w-5 h-5 text-gray-500" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Completed':
      case 'Approved':
        return 'text-green-600 bg-green-50 dark:bg-green-900/20 dark:text-green-400';
      case 'Pending':
        return 'text-yellow-600 bg-yellow-50 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'Declined':
      case 'Failed':
        return 'text-red-600 bg-red-50 dark:bg-red-900/20 dark:text-red-400';
      default:
        return 'text-gray-600 bg-gray-50 dark:bg-gray-800 dark:text-gray-400';
    }
  };

  return (
    <div className='min-h-screen bg-gray-50 dark:bg-gray-900 md:ml-8 pt-20 px-4 md:px-8'>
      <div className="mb-8">
        <button 
          onClick={() => navigate(-1)} 
          className='inline-flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors duration-200 mb-6'
        >
          <ArrowBackOutlined className="w-5 h-5" />
          <span className='font-medium'>{t('common.back')}</span>
        </button>
        <h1 className='text-3xl font-bold text-gray-800 dark:text-white mb-2'>Transaction Details</h1>
        <p className="text-gray-600 dark:text-gray-400">View complete transaction information</p>
      </div>

      {isLoading && (
        <div className='flex items-center justify-center py-20'>
          <CircularProgress className="text-blue-600 dark:text-blue-400" />
        </div>
      )}

      {isError && (
        <div className="text-center py-20">
          <p className="text-red-600 dark:text-red-400 text-lg">Error fetching transaction details</p>
        </div>
      )}

      {isSuccess && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
          {/* Header Section */}
          <div className="bg-gradient-to-r from-blue-50 to-emerald-50 dark:from-blue-900/20 dark:to-emerald-900/20 px-6 py-8 border-b border-gray-200 dark:border-gray-700">
            <div className="text-center">
              <div className="flex items-center justify-center gap-2 mb-4">
                {getStatusIcon(transaction?.status)}
                <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(transaction?.status)}`}>
                  {transaction?.status}
                </span>
              </div>
              <h2 className='text-4xl font-bold text-gray-800 dark:text-white mb-2'>
                {transaction?.type === 'Withdrawal' ? '-' : '+'}
                {transaction?.amount?.toLocaleString('en-US', { style: 'currency', currency: 'USD' }) || '$0.00'}
              </h2>
              <p className='text-gray-600 dark:text-gray-400 text-lg'>
                {transaction?.type} {transaction?.status === 'Approved' || transaction?.status === 'Completed' 
                  ? 'completed successfully' 
                  : transaction?.status === 'Pending' 
                    ? 'is being processed' 
                    : 'requires attention'}
              </p>
            </div>
          </div>

          {/* Details Section */}
          <div className="p-6 space-y-6">
            {/* Progress Indicator */}
            <div className="bg-gray-50 dark:bg-gray-700/50 p-4 rounded-xl">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Progress</span>
                <span className="text-sm font-semibold text-gray-800 dark:text-white">
                  {transaction?.status === 'Pending' ? '1/3' : 
                   transaction?.status === 'Approved' || transaction?.status === 'Completed' ? '3/3' : '0/3'}
                </span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2">
                <div 
                  className={`h-2 rounded-full transition-all duration-300 ${
                    transaction?.status === 'Completed' || transaction?.status === 'Approved' 
                      ? 'bg-green-500 w-full' 
                      : transaction?.status === 'Pending' 
                        ? 'bg-yellow-500 w-1/3' 
                        : 'bg-red-500 w-0'
                  }`}
                ></div>
              </div>
            </div>

            {/* Transaction Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-4">
                <div className="bg-gray-50 dark:bg-gray-700/50 p-4 rounded-xl">
                  <span className="text-sm font-medium text-gray-600 dark:text-gray-400 block mb-1">Date & Time</span>
                  <span className="text-gray-800 dark:text-white font-semibold">{dateTime}</span>
                </div>
                
                <div className="bg-gray-50 dark:bg-gray-700/50 p-4 rounded-xl">
                  <span className="text-sm font-medium text-gray-600 dark:text-gray-400 block mb-1">Network</span>
                  <span className="text-gray-800 dark:text-white font-semibold">
                    {transaction?.depositMethod?.name?.includes('Bitcoin') || transaction?.withdrawalMethod?.name?.includes('Bitcoin') ? 'BTC' : 
                     transaction?.depositMethod?.name?.includes('TRC20') || transaction?.withdrawalMethod?.name?.includes('TRC20') ? 'TRC20' :
                     transaction?.depositMethod?.name?.includes('ERC20') || transaction?.withdrawalMethod?.name?.includes('ERC20') ? 'ERC20' :
                     transaction?.depositMethod?.name?.includes('BEP20') || transaction?.withdrawalMethod?.name?.includes('BEP20') ? 'BEP20' :
                     transaction?.depositMethod?.name?.includes('Ethereum') || transaction?.withdrawalMethod?.name?.includes('Ethereum') ? 'ETH' : 'N/A'}
                  </span>
                </div>
              </div>

              <div className="space-y-4">
                <div className="bg-gray-50 dark:bg-gray-700/50 p-4 rounded-xl">
                  <span className="text-sm font-medium text-gray-600 dark:text-gray-400 block mb-1">Account Type</span>
                  <span className="text-gray-800 dark:text-white font-semibold">
                    {transaction?.type === 'Deposit' ? 'Funding Account' : 
                     transaction?.type === 'Investment' ? 'Trading Account' : 'N/A'}
                  </span>
                </div>
                
                <div className="bg-gray-50 dark:bg-gray-700/50 p-4 rounded-xl">
                  <span className="text-sm font-medium text-gray-600 dark:text-gray-400 block mb-1">Type</span>
                  <span className="text-gray-800 dark:text-white font-semibold">{transaction?.type}</span>
                </div>
              </div>
            </div>

            {/* Address Section */}
            <div className="bg-gray-50 dark:bg-gray-700/50 p-4 rounded-xl">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Address/Account</span>
                {copied && (
                  <span className="text-green-600 dark:text-green-400 text-sm font-medium">{t('common.copied')}</span>
                )}
              </div>
              <div className="flex items-center gap-3 p-3 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-600">
                <p className="flex-1 text-sm font-mono text-gray-800 dark:text-white break-all">
                  {transaction?.depositMethod?.value || transaction?.address || 'N/A'}
                </p>
                <button 
                  onClick={copyToClipboard}
                  className="p-2 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors duration-200"
                  title="Copy address"
                >
                  <ContentCopyOutlined className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Transaction ID */}
            <div className="bg-gray-50 dark:bg-gray-700/50 p-4 rounded-xl">
              <span className="text-sm font-medium text-gray-600 dark:text-gray-400 block mb-1">Transaction ID</span>
              <span className="text-gray-800 dark:text-white font-mono text-sm break-all">{transaction?._id}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default TransactionDetails