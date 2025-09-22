"use client"

import { Dialog, DialogContent } from "@/components/ui/dialog"
import { ClientForm } from "./client-form"
import { useCreateClient, useUpdateClient } from "@/hooks/use-clients"
import { Client, CreateClientRequest, UpdateClientRequest } from "@/types/api"
import { useToast } from "@/stores/ui"

interface ClientFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  client?: Client
  mode: 'create' | 'edit'
}

export function ClientFormDialog({ open, onOpenChange, client, mode }: ClientFormDialogProps) {
  const createClientMutation = useCreateClient()
  const updateClientMutation = useUpdateClient()
  const { success, error } = useToast()

  const handleSubmit = async (data: CreateClientRequest | UpdateClientRequest) => {
    try {
      if (mode === 'create') {
        await createClientMutation.mutateAsync(data as CreateClientRequest)
        success("Client created successfully")
      } else if (client) {
        await updateClientMutation.mutateAsync({ 
          id: client.id, 
          data: data as UpdateClientRequest 
        })
        success("Client updated successfully")
      }
      onOpenChange(false)
    } catch (err) {
      error(mode === 'create' ? "Failed to create client" : "Failed to update client")
    }
  }

  const isLoading = createClientMutation.isPending || updateClientMutation.isPending

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <ClientForm
          client={client}
          onSubmit={handleSubmit}
          onCancel={() => onOpenChange(false)}
          isLoading={isLoading}
          mode={mode}
        />
      </DialogContent>
    </Dialog>
  )
}