import React, { createContext, useContext, useState, useEffect } from 'react';
import axiosClient from '../api/axiosClient';

interface User {
  username: string;
  role: string; // 'ROLE_ADMIN' | 'ROLE_EMPLOYER' | 'ROLE_CANDIDATE'
  active: boolean;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (loginData: any) => Promise<any>;
  register: (registerData: any, roleType: 'candidate' | 'employer') => Promise<any>;
  logout: () => Promise<void>;
  changePassword: (passwordData: any) => Promise<any>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Restore session on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    
    if (savedUser && token) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (e) {
        localStorage.clear();
      }
    }
    setLoading(false);

    // Listen for automatic logout event from axiosClient interceptor
    const handleLogoutEvent = () => {
      setUser(null);
      localStorage.clear();
    };

    window.addEventListener('auth_logout', handleLogoutEvent);
    return () => {
      window.removeEventListener('auth_logout', handleLogoutEvent);
    };
  }, []);

  const login = async (loginData: any) => {
    const response = await axiosClient.post('/auth/login', loginData);
    const data = response.data.data; // JWTResponse
    
    // Extract role
    let role = data.role || '';
    if (!role && data.authorities && Array.isArray(data.authorities) && data.authorities.length > 0) {
      const auth = data.authorities[0];
      role = typeof auth === 'string' ? auth : auth?.authority || '';
    }

    const userData: User = {
      username: data.username || '',
      role: role,
      active: data.active !== undefined ? data.active : true,
    };

    setUser(userData);
    localStorage.setItem('token', data.token);
    localStorage.setItem('refreshToken', data.refreshToken);
    localStorage.setItem('user', JSON.stringify(userData));
    return userData;
  };

  const register = async (registerData: any, roleType: 'candidate' | 'employer') => {
    const endpoint = roleType === 'candidate' ? '/auth/register-candidate' : '/auth/register-employer';
    const response = await axiosClient.post(endpoint, registerData);
    return response.data;
  };

  const logout = async () => {
    const refreshToken = localStorage.getItem('refreshToken');
    try {
      if (refreshToken) {
        await axiosClient.post('/auth/logout', { refreshToken });
      }
    } catch (e) {
      console.error('Logout error on backend:', e);
    } finally {
      setUser(null);
      localStorage.clear();
    }
  };

  const changePassword = async (passwordData: any) => {
    const response = await axiosClient.put('/auth/change-password', passwordData);
    return response.data;
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, changePassword }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
