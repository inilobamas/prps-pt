import { useState } from "react"
import { Client } from "@/types/api"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { MeasurementForm } from "@/components/measurements/measurement-form"
import { CalendarDays, Weight, Ruler, Mail, Phone, Calendar, TrendingUp, Plus } from "lucide-react"

interface ClientOverviewProps {
  client: Client
  onEditClient?: () => void
  onAssignProgram?: () => void
}

export function ClientOverview({ client, onEditClient, onAssignProgram }: ClientOverviewProps) {
  const [showMeasurementForm, setShowMeasurementForm] = useState(false)
  
  // Mock latest measurements
  const latestWeight = 75
  const weightChange = -2.5
  const lastMeasurement = "2 days ago"
  const adherenceRate = 78
  const activeProgramName = "Strength Building Program"
  
  return (
    <div className="space-y-6">
      {/* Client Info */}
      <div className="grid gap-4 sm:gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarDays className="h-5 w-5" />
              Personal Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 sm:space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground">Email</label>
                <div className="flex items-center gap-2 mt-1">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{client.email}</span>
                </div>
              </div>
              {client.phone && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Phone</label>
                  <div className="flex items-center gap-2 mt-1">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{client.phone}</span>
                  </div>
                </div>
              )}
              {client.age && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Age</label>
                  <p className="text-sm mt-1">{client.age} years</p>
                </div>
              )}
              {client.gender && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Gender</label>
                  <p className="text-sm mt-1 capitalize">{client.gender}</p>
                </div>
              )}
              {client.height && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Height</label>
                  <div className="flex items-center gap-2 mt-1">
                    <Ruler className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{client.height} cm</span>
                  </div>
                </div>
              )}
              <div>
                <label className="text-sm font-medium text-muted-foreground">Member Since</label>
                <div className="flex items-center gap-2 mt-1">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">
                    {new Date(client.created_at).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>
            <Button onClick={onEditClient} variant="outline" className="w-full">
              Edit Information
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Weight className="h-5 w-5" />
              Latest Measurements
            </CardTitle>
            <CardDescription>Most recent body measurements</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 sm:space-y-4">
            <div className="space-y-2 sm:space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Current Weight</span>
                <div className="flex items-center gap-2">
                  <span className="font-medium">{latestWeight} kg</span>
                  <Badge variant={weightChange < 0 ? "default" : "secondary"} className="text-xs">
                    {weightChange > 0 ? '+' : ''}{weightChange} kg
                  </Badge>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Last Measured</span>
                <span className="text-sm">{lastMeasurement}</span>
              </div>
              {client.weight && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Starting Weight</span>
                  <span className="text-sm">{client.weight} kg</span>
                </div>
              )}
            </div>
            <Button 
              variant="outline" 
              className="w-full" 
              onClick={() => setShowMeasurementForm(true)}
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Measurement
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Program & Progress */}
      <div className="grid gap-4 sm:gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Current Program
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 sm:space-y-4">
            <div className="space-y-2 sm:space-y-3">
              <div>
                <label className="text-sm font-medium text-muted-foreground">Active Program</label>
                <p className="font-medium">{activeProgramName}</p>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">7-day Adherence</span>
                <Badge variant={adherenceRate >= 80 ? "default" : adherenceRate >= 60 ? "secondary" : "destructive"}>
                  {adherenceRate}%
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Program Duration</span>
                <span className="text-sm">4 weeks remaining</span>
              </div>
            </div>
            <Button onClick={onAssignProgram} variant="outline" className="w-full">
              <Plus className="h-4 w-4 mr-2" />
              Assign New Program
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Stats</CardTitle>
            <CardDescription>Key performance indicators</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 sm:space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Total Sessions</span>
                <span className="font-medium">24</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">This Month</span>
                <span className="font-medium">6 sessions</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Goal Progress</span>
                <Badge variant="default">65%</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Next Session</span>
                <span className="text-sm">Tomorrow 10:00 AM</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Measurement Form */}
      <MeasurementForm
        open={showMeasurementForm}
        onOpenChange={setShowMeasurementForm}
        clientId={client.id}
        clientName={client.name}
      />
    </div>
  )
}