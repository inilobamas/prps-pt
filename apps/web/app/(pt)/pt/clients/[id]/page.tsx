"use client"

import { useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { useClient, useDeleteClient } from "@/hooks/use-clients"
import { AppLayout } from "@/components/layout/app-layout"
import { ClientOverview } from "@/components/clients/client-overview"
import { ClientCharts } from "@/components/clients/client-charts"
import { ClientNotes } from "@/components/clients/client-notes"
import { ClientFormDialog } from "@/components/clients/client-form-dialog"
import { AssignProgramDialog } from "@/components/clients/assign-program-dialog"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu"
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { ArrowLeft, MoreVertical, Edit, Trash2, UserPlus, Download, Calendar } from "lucide-react"
import Link from "next/link"
import { useToast } from "@/stores/ui"

export default function ClientDetailPage() {
  const params = useParams()
  const router = useRouter()
  const clientId = params.id as string
  
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [showEditDialog, setShowEditDialog] = useState(false)
  const [showAssignDialog, setShowAssignDialog] = useState(false)
  
  const { data: clientData, isLoading, error } = useClient(clientId)
  const deleteClientMutation = useDeleteClient()
  const { success, error: toastError } = useToast()
  
  const client = clientData?.data

  const handleDelete = async () => {
    try {
      await deleteClientMutation.mutateAsync(clientId)
      success("Client deleted successfully")
      router.push("/pt/clients")
    } catch (err) {
      toastError("Failed to delete client")
    }
  }

  const handleExport = () => {
    // Mock export functionality
    success("Export started - download will begin shortly")
  }

  if (isLoading) {
    return (
      <AppLayout>
        <div className="container mx-auto p-6">
          <div className="flex items-center justify-center py-8">
            <div className="text-sm text-muted-foreground">Loading client details...</div>
          </div>
        </div>
      </AppLayout>
    )
  }

  if (error || !client) {
    return (
      <AppLayout>
        <div className="container mx-auto p-6">
          <Card>
            <CardHeader>
              <CardTitle>Client Not Found</CardTitle>
              <CardDescription>The requested client could not be found.</CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild>
                <Link href="/pt/clients">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Clients
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </AppLayout>
    )
  }

  return (
    <AppLayout>
      <div className="container mx-auto p-4 sm:p-6">
        <div className="space-y-4 sm:space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center space-x-2 sm:space-x-4">
              <Button variant="ghost" size="icon" asChild>
                <Link href="/pt/clients">
                  <ArrowLeft className="w-4 h-4" />
                </Link>
              </Button>
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{client.name}</h1>
                <div className="flex items-center space-x-2 mt-1 flex-wrap gap-1">
                  <Badge variant="outline">{client.gender || 'Not specified'}</Badge>
                  <Badge variant="outline">{client.age ? `${client.age} years` : 'Age not set'}</Badge>
                  <span className="text-sm text-muted-foreground">
                    Member since {new Date(client.created_at).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-2 flex-wrap gap-2">
              <Button variant="outline" onClick={handleExport}>
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
              
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="icon">
                    <MoreVertical className="w-4 h-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => setShowEditDialog(true)}>
                    <Edit className="w-4 h-4 mr-2" />
                    Edit Client
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setShowAssignDialog(true)}>
                    <UserPlus className="w-4 h-4 mr-2" />
                    Assign Program
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <Calendar className="w-4 h-4 mr-2" />
                    Schedule Session
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem 
                    onClick={() => setShowDeleteDialog(true)}
                    className="text-destructive"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete Client
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          {/* Tabs */}
          <Tabs defaultValue="overview" className="space-y-4 sm:space-y-6">
            <TabsList className="grid w-full grid-cols-3 h-auto p-1">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="charts">Charts</TabsTrigger>
              <TabsTrigger value="notes">Notes</TabsTrigger>
            </TabsList>

            <TabsContent value="overview">
              <ClientOverview 
                client={client}
                onEditClient={() => setShowEditDialog(true)}
                onAssignProgram={() => setShowAssignDialog(true)}
              />
            </TabsContent>

            <TabsContent value="charts">
              <ClientCharts clientId={clientId} />
            </TabsContent>

            <TabsContent value="notes">
              <ClientNotes clientId={clientId} />
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Client</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete {client.name}? This action cannot be undone.
              All associated data including measurements, notes, and program assignments will be permanently removed.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>
              Cancel
            </Button>
            <Button 
              variant="destructive" 
              onClick={handleDelete}
              disabled={deleteClientMutation.isPending}
            >
              {deleteClientMutation.isPending ? "Deleting..." : "Delete Client"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Client Dialog */}
      <ClientFormDialog
        open={showEditDialog}
        onOpenChange={setShowEditDialog}
        client={client}
        mode="edit"
      />

      {/* Assign Program Dialog */}
      <AssignProgramDialog
        open={showAssignDialog}
        onOpenChange={setShowAssignDialog}
        client={client}
      />
    </AppLayout>
  )
}