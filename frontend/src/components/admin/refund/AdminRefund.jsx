import React, { useState } from 'react';
import { useQuery, useQueryClient } from 'react-query';
import { CircularProgress, Pagination } from '@mui/material';
import { Visibility } from '@mui/icons-material';
import useFetch from '../../../hooks/useFetch';
import useAxiosPrivate from '../../../hooks/useAxiosPrivate';
import useAuth from '../../../hooks/useAuth';
import baseURL from '../../../shared/baseURL';
import { toast, ToastContainer } from 'react-toastify';

const STATUS_OPTS = ['pending', 'processing', 'approved', 'rejected', 'paid'];
const statusCls = {
  pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400',
  processing: 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400',
  approved: 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400',
  rejected: 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400',
  paid: 'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-400',
};
const serviceTypeCls = {
  id_me: 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400',
  tax_refund: 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400',
  general: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
};

function ReviewModal({ item, onClose, onSave }) {
  const [status, setStatus] = useState(item.status);
  const [notes, setNotes] = useState(item.adminNotes || '');
  const [loading, setLoading] = useState(false);
  const axiosPrivate = useAxiosPrivate();

  const save = async () => {
    setLoading(true);
    try {
      await axiosPrivate.put(`${baseURL}refund/${item._id}/status`, { status, adminNotes: notes });
      toast.success('Updated successfully');
      onSave(); onClose();
    } catch { toast.error('Update failed'); }
    finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Review Refund Request</h3>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Full Name', val: item.fullName },
              { label: 'Service Type', val: item.serviceType?.replace('_', ' ') },
              { label: 'Email', val: item.email },
              { label: 'Phone', val: item.phone },
              { label: 'Last 4 SSN', val: `••••${item.lastFourSSN}` },
              ...(item.serviceType === 'tax_refund' ? [
                { label: 'Tax Year', val: item.taxYear || '—' },
                { label: 'Expected Refund', val: item.expectedRefundAmount ? `$${item.expectedRefundAmount}` : '—' },
              ] : []),
            ].map(f => (
              <div key={f.label} className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-0.5">{f.label}</p>
                <p className="text-sm font-semibold text-gray-900 dark:text-white capitalize">{f.val}</p>
              </div>
            ))}
          </div>
          {item.description && (
            <div>
              <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wider">Description</p>
              <p className="text-sm text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-700 rounded-lg p-3">{item.description}</p>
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
              placeholder="Processing notes..." />
          </div>
        </div>
        <div className="flex gap-3 mt-5">
          <button onClick={onClose} className="flex-1 py-2.5 text-sm font-semibold border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">Cancel</button>
          <button onClick={save} disabled={loading} className="flex-1 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
            {loading && <CircularProgress size={14} style={{ color: '#fff' }} />} Save
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AdminRefund() {
  const fetch = useFetch();
  const { auth } = useAuth();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [selected, setSelected] = useState(null);

  const { data, isLoading } = useQuery(
    ['admin-refund', page, typeFilter],
    async () => (await fetch(`${baseURL}refund/all?page=${page}&limit=15${typeFilter !== 'all' ? `&serviceType=${typeFilter}` : ''}`, auth.accessToken)).data,
    { keepPreviousData: true, staleTime: 10000, refetchOnMount: 'always', enabled: !!auth.accessToken }
  );

  const refunds = data?.refunds || [];
  const filtered = filter === 'all' ? refunds : refunds.filter(r => r.status === filter);

  return (
    <div className="w-full">
      <ToastContainer />
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Refund Requests</h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">Manage ID.me, tax refund, and general service requests</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total', val: refunds.length },
          { label: 'Pending', val: refunds.filter(r => r.status === 'pending').length },
          { label: 'Processing', val: refunds.filter(r => r.status === 'processing').length },
          { label: 'Paid', val: refunds.filter(r => r.status === 'paid').length },
        ].map(s => (
          <div key={s.label} className="p-5 card">
            <p className="text-sm text-gray-500 dark:text-gray-400">{s.label}</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{s.val}</p>
          </div>
        ))}
      </div>

      {/* Type filter */}
      <div className="flex gap-2 mb-3 flex-wrap">
        {['all', 'id_me', 'tax_refund', 'general'].map(t => (
          <button key={t} onClick={() => setTypeFilter(t)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors capitalize ${typeFilter === t ? 'bg-gray-800 text-white dark:bg-white dark:text-gray-900' : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'}`}>
            {t.replace('_', ' ')}
          </button>
        ))}
      </div>

      {/* Status filter */}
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
            <table className="w-full text-left min-w-[850px]">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  {['Name', 'Email', 'Service Type', 'Tax Year', 'Status', 'Date', 'Action'].map(h => (
                    <th key={h} className="px-4 py-3 text-sm font-semibold text-gray-900 dark:text-white">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">No refund requests found</td></tr>
                ) : filtered.map(r => (
                  <tr key={r._id} className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50">
                    <td className="px-4 py-4 font-medium text-gray-900 dark:text-white">{r.fullName}</td>
                    <td className="px-4 py-4 text-sm text-gray-600 dark:text-gray-400">{r.email}</td>
                    <td className="px-4 py-4">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full capitalize ${serviceTypeCls[r.serviceType] || serviceTypeCls.general}`}>{r.serviceType?.replace('_', ' ')}</span>
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-600 dark:text-gray-400">{r.taxYear || '—'}</td>
                    <td className="px-4 py-4">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full capitalize ${statusCls[r.status] || statusCls.pending}`}>{r.status}</span>
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-600 dark:text-gray-400">{new Date(r.createdAt).toLocaleDateString()}</td>
                    <td className="px-4 py-4">
                      <button onClick={() => setSelected(r)} className="inline-flex items-center gap-1 px-3 py-1 text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 dark:bg-blue-900/20 dark:text-blue-400 rounded-lg transition-colors">
                        <Visibility style={{ fontSize: 13 }} /> Review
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

      {selected && <ReviewModal item={selected} onClose={() => setSelected(null)} onSave={() => queryClient.invalidateQueries(['admin-refund'])} />}
    </div>
  );
}
