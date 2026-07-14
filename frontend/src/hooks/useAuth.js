import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { loginSuccess, logoutUser, updateUser } from '../store/slices/authSlice';
import { authApi } from '../api/authApi';
import toast from 'react-hot-toast';

/**
 * useAuth — convenient auth hook
 * Returns: { user, token, isAuthenticated, role, isSeller, isAdmin,
 *            login, logout, updateProfile }
 */
const useAuth = () => {
  const dispatch  = useDispatch();
  const navigate  = useNavigate();
  const { user, token, isAuthenticated, role } = useSelector((s) => s.auth);

  const isSeller = role === 'seller' || role === 'admin';
  const isAdmin  = role === 'admin';

  const login = async (credentials) => {
    const res = await authApi.login(credentials);
    if (res.success) {
      dispatch(loginSuccess({ user: res.user, token: res.token }));
      toast.success(`Welcome back, ${res.user.name.split(' ')[0]}!`);
      if (res.user.role === 'admin' || res.user.role === 'seller') {
        navigate('/seller/dashboard', { replace: true });
      } else {
        navigate('/', { replace: true });
      }
    }
    return res;
  };

  const logout = () => {
    dispatch(logoutUser());
    toast.success('Logged out');
    navigate('/login');
  };

  const updateProfile = async (data) => {
    const res = await authApi.updateProfile(data);
    if (res.success) {
      dispatch(updateUser(data));
      toast.success('Profile updated!');
    }
    return res;
  };

  return { user, token, isAuthenticated, role, isSeller, isAdmin, login, logout, updateProfile };
};

export default useAuth;
