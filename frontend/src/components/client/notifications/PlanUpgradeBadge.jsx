import React from 'react';
import { TrendingUpOutlined, ArrowForwardOutlined } from '@mui/icons-material';
import { Link } from 'react-router-dom';
import useAuth from '../../../hooks/useAuth';

export default function PlanUpgradeBadge() {
  const { auth } = useAuth();
  return (
    <div style={{ background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.25)', borderRadius: 14, padding: '16px 20px', marginBottom: 12, display: 'flex', alignItems: 'flex-start', gap: 14 }}>
      <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(34,197,94,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <TrendingUpOutlined style={{ fontSize: 18, color: '#22c55e' }} />
      </div>
      <div style={{ flex: 1 }}>
        <p style={{ fontSize: 13, fontWeight: 700, color: '#22c55e', margin: '0 0 4px', letterSpacing: 0.3 }}>Plan Upgrade Required</p>
        <p style={{ fontSize: 13, color: '#86efac', margin: '0 0 10px', lineHeight: 1.5 }}>{auth?.user?.planUpgradeAlertMessage}</p>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 12, color: '#6b7280' }}>Current plan:</span>
          <span style={{ fontSize: 12, fontWeight: 700, color: '#f9fafb', textTransform: 'uppercase' }}>{auth?.user?.plan?.name || 'N/A'}</span>
          <Link to="/user/investmentplan"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 12, fontWeight: 700, color: '#22c55e', textDecoration: 'none', padding: '4px 12px', borderRadius: 8, background: 'rgba(34,197,94,0.12)', border: '1px solid rgba(34,197,94,0.25)' }}>
            Upgrade Now <ArrowForwardOutlined style={{ fontSize: 13 }} />
          </Link>
        </div>
      </div>
    </div>
  );
}
