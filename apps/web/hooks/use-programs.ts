import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '@/lib/api'
import { Program, CreateProgramRequest, AssignProgramRequest, Assignment } from '@/types/api'

interface UseProgramsParams {
  authorId?: string
  isTemplate?: boolean
  page?: number
  perPage?: number
}

export function usePrograms({ authorId, isTemplate, page = 1, perPage = 20 }: UseProgramsParams = {}) {
  return useQuery({
    queryKey: ['programs', { authorId, isTemplate, page, perPage }],
    queryFn: async () => {
      const params: Record<string, string> = {
        page: page.toString(),
        per_page: perPage.toString(),
      }
      if (authorId) params.author = authorId
      if (isTemplate !== undefined) params.is_template = isTemplate.toString()
      
      return apiClient.get<Program[]>('/programs', params)
    },
  })
}

export function useProgram(id: string) {
  return useQuery({
    queryKey: ['programs', id],
    queryFn: async () => {
      return apiClient.get<Program>(`/programs/${id}`)
    },
    enabled: !!id,
  })
}

export function useCreateProgram() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (data: CreateProgramRequest) => {
      return apiClient.post<Program>('/programs', data)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['programs'] })
    },
  })
}

export function useUpdateProgram() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: CreateProgramRequest }) => {
      return apiClient.put<Program>(`/programs/${id}`, data)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['programs'] })
    },
  })
}

export function useDeleteProgram() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (id: string) => {
      return apiClient.delete(`/programs/${id}`)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['programs'] })
    },
  })
}

export function useDuplicateProgram() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (id: string) => {
      return apiClient.post<Program>(`/programs/${id}/duplicate`)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['programs'] })
    },
  })
}

export function useAssignProgram() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async ({ programId, data }: { programId: string; data: AssignProgramRequest }) => {
      return apiClient.post<Assignment>(`/programs/${programId}/assign`, data)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['programs'] })
      queryClient.invalidateQueries({ queryKey: ['assignments'] })
    },
  })
}