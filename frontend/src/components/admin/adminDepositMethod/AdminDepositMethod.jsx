import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import CreateDepositMethod from './CreateDepositMethod'
import { CircularProgress } from '@mui/material'
import useFetch from '../../../hooks/useFetch'
import useAuth from '../../../hooks/useAuth'
import { useQuery } from 'react-query'
import baseURL from '../../../shared/baseURL'
import { Payment, Add, Star } from '@mui/icons-material'

const AdminDepositMethod = () => {
    const fetch = useFetch()
    const auth = useAuth()
    const url = `${baseURL}depositmethod`

    const [openModal, setOpenModal] = useState(false)
    const handleOpenModal = () => setOpenModal(true)
    const handleCloseModal = () => setOpenModal(false)
    

    const fetchDepositMethods = async () => {
        const result = await fetch(`${url}/all`, auth.accessToken);
        return result.data;
      };
    
      const { data, isError, isLoading, isSuccess } = useQuery(
        ["depositmethods"],
         fetchDepositMethods,
        { keepPreviousData: true,
            staleTime: 10000,
            refetchOnMount:"always",
            onSuccess: () => {
              setTimeout(() => {
              }, 2000)
            }
        }
      );

  return (
    <div className='w-full'>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Deposit Methods</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">Manage payment methods for deposits</p>
      </div>

      {/* Action Bar */}
      <div className="flex justify-between items-center mb-8">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <Payment className="w-6 h-6 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Payment Methods</h2>
            <p className="text-gray-600 dark:text-gray-400 text-sm">Configure available deposit options</p>
          </div>
        </div>
        <button
          onClick={handleOpenModal}
          className="btn-primary flex items-center gap-2"
        >
          <Add className="w-5 h-5" />
          Create New Method
        </button>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="flex items-center justify-center p-20">
          <CircularProgress />
        </div>
      )}
      
      {/* Error State */}
      {isError && (
        <div className="text-center py-8">
          <p className="text-red-600 dark:text-red-400">Error fetching data</p>
        </div>
      )}
      
      {/* Payment Methods Grid */}
      {isSuccess && (
        <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
          {data?.depositMethods?.length > 0 ? (
            data.depositMethods.map((method) => {
              const isRecommended = method?.name === "USDT (TRC20)" || method?.name === "USDT (ERC20)" || 
                                   method?.name === "Usdt (Trc20)" || method?.name === "Usdt (Erc20)";
              const isBitcoin = method?.name === 'Bitcoin' || method?.name === 'BTC';
              
              return (
                <Link key={method._id} to={`/admin/depositmethod/${method._id}`} className='group'>
                  <div className="card p-6 hover:shadow-lg transition-all duration-300 relative">
                    {/* Recommended Badge */}
                    {isRecommended && (
                      <div className='absolute top-4 right-4'>
                        <span className="inline-flex items-center gap-1 px-3 py-1 text-xs font-medium text-green-700 bg-green-100 dark:bg-green-900/20 dark:text-green-400 rounded-full">
                          <Star className="w-3 h-3" />
                          Recommended
                        </span>
                      </div>
                    )}
                    
                    <div className="flex items-start gap-4">
                      {/* Icon */}
                      <div className={`flex items-center justify-center w-16 h-16 rounded-full ${
                        isBitcoin 
                          ? 'bg-yellow-100 dark:bg-yellow-900/20' 
                          : 'bg-green-100 dark:bg-green-900/20'
                      }`}>
                        <span className={`text-2xl font-bold ${
                          isBitcoin 
                            ? 'text-yellow-600 dark:text-yellow-400' 
                            : 'text-green-600 dark:text-green-400'
                        }`}>
                          {method.name.slice(0,1)}
                        </span>
                      </div>
                      
                      {/* Content */}
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="text-xl font-bold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                            {method.name}
                          </h3>
                          {method?.coinSymbol && (
                            <span className="px-2 py-0.5 text-xs font-bold bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-full">{method.coinSymbol}</span>
                          )}
                          {method?.network && (
                            <span className="px-2 py-0.5 text-xs font-bold bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded-full">{method.network}</span>
                          )}
                          <span className={`ml-auto px-2 py-0.5 text-xs font-bold rounded-full ${
                            method?.isActive !== false
                              ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                              : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'
                          }`}>
                            {method?.isActive !== false ? 'Active' : 'Inactive'}
                          </span>
                        </div>
                        
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-600 dark:text-gray-400">Processing Time:</span>
                            <span className="text-sm font-medium text-gray-900 dark:text-white">
                              {method?.name === "USDT (TRC20)" ? 'Instant - 45 min' : '5 - 60 min'}
                            </span>
                          </div>
                          
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-600 dark:text-gray-400">Fee:</span>
                            <span className="text-sm font-medium text-green-600 dark:text-green-400">0%</span>
                          </div>
                          
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-600 dark:text-gray-400">Limits:</span>
                            <span className="text-sm font-medium text-gray-900 dark:text-white">
                              ${method.minAmount} - ${method.maxAmount.toLocaleString()}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })
          ) : (
            <div className="col-span-full text-center py-12">
              <div className="text-gray-400 dark:text-gray-600 mb-4">
                <Payment className="w-16 h-16 mx-auto mb-4 opacity-50" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">No Payment Methods</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-4">Create your first payment method to get started</p>
              <button onClick={handleOpenModal} className="btn-primary">
                Create Method
              </button>
            </div>
          )}
        </div>
      )}
      
      {/* Modal */}
      <CreateDepositMethod
        open={openModal}
        handleClose={handleCloseModal}
      />
    </div>
  )
}

export default AdminDepositMethod
