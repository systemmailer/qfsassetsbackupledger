import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery, useQueryClient } from 'react-query'
import { toast, ToastContainer } from 'react-toastify'
import { AddOutlined, AccountBalanceWalletOutlined } from '@mui/icons-material'
import useAxiosPrivate from '../../hooks/useAxiosPrivate'
import baseURL from '../../shared/baseURL'
import {
  PageShell,
  PageHeader,
  LoadingState,
  EmptyState,
  primaryBtnCls,
} from './shared/ClientPageUI'
import { LinkedWalletRow } from './shared/walletCatalog'

export default function MyWallets() {
  const navigate = useNavigate()
  const axiosPrivate = useAxiosPrivate()
  const queryClient = useQueryClient()
  const [deletingId, setDeletingId] = useState(null)
  const [primaryId, setPrimaryId] = useState(null)

  const { data, isLoading } = useQuery(
    ['my-wallets'],
    async () => (await axiosPrivate.get(`${baseURL}walletlink/mine`)).data,
    { staleTime: 10000, refetchOnMount: 'always' }
  )

  const wallets = data?.wallets || []

  const handleDelete = async (id) => {
    setDeletingId(id)
    try {
      await axiosPrivate.delete(`${baseURL}walletlink/${id}`)
      toast.success('Wallet removed')
      queryClient.invalidateQueries(['my-wallets'])
    } catch {
      toast.error('Failed to remove wallet')
    } finally { setDeletingId(null) }
  }

  const handleSetPrimary = async (id) => {
    setPrimaryId(id)
    try {
      await axiosPrivate.put(`${baseURL}walletlink/${id}/primary`)
      toast.success('Primary wallet updated')
      queryClient.invalidateQueries(['my-wallets'])
    } catch {
      toast.error('Failed to update primary wallet')
    } finally { setPrimaryId(null) }
  }

  return (
    <PageShell maxWidth="max-w-3xl">
      <ToastContainer theme="dark" />

      <PageHeader
        icon={<AccountBalanceWalletOutlined style={{ fontSize: 22 }} />}
        title="My Wallets"
        subtitle="Manage your connected Web3 and hardware wallets"
        action={
          <button
            onClick={() => navigate('/user/wallet-link')}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 transition-all"
          >
            <AddOutlined style={{ fontSize: 16 }} /> Link Wallet
          </button>
        }
      />

      {isLoading ? (
        <LoadingState />
      ) : wallets.length === 0 ? (
        <div className="space-y-4">
          <EmptyState
            icon={<AccountBalanceWalletOutlined style={{ fontSize: 28 }} />}
            title="No wallets linked yet"
            subtitle="Link your first wallet to get started."
          />
          <button onClick={() => navigate('/user/wallet-link')} className={primaryBtnCls}>
            <AddOutlined style={{ fontSize: 16 }} /> Link Wallet
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {wallets.map(w => (
            <LinkedWalletRow
              key={w._id}
              wallet={w}
              onSetPrimary={handleSetPrimary}
              onDelete={handleDelete}
              primaryId={primaryId}
              deletingId={deletingId}
            />
          ))}
        </div>
      )}
    </PageShell>
  )
}
