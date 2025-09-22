"use client"

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { mockPTEarnings, mockClientEarnings } from '@/lib/mock-data'

// Types
interface PTEarningsSummary {
  totalEarnings: number
  sessionsSold: number
  sessionsUsed: number
  sessionsRemaining: number
}

interface ClientEarning {
  id: string
  clientName: string
  packageName: string
  sessionsUsed: number
  totalSessions: number
  totalAmount: number
  lastAttended: string
  status: 'active' | 'completed' | 'expired'
}

interface EarningsFilters {
  ptId: string
  from?: string
  to?: string
  page?: number
  limit?: number
}

// Mock API functions
const fetchPTEarningsSummary = async (filters: EarningsFilters): Promise<PTEarningsSummary> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 500))
  
  // In real implementation, this would make actual API call
  // return api.get(`/analytics/pt/earnings?ptId=${filters.ptId}&from=${filters.from}&to=${filters.to}`)
  
  return mockPTEarnings
}

const fetchClientEarnings = async (filters: EarningsFilters): Promise<{
  data: ClientEarning[]
  total: number
  page: number
  limit: number
}> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 600))
  
  // In real implementation, this would make actual API call
  // return api.get(`/analytics/pt/earnings/clients?ptId=${filters.ptId}&from=${filters.from}&to=${filters.to}&page=${filters.page}&limit=${filters.limit}`)
  
  const page = filters.page || 1
  const limit = filters.limit || 10
  const startIndex = (page - 1) * limit
  const endIndex = startIndex + limit
  
  return {
    data: mockClientEarnings.slice(startIndex, endIndex),
    total: mockClientEarnings.length,
    page,
    limit
  }
}

const sendClientReminder = async (clientId: string): Promise<void> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 1000))
  
  // In real implementation, this would make actual API call
  // return api.post('/notifications/reminder', { clientId })
  
  // Simulate success
  console.log(`Reminder sent to client ${clientId}`)
}

// React Query hooks
export function usePTEarningsSummary(filters: EarningsFilters) {
  return useQuery({
    queryKey: ['pt-earnings-summary', filters],
    queryFn: () => fetchPTEarningsSummary(filters),
    staleTime: 1000 * 60 * 5, // 5 minutes
  })
}

export function useClientEarnings(filters: EarningsFilters) {
  return useQuery({
    queryKey: ['client-earnings', filters],
    queryFn: () => fetchClientEarnings(filters),
    staleTime: 1000 * 60 * 5, // 5 minutes
  })
}

export function useRemindClient() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: sendClientReminder,
    onSuccess: () => {
      // Optionally refetch earnings data
      queryClient.invalidateQueries({ queryKey: ['client-earnings'] })
    },
  })
}