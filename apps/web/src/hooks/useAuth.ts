import { useMutation, useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { apiClient } from '../lib/api.js';
import { useAuthStore } from '../store/auth.store.js';
import type { User, ApiResponse } from '@qabrcode/shared';

interface AuthResponse {
  user: User;
  accessToken: string;
  expiresIn: number;
}

export function useLogin() {
  const { login } = useAuthStore();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: async (credentials: { email: string; password: string }) => {
      const { data } = await apiClient.post<ApiResponse<AuthResponse>>('/auth/login', credentials);
      return data.data!;
    },
    onSuccess: ({ user, accessToken }) => {
      login(user, accessToken);
      toast.success(`Assalamu Alaikum, ${user.name.split(' ')[0]}!`);
      navigate('/dashboard');
    },
  });
}

export function useRegister() {
  const { login } = useAuthStore();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: async (data: {
      email: string; password: string; name: string; preferredLanguage?: 'en' | 'ur';
    }) => {
      const { data: res } = await apiClient.post<ApiResponse<AuthResponse>>('/auth/register', data);
      return res.data!;
    },
    onSuccess: ({ user, accessToken }) => {
      login(user, accessToken);
      toast.success('Account created. Please verify your email.');
      navigate('/dashboard');
    },
  });
}

export function useLogout() {
  const { logout } = useAuthStore();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: async () => {
      await apiClient.post('/auth/logout');
    },
    onSuccess: () => {
      logout();
      toast.success('Logged out. Maa salama.');
      navigate('/');
    },
    onError: () => {
      // Log out locally even if API call fails
      logout();
      navigate('/');
    },
  });
}

export function useCurrentUser() {
  const { isAuthenticated, setUser, setLoading } = useAuthStore();

  return useQuery({
    queryKey: ['auth', 'me'],
    queryFn: async () => {
      const { data } = await apiClient.get<ApiResponse<User>>('/auth/me');
      setUser(data.data!);
      return data.data!;
    },
    enabled: isAuthenticated,
    staleTime: 5 * 60 * 1000,
    retry: false,
    meta: {
      onError: () => setLoading(false),
    },
  });
}

export function useForgotPassword() {
  return useMutation({
    mutationFn: async (email: string) => {
      await apiClient.post('/auth/forgot-password', { email });
    },
    onSuccess: () => {
      toast.success('Reset link sent if the account exists.');
    },
  });
}

export function useResetPassword() {
  const navigate = useNavigate();
  return useMutation({
    mutationFn: async ({ token, password }: { token: string; password: string }) => {
      await apiClient.post('/auth/reset-password', { token, password });
    },
    onSuccess: () => {
      toast.success('Password reset successfully.');
      navigate('/login');
    },
  });
}
