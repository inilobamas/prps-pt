"use client"

import { useState } from "react"
import { usePrograms, useAssignProgram } from "@/hooks/use-programs"
import { Client } from "@/types/api"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Calendar, Clock, FileText, Users, CheckCircle } from "lucide-react"
import { useToast } from "@/stores/ui"

interface AssignProgramDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  client: Client
}

export function AssignProgramDialog({ open, onOpenChange, client }: AssignProgramDialogProps) {
  const [selectedProgramId, setSelectedProgramId] = useState<string>("")
  const [startDate, setStartDate] = useState(() => {
    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)
    return tomorrow.toISOString().split('T')[0]
  })
  const [endDate, setEndDate] = useState("")

  const { data: programsData, isLoading } = usePrograms({ isTemplate: true })
  const assignProgramMutation = useAssignProgram()
  const { success, error } = useToast()

  const programs = programsData?.data || []
  const selectedProgram = programs.find(p => p.id === selectedProgramId)

  const handleAssign = async () => {
    if (!selectedProgramId) {
      error("Please select a program")
      return
    }

    try {
      await assignProgramMutation.mutateAsync({
        programId: selectedProgramId,
        data: {
          client_id: client.id,
          start_date: startDate,
          end_date: endDate || undefined,
        },
      })
      
      success(`Program assigned to ${client.name} successfully`)
      onOpenChange(false)
      setSelectedProgramId("")
      setEndDate("")
    } catch (err) {
      error("Failed to assign program")
    }
  }

  const calculateEndDate = (weeks: number) => {
    const start = new Date(startDate)
    const end = new Date(start)
    end.setDate(start.getDate() + (weeks * 7))
    return end.toISOString().split('T')[0]
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl max-h-[90vh] w-[95vw] sm:w-full">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Assign Program to {client.name}
          </DialogTitle>
          <DialogDescription>
            Select a program template to assign to this client. You can customize the start and end dates.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Program Selection */}
          <div className="space-y-4">
            <div>
              <Label className="text-base font-semibold">Available Programs</Label>
              <p className="text-sm text-muted-foreground">
                Choose from your program templates
              </p>
            </div>

            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <div className="text-sm text-muted-foreground">Loading programs...</div>
              </div>
            ) : programs.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-8">
                  <FileText className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="font-semibold text-lg mb-2">No programs available</h3>
                  <p className="text-muted-foreground text-center">
                    Create program templates first to assign them to clients.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="max-h-[300px] overflow-y-auto pr-2">
                <RadioGroup value={selectedProgramId} onValueChange={setSelectedProgramId}>
                  <div className="space-y-3">
                    {programs.map((program) => (
                      <Card 
                        key={program.id} 
                        className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
                          selectedProgramId === program.id 
                            ? 'ring-2 ring-primary shadow-md bg-primary/5' 
                            : 'hover:bg-muted/50'
                        }`}
                        onClick={() => setSelectedProgramId(program.id)}
                      >
                        <CardContent className="p-3 sm:p-4">
                          <div className="flex items-start space-x-3">
                            <RadioGroupItem 
                              value={program.id} 
                              id={program.id}
                              className="mt-1" 
                            />
                            <div className="flex-1 space-y-1 sm:space-y-2">
                              <div className="flex items-start sm:items-center justify-between flex-col sm:flex-row gap-1 sm:gap-0">
                                <Label 
                                  htmlFor={program.id}
                                  className="font-semibold cursor-pointer"
                                >
                                  {program.name}
                                </Label>
                                <Badge variant="outline">
                                  {program.exercises.length} exercises
                                </Badge>
                              </div>
                              
                              {program.description && (
                                <p className="text-sm text-muted-foreground">
                                  {program.description}
                                </p>
                              )}
                              
                              <div className="flex items-center gap-2 sm:gap-4 text-xs text-muted-foreground flex-wrap">
                                <div className="flex items-center gap-1">
                                  <Clock className="h-3 w-3" />
                                  Est. 45-60 min/session
                                </div>
                                <div className="flex items-center gap-1">
                                  <Calendar className="h-3 w-3" />
                                  3-4 sessions/week
                                </div>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </RadioGroup>
              </div>
            )}
          </div>

          {/* Assignment Details */}
          <div className="space-y-4 border-t pt-6">
            <div>
              <Label className="text-base font-semibold">Assignment Details</Label>
              <p className="text-sm text-muted-foreground">
                Configure the program schedule
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2 md:col-span-1">
                <Label htmlFor="startDate">Start Date</Label>
                <Input
                  id="startDate"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>

              <div className="space-y-2 md:col-span-1">
                <Label htmlFor="endDate">End Date (Optional)</Label>
                <Input
                  id="endDate"
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  min={startDate}
                />
                <div className="flex gap-1 flex-wrap">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setEndDate(calculateEndDate(4))}
                  >
                    4w
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setEndDate(calculateEndDate(8))}
                  >
                    8w
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setEndDate(calculateEndDate(12))}
                  >
                    12w
                  </Button>
                </div>
              </div>

              {selectedProgram && (
                <Card className="md:col-span-1">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      Selected Program
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="space-y-2">
                      <p className="font-medium">{selectedProgram.name}</p>
                      <div className="text-sm text-muted-foreground space-y-1">
                        <p>{selectedProgram.exercises.length} exercises</p>
                        {startDate && endDate && (
                          <p>
                            Duration: {Math.ceil((new Date(endDate).getTime() - new Date(startDate).getTime()) / (1000 * 60 * 60 * 24 * 7))} weeks
                          </p>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>

        <DialogFooter className="flex-col sm:flex-row gap-2 sm:gap-0">
          <Button 
            variant="outline" 
            onClick={() => onOpenChange(false)}
            className="w-full sm:w-auto"
          >
            Cancel
          </Button>
          <Button 
            onClick={handleAssign}
            disabled={!selectedProgramId || assignProgramMutation.isPending}
            className="w-full sm:w-auto"
          >
            {assignProgramMutation.isPending ? "Assigning..." : "Assign Program"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}