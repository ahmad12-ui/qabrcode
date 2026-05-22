import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../lib/api.js';
import type { Grave, Graveyard, ApiResponse, PaginationMeta } from '@qabrcode/shared';

// ─── Query Keys ───────────────────────────────

export const queryKeys = {
  grave: (id: string) => ['grave', id] as const,
  graveByCode: (code: string) => ['grave', 'code', code] as const,
  graves: (params?: Record<string, unknown>) => ['graves', params] as const,
  gravesNearby: (lat: number, lng: number) => ['graves', 'nearby', lat, lng] as const,
  graveyard: (id: string) => ['graveyard', id] as const,
  graveyards: (params?: Record<string, unknown>) => ['graveyards', params] as const,
  graveyardGraves: (id: string, params?: Record<string, unknown>) =>
    ['graveyard', id, 'graves', params] as const,
  donations: (graveId: string) => ['donations', graveId] as const,
  donationSummary: (graveId: string) => ['donations', graveId, 'summary'] as const,
  analytics: (graveId: string) => ['analytics', graveId] as const,
};

// ─── Grave Hooks ──────────────────────────────

export function useGraveByCode(shortCode: string) {
  return useQuery({
    queryKey: queryKeys.graveByCode(shortCode),
    queryFn: async () => {
      const { data } = await apiClient.get<ApiResponse<Grave>>(`/graves/code/${shortCode}`);
      return data.data!;
    },
    enabled: !!shortCode,
    staleTime: 5 * 60 * 1000,
    retry: (count, error: { response?: { status?: number } }) =>
      error?.response?.status !== 404 && count < 2,
  });
}

export function useGraveById(id: string) {
  return useQuery({
    queryKey: queryKeys.grave(id),
    queryFn: async () => {
      const { data } = await apiClient.get<ApiResponse<Grave>>(`/graves/${id}`);
      return data.data!;
    },
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
  });
}

export function useGraves(params?: {
  page?: number;
  limit?: number;
  search?: string;
  graveyardId?: string;
  city?: string;
}) {
  return useQuery({
    queryKey: queryKeys.graves(params),
    queryFn: async () => {
      const { data } = await apiClient.get<ApiResponse<Grave[]> & { meta: PaginationMeta }>(
        '/graves/search',
        { params }
      );
      return { graves: data.data ?? [], meta: data.meta! };
    },
    staleTime: 2 * 60 * 1000,
  });
}

export function useNearbyGraves(lat: number, lng: number, enabled = true) {
  return useQuery({
    queryKey: queryKeys.gravesNearby(lat, lng),
    queryFn: async () => {
      const { data } = await apiClient.get<ApiResponse<Grave[]>>('/graves/nearby', {
        params: { lat, lng, radius: 5 },
      });
      return data.data ?? [];
    },
    enabled: enabled && !!lat && !!lng,
    staleTime: 5 * 60 * 1000,
  });
}

export function useCreateGrave() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (graveData: unknown) => {
      const { data } = await apiClient.post<ApiResponse<Grave>>('/graves', graveData);
      return data.data!;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['graves'] });
    },
  });
}

export function useUpdateGrave(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (updates: unknown) => {
      const { data } = await apiClient.put<ApiResponse<Grave>>(`/graves/${id}`, updates);
      return data.data!;
    },
    onSuccess: (grave) => {
      queryClient.setQueryData(queryKeys.grave(id), grave);
      void queryClient.invalidateQueries({ queryKey: ['graves'] });
    },
  });
}

export function useGenerateBiography(graveId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { data } = await apiClient.post<ApiResponse<{ biography: string; biographyUrdu?: string }>>(
        `/graves/${graveId}/biography/generate`
      );
      return data.data!;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.grave(graveId) });
    },
  });
}

export function useRegenerateQr(graveId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { data } = await apiClient.post<ApiResponse<{ qrCodeUrl: string }>>(
        `/graves/${graveId}/qr/regenerate`
      );
      return data.data!;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.grave(graveId) });
    },
  });
}

export function useUploadPhotos(graveId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (files: File[]) => {
      const formData = new FormData();
      files.forEach((f) => formData.append('photos', f));
      const { data } = await apiClient.post(`/graves/${graveId}/photos`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.grave(graveId) });
    },
  });
}

export function useGraveAnalytics(graveId: string) {
  return useQuery({
    queryKey: queryKeys.analytics(graveId),
    queryFn: async () => {
      const { data } = await apiClient.get(`/graves/${graveId}/analytics`);
      return data.data;
    },
    enabled: !!graveId,
  });
}

// ─── Graveyard Hooks ──────────────────────────

export function useGraveyard(id: string) {
  return useQuery({
    queryKey: queryKeys.graveyard(id),
    queryFn: async () => {
      const { data } = await apiClient.get<ApiResponse<Graveyard>>(`/graveyards/${id}`);
      return data.data!;
    },
    enabled: !!id,
    staleTime: 10 * 60 * 1000,
  });
}

export function useGraveyards(params?: { city?: string; province?: string; search?: string }) {
  return useQuery({
    queryKey: queryKeys.graveyards(params),
    queryFn: async () => {
      const { data } = await apiClient.get<ApiResponse<Graveyard[]>>('/graveyards', { params });
      return data.data ?? [];
    },
    staleTime: 5 * 60 * 1000,
  });
}

export function useGraveyardGraves(graveyardId: string, params?: { page?: number; search?: string }) {
  return useQuery({
    queryKey: queryKeys.graveyardGraves(graveyardId, params),
    queryFn: async () => {
      const { data } = await apiClient.get<ApiResponse<Grave[]> & { meta: PaginationMeta }>(
        `/graveyards/${graveyardId}/graves`,
        { params }
      );
      return { graves: data.data ?? [], meta: data.meta! };
    },
    enabled: !!graveyardId,
  });
}

// ─── Donation Hooks ───────────────────────────

export function useDonations(graveId: string) {
  return useQuery({
    queryKey: queryKeys.donations(graveId),
    queryFn: async () => {
      const { data } = await apiClient.get(`/donations/grave/${graveId}`);
      return data.data ?? [];
    },
    enabled: !!graveId,
  });
}

export function useDonationSummary(graveId: string) {
  return useQuery({
    queryKey: queryKeys.donationSummary(graveId),
    queryFn: async () => {
      const { data } = await apiClient.get(`/donations/summary/${graveId}`);
      return data.data;
    },
    enabled: !!graveId,
  });
}

export function useCreateDonation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (donation: unknown) => {
      const { data } = await apiClient.post('/donations', donation);
      return data.data;
    },
    onSuccess: (_data , variables: { graveId?: string }) => {
      if (variables?.graveId) {
        void queryClient.invalidateQueries({ queryKey: queryKeys.donations(variables.graveId as string) });
        void queryClient.invalidateQueries({ queryKey: queryKeys.donationSummary(variables.graveId as string) });
      }
    },
  });
}
