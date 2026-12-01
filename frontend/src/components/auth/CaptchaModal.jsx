import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Close, Refresh } from '@mui/icons-material';

const CaptchaModal = ({ open, onClose, onSuccess }) => {
  const [captchaCode, setCaptchaCode] = useState('');
  const [userInput, setUserInput] = useState('');
  const [error, setError] = useState('');
  const [attempts, setAttempts] = useState(0);

  const generateCaptcha = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 6; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setCaptchaCode(result);
    setUserInput('');
    setError('');
  };

  useEffect(() => {
    if (open) {
      generateCaptcha();
    }
  }, [open]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (userInput.toUpperCase() === captchaCode) {
      // Store captcha success in sessionStorage to avoid repetition
      sessionStorage.setItem('captchaVerified', 'true');
      sessionStorage.setItem('captchaTime', Date.now().toString());
      onSuccess();
    } else {
      setAttempts(prev => prev + 1);
      setError('Invalid captcha. Please try again.');
      generateCaptcha();
      
      // Track suspicious activity
      if (attempts >= 2) {
        localStorage.setItem('suspiciousActivity', 'true');
      }
    }
  };

  if (!open) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          className="w-full max-w-md p-8 mx-4 bg-white dark:bg-gray-800 rounded-2xl shadow-2xl"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Security Verification</h2>
            <button
              onClick={onClose}
              className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
            >
              <Close />
            </button>
          </div>

          <p className="mb-6 text-gray-600 dark:text-gray-300">
            Please verify you're human by entering the code below:
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-center justify-center p-4 bg-gray-100 dark:bg-gray-700 rounded-xl">
              <div className="flex items-center gap-4">
                <div 
                  className="px-4 py-2 text-2xl font-mono font-bold tracking-wider text-gray-800 bg-white dark:bg-gray-600 dark:text-white rounded-lg select-none"
                  style={{
                    textDecoration: 'line-through',
                    textDecorationStyle: 'wavy',
                    textDecorationColor: '#ef4444'
                  }}
                >
                  {captchaCode}
                </div>
                <button
                  type="button"
                  onClick={generateCaptcha}
                  className="p-2 text-blue-600 hover:text-blue-800 dark:text-blue-400"
                >
                  <Refresh />
                </button>
              </div>
            </div>

            <input
              type="text"
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              placeholder="Enter the code above"
              className="w-full px-4 py-3 text-center border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
              maxLength={6}
              required
            />

            {error && (
              <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
            )}

            <button
              type="submit"
              className="w-full px-6 py-3 text-white bg-blue-600 rounded-xl hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors duration-200"
            >
              Verify
            </button>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default CaptchaModal;