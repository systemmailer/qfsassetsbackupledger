import React, { useState } from 'react';
import { useQuery, useQueryClient } from 'react-query';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { CircularProgress } from '@mui/material';
import {
  ArrowBackOutlined, DoneAllOutlined, DeleteOutlined,
  NotificationsNoneOutlined, ExpandMoreOutlined, ExpandLessOutlined,
  SecurityOutlined, BuildOutlined, TrendingUpOutlined, MailOutlined,
} from '@mui/icons-material';
import { toast, ToastContainer } from 'react-toastify';
import useFetch from '../../../hooks/useFetch';
import useAuth from '../../../hooks/useAuth';
import useAxiosPrivate from '../../../hooks/useAxiosPrivate';
import baseURL from '../../../shared/baseURL';
import SecBadge from './SecBadge';
import MaintenanceBadge from './MaintenanceBadge';
import PlanUpgradeBadge from './PlanUpgradeBadge';

const glass = {
  background: 'rgba(255,255,255,0.03)',
  border: '1px solid rgba(255,255,255,0.08)',
  borderRadius: 14,
  backdropFilter: 'blur(12px)',
};

function MessageCard({ message, onDelete, deleting }) {
  const [expanded, setExpanded] = useState(false);
  const isLong = message.message?.length > 120;
  const preview = isLong && !expanded
    ? message.message.substring(0, 120) + '…'
    : message.message;

  return (
    <div style={{ ...glass, padding: '18px 20px', marginBottom: 10 }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
        {/* Icon */}
        <div style={{ width: 38, height: 38, borderRadius: 10, background: 'rgba(0,245,255,0.08)', border: '1px solid rgba(0,245,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <MailOutlined style={{ fontSize: 18, color: '#00f5ff' }} />
        </div>

        {/* Body */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 4, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: '#00f5ff', letterSpacing: 1, textTransform: 'uppercase' }}>
              QFS Web3 Assets
            </span>
            <span style={{ fontSize: 11, color: '#4b5563' }}>
              {new Date(message.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>

          {message.subject && (
            <p style={{ fontSize: 14, fontWeight: 700, color: '#f9fafb', marginBottom: 6 }}>{message.subject}</p>
          )}

          <p style={{ fontSize: 13, color: '#9ca3af', lineHeight: 1.6, margin: 0 }}>{preview}</p>

          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 10 }}>
            {isLong && (
              <button
                onClick={() => setExpanded(v => !v)}
                style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: '#00f5ff', background: 'none', border: 'none', cursor: 'pointer', padding: 0, fontWeight: 600 }}
              >
                {expanded ? <><ExpandLessOutlined style={{ fontSize: 15 }} /> Show less</> : <><ExpandMoreOutlined style={{ fontSize: 15 }} /> Read more</>}
              </button>
            )}
            <button
              onClick={() => onDelete(message._id)}
              disabled={deleting}
              style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: '#ef4444', background: 'none', border: 'none', cursor: deleting ? 'not-allowed' : 'pointer', padding: 0, fontWeight: 600, opacity: deleting ? 0.5 : 1 }}
            >
              {deleting ? <CircularProgress size={11} style={{ color: '#ef4444' }} /> : <DeleteOutlined style={{ fontSize: 15 }} />}
              Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Notification() {
  const { auth } = useAuth();
  const fetch = useFetch();
  const axiosPrivate = useAxiosPrivate();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const id = auth?.user?._id;
  const [deletingId, setDeletingId] = useState(null);
  const [markingAll, setMarkingAll] = useState(false);

  const { data, isLoading, isError, isSuccess } = useQuery(
    ['inappmessages'],
    async () => (await fetch(`${baseURL}inappmessage/receiver/${id}`, auth.accessToken)).data,
    { keepPreviousData: true, staleTime: 10000, refetchOnMount: 'always' }
  );

  const messages = data?.result || [];

  const handleDelete = async (msgId) => {
    setDeletingId(msgId);
    try {
      await axiosPrivate.delete(`${baseURL}inappmessage/${msgId}`);
      queryClient.invalidateQueries(['inappmessages']);
      toast.success('Notification deleted');
    } catch {
      toast.error('Failed to delete notification');
    } finally { setDeletingId(null); }
  };

  const handleMarkAll = async () => {
    setMarkingAll(true);
    try {
      const res = await axios.put(`${baseURL}inappmessage/markall/${id}`, {}, {
        headers: { Authorization: `Bearer ${auth.accessToken}` },
      });
      toast.success(res.data.message || 'Marked all as read');
      queryClient.invalidateQueries(['inappmessages']);
    } catch {
      toast.error('Failed to mark all as read');
    } finally { setMarkingAll(false); }
  };

  const user = auth?.user;

  return (
    <div style={{ background: '#0a0a0f', minHeight: '100vh', color: '#f9fafb', fontFamily: "'Inter', sans-serif", padding: '80px 20px 40px' }}>
      <ToastContainer theme="dark" />
      <div style={{ maxWidth: 640, margin: '0 auto' }}>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28, flexWrap: 'wrap', gap: 12 }}>
          <button onClick={() => navigate(-1)}
            style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: '#6b7280', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}>
            <ArrowBackOutlined style={{ fontSize: 18 }} /> Back
          </button>

          <div style={{ textAlign: 'center', flex: 1 }}>
            <div style={{ fontSize: 10, letterSpacing: 3, color: '#6b7280', textTransform: 'uppercase', marginBottom: 4 }}>Inbox</div>
            <h1 style={{ fontSize: 24, fontWeight: 800, margin: 0, background: 'linear-gradient(135deg,#fff 55%,#00f5ff)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Notifications
            </h1>
          </div>

          <button onClick={handleMarkAll} disabled={markingAll}
            style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#00f5ff', background: 'none', border: 'none', cursor: markingAll ? 'not-allowed' : 'pointer', fontWeight: 600, opacity: markingAll ? 0.6 : 1 }}>
            {markingAll ? <CircularProgress size={13} style={{ color: '#00f5ff' }} /> : <DoneAllOutlined style={{ fontSize: 16 }} />}
            Mark all read
          </button>
        </div>

        {/* System alert badges */}
        {user?.securityAlert    && <SecBadge />}
        {user?.maintenanceAlert && <MaintenanceBadge />}
        {user?.planUpgradeAlert && <PlanUpgradeBadge />}

        {/* Stats strip */}
        <div style={{ display: 'flex', gap: 10, marginBottom: 24 }}>
          {[
            { label: 'Total', value: messages.length },
            { label: 'Unread', value: messages.filter(m => !m.isRead).length },
          ].map(s => (
            <div key={s.label} style={{ ...glass, padding: '12px 20px', flex: 1, textAlign: 'center' }}>
              <div style={{ fontSize: 20, fontWeight: 800, color: '#f9fafb' }}>{s.value}</div>
              <div style={{ fontSize: 11, color: '#6b7280', marginTop: 2 }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* List */}
        {isLoading && (
          <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 60 }}>
            <CircularProgress style={{ color: '#00f5ff' }} />
          </div>
        )}

        {isError && (
          <div style={{ textAlign: 'center', paddingTop: 60, color: '#ef4444', fontSize: 14 }}>
            Failed to load notifications.
          </div>
        )}

        {isSuccess && messages.length === 0 && (
          <div style={{ textAlign: 'center', paddingTop: 60, color: '#4b5563' }}>
            <NotificationsNoneOutlined style={{ fontSize: 48, marginBottom: 12 }} />
            <p style={{ fontSize: 15, margin: '0 0 4px', color: '#6b7280' }}>No notifications yet</p>
            <p style={{ fontSize: 13, color: '#374151' }}>You're all caught up. Check back later.</p>
          </div>
        )}

        {isSuccess && messages.length > 0 && messages.map(msg => (
          <MessageCard
            key={msg._id}
            message={msg}
            onDelete={handleDelete}
            deleting={deletingId === msg._id}
          />
        ))}
      </div>
    </div>
  );
}
