import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '@/lib/api'
import { Measurement, CreateMeasurementRequest } from '@/types/api'

interface UseMeasurementsParams {
  clientId: string
  page?: number
  perPage?: number
}

export function useMeasurements({ clientId, page = 1, perPage = 50 }: UseMeasurementsParams) {
  return useQuery({
    queryKey: ['measurements', clientId, { page, perPage }],
    queryFn: async () => {
      const params = {
        page: page.toString(),
        per_page: perPage.toString(),
      }
      return apiClient.get<Measurement[]>(`/clients/${clientId}/measurements`, params)
    },
    enabled: !!clientId,
  })
}

export function useCreateMeasurement() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async ({ clientId, data }: { clientId: string; data: CreateMeasurementRequest }) => {
      return apiClient.post<Measurement>(`/clients/${clientId}/measurements`, data)
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['measurements', variables.clientId] })
    },
  })
}