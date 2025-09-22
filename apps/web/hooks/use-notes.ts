import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '@/lib/api'
import { Note, CreateNoteRequest } from '@/types/api'

interface UseNotesParams {
  clientId: string
  page?: number
  perPage?: number
}

export function useNotes({ clientId, page = 1, perPage = 20 }: UseNotesParams) {
  return useQuery({
    queryKey: ['notes', clientId, { page, perPage }],
    queryFn: async () => {
      const params = {
        page: page.toString(),
        per_page: perPage.toString(),
      }
      return apiClient.get<Note[]>(`/clients/${clientId}/notes`, params)
    },
    enabled: !!clientId,
  })
}

export function useCreateNote() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async ({ clientId, data }: { clientId: string; data: CreateNoteRequest }) => {
      return apiClient.post<Note>(`/clients/${clientId}/notes`, data)
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['notes', variables.clientId] })
    },
  })
}