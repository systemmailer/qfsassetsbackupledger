import axios from '../api/axios';
import useAuth from './useAuth';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const isStandalone = () =>
  window.matchMedia('(display-mode: standalone)').matches ||
  window.navigator.standalone === true

const useLogout = () => {
  const { setAuth } = useAuth();
  const navigate = useNavigate();

  const logout = async () => {
    setAuth({});
    try { sessionStorage.removeItem('qfs_auth'); } catch { /* ignore */ }
    try {
      await axios.get('/logout', { withCredentials: true });
    } catch {
      toast.error('Logout failed. Please try again.');
    } finally {
      // Only force-redirect to login when running as installed PWA
      if (isStandalone()) {
        navigate('/auth/user/login', { replace: true });
      }
    }
  };

  return logout;
};

export default useLogout;
