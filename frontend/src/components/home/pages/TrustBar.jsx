import React from 'react';
import { motion } from 'framer-motion';
import PeopleOutlinedIcon from '@mui/icons-material/PeopleOutlined';
import VerifiedUserOutlinedIcon from '@mui/icons-material/VerifiedUserOutlined';
import SupportAgentOutlinedIcon from '@mui/icons-material/SupportAgentOutlined';
import MonetizationOnOutlinedIcon from '@mui/icons-material/MonetizationOnOutlined';
import AcUnitOutlinedIcon from '@mui/icons-material/AcUnitOutlined';
import AccountTreeOutlinedIcon from '@mui/icons-material/AccountTreeOutlined';

const TRUST_ITEMS = [
  { icon: <PeopleOutlinedIcon style={{ fontSize: 22, color: '#10b981' }} />, value: '48,600+', label: 'Active Users' },
  { icon: <VerifiedUserOutlinedIcon style={{ fontSize: 22, color: '#00f5ff' }} />, value: 'Audited', label: 'SOC 2 · ISO 27001' },
  { icon: <SupportAgentOutlinedIcon style={{ fontSize: 22, color: '#a78bfa' }} />, value: '24/7', label: 'Live Support' },
  { icon: <MonetizationOnOutlinedIcon style={{ fontSize: 22, color: '#ffd700' }} />, value: '$100M', label: 'Asset Coverage' },
  { icon: <AcUnitOutlinedIcon style={{ fontSize: 22, color: '#00f5ff' }} />, value: 'Cold Storage', label: 'Air-Gapped Vaults' },
  { icon: <AccountTreeOutlinedIcon style={{ fontSize: 22, color: '#10b981' }} />, value: '50+ Chains', label: 'Multi-Chain Recovery' },
];

export default function TrustBar() {
  return (
    <section className="relative bg-qfs-navy border-y border-white/10 overflow-hidden py-10 px-6 md:px-12">
      {/* Subtle glow line */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-qfs-cyan/40 to-transparent" />
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-qfs-purple/40 to-transparent" />

      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
          {TRUST_ITEMS.map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: i * 0.07 }}
              className="flex flex-col items-center text-center gap-2"
            >
              {item.icon}
              <p className="text-sm font-black text-white">{item.value}</p>
              <p className="text-xs text-white/40">{item.label}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
