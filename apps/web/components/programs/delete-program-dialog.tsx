"use client"

import { useState } from "react"
import { useDeleteProgram } from "@/hooks/use-programs"
import { Program } from "@/types/api"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Trash2, AlertTriangle } from "lucide-react"
import { useToast } from "@/stores/ui"

interface DeleteProgramDialogProps {
  program: Program
  children?: React.ReactNode
}

export function DeleteProgramDialog({ program, children }: DeleteProgramDialogProps) {
  const [open, setOpen] = useState(false)
  const deleteProgramMutation = useDeleteProgram()
  const { success, error } = useToast()

  const handleDelete = async () => {
    try {
      await deleteProgramMutation.mutateAsync(program.id)
      success(`Program "${program.name}" deleted successfully`)
      setOpen(false)
    } catch (err) {
      error("Failed to delete program")
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children || (
          <Button size="sm" variant="outline">
            <Trash2 className="w-3 h-3" />
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-destructive" />
            Delete Program
          </DialogTitle>
          <DialogDescription>
            Are you sure you want to delete this program? This action cannot be undone.
          </DialogDescription>
        </DialogHeader>
        
        <div className="py-4">
          <div className="bg-muted p-4 rounded-lg space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="font-medium">{program.name}</h4>
              <Badge variant={program.is_template ? "default" : "secondary"}>
                {program.is_template ? "Template" : "Program"}
              </Badge>
            </div>
            {program.description && (
              <p className="text-sm text-muted-foreground">{program.description}</p>
            )}
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span>{program.exercises.length} exercises</span>
              <span>•</span>
              <span>Created {new Date(program.created_at).toLocaleDateString()}</span>
            </div>
          </div>
        </div>

        <DialogFooter className="flex-col sm:flex-row gap-2">
          <Button variant="outline" onClick={() => setOpen(false)} className="w-full sm:w-auto">
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={handleDelete}
            disabled={deleteProgramMutation.isPending}
            className="w-full sm:w-auto"
          >
            {deleteProgramMutation.isPending ? "Deleting..." : "Delete Program"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}