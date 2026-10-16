import { createContext, useContext, useState, useEffect } from 'react';
import { getMeAPI } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      try {
        const stored = localStorage.getItem('tiffin_user');
        if (stored) {
          const parsed = JSON.parse(stored);
          // Validate the stored token is still valid by calling /api/auth/me
          if (parsed?.token) {
            try {
              const { data } = await getMeAPI();
              if (data.success) {
                // Merge stored token with fresh user data
                setUser({ ...data.data, token: parsed.token });
              } else {
                localStorage.removeItem('tiffin_user');
              }
            } catch (err) {
              // Token expired or invalid — clear storage
              localStorage.removeItem('tiffin_user');
            }
          } else {
            localStorage.removeItem('tiffin_user');
          }
        }
      } catch (err) {
        localStorage.removeItem('tiffin_user');
      } finally {
        setLoading(false);
      }
    };

    initAuth();
  }, []);

  const login = (userData) => {
    setUser(userData);
    localStorage.setItem('tiffin_user', JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('tiffin_user');
  };

  const updateUser = (userData) => {
    const updated = { ...user, ...userData };
    setUser(updated);
    localStorage.setItem('tiffin_user', JSON.stringify(updated));
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};

export default AuthContext;
