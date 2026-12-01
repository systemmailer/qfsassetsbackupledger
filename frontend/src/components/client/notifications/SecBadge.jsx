import React from 'react';
import { SecurityOutlined } from '@mui/icons-material';
import useAuth from '../../../hooks/useAuth';

export default function SecBadge() {
  const { auth } = useAuth();
  return (
    <div style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)', borderRadius: 14, padding: '16px 20px', marginBottom: 12, display: 'flex', alignItems: 'flex-start', gap: 14 }}>
      <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(239,68,68,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <SecurityOutlined style={{ fontSize: 18, color: '#ef4444' }} />
      </div>
      <div>
        <p style={{ fontSize: 13, fontWeight: 700, color: '#ef4444', margin: '0 0 4px', letterSpacing: 0.3 }}>Security Update in Progress</p>
        <p style={{ fontSize: 13, color: '#fca5a5', margin: 0, lineHeight: 1.5 }}>{auth?.user?.securityAlertMessage}</p>
      </div>
    </div>
  );
}
