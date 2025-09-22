import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '@/lib/api'
import { Client, CreateClientRequest, UpdateClientRequest } from '@/types/api'

interface UseClientsParams {
  page?: number
  perPage?: number
  search?: string
}

export function useClients({ page = 1, perPage = 10, search }: UseClientsParams = {}) {
  return useQuery({
    queryKey: ['clients', { page, perPage, search }],
    queryFn: async () => {
      const params: Record<string, string> = {
        page: page.toString(),
        per_page: perPage.toString(),
      }
      if (search) {
        params.search = search
      }
      return apiClient.get<Client[]>('/clients', params)
    },
  })
}

export function useClient(id: string) {
  return useQuery({
    queryKey: ['clients', id],
    queryFn: async () => {
      return apiClient.get<Client>(`/clients/${id}`)
    },
    enabled: !!id,
  })
}

export function useCreateClient() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (data: CreateClientRequest) => {
      return apiClient.post<Client>('/clients', data)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clients'] })
    },
  })
}

export function useUpdateClient() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: UpdateClientRequest }) => {
      return apiClient.put<Client>(`/clients/${id}`, data)
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['clients'] })
      queryClient.invalidateQueries({ queryKey: ['clients', variables.id] })
    },
  })
}

export function useDeleteClient() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (id: string) => {
      return apiClient.delete(`/clients/${id}`)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clients'] })
    },
  })
}