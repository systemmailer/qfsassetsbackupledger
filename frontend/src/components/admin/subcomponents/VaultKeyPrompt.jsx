import { useState } from 'react';
import Modal from '@mui/material/Modal';
import { LockOutlined, VisibilityOutlined, VisibilityOffOutlined, ShieldOutlined } from '@mui/icons-material';

const VaultKeyPrompt = ({ open, onConfirm, onCancel }) => {
  const [key, setKey] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');

  const handleConfirm = () => {
    if (!key.trim()) { setError('Vault key is required'); return; }
    setError('');
    onConfirm(key.trim());
    setKey('');
  };

  const handleCancel = () => {
    setKey('');
    setError('');
    onCancel();
  };

  return (
    <Modal open={open} onClose={handleCancel} className="flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 w-full max-w-sm p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
            <ShieldOutlined className="text-amber-600 dark:text-amber-400" />
          </div>
          <div>
            <h3 className="text-base font-bold text-gray-900 dark:text-white">Vault Authorization</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">Enter the vault key to continue</p>
          </div>
        </div>

        <div className="relative mb-1">
          <LockOutlined className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" style={{ fontSize: 16 }} />
          <input
            type={show ? 'text' : 'password'}
            value={key}
            onChange={e => { setKey(e.target.value); setError(''); }}
            onKeyDown={e => e.key === 'Enter' && handleConfirm()}
            placeholder="Enter vault key"
            autoFocus
            className="w-full pl-9 pr-10 py-2.5 rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
          />
          <button
            type="button"
            onClick={() => setShow(v => !v)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
          >
            {show ? <VisibilityOutlined style={{ fontSize: 16 }} /> : <VisibilityOffOutlined style={{ fontSize: 16 }} />}
          </button>
        </div>
        {error && <p className="text-xs text-red-500 mb-3">{error}</p>}

        <div className="flex gap-3 mt-4">
          <button
            onClick={handleCancel}
            className="flex-1 py-2.5 rounded-lg text-sm font-semibold text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            className="flex-1 py-2.5 rounded-lg text-sm font-semibold text-white bg-amber-500 hover:bg-amber-600 transition-colors"
          >
            Confirm
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default VaultKeyPrompt;
