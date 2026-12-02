import React, { useState, useReducer, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useContext } from 'react';
import AuthContext from '../../context/AuthProvider';
import SignIn from '../auth/SignIn';
import SignUp from '../auth/SignUp';
import { AnimatePresence, motion } from 'framer-motion';

const reducer = (state, action) => {
  switch (action.type) {
    case 'openLogin': return { ...state, login: !state.login };
    case 'register': return { ...state, register: !state.register };
    default: return state;
  }
};

const NAV_LINKS = [
  { to: '/',        label: 'Home' },
  { to: '/about',   label: 'About' },
  { to: '/services', label: 'Services' },
  { to: '/support', label: 'Support' },
];

const Header = () => {
  const { auth } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [state, dispatch] = useReducer(reducer, { login: false, register: false });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setDrawerOpen(false); }, [location.pathname]);

  const handleAuthAction = (action) => {
    setDrawerOpen(false);
    dispatch({ type: action });
  };

  const isActive = (path) => location.pathname === path;

  return (
    <>
      <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-[#0a0a0f]/95 backdrop-blur-xl border-b border-white/8 shadow-[0_4px_30px_rgba(0,0,0,0.5)]'
          : 'bg-transparent'
      }`}>
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="flex items-center justify-between h-16">

            {/* Logo */}
            <Link to="/" className="flex items-center gap-2.5 flex-shrink-0">
              <div className="w-8 h-8 rounded-lg overflow-hidden">
                <img src="/qfslogo.png" alt="QFS Assets Backup Ledger" className="w-full h-full object-cover" />
              </div>
              <span className="text-sm font-black text-white tracking-wide hidden sm:block">
                QFS <span className="text-emerald-400">Ledger</span>
              </span>
            </Link>

            {/* Desktop nav */}
            <nav className="hidden lg:flex items-center gap-8">
              {NAV_LINKS.map(({ to, label }) => (
                <Link
                  key={to}
                  to={to}
                  className={`text-sm font-medium transition-colors duration-200 relative ${
                    isActive(to) ? 'text-emerald-400' : 'text-white/60 hover:text-white'
                  }`}
                >
                  {label}
                  {isActive(to) && (
                    <span className="absolute -bottom-1 left-0 right-0 h-px bg-emerald-400 rounded-full" />
                  )}
                </Link>
              ))}
            </nav>

            {/* Desktop actions */}
            <div className="hidden lg:flex items-center gap-3">
              {auth?.user || auth?.company ? (
                <button
                  onClick={() => navigate(auth.user?.type === 'Client' ? '/user' : '/')}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold rounded-xl transition-colors duration-200"
                >
                  Dashboard
                </button>
              ) : (
                <>
                  <button
                    onClick={() => handleAuthAction('openLogin')}
                    className="px-4 py-2 text-sm font-medium text-white/60 hover:text-white transition-colors duration-200"
                  >
                    Sign In
                  </button>
                  <button
                    onClick={() => handleAuthAction('register')}
                    className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold rounded-xl transition-colors duration-200"
                  >
                    Get Started
                  </button>
                </>
              )}
            </div>

            {/* Mobile hamburger */}
            <button
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden p-2 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-all duration-200"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile drawer backdrop */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Mobile drawer */}
      <div className={`fixed top-0 right-0 z-50 h-full w-72 bg-[#0d0d18] border-l border-white/10 shadow-2xl transition-transform duration-300 ease-in-out lg:hidden ${
        drawerOpen ? 'translate-x-0' : 'translate-x-full'
      }`}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/8">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg overflow-hidden">
              <img src="/qfslogo.png" alt="QFS Assets Backup Ledger" className="w-full h-full object-cover" />
            </div>
            <span className="text-sm font-black text-white">QFS <span className="text-emerald-400">Ledger</span></span>
          </div>
          <button
            onClick={() => setDrawerOpen(false)}
            className="p-2 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-all duration-200"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <nav className="px-4 py-6 space-y-1">
          {NAV_LINKS.map(({ to, label }) => (
            <Link
              key={to}
              to={to}
              className={`block px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                isActive(to)
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                  : 'text-white/60 hover:bg-white/5 hover:text-white'
              }`}
            >
              {label}
            </Link>
          ))}
        </nav>

        <div className="px-4 space-y-3 border-t border-white/8 pt-6">
          {auth?.user || auth?.company ? (
            <button
              onClick={() => navigate(auth.user?.type === 'Client' ? '/user' : '/')}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold rounded-xl transition-colors duration-200"
            >
              Dashboard
            </button>
          ) : (
            <>
              <button
                onClick={() => handleAuthAction('openLogin')}
                className="w-full py-3 bg-white/5 hover:bg-white/10 text-white text-sm font-semibold rounded-xl border border-white/10 transition-colors duration-200"
              >
                Sign In
              </button>
              <button
                onClick={() => handleAuthAction('register')}
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold rounded-xl transition-colors duration-200"
              >
                Create Account
              </button>
            </>
          )}
        </div>
      </div>

      <SignUp open={state.register} handleClose={dispatch} />
      <SignIn open={state.login} handleCloseLogin={dispatch} />
    </>
  );
};

export default Header;
