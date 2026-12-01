import { createContext, useState, useEffect } from "react";

const AuthContext = createContext({});
export const AuthProvider = ({ children }) => {
  const [auth, setAuth] = useState(() => {
    // On iOS, in-memory auth is lost on navigation — restore from sessionStorage
    try {
      const saved = sessionStorage.getItem('qfs_auth');
      return saved ? JSON.parse(saved) : { user: null, token: '' };
    } catch {
      return { user: null, token: '' };
    }
  });

  // Keep sessionStorage in sync so iOS page navigations don't lose the token
  const setAuthPersisted = (value) => {
    const next = typeof value === 'function' ? value(auth) : value;
    setAuth(next);
    try {
      if (next?.accessToken) {
        sessionStorage.setItem('qfs_auth', JSON.stringify(next));
      } else {
        sessionStorage.removeItem('qfs_auth');
      }
    } catch { /* storage full or private mode */ }
  };
  const persistValue = localStorage.getItem("persist");
  const [persist, setPersist] = useState(persistValue == "true" || false);
  const [forgotPassword, setForgotPassword] = useState(false);
  const [verifyOTP, setVerifyOTP] = useState(false);
  const [code, setCode] = useState({});
  const [changePassword, setChangePassword] = useState(false);

  // Remember the last logged-in user for quick-login avatar
  const [lastUser, setLastUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('qfs_last_user') || 'null'); }
    catch { return null; }
  });

  // Whenever auth gains a real user, snapshot it
  useEffect(() => {
    if (auth?.user?._id) {
      const snap = {
        _id:       auth.user._id,
        firstname: auth.user.firstname,
        lastname:  auth.user.lastname,
        email:     auth.user.email,
        profile:   auth.user.profile || null,
      };
      setLastUser(snap);
      localStorage.setItem('qfs_last_user', JSON.stringify(snap));
    }
  }, [auth?.user?._id]);

  return (
    <AuthContext.Provider
      value={{
        auth,
        setAuth: setAuthPersisted,
        persist,
        setPersist,
        forgotPassword,
        setForgotPassword,
        verifyOTP,
        setVerifyOTP,
        changePassword,
        setChangePassword,
        code,
        setCode,
        lastUser,
        setLastUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
export default AuthContext;
