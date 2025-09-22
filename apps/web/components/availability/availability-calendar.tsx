'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useAvailability, formatTimeRange } from '@/hooks/use-availability'
import { Plus, Edit2, ChevronLeft, ChevronRight, Calendar, Grid, List } from 'lucide-react'
import { AvailabilityFormDialog } from './availability-form-dialog'
import { QuickAddSlots } from './quick-add-slots'
import { MonthlyCalendarView } from './monthly-calendar-view'
import type { AvailabilitySlot } from '@/types/api'

interface AvailabilityCalendarProps {
  ptId?: string
  editable?: boolean
}

export function AvailabilityCalendar({ ptId = 'pt-1', editable = true }: AvailabilityCalendarProps) {
  const [showForm, setShowForm] = useState(false)
  const [showQuickAdd, setShowQuickAdd] = useState(false)
  const [editingSlot, setEditingSlot] = useState<AvailabilitySlot | null>(null)
  const [selectedDay, setSelectedDay] = useState<number | null>(null)
  const [currentDate, setCurrentDate] = useState(new Date())
  const [viewMode, setViewMode] = useState<'weekly' | 'monthly'>('monthly')
  
  const { data: availabilitySlots = [], isLoading } = useAvailability(ptId)

  const groupedByDay = availabilitySlots.reduce((acc, slot) => {
    if (!acc[slot.day_of_week]) {
      acc[slot.day_of_week] = []
    }
    acc[slot.day_of_week].push(slot)
    return acc
  }, {} as Record<number, AvailabilitySlot[]>)

  const daysOfWeek = [
    { value: 1, label: 'Monday' },
    { value: 2, label: 'Tuesday' },
    { value: 3, label: 'Wednesday' },
    { value: 4, label: 'Thursday' },
    { value: 5, label: 'Friday' },
    { value: 6, label: 'Saturday' },
    { value: 0, label: 'Sunday' },
  ]

  const handleEdit = (slot: AvailabilitySlot) => {
    setEditingSlot(slot)
    setShowForm(true)
  }

  const handleCloseForm = () => {
    setShowForm(false)
    setEditingSlot(null)
    setSelectedDay(null)
  }

  const handleQuickAdd = (day: number) => {
    setSelectedDay(day)
    setShowQuickAdd(true)
  }

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentDate(prev => {
      const newDate = new Date(prev)
      if (direction === 'prev') {
        newDate.setMonth(prev.getMonth() - 1)
      } else {
        newDate.setMonth(prev.getMonth() + 1)
      }
      return newDate
    })
  }

  const formatMonthYear = (date: Date) => {
    return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
  }

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Availability Schedule</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="text-gray-500">Loading availability...</div>
          </div>
        </CardContent>
      </Card>
    )
  }

  // If monthly view is selected, render the monthly calendar
  if (viewMode === 'monthly') {
    return (
      <>
        <div className="mb-4">
          <div className="flex items-center gap-2">
            <Button
              variant={viewMode === 'weekly' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('weekly')}
            >
              <List className="h-4 w-4 mr-2" />
              Weekly
            </Button>
            <Button
              variant={viewMode === 'monthly' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('monthly')}
            >
              <Grid className="h-4 w-4 mr-2" />
              Monthly
            </Button>
          </div>
        </div>
        <MonthlyCalendarView ptId={ptId} editable={editable} />
      </>
    )
  }

  return (
    <>
      <div className="mb-4">
        <div className="flex items-center gap-2">
          <Button
            variant={viewMode === 'weekly' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('weekly')}
          >
            <List className="h-4 w-4 mr-2" />
            Weekly
          </Button>
          <Button
            variant={viewMode === 'monthly' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('monthly')}
          >
            <Grid className="h-4 w-4 mr-2" />
            Monthly
          </Button>
        </div>
      </div>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <CardTitle>Availability Schedule</CardTitle>
              <div className="flex items-center gap-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => navigateMonth('prev')}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <div className="flex items-center gap-2 min-w-[150px] justify-center">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">{formatMonthYear(currentDate)}</span>
                </div>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => navigateMonth('next')}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
            {editable && (
              <div className="flex gap-2">
                <Button onClick={() => setShowQuickAdd(true)} variant="outline" size="sm">
                  <Plus className="h-4 w-4 mr-2" />
                  Quick Add
                </Button>
                <Button onClick={() => setShowForm(true)} size="sm">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Slot
                </Button>
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {daysOfWeek.map((day) => {
              const daySlots = groupedByDay[day.value] || []
              const availableSlots = daySlots.filter(slot => slot.is_available)
              
              return (
                <div key={day.value} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-medium text-lg">{day.label}</h3>
                    <div className="flex items-center gap-2">
                      <Badge variant={availableSlots.length > 0 ? "default" : "secondary"}>
                        {availableSlots.length} slot{availableSlots.length !== 1 ? 's' : ''}
                      </Badge>
                      {editable && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleQuickAdd(day.value)}
                          className="h-6 px-2 text-xs"
                        >
                          <Plus className="h-3 w-3 mr-1" />
                          Add
                        </Button>
                      )}
                    </div>
                  </div>
                  
                  {daySlots.length === 0 ? (
                    <div className="text-gray-500 text-sm">No availability set</div>
                  ) : (
                    <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                      {daySlots.map((slot) => (
                        <div
                          key={slot.id}
                          className={`flex items-center justify-between p-3 rounded-lg border ${
                            slot.is_available 
                              ? 'bg-green-50 border-green-200' 
                              : 'bg-gray-50 border-gray-200'
                          }`}
                        >
                          <div>
                            <div className="font-medium text-sm">
                              {formatTimeRange(slot.start_time, slot.end_time)}
                            </div>
                            <div className={`text-xs ${
                              slot.is_available ? 'text-green-600' : 'text-gray-500'
                            }`}>
                              {slot.is_available ? 'Available' : 'Unavailable'}
                            </div>
                          </div>
                          
                          {editable && (
                            <div className="flex gap-1">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleEdit(slot)}
                                className="h-8 w-8 p-0"
                              >
                                <Edit2 className="h-3 w-3" />
                              </Button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {showForm && (
        <AvailabilityFormDialog
          open={showForm}
          onClose={handleCloseForm}
          slot={editingSlot}
          ptId={ptId}
          preselectedDay={selectedDay}
        />
      )}

      {showQuickAdd && (
        <QuickAddSlots
          open={showQuickAdd}
          onClose={() => setShowQuickAdd(false)}
          ptId={ptId}
          preselectedDay={selectedDay}
        />
      )}
    </>
  )
}