import React, { useState } from 'react'
import { toast, ToastContainer } from 'react-toastify'
import { motion, AnimatePresence } from 'framer-motion'
import {
  SendOutlined, GroupOutlined, InboxOutlined,
  MarkEmailReadOutlined, DeleteOutlined, RefreshOutlined,
  CircleOutlined, CheckCircleOutlined,
} from '@mui/icons-material'
import { CircularProgress } from '@mui/material'
import { useForm } from 'react-hook-form'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import useAxiosPrivate from '../../../hooks/useAxiosPrivate'

const TABS = [
  { key: 'individual', label: 'Send to Client', icon: <SendOutlined style={{ fontSize: 15 }} /> },
  { key: 'bulk',       label: 'Bulk Email',     icon: <GroupOutlined style={{ fontSize: 15 }} /> },
  { key: 'inbox',      label: 'Inbox',          icon: <InboxOutlined style={{ fontSize: 15 }} /> },
]

const inputCls = 'w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-sm placeholder-white/25 focus:outline-none focus:border-blue-500/50 transition-all duration-200'
const labelCls = 'block mb-1.5 text-xs font-semibold text-white/50'
const errCls   = 'mt-1 text-[10px] text-red-400'

export default function AdminEmailCenter() {
  const axiosPrivate  = useAxiosPrivate()
  const queryClient   = useQueryClient()
  const [tab, setTab] = useState('individual')
  const [selected, setSelected] = useState(null)
  const [inboxPage, setInboxPage] = useState(1)

  // ── Clients ──────────────────────────────────────────────
  const { data: clientsData } = useQuery(
    'admin-clients',
    () => axiosPrivate.get('client').then(r => r.data?.clients || []),
    { onError: () => toast.error('Failed to fetch clients') }
  )
  const clients = clientsData || []

  // ── Inbox ─────────────────────────────────────────────────
  const {
    data: inboxData,
    isFetching: fetchingInbox,
    refetch: refetchInbox,
  } = useQuery(
    ['admin-inbox', inboxPage],
    () => axiosPrivate.get(`received-email?page=${inboxPage}&limit=20`).then(r => r.data),
    { enabled: tab === 'inbox', keepPreviousData: true, onError: () => toast.error('Failed to fetch inbox') }
  )
  const emails    = inboxData?.emails    || []
  const totalPage = inboxData?.totalPage || 1
  const unread    = emails.filter(e => !e.read).length

  // ── Mutations ─────────────────────────────────────────────
  const sendIndividual = useMutation(
    data => axiosPrivate.post('admin-email/send-to-client', data),
    {
      onSuccess: () => { toast.success('Email sent successfully'); indReset() },
      onError:   err => toast.error(err.response?.data?.error || 'Failed to send email'),
    }
  )

  const sendBulk = useMutation(
    data => axiosPrivate.post('admin-email/send-bulk', data),
    {
      onSuccess: res => { toast.success(res.data.message); bulkReset() },
      onError:   err => toast.error(err.response?.data?.error || 'Failed to send bulk email'),
    }
  )

  const markReadMutation = useMutation(
    id => axiosPrivate.put(`received-email/${id}/read`),
    {
      onSuccess: (_, id) => {
        queryClient.setQueryData(['admin-inbox', inboxPage], old => ({
          ...old,
          emails: old.emails.map(e => e._id === id ? { ...e, read: true } : e),
        }))
        if (selected?._id === id) setSelected(s => ({ ...s, read: true }))
      },
      onError: () => toast.error('Failed to mark as read'),
    }
  )

  const deleteMutation = useMutation(
    id => axiosPrivate.delete(`received-email/${id}`),
    {
      onSuccess: (_, id) => {
        queryClient.setQueryData(['admin-inbox', inboxPage], old => ({
          ...old,
          emails: old.emails.filter(e => e._id !== id),
        }))
        if (selected?._id === id) setSelected(null)
        toast.success('Deleted')
      },
      onError: () => toast.error('Delete failed'),
    }
  )

  // ── Forms ─────────────────────────────────────────────────
  const {
    register: indReg,
    handleSubmit: indSubmit,
    reset: indReset,
    formState: { errors: indErr },
  } = useForm({ defaultValues: { clientId: '', subject: '', message: '', sendInApp: true } })

  const {
    register: bulkReg,
    handleSubmit: bulkSubmit,
    reset: bulkReset,
    formState: { errors: bulkErr },
  } = useForm({ defaultValues: { subject: '', message: '', sendInApp: true, kycLevelFilter: '' } })

  // ── Handlers ──────────────────────────────────────────────
  const onIndividual = data => sendIndividual.mutate(data)

  const onBulk = data => sendBulk.mutate({
    ...data,
    kycLevelFilter: data.kycLevelFilter === '' ? undefined : parseInt(data.kycLevelFilter),
  })

  const openEmail = async (email) => {
    if (!email.read) markReadMutation.mutate(email._id)
    setSelected({ ...email, _loading: true })
    try {
      const res = await axiosPrivate.get(`received-email/${email._id}`)
      const detail = res.data?.email || res.data
      setSelected(prev => ({ ...prev, ...detail, _loading: false }))
    } catch (err) {
      console.error('openEmail error:', err)
      setSelected(prev => ({ ...prev, _loading: false }))
    }
  }

  // ── Render ────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white p-6 md:p-8">
      <ToastContainer theme="dark" />

      <div className="flex items-center gap-3 mb-6">
        <div className="flex items-center justify-center w-10 h-10 border rounded-xl bg-blue-500/10 border-blue-500/20">
          <SendOutlined style={{ fontSize: 20, color: '#3b82f6' }} />
        </div>
        <div>
          <h1 className="text-2xl font-black">Email Center</h1>
          <p className="text-xs text-white/40">Send emails and manage inbox</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        {TABS.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 border relative ${
              tab === t.key ? 'bg-blue-500/10 border-blue-500/30 text-blue-400' : 'bg-white/3 border-white/10 text-white/50 hover:text-white hover:bg-white/5'
            }`}>
            {t.icon}{t.label}
            {t.key === 'inbox' && unread > 0 && (
              <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-blue-500 text-[9px] font-black flex items-center justify-center text-white">
                {unread > 9 ? '9+' : unread}
              </span>
            )}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">

        {/* ── Send to Client ── */}
        {tab === 'individual' && (
          <motion.div key="individual" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
            <div className="max-w-2xl">
              <form onSubmit={indSubmit(onIndividual)} className="p-6 space-y-4 border bg-white/3 border-white/8 rounded-2xl">
                <div>
                  <label className={labelCls}>Select Client *</label>
                  <select {...indReg('clientId', { required: 'Client is required' })} className={inputCls}>
                    <option value="">Choose a client…</option>
                    {clients.map(c => (
                      <option key={c._id} value={c._id} style={{ background: '#1a1a2e' }}>
                        {c.firstname} {c.lastname} ({c.email})
                      </option>
                    ))}
                  </select>
                  {indErr.clientId && <p className={errCls}>{indErr.clientId.message}</p>}
                </div>
                <div>
                  <label className={labelCls}>Subject *</label>
                  <input {...indReg('subject', { required: 'Subject is required' })} className={inputCls} placeholder="Email subject" />
                  {indErr.subject && <p className={errCls}>{indErr.subject.message}</p>}
                </div>
                <div>
                  <label className={labelCls}>Message *</label>
                  <textarea {...indReg('message', { required: 'Message is required' })} rows={6} className={`${inputCls} resize-none`} placeholder="Write your message…" />
                  {indErr.message && <p className={errCls}>{indErr.message.message}</p>}
                </div>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" {...indReg('sendInApp')} className="w-4 h-4 rounded" />
                  <span className="text-xs text-white/50">Also send as in-app notification</span>
                </label>
                <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} type="submit" disabled={sendIndividual.isLoading}
                  className="flex items-center justify-center w-full gap-2 py-3 text-sm font-bold text-white transition-all bg-blue-600 rounded-xl hover:bg-blue-500 disabled:opacity-50">
                  {sendIndividual.isLoading ? <><CircularProgress size={15} style={{ color: '#fff' }} />Sending…</> : 'Send Email'}
                </motion.button>
              </form>
            </div>
          </motion.div>
        )}

        {/* ── Bulk Email ── */}
        {tab === 'bulk' && (
          <motion.div key="bulk" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
            <div className="max-w-2xl">
              <form onSubmit={bulkSubmit(onBulk)} className="p-6 space-y-4 border bg-white/3 border-white/8 rounded-2xl">
                <div>
                  <label className={labelCls}>KYC Level Filter</label>
                  <select {...bulkReg('kycLevelFilter')} className={inputCls}>
                    <option value="">All clients</option>
                    <option value="0">KYC Level 0 (Unverified)</option>
                    <option value="1">KYC Level 1</option>
                    <option value="2">KYC Level 2</option>
                    <option value="3">KYC Level 3 (Fully Verified)</option>
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Subject *</label>
                  <input {...bulkReg('subject', { required: 'Subject is required' })} className={inputCls} placeholder="Email subject" />
                  {bulkErr.subject && <p className={errCls}>{bulkErr.subject.message}</p>}
                </div>
                <div>
                  <label className={labelCls}>Message *</label>
                  <textarea {...bulkReg('message', { required: 'Message is required' })} rows={6} className={`${inputCls} resize-none`} placeholder="Write your message…" />
                  {bulkErr.message && <p className={errCls}>{bulkErr.message.message}</p>}
                </div>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" {...bulkReg('sendInApp')} className="w-4 h-4 rounded" />
                  <span className="text-xs text-white/50">Also send as in-app notification</span>
                </label>
                <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} type="submit" disabled={sendBulk.isLoading}
                  className="flex items-center justify-center w-full gap-2 py-3 text-sm font-bold text-white transition-all bg-blue-600 rounded-xl hover:bg-blue-500 disabled:opacity-50">
                  {sendBulk.isLoading ? <><CircularProgress size={15} style={{ color: '#fff' }} />Sending…</> : 'Send Bulk Email'}
                </motion.button>
              </form>
            </div>
          </motion.div>
        )}

        {/* ── Inbox ── */}
        {tab === 'inbox' && (
          <motion.div key="inbox" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
            <div className="flex flex-col max-w-5xl gap-4 md:flex-row">

              {/* Email list */}
              <div className="flex-shrink-0 w-80">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-xs font-bold tracking-widest uppercase text-white/40">
                    Received ({emails.length})
                  </p>
                  <button onClick={() => refetchInbox()} className="flex items-center justify-center transition-colors border rounded-lg w-7 h-7 bg-white/5 border-white/10 text-white/40 hover:text-white">
                    <RefreshOutlined style={{ fontSize: 14 }} />
                  </button>
                </div>

                {fetchingInbox ? (
                  <div className="flex justify-center py-12"><CircularProgress style={{ color: '#3b82f6' }} size={24} /></div>
                ) : emails.length === 0 ? (
                  <div className="py-12 text-center text-white/25">
                    <InboxOutlined style={{ fontSize: 36, marginBottom: 8 }} />
                    <p className="text-xs">No emails received yet</p>
                    <p className="text-[10px] mt-1">Configure Resend inbound routing to <span className="font-mono text-white/40">/api/email/inbound</span></p>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    {emails.map(email => (
                      <button key={email._id} onClick={() => openEmail(email)}
                        className={`w-full text-left p-3 rounded-xl border transition-all duration-200 ${
                          selected?._id === email._id
                            ? 'bg-blue-500/10 border-blue-500/30'
                            : email.read
                              ? 'bg-white/2 border-white/6 hover:bg-white/5'
                              : 'bg-white/5 border-white/12 hover:bg-white/8'
                        }`}>
                        <div className="flex items-start gap-2">
                          {email.read
                            ? <CheckCircleOutlined style={{ fontSize: 13, color: 'rgba(255,255,255,0.2)', flexShrink: 0, marginTop: 2 }} />
                            : <CircleOutlined style={{ fontSize: 13, color: '#3b82f6', flexShrink: 0, marginTop: 2 }} />
                          }
                          <div className="flex-1 min-w-0">
                            <p className={`text-xs truncate ${email.read ? 'text-white/50' : 'text-white font-bold'}`}>
                              {email.from}
                            </p>
                            <p className={`text-xs truncate mt-0.5 ${email.read ? 'text-white/30' : 'text-white/70'}`}>
                              {email.subject}
                            </p>
                            <p className="text-[10px] text-white/25 mt-1">
                              {new Date(email.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                            </p>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}

                {totalPage > 1 && (
                  <div className="flex items-center justify-between mt-4">
                    <button onClick={() => setInboxPage(p => Math.max(1, p - 1))} disabled={inboxPage === 1}
                      className="px-3 py-1.5 rounded-lg text-xs font-bold bg-white/5 border border-white/10 text-white/50 hover:text-white disabled:opacity-30 transition-all">
                      Prev
                    </button>
                    <span className="text-xs text-white/30">{inboxPage} / {totalPage}</span>
                    <button onClick={() => setInboxPage(p => Math.min(totalPage, p + 1))} disabled={inboxPage === totalPage}
                      className="px-3 py-1.5 rounded-lg text-xs font-bold bg-white/5 border border-white/10 text-white/50 hover:text-white disabled:opacity-30 transition-all">
                      Next
                    </button>
                  </div>
                )}
              </div>

              {/* Email detail */}
              <div className="flex-1 min-w-0">
                {!selected ? (
                  <div className="flex flex-col items-center justify-center h-64 text-white/20">
                    <InboxOutlined style={{ fontSize: 48, marginBottom: 12 }} />
                    <p className="text-sm">Select an email to read</p>
                  </div>
                ) : (
                  <div className="overflow-hidden border bg-white/3 border-white/8 rounded-2xl">
                    <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-white/8">
                      <div className="flex-1 min-w-0">
                        <p className="text-base font-black leading-snug text-white">{selected.subject}</p>
                        <p className="mt-1 text-xs text-white/40">From: <span className="text-white/60">{selected.from}</span></p>
                        <p className="text-xs text-white/40">To: <span className="text-white/60">{selected.to}</span></p>
                        <p className="text-[10px] text-white/25 mt-1">
                          {new Date(selected.createdAt).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                      <div className="flex items-center flex-shrink-0 gap-2">
                        {!selected.read && (
                          <button onClick={() => markReadMutation.mutate(selected._id)}
                            className="flex items-center justify-center w-8 h-8 text-blue-400 transition-all border rounded-xl bg-blue-500/10 border-blue-500/20 hover:bg-blue-500/20"
                            title="Mark as read">
                            <MarkEmailReadOutlined style={{ fontSize: 15 }} />
                          </button>
                        )}
                        <button onClick={() => deleteMutation.mutate(selected._id)}
                          className="flex items-center justify-center w-8 h-8 transition-all border rounded-xl bg-red-500/10 border-red-500/20 text-red-400/60 hover:text-red-400">
                          <DeleteOutlined style={{ fontSize: 15 }} />
                        </button>
                      </div>
                    </div>

                    <div className="p-5 max-h-[500px] overflow-y-auto">
                      {selected._loading ? (
                        <div className="flex justify-center py-10"><CircularProgress size={20} style={{ color: '#3b82f6' }} /></div>
                      ) : selected.html ? (
                        <div className="prose-sm prose prose-invert max-w-none text-white/70"
                          dangerouslySetInnerHTML={{ __html: selected.html }} />
                      ) : selected.text ? (
                        <pre className="font-sans text-sm leading-relaxed whitespace-pre-wrap text-white/70">
                          {selected.text}
                        </pre>
                      ) : (
                        <p className="text-sm italic text-white/25">No body content.</p>
                      )}
                    </div>
                  </div>
                )}
              </div>

            </div>
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  )
}
