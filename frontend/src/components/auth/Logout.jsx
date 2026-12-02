import React, { useState } from 'react';
import useLogout from '../../hooks/useLogout';
import { Modal, CircularProgress } from '@mui/material';
import { ExitToAppOutlined, CloseOutlined } from '@mui/icons-material';

const Logout = ({ open, handleClose }) => {
  const logout = useLogout();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    setTimeout(async () => {
      await logout();
      setIsLoggingOut(false);
    }, 1500);
  };

  return (
    <Modal open={open} onClose={!isLoggingOut ? handleClose : undefined}>
      <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
        <div className="bg-[#0d0d18] border border-white/10 rounded-2xl w-full max-w-sm overflow-hidden">

          {/* Header */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-white/8">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center">
                <ExitToAppOutlined style={{ fontSize: 16, color: '#f87171' }} />
              </div>
              <p className="text-sm font-bold text-white">Sign Out</p>
            </div>
            <button onClick={handleClose} disabled={isLoggingOut}
              className="w-7 h-7 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center text-white/40 hover:text-white transition-colors disabled:opacity-40">
              <CloseOutlined style={{ fontSize: 15 }} />
            </button>
          </div>

          {/* Body */}
          <div className="px-5 py-5">
            <p className="text-sm text-white/70 leading-relaxed">
              Are you sure you want to sign out of your QFS Assets Backup Ledger account?
            </p>
            <p className="text-xs text-white/30 mt-1">Your session will be ended securely.</p>

            <div className="flex gap-3 mt-5">
              <button onClick={handleClose} disabled={isLoggingOut}
                className="flex-1 py-2.5 text-white/50 bg-white/5 hover:bg-white/10 border border-white/8 rounded-xl text-sm font-medium transition-colors disabled:opacity-40">
                Cancel
              </button>
              <button onClick={handleLogout} disabled={isLoggingOut}
                className="flex-1 py-2.5 bg-red-500/15 hover:bg-red-500/25 border border-red-500/25 text-red-400 rounded-xl text-sm font-semibold transition-colors disabled:opacity-40 flex items-center justify-center gap-2">
                {isLoggingOut
                  ? <><CircularProgress size={14} style={{ color: '#f87171' }} /> Signing out...</>
                  : <><ExitToAppOutlined style={{ fontSize: 15 }} /> Sign Out</>
                }
              </button>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default Logout;
