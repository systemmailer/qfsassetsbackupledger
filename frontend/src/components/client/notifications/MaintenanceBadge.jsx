import React from 'react';
import { BuildOutlined } from '@mui/icons-material';
import useAuth from '../../../hooks/useAuth';

export default function MaintenanceBadge() {
  const { auth } = useAuth();
  return (
    <div style={{ background: 'rgba(234,179,8,0.08)', border: '1px solid rgba(234,179,8,0.25)', borderRadius: 14, padding: '16px 20px', marginBottom: 12, display: 'flex', alignItems: 'flex-start', gap: 14 }}>
      <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(234,179,8,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <BuildOutlined style={{ fontSize: 18, color: '#eab308' }} />
      </div>
      <div>
        <p style={{ fontSize: 13, fontWeight: 700, color: '#eab308', margin: '0 0 4px', letterSpacing: 0.3 }}>Maintenance in Progress</p>
        <p style={{ fontSize: 13, color: '#fde68a', margin: 0, lineHeight: 1.5 }}>{auth?.user?.maintenanceAlertMessage}</p>
      </div>
    </div>
  );
}
