import React, { useState, useContext } from 'react';
import { useQuery } from 'react-query';
import { CircularProgress, Pagination } from '@mui/material';
import AuthContext from '../../../context/AuthProvider';
import useFetch from '../../../hooks/useFetch';
import baseURL from '../../../shared/baseURL';

const TransactionHistory = () => {
  const { auth } = useContext(AuthContext);
  const fetch = useFetch();
  const _id = auth?.user?._id;

  const [page, setPage] = useState(1);
  const [activeFilter, setActiveFilter] = useState('All');

  const filters = ['All', 'Deposit', 'Withdrawal', 'Investment'];

  const handleChange = (event, value) => {
    setPage(value);
  };

  const fetchTransactions = async () => {
    const result = await fetch(
      `${baseURL}transaction/user/${_id}?page=${page}&limit=10`,
      auth.accessToken
    );
    return result.data;
  };

  const { data, isError, isLoading, isSuccess } = useQuery(
    ['transactions', page],
    fetchTransactions,
    {
      keepPreviousData: true,
      staleTime: 10000,
      refetchOnMount: 'always',
    }
  );

  // Client-side filtering based on active tab
  const filteredTransactions = data?.transactions?.filter((tx) => {
    if (activeFilter === 'All') return true;
    return tx.type?.toLowerCase() === activeFilter.toLowerCase();
  }) || [];

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white">
      <div className="px-4 py-6 mx-auto max-w-3xl sm:px-6">
        <div className="mb-6">
          <h1 className="text-xl font-bold text-white">Transaction History</h1>
          <p className="text-sm text-white/40 mt-0.5">All your QFS Assets Backup Ledger account activity</p>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-1 p-1 mb-6 bg-white/3 border border-white/8 rounded-xl w-fit">
          {filters.map((filter) => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 text-xs ${
                activeFilter === filter
                  ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25'
                  : 'text-white/40 hover:text-white hover:bg-white/5 border border-transparent'
              }`}
            >
              {filter}
            </button>
          ))}
        </div>

        {isLoading && (
          <div className="flex items-center justify-center py-20">
            <CircularProgress sx={{ color: '#10b981' }} />
          </div>
        )}

        {isError && (
          <div className="py-12 text-center">
            <p className="text-red-400">Error loading transaction data</p>
          </div>
        )}

        {isSuccess && (
          <>
            <div className="space-y-3">
              {filteredTransactions.length > 0 ? (
                filteredTransactions.map((transaction, index) => (
                  <div key={index}
                    className="flex items-center justify-between p-4 bg-white/3 border border-white/8 rounded-2xl hover:border-white/15 transition-all duration-200"
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                        transaction?.type === 'Withdrawal' ? 'bg-red-500/10' :
                        transaction?.type === 'Investment' ? 'bg-blue-500/10' : 'bg-emerald-500/10'
                      }`}>
                        {transaction?.type === 'Withdrawal' ? (
                          <svg className="text-red-400 w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" /></svg>
                        ) : transaction?.type === 'Investment' ? (
                          <svg className="text-blue-400 w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
                        ) : (
                          <svg className="w-5 h-5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" /></svg>
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-white">{transaction?.type}</p>
                        <p className="text-xs text-white/35">
                          {new Date(transaction?.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`text-sm font-bold font-mono ${
                        transaction?.type === 'Withdrawal' ? 'text-red-400' : 'text-emerald-400'
                      }`}>
                        {transaction?.type === 'Withdrawal' ? '-' : '+'}
                        {transaction?.amount?.toLocaleString('en-US', { style: 'currency', currency: 'USD' }) || 'N/A'}
                      </p>
                      <span className={`inline-flex px-2.5 py-0.5 text-[10px] font-semibold rounded-full mt-1 ${
                        transaction?.status === 'Completed' || transaction?.status === 'Approved'
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : transaction?.status === 'Declined'
                          ? 'bg-red-500/10 text-red-400 border border-red-500/20'
                          : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                      }`}>{transaction.status}</span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-16 text-center">
                  <div className="w-14 h-14 mx-auto mb-4 bg-white/3 border border-white/8 rounded-2xl flex items-center justify-center">
                    <svg className="w-7 h-7 text-white/20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
                  </div>
                  <p className="text-sm font-medium text-white/40">No transactions found</p>
                  <p className="mt-1 text-xs text-white/20">Try changing the filter or check back later</p>
                </div>
              )}
            </div>

            {data?.totalPage > 1 && (
              <div className="flex justify-center mt-8">
                <Pagination count={data?.totalPage} page={page} onChange={handleChange} color="primary"
                  sx={{
                    '& .MuiPaginationItem-root': { color: '#10b981' },
                    '& .Mui-selected': { backgroundColor: '#10b981 !important', color: '#000' },
                  }}
                />
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default TransactionHistory;