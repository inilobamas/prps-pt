import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '@/lib/api'
import type { Booking, CreateBookingRequest, UpdateBookingStatusRequest } from '@/types/api'

// Query keys
export const bookingKeys = {
  all: ['bookings'] as const,
  byPT: (ptId: string) => ['bookings', 'pt', ptId] as const,
  byClient: (clientId: string) => ['bookings', 'client', clientId] as const,
  myBookings: () => ['bookings', 'me'] as const,
  detail: (id: string) => ['bookings', 'detail', id] as const,
  byDateRange: (startDate: string, endDate: string) => ['bookings', 'dateRange', startDate, endDate] as const,
}

// Hook to fetch bookings for a PT
export function useBookingsByPT(ptId: string, page: number = 1, perPage: number = 10) {
  return useQuery({
    queryKey: [...bookingKeys.byPT(ptId), page, perPage],
    queryFn: async () => {
      const response = await apiClient.get(`/pt/bookings?ptId=${ptId}&page=${page}&per_page=${perPage}`)
      return response
    },
    enabled: !!ptId,
  })
}

// Hook to fetch bookings for a client
export function useBookingsByClient(clientId: string, page: number = 1, perPage: number = 10) {
  return useQuery({
    queryKey: [...bookingKeys.byClient(clientId), page, perPage],
    queryFn: async () => {
      const response = await apiClient.get(`/bookings/client/${clientId}?page=${page}&per_page=${perPage}`)
      return response
    },
    enabled: !!clientId,
  })
}

// Hook to fetch current user's bookings
export function useMyBookings(page: number = 1, perPage: number = 10) {
  return useQuery({
    queryKey: [...bookingKeys.myBookings(), page, perPage],
    queryFn: async () => {
      const response = await apiClient.get(`/me/bookings?page=${page}&per_page=${perPage}`)
      return response
    },
  })
}

// Hook to fetch specific booking
export function useBookingDetail(id: string) {
  return useQuery({
    queryKey: bookingKeys.detail(id),
    queryFn: async () => {
      const response = await apiClient.get<Booking>(`/bookings/${id}`)
      return response.data
    },
    enabled: !!id,
  })
}

// Hook to fetch bookings by date range
export function useBookingsByDateRange(startDate: string, endDate: string) {
  return useQuery({
    queryKey: bookingKeys.byDateRange(startDate, endDate),
    queryFn: async () => {
      const response = await apiClient.get<Booking[]>(`/bookings?start_date=${startDate}&end_date=${endDate}`)
      return response.data
    },
    enabled: !!startDate && !!endDate,
  })
}

// Hook to create booking
export function useCreateBooking() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: CreateBookingRequest) => {
      const response = await apiClient.post<Booking>('/pt/bookings', data)
      return response.data
    },
    onSuccess: (newBooking) => {
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: bookingKeys.all })
      queryClient.invalidateQueries({ queryKey: bookingKeys.byPT(newBooking.pt_id) })
      if (newBooking.client_id) {
        queryClient.invalidateQueries({ queryKey: bookingKeys.byClient(newBooking.client_id) })
      }
      queryClient.invalidateQueries({ queryKey: bookingKeys.myBookings() })
    },
  })
}

// Hook to update booking status
export function useUpdateBookingStatus(bookingId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: UpdateBookingStatusRequest) => {
      const response = await apiClient.patch<Booking>(`/pt/bookings/${bookingId}/status`, data)
      return response.data
    },
    onSuccess: (updatedBooking) => {
      // Update the specific booking in cache
      queryClient.setQueryData(bookingKeys.detail(bookingId), updatedBooking)
      
      // Invalidate list queries
      queryClient.invalidateQueries({ queryKey: bookingKeys.all })
      queryClient.invalidateQueries({ queryKey: bookingKeys.byPT(updatedBooking.pt_id) })
      if (updatedBooking.client_id) {
        queryClient.invalidateQueries({ queryKey: bookingKeys.byClient(updatedBooking.client_id) })
      }
      queryClient.invalidateQueries({ queryKey: bookingKeys.myBookings() })
    },
  })
}

// Utility functions
export function getBookingStatusColor(status: Booking['status']): string {
  switch (status) {
    case 'confirmed':
      return 'text-green-600 bg-green-100'
    case 'pending':
      return 'text-yellow-600 bg-yellow-100'
    case 'rescheduled':
      return 'text-blue-600 bg-blue-100'
    case 'canceled':
      return 'text-red-600 bg-red-100'
    default:
      return 'text-gray-600 bg-gray-100'
  }
}

export function formatBookingDateTime(dateTime: string): string {
  return new Date(dateTime).toLocaleString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  })
}

export function formatBookingDuration(startTime: string, endTime: string): string {
  const start = new Date(startTime)
  const end = new Date(endTime)
  const durationMs = end.getTime() - start.getTime()
  const durationMinutes = Math.floor(durationMs / (1000 * 60))
  
  if (durationMinutes < 60) {
    return `${durationMinutes} min`
  }
  
  const hours = Math.floor(durationMinutes / 60)
  const minutes = durationMinutes % 60
  
  if (minutes === 0) {
    return `${hours}h`
  }
  
  return `${hours}h ${minutes}m`
}

export function isBookingUpcoming(startTime: string): boolean {
  return new Date(startTime) > new Date()
}

export function isBookingToday(startTime: string): boolean {
  const booking = new Date(startTime)
  const today = new Date()
  return booking.toDateString() === today.toDateString()
}

export function canCancelBooking(booking: Booking): boolean {
  return booking.status === 'confirmed' || booking.status === 'pending'
}

export function canRescheduleBooking(booking: Booking): boolean {
  return booking.status === 'confirmed' || booking.status === 'pending'
}