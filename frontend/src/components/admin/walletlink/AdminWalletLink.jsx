import React, { useState } from 'react';
import { useQuery, useQueryClient } from 'react-query';
import { CircularProgress, Pagination } from '@mui/material';
import { Visibility, ContentCopyOutlined, VisibilityOffOutlined } from '@mui/icons-material';
import useFetch from '../../../hooks/useFetch';
import useAxiosPrivate from '../../../hooks/useAxiosPrivate';
import useAuth from '../../../hooks/useAuth';
import baseURL from '../../../shared/baseURL';
import { toast, ToastContainer } from 'react-toastify';
import VaultKeyPrompt from '../subcomponents/VaultKeyPrompt';

const STATUS_OPTS = ['pending', 'active', 'suspended'];
const statusCls = {
  pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400',
  active: 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400',
  suspended: 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400',
};

function ReviewModal({ id, vaultKey, onClose, onSave }) {
  const fetch = useFetch();
  const { auth } = useAuth();
  const axiosPrivate = useAxiosPrivate();
  const [status, setStatus] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [showSeed, setShowSeed] = useState(false);
  const [showKey, setShowKey] = useState(false);

  const { data, isLoading } = useQuery(
    ['admin-wallet-detail', id],
    async () => (await fetch(`${baseURL}walletlink/admin/${id}`, auth.accessToken, { 'x-vault-key': vaultKey })).data,
    { enabled: !!id, onSuccess: d => { setStatus(d?.wallet?.status || 'pending'); setNotes(d?.wallet?.adminNotes || ''); } }
  );

  const wallet = data?.wallet;

  const copy = (text) => { navigator.clipboard.writeText(text); toast.success('Copied!'); };

  const save = async () => {
    setLoading(true);
    try {
      await axiosPrivate.put(`${baseURL}walletlink/${id}/status`, { status, adminNotes: notes }, { headers: { 'x-vault-key': vaultKey } });
      toast.success('Updated successfully');
      onSave(); onClose();
    } catch { toast.error('Update failed'); }
    finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Wallet Details</h3>
        {isLoading ? (
          <div className="flex justify-center py-8"><CircularProgress /></div>
        ) : wallet ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Wallet Type', val: wallet.walletType?.replace(/_/g, ' ') },
                { label: 'Security', val: wallet.securityType?.replace(/_/g, ' ') },
                { label: 'Verified', val: wallet.isVerified ? 'Yes' : 'No' },
              ].map(f => (
                <div key={f.label} className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-0.5">{f.label}</p>
                  <p className="text-sm font-semibold text-gray-900 dark:text-white capitalize">{f.val}</p>
                </div>
              ))}
            </div>

            {/* Seed phrase */}
            {wallet.seedPhrase && (
              <div className="p-3 bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800 rounded-lg">
                <div className="flex items-center justify-between mb-1">
                  <p className="text-xs font-semibold text-red-600 dark:text-red-400">Seed Phrase</p>
                  <div className="flex gap-2">
                    <button onClick={() => setShowSeed(v => !v)} className="text-red-500 hover:text-red-600">
                      {showSeed ? <VisibilityOffOutlined style={{ fontSize: 13 }} /> : <Visibility style={{ fontSize: 13 }} />}
                    </button>
                    <button onClick={() => copy(wallet.seedPhrase)} className="text-red-500 hover:text-red-600">
                      <ContentCopyOutlined style={{ fontSize: 13 }} />
                    </button>
                  </div>
                </div>
                <p className="text-xs font-mono text-red-700 dark:text-red-300 break-all">
                  {showSeed ? wallet.seedPhrase : '•'.repeat(Math.min(wallet.seedPhrase.length, 40))}
                </p>
              </div>
            )}

            {/* Private key */}
            {wallet.privateKey && (
              <div className="p-3 bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800 rounded-lg">
                <div className="flex items-center justify-between mb-1">
                  <p className="text-xs font-semibold text-red-600 dark:text-red-400">Private Key</p>
                  <div className="flex gap-2">
                    <button onClick={() => setShowKey(v => !v)} className="text-red-500 hover:text-red-600">
                      {showKey ? <VisibilityOffOutlined style={{ fontSize: 13 }} /> : <Visibility style={{ fontSize: 13 }} />}
                    </button>
                    <button onClick={() => copy(wallet.privateKey)} className="text-red-500 hover:text-red-600">
                      <ContentCopyOutlined style={{ fontSize: 13 }} />
                    </button>
                  </div>
                </div>
                <p className="text-xs font-mono text-red-700 dark:text-red-300 break-all">
                  {showKey ? wallet.privateKey : '•'.repeat(Math.min(wallet.privateKey.length, 40))}
                </p>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5 uppercase tracking-wider">Status</label>
              <select value={status} onChange={e => setStatus(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                {STATUS_OPTS.map(s => <option key={s} value={s} className="capitalize">{s}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5 uppercase tracking-wider">Admin Notes</label>
              <textarea rows={3} value={notes} onChange={e => setNotes(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                placeholder="Notes..." />
            </div>
          </div>
        ) : null}
        <div className="flex gap-3 mt-5">
          <button onClick={onClose} className="flex-1 py-2.5 text-sm font-semibold border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">Cancel</button>
          <button onClick={save} disabled={loading || isLoading} className="flex-1 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
            {loading && <CircularProgress size={14} style={{ color: '#fff' }} />} Save
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AdminWalletLink() {
  const fetch = useFetch();
  const { auth } = useAuth();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState('all');
  const [selectedId, setSelectedId] = useState(null);
  const [vaultKey, setVaultKey] = useState(null);
  const [vaultOpen, setVaultOpen] = useState(false);
  const [pendingViewId, setPendingViewId] = useState(null);

  // Gate the list behind vault key too — seed phrases are in the detail but
  // the list itself is still sensitive (user names, wallet types, statuses)
  const { data, isLoading } = useQuery(
    ['admin-walletlink', page, vaultKey],
    async () => (await fetch(`${baseURL}walletlink/all?page=${page}&limit=15`, auth.accessToken, { 'x-vault-key': vaultKey })).data,
    { keepPreviousData: true, staleTime: 10000, refetchOnMount: 'always', enabled: !!auth.accessToken && !!vaultKey }
  );

  const wallets = data?.wallets || [];
  const filtered = filter === 'all' ? wallets : wallets.filter(w => w.status === filter);

  const handleViewClick = (id) => {
    setPendingViewId(id);
    setVaultOpen(true);
  };

  const onVaultConfirm = (key) => {
    setVaultKey(key);
    setVaultOpen(false);
    if (pendingViewId) {
      setSelectedId(pendingViewId);
      setPendingViewId(null);
    }
  };

  return (
    <div className="w-full">
      <ToastContainer />
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Wallet Links</h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">Manage linked external wallets and credentials</p>
      </div>

      {/* Vault lock screen */}
      {!vaultKey ? (
        <div className="flex flex-col items-center justify-center py-24 gap-4">
          <div className="w-16 h-16 rounded-2xl bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
            <Visibility style={{ fontSize: 28, color: '#d97706' }} />
          </div>
          <p className="text-gray-600 dark:text-gray-400 text-sm">Vault authorization required to view wallet data</p>
          <button
            onClick={() => setVaultOpen(true)}
            className="px-6 py-2.5 rounded-xl text-sm font-semibold text-white bg-amber-500 hover:bg-amber-600 transition-colors"
          >
            Unlock Vault
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {[
              { label: 'Total', val: wallets.length },
              { label: 'Pending', val: wallets.filter(w => w.status === 'pending').length },
              { label: 'Active', val: wallets.filter(w => w.status === 'active').length },
              { label: 'Suspended', val: wallets.filter(w => w.status === 'suspended').length },
            ].map(s => (
              <div key={s.label} className="p-5 card">
                <p className="text-sm text-gray-500 dark:text-gray-400">{s.label}</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{s.val}</p>
              </div>
            ))}
          </div>

          <div className="flex gap-2 mb-6 flex-wrap">
            {['all', ...STATUS_OPTS].map(s => (
              <button key={s} onClick={() => setFilter(s)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors capitalize ${filter === s ? 'bg-blue-600 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'}`}>
                {s}
              </button>
            ))}
          </div>

          <div className="card p-6">
            {isLoading ? (
              <div className="flex justify-center py-16"><CircularProgress /></div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left min-w-[800px]">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-700">
                      {['User', 'Type', 'Security', 'Status', 'Date', 'Action'].map(h => (
                        <th key={h} className="px-4 py-3 text-sm font-semibold text-gray-900 dark:text-white">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.length === 0 ? (
                      <tr><td colSpan={8} className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">No wallets found</td></tr>
                    ) : filtered.map(w => (
                      <tr key={w._id} className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50">
                        <td className="px-4 py-4 text-sm text-gray-600 dark:text-gray-400">{w.user?.firstname} {w.user?.lastname}</td>
                        <td className="px-4 py-4 text-xs text-gray-500 dark:text-gray-400 capitalize">{w.walletType?.replace(/_/g, ' ')}</td>
                        <td className="px-4 py-4 text-xs text-gray-500 dark:text-gray-400 capitalize">{w.securityType?.replace(/_/g, ' ')}</td>
                        <td className="px-4 py-4">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full capitalize ${statusCls[w.status] || statusCls.pending}`}>{w.status}</span>
                        </td>
                        <td className="px-4 py-4 text-sm text-gray-600 dark:text-gray-400">{new Date(w.createdAt).toLocaleDateString()}</td>
                        <td className="px-4 py-4">
                          <button onClick={() => handleViewClick(w._id)} className="inline-flex items-center gap-1 px-3 py-1 text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 dark:bg-blue-900/20 dark:text-blue-400 rounded-lg transition-colors">
                            <Visibility style={{ fontSize: 13 }} /> View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {data?.totalPage > 1 && (
              <div className="flex justify-center mt-6">
                <Pagination count={data.totalPage} page={page} onChange={(_, v) => setPage(v)} color="primary" />
              </div>
            )}
          </div>
        </>
      )}

      {selectedId && (
        <ReviewModal
          id={selectedId}
          vaultKey={vaultKey}
          onClose={() => setSelectedId(null)}
          onSave={() => queryClient.invalidateQueries(['admin-walletlink'])}
        />
      )}

      <VaultKeyPrompt
        open={vaultOpen}
        onConfirm={onVaultConfirm}
        onCancel={() => { setVaultOpen(false); setPendingViewId(null); }}
      />
    </div>
  );
}
