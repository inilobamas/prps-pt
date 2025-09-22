"use client"

import { useState } from "react"
import { useNotes, useCreateNote } from "@/hooks/use-notes"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Note, CreateNoteRequest } from "@/types/api"
import { Plus, MessageSquare, Calendar, Dumbbell, Apple, Heart } from "lucide-react"
import { useToast } from "@/stores/ui"

interface ClientNotesProps {
  clientId: string
}

const noteTypeIcons = {
  general: MessageSquare,
  workout: Dumbbell,
  nutrition: Apple,
  health: Heart,
}

const noteTypeColors = {
  general: "default" as const,
  workout: "secondary" as const,
  nutrition: "outline" as const,
  health: "destructive" as const,
}

export function ClientNotes({ clientId }: ClientNotesProps) {
  const [showAddForm, setShowAddForm] = useState(false)
  const [newNote, setNewNote] = useState("")
  const [noteType, setNoteType] = useState<CreateNoteRequest['type']>("general")
  
  const { data: notesData, isLoading } = useNotes({ clientId })
  const createNoteMutation = useCreateNote()
  const { success, error } = useToast()

  const notes = notesData?.data || []

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newNote.trim()) return

    try {
      await createNoteMutation.mutateAsync({
        clientId,
        data: {
          content: newNote.trim(),
          type: noteType,
        },
      })
      
      setNewNote("")
      setNoteType("general")
      setShowAddForm(false)
      success("Note added successfully")
    } catch (err) {
      error("Failed to add note")
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffTime = Math.abs(now.getTime() - date.getTime())
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    
    if (diffDays === 1) return "Yesterday"
    if (diffDays < 7) return `${diffDays} days ago`
    if (diffDays < 30) return `${Math.ceil(diffDays / 7)} weeks ago`
    
    return date.toLocaleDateString()
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-sm text-muted-foreground">Loading notes...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Add Note Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5" />
              Session Notes
            </CardTitle>
            <Button 
              onClick={() => setShowAddForm(!showAddForm)}
              size="sm"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Note
            </Button>
          </div>
        </CardHeader>
        
        {showAddForm && (
          <CardContent className="border-t">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="md:col-span-1">
                  <label className="text-sm font-medium">Type</label>
                  <Select value={noteType} onValueChange={(value: CreateNoteRequest['type']) => setNoteType(value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="general">General</SelectItem>
                      <SelectItem value="workout">Workout</SelectItem>
                      <SelectItem value="nutrition">Nutrition</SelectItem>
                      <SelectItem value="health">Health</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="md:col-span-3">
                  <label className="text-sm font-medium">Note</label>
                  <Textarea
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    placeholder="Add a note about the client's progress, session, or observations..."
                    rows={3}
                    className="resize-none"
                  />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button 
                  type="submit" 
                  disabled={!newNote.trim() || createNoteMutation.isPending}
                  size="sm"
                >
                  {createNoteMutation.isPending ? "Adding..." : "Add Note"}
                </Button>
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setShowAddForm(false)}
                  size="sm"
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        )}
      </Card>

      {/* Notes Timeline */}
      <div className="space-y-4">
        {notes.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-8">
              <MessageSquare className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="font-semibold text-lg mb-2">No notes yet</h3>
              <p className="text-muted-foreground text-center mb-4">
                Start tracking this client's progress by adding your first note.
              </p>
              <Button onClick={() => setShowAddForm(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Add First Note
              </Button>
            </CardContent>
          </Card>
        ) : (
          notes.map((note) => {
            const IconComponent = noteTypeIcons[note.type]
            return (
              <Card key={note.id} className="relative">
                <CardContent className="pt-6">
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <IconComponent className="w-5 h-5 text-primary" />
                      </div>
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant={noteTypeColors[note.type]} className="capitalize">
                          {note.type}
                        </Badge>
                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                          <Calendar className="h-3 w-3" />
                          {formatDate(note.created_at)}
                        </div>
                      </div>
                      
                      <p className="text-sm leading-relaxed">{note.content}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })
        )}
      </div>

      {/* Load More */}
      {notes.length > 0 && notes.length % 20 === 0 && (
        <div className="flex justify-center">
          <Button variant="outline">
            Load More Notes
          </Button>
        </div>
      )}
    </div>
  )
}