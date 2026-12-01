import React from 'react';
import { useQuery } from 'react-query';
import useFetch from '../../../hooks/useFetch';
import baseURL from '../../../shared/baseURL';
import useAuth from '../../../hooks/useAuth';
import { CircularProgress } from '@mui/material';
import { TrendingUp, TrendingDown, Schedule, CheckCircle, Cancel } from '@mui/icons-material';

const SignalTrades = () => {
  const fetch = useFetch();
  const { auth } = useAuth();

  const { data: trades, isLoading } = useQuery(
    ['signal-trades'],
    async () => {
      const result = await fetch(`${baseURL}signal/trades`, auth.accessToken);
      return result.data;
    },
    { enabled: !!auth.accessToken }
  );

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const getStatusIcon = (status, result) => {
    if (status === 'active') {
      return <Schedule className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />;
    }
    
    if (result === 'profit') {
      return <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />;
    }
    
    return <Cancel className="w-5 h-5 text-red-600 dark:text-red-400" />;
  };

  const getStatusColor = (status, result) => {
    if (status === 'active') {
      return 'text-yellow-600 bg-yellow-50 dark:bg-yellow-900/20 dark:text-yellow-400';
    }
    
    if (result === 'profit') {
      return 'text-green-600 bg-green-50 dark:bg-green-900/20 dark:text-green-400';
    }
    
    return 'text-red-600 bg-red-50 dark:bg-red-900/20 dark:text-red-400';
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <CircularProgress />
      </div>
    );
  }

  if (!trades || trades.length === 0) {
    return (
      <div className="text-center py-12">
        <TrendingUp className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">No Signal Trades</h3>
        <p className="text-gray-600 dark:text-gray-400">You haven't joined any signals yet</p>
      </div>
    );
  }

  const activeTrades = trades.filter(t => t.status === 'active');
  const closedTrades = trades.filter(t => t.status === 'closed');
  const totalProfit = closedTrades.reduce((sum, t) => sum + (t.profitLoss || 0), 0);

  return (
    <div className="space-y-8">
      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="p-6 card">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
              <TrendingUp className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Trades</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{trades.length}</p>
            </div>
          </div>
        </div>

        <div className="p-6 card">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg">
              <Schedule className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Active</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{activeTrades.length}</p>
            </div>
          </div>
        </div>

        <div className="p-6 card">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-lg">
              <CheckCircle className="w-6 h-6 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Completed</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{closedTrades.length}</p>
            </div>
          </div>
        </div>

        <div className="p-6 card">
          <div className="flex items-center gap-4">
            <div className={`p-3 rounded-lg ${totalProfit >= 0 ? 'bg-green-100 dark:bg-green-900/30' : 'bg-red-100 dark:bg-red-900/30'}`}>
              {totalProfit >= 0 ? (
                <TrendingUp className="w-6 h-6 text-green-600 dark:text-green-400" />
              ) : (
                <TrendingDown className="w-6 h-6 text-red-600 dark:text-red-400" />
              )}
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total P&L</p>
              <p className={`text-2xl font-bold ${totalProfit >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                {formatCurrency(totalProfit)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Active Trades */}
      {activeTrades.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Active Trades</h2>
          <div className="space-y-4">
            {activeTrades.map((trade) => (
              <div key={trade._id} className="p-6 card border-l-4 border-yellow-500">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      {getStatusIcon(trade.status, trade.result)}
                      <div>
                        <h3 className="font-semibold text-gray-900 dark:text-white">
                          {trade.signal?.title}
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {trade.signal?.pair} • Entry: ${trade.signal?.entryPrice}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-gray-900 dark:text-white">
                      {formatCurrency(trade.amount)}
                    </p>
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(trade.status, trade.result)}`}>
                      Active
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Trade History */}
      <div>
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Trade History</h2>
        
        {closedTrades.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="px-4 py-3 text-sm font-semibold text-gray-900 dark:text-white">Signal</th>
                  <th className="px-4 py-3 text-sm font-semibold text-gray-900 dark:text-white">Pair</th>
                  <th className="px-4 py-3 text-sm font-semibold text-gray-900 dark:text-white">Amount</th>
                  <th className="px-4 py-3 text-sm font-semibold text-gray-900 dark:text-white">Result</th>
                  <th className="px-4 py-3 text-sm font-semibold text-gray-900 dark:text-white">P&L</th>
                  <th className="px-4 py-3 text-sm font-semibold text-gray-900 dark:text-white">Date</th>
                </tr>
              </thead>
              <tbody>
                {closedTrades.map((trade) => (
                  <tr key={trade._id} className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50">
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        {getStatusIcon(trade.status, trade.result)}
                        <span className="font-medium text-gray-900 dark:text-white">
                          {trade.signal?.title}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-gray-900 dark:text-gray-300">
                      {trade.signal?.pair}
                    </td>
                    <td className="px-4 py-4 font-semibold text-gray-900 dark:text-white">
                      {formatCurrency(trade.amount)}
                    </td>
                    <td className="px-4 py-4">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(trade.status, trade.result)}`}>
                        {trade.result === 'profit' ? 'Profit' : 'Loss'}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <span className={`font-semibold ${trade.profitLoss >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                        {trade.profitLoss >= 0 ? '+' : ''}{formatCurrency(trade.profitLoss)}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-600 dark:text-gray-400">
                      {new Date(trade.closedAt || trade.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-8">
            <p className="text-gray-500 dark:text-gray-400">No completed trades yet</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SignalTrades;