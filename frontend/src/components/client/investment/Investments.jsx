import React, { useState, useContext } from 'react'
import { Link, useLocation } from 'react-router-dom'
import AuthContext from '../../../context/AuthProvider'
import useFetch from '../../../hooks/useFetch'
import baseURL from '../../../shared/baseURL'
import { useQuery } from 'react-query'
import { Pagination } from '@mui/material'
import { TrendingUp } from '@mui/icons-material'
import {
  PageShell,
  PageHeader,
  StatusBadge,
  LoadingState,
  EmptyState,
} from '../shared/ClientPageUI'

const Investments = () => {
  const { auth } = useContext(AuthContext)
  const fetch = useFetch()
  const url = `${baseURL}investment/user`
  const _id = auth?.user?._id

  const [page, setPage] = useState(1)
  const handleChange = (event, value) => setPage(value)

  const fetchTransactions = async () => {
    const result = await fetch(`${url}/${_id}?page=${page}&limit=10`, auth.accessToken)
    return result.data
  }

  const { data, isError, isLoading, isSuccess } = useQuery(
    ['investments', page],
    fetchTransactions,
    { keepPreviousData: true, staleTime: 10000, refetchOnMount: 'always' }
  )

  const location = useLocation()

  return (
    <PageShell maxWidth="max-w-4xl">
      <PageHeader
        icon={<TrendingUp style={{ fontSize: 22 }} />}
        title="Investment History"
        subtitle="View all your investment transactions"
        backTo="/user/transactions"
        backLabel="Transactions"
      />

      <div className="inline-flex items-center gap-1 p-1 mb-6 bg-white/3 border border-white/8 rounded-xl">
        {[
          { to: '/user/deposits',    label: 'Deposits' },
          { to: '/user/withdrawals', label: 'Withdrawals' },
          { to: '/user/investments', label: 'Investments' },
        ].map(t => {
          const active = location.pathname === t.to
          return (
            <Link
              key={t.to}
              to={t.to}
              className={`px-4 py-2 rounded-lg font-bold text-xs transition-all duration-200 border ${
                active
                  ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                  : 'text-white/45 hover:text-white hover:bg-white/5 border-transparent'
              }`}
            >
              {t.label}
            </Link>
          )
        })}
      </div>

      {isLoading && <LoadingState />}

      {isError && (
        <div className="bg-red-500/8 border border-red-500/20 rounded-2xl p-6 text-center text-sm text-red-400">
          Error loading investment data
        </div>
      )}

      {isSuccess && (
        <div className="space-y-3">
          {data?.investments?.length > 0 ? (
            data.investments.map((investment, index) => (
              <Link
                to={`/user/transaction/${investment._id}`}
                key={index}
                className="flex items-center justify-between p-4 bg-white/3 border border-white/8 rounded-2xl hover:border-emerald-500/30 transition-all duration-200 group"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 flex-shrink-0">
                    <TrendingUp style={{ fontSize: 18 }} />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white group-hover:text-emerald-400 transition-colors">
                      {investment?.type}
                    </h3>
                    <p className="text-xs text-white/35 mt-0.5">
                      {new Date(investment?.createdAt).toLocaleDateString('en-US', {
                        year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                      })}
                    </p>
                  </div>
                </div>
                <div className="text-right flex flex-col items-end gap-1">
                  <p className="text-sm font-bold font-mono text-emerald-400">
                    +{investment?.amount?.toLocaleString('en-US', { style: 'currency', currency: 'USD' }) || 'N/A'}
                  </p>
                  <StatusBadge status={investment.status} />
                </div>
              </Link>
            ))
          ) : (
            <EmptyState
              icon={<TrendingUp style={{ fontSize: 28 }} />}
              title="No investments yet"
              subtitle="Choose an investment plan to get started."
            />
          )}
        </div>
      )}

      {data?.totalPage > 1 && (
        <div className="flex justify-center mt-8">
          <Pagination
            count={data?.totalPage}
            page={page}
            onChange={handleChange}
            sx={{
              '& .MuiPaginationItem-root': { color: '#10b981' },
              '& .Mui-selected': { backgroundColor: '#10b981 !important', color: '#000' },
            }}
          />
        </div>
      )}
    </PageShell>
  )
}

export default Investments
