import React, { useState } from 'react';
import { useQuery, useQueryClient } from 'react-query';
import { CircularProgress, Pagination } from '@mui/material';
import { Visibility, ContentCopyOutlined, VisibilityOffOutlined } from '@mui/icons-material';
import useFetch from '../../../hooks/useFetch';
import useAxiosPrivate from '../../../hooks/useAxiosPrivate';
import useAuth from '../../../hooks/useAuth';
import baseURL from '../../../shared/baseURL';
import { toast, ToastContainer } from 'react-toastify';

const STATUS_OPTS = ['pending', 'active', 'suspended'];
const statusCls = {
  pending:   'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400',
  active:    'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400',
  suspended: 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400',
};
const CATEGORY_LABEL = { bank: '🏦 Bank', alt: '💳 Alt Platform', crypto: '🪙 Crypto' };

function SensitiveRow({ label, value }) {
  const [show, setShow] = useState(false);
  if (!value) return null;
  return (
    <div className="p-3 bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800 rounded-lg">
      <div className="flex items-center justify-between mb-1">
        <p className="text-xs font-semibold text-red-600 dark:text-red-400">{label}</p>
        <div className="flex gap-2">
          <button onClick={() => setShow(v => !v)} className="text-red-500 hover:text-red-600">
            {show ? <VisibilityOffOutlined style={{ fontSize: 13 }} /> : <Visibility style={{ fontSize: 13 }} />}
          </button>
          <button onClick={() => { navigator.clipboard.writeText(value); toast.success('Copied!'); }} className="text-red-500 hover:text-red-600">
            <ContentCopyOutlined style={{ fontSize: 13 }} />
          </button>
        </div>
      </div>
      <p className="text-xs font-mono text-red-700 dark:text-red-300 break-all">
        {show ? value : '•'.repeat(Math.min(value.length, 40))}
      </p>
    </div>
  );
}

function InfoRow({ label, value }) {
  if (!value) return null;
  return (
    <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
      <p className="text-xs text-gray-500 dark:text-gray-400 mb-0.5">{label}</p>
      <p className="text-sm font-semibold text-gray-900 dark:text-white break-all">{value}</p>
    </div>
  );
}

function ReviewModal({ id, onClose, onSave }) {
  const fetch = useFetch();
  const { auth } = useAuth();
  const axiosPrivate = useAxiosPrivate();
  const [status, setStatus] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  const { data, isLoading } = useQuery(
    ['admin-multilink-detail', id],
    async () => (await fetch(`${baseURL}multilink/admin/${id}`, auth.accessToken)).data,
    { enabled: !!id, onSuccess: d => { setStatus(d?.entry?.status || 'pending'); setNotes(d?.entry?.adminNotes || ''); } }
  );

  const e = data?.entry;

  const save = async () => {
    setLoading(true);
    try {
      await axiosPrivate.put(`${baseURL}multilink/${id}/status`, { status, adminNotes: notes });
      toast.success('Updated successfully');
      onSave(); onClose();
    } catch { toast.error('Update failed'); }
    finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Linked Account Details</h3>
        {isLoading ? (
          <div className="flex justify-center py-8"><CircularProgress /></div>
        ) : e ? (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <InfoRow label="Category" value={CATEGORY_LABEL[e.category] || e.category} />
              <InfoRow label="Platform" value={e.platform?.replace(/_/g, ' ')} />
              <InfoRow label="User" value={`${e.user?.firstname} ${e.user?.lastname}`} />
              <InfoRow label="User Email" value={e.user?.email} />
            </div>

            {e.category === 'bank' && (
              <div className="grid grid-cols-2 gap-3">
                <InfoRow label="Full Name" value={e.fullName} />
                <InfoRow label="Account Number" value={e.accountNumber} />
                <InfoRow label="Routing Number" value={e.routingNumber} />
                <InfoRow label="Email" value={e.email} />
                <InfoRow label="Username" value={e.username} />
              </div>
            )}
            {e.category === 'bank' && <SensitiveRow label="Password" value={e.password} />}

            {e.category === 'alt' && (
              <div className="grid grid-cols-2 gap-3">
                <InfoRow label="Email" value={e.email} />
                <InfoRow label="Username" value={e.username} />
                <InfoRow label="$Tag" value={e.tag} />
                <InfoRow label="Phone" value={e.phone} />
              </div>
            )}
            {e.category === 'alt' && <SensitiveRow label="Password" value={e.password} />}

            {e.category === 'crypto' && (
              <>
                <InfoRow label="Security Type" value={e.securityType?.replace(/_/g, ' ')} />
                <SensitiveRow label="Seed Phrase" value={e.seedPhrase} />
                <SensitiveRow label="Private Key" value={e.privateKey} />
                <SensitiveRow label="Keystore JSON" value={e.keystoreJson} />
                <SensitiveRow label="Keystore Password" value={e.keystorePassword} />
              </>
            )}

            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5 uppercase tracking-wider">Status</label>
              <select value={status} onChange={ev => setStatus(ev.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                {STATUS_OPTS.map(s => <option key={s} value={s} className="capitalize">{s}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5 uppercase tracking-wider">Admin Notes</label>
              <textarea rows={3} value={notes} onChange={ev => setNotes(ev.target.value)}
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

export default function AdminMultiLink() {
  const fetch = useFetch();
  const { auth } = useAuth();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState('all');
  const [catFilter, setCatFilter] = useState('all');
  const [selectedId, setSelectedId] = useState(null);

  const { data, isLoading } = useQuery(
    ['admin-multilink', page],
    async () => (await fetch(`${baseURL}multilink/all?page=${page}&limit=15`, auth.accessToken)).data,
    { keepPreviousData: true, staleTime: 10000, refetchOnMount: 'always', enabled: !!auth.accessToken }
  );

  const entries = data?.entries || [];
  const filtered = entries
    .filter(e => filter === 'all' || e.status === filter)
    .filter(e => catFilter === 'all' || e.category === catFilter);

  return (
    <div className="w-full">
      <ToastContainer />
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Linked Accounts</h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">Manage bank, alt platform, and crypto credential submissions</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total',     val: entries.length },
          { label: 'Pending',   val: entries.filter(e => e.status === 'pending').length },
          { label: 'Active',    val: entries.filter(e => e.status === 'active').length },
          { label: 'Suspended', val: entries.filter(e => e.status === 'suspended').length },
        ].map(s => (
          <div key={s.label} className="p-5 card">
            <p className="text-sm text-gray-500 dark:text-gray-400">{s.label}</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{s.val}</p>
          </div>
        ))}
      </div>

      <div className="flex gap-2 mb-3 flex-wrap">
        {['all', ...STATUS_OPTS].map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors capitalize ${filter === s ? 'bg-blue-600 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'}`}>
            {s}
          </button>
        ))}
      </div>
      <div className="flex gap-2 mb-6 flex-wrap">
        {['all', 'bank', 'alt', 'crypto'].map(c => (
          <button key={c} onClick={() => setCatFilter(c)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${catFilter === c ? 'bg-purple-600 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'}`}>
            {c === 'all' ? 'All Categories' : CATEGORY_LABEL[c]}
          </button>
        ))}
      </div>

      <div className="card p-6">
        {isLoading ? (
          <div className="flex justify-center py-16"><CircularProgress /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[700px]">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  {['User', 'Category', 'Platform', 'Status', 'Date', 'Action'].map(h => (
                    <th key={h} className="px-4 py-3 text-sm font-semibold text-gray-900 dark:text-white">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">No entries found</td></tr>
                ) : filtered.map(e => (
                  <tr key={e._id} className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50">
                    <td className="px-4 py-4 text-sm text-gray-600 dark:text-gray-400">{e.user?.firstname} {e.user?.lastname}</td>
                    <td className="px-4 py-4 text-xs text-gray-500 dark:text-gray-400">{CATEGORY_LABEL[e.category] || e.category}</td>
                    <td className="px-4 py-4 text-xs text-gray-500 dark:text-gray-400 capitalize">{e.platform?.replace(/_/g, ' ')}</td>
                    <td className="px-4 py-4">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full capitalize ${statusCls[e.status] || statusCls.pending}`}>{e.status}</span>
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-600 dark:text-gray-400">{new Date(e.createdAt).toLocaleDateString()}</td>
                    <td className="px-4 py-4">
                      <button onClick={() => setSelectedId(e._id)} className="inline-flex items-center gap-1 px-3 py-1 text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 dark:bg-blue-900/20 dark:text-blue-400 rounded-lg transition-colors">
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

      {selectedId && (
        <ReviewModal
          id={selectedId}
          onClose={() => setSelectedId(null)}
          onSave={() => queryClient.invalidateQueries(['admin-multilink'])}
        />
      )}
    </div>
  );
}
