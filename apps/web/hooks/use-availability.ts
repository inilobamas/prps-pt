import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '@/lib/api'
import type { AvailabilitySlot } from '@/types/api'

// Query keys
export const availabilityKeys = {
  all: ['availability'] as const,
  byPT: (ptId: string) => ['availability', 'pt', ptId] as const,
  detail: (id: string) => ['availability', 'detail', id] as const,
}

// Types for requests
export interface CreateAvailabilityRequest {
  day_of_week: number
  start_time: string
  end_time: string
  pt_id?: string
}

export interface UpdateAvailabilityRequest {
  day_of_week: number
  start_time: string
  end_time: string
}

// Hook to fetch availability for a PT
export function useAvailability(ptId?: string) {
  return useQuery({
    queryKey: ptId ? availabilityKeys.byPT(ptId) : availabilityKeys.all,
    queryFn: async () => {
      const params = ptId ? `?ptId=${ptId}` : ''
      const response = await apiClient.get<AvailabilitySlot[]>(`/pt/availability${params}`)
      return response.data
    },
    enabled: !!ptId,
  })
}

// Hook to fetch specific availability slot
export function useAvailabilityDetail(id: string) {
  return useQuery({
    queryKey: availabilityKeys.detail(id),
    queryFn: async () => {
      const response = await apiClient.get<AvailabilitySlot>(`/availability/${id}`)
      return response.data
    },
    enabled: !!id,
  })
}

// Hook to create availability slot
export function useCreateAvailability() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: CreateAvailabilityRequest) => {
      const response = await apiClient.post<AvailabilitySlot>('/pt/availability', data)
      return response.data
    },
    onSuccess: (newAvailability) => {
      // Invalidate and refetch availability queries
      queryClient.invalidateQueries({ queryKey: availabilityKeys.all })
      if (newAvailability.pt_id) {
        queryClient.invalidateQueries({ queryKey: availabilityKeys.byPT(newAvailability.pt_id) })
      }
    },
  })
}

// Hook to update availability slot
export function useUpdateAvailability(id: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: UpdateAvailabilityRequest) => {
      const response = await apiClient.put<AvailabilitySlot>(`/availability/${id}`, data)
      return response.data
    },
    onSuccess: (updatedAvailability) => {
      // Update the specific availability in cache
      queryClient.setQueryData(availabilityKeys.detail(id), updatedAvailability)
      
      // Invalidate list queries
      queryClient.invalidateQueries({ queryKey: availabilityKeys.all })
      if (updatedAvailability.pt_id) {
        queryClient.invalidateQueries({ queryKey: availabilityKeys.byPT(updatedAvailability.pt_id) })
      }
    },
  })
}

// Hook to delete availability slot
export function useDeleteAvailability() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: string) => {
      await apiClient.delete(`/availability/${id}`)
      return id
    },
    onSuccess: (deletedId) => {
      // Remove from cache and invalidate queries
      queryClient.removeQueries({ queryKey: availabilityKeys.detail(deletedId) })
      queryClient.invalidateQueries({ queryKey: availabilityKeys.all })
    },
  })
}

// Utility functions
export function formatAvailabilityDay(dayOfWeek: number): string {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  return days[dayOfWeek] || 'Unknown'
}

export function formatTimeRange(startTime: string, endTime: string): string {
  return `${startTime} - ${endTime}`
}

export function isAvailabilityActive(slot: AvailabilitySlot): boolean {
  return slot.is_available
}