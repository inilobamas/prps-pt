'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useAvailability, formatTimeRange } from '@/hooks/use-availability'
import { Plus, ChevronLeft, ChevronRight, Calendar } from 'lucide-react'
import { AvailabilityFormDialog } from './availability-form-dialog'
import { QuickAddSlots } from './quick-add-slots'
import type { AvailabilitySlot } from '@/types/api'

interface MonthlyCalendarViewProps {
  ptId?: string
  editable?: boolean
}

export function MonthlyCalendarView({ ptId = 'pt-1', editable = true }: MonthlyCalendarViewProps) {
  const [showForm, setShowForm] = useState(false)
  const [showQuickAdd, setShowQuickAdd] = useState(false)
  const [editingSlot, setEditingSlot] = useState<AvailabilitySlot | null>(null)
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [currentDate, setCurrentDate] = useState(new Date())
  
  const { data: availabilitySlots = [], isLoading } = useAvailability(ptId)

  // Get the first day of the month and calculate calendar grid
  const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1)
  const lastDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0)
  const firstDayOfWeek = firstDayOfMonth.getDay() === 0 ? 7 : firstDayOfMonth.getDay() // Monday = 1, Sunday = 7
  const daysInMonth = lastDayOfMonth.getDate()

  // Create calendar grid
  const calendarDays: (Date | null)[] = []
  
  // Add empty cells for days before the first day of the month
  for (let i = 1; i < firstDayOfWeek; i++) {
    calendarDays.push(null)
  }
  
  // Add all days of the month
  for (let day = 1; day <= daysInMonth; day++) {
    calendarDays.push(new Date(currentDate.getFullYear(), currentDate.getMonth(), day))
  }

  // Group availability slots by date
  const getAvailabilityForDate = (date: Date) => {
    const dayOfWeek = date.getDay() // 0 = Sunday, 1 = Monday, etc.
    return availabilitySlots.filter(slot => slot.day_of_week === dayOfWeek && slot.is_available)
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

  const handleDateClick = (date: Date) => {
    setSelectedDate(date)
    setShowQuickAdd(true)
  }

  const handleEdit = (slot: AvailabilitySlot) => {
    setEditingSlot(slot)
    setShowForm(true)
  }

  const handleCloseForm = () => {
    setShowForm(false)
    setEditingSlot(null)
    setSelectedDate(null)
  }

  const isToday = (date: Date) => {
    const today = new Date()
    return date.toDateString() === today.toDateString()
  }

  const isPastDate = (date: Date) => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    return date < today
  }

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Monthly Calendar View</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="text-gray-500">Loading availability...</div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <CardTitle>Monthly Calendar View</CardTitle>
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
              <Button onClick={() => setShowForm(true)} size="sm">
                <Plus className="h-4 w-4 mr-2" />
                Add Availability
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Days of week header */}
            <div className="grid grid-cols-7 gap-1 mb-2">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
                <div key={day} className="p-2 text-center text-sm font-medium text-gray-500">
                  {day}
                </div>
              ))}
            </div>

            {/* Calendar grid */}
            <div className="grid grid-cols-7 gap-1">
              {calendarDays.map((date, index) => {
                if (!date) {
                  return <div key={index} className="h-24 p-1"></div>
                }

                const availability = getAvailabilityForDate(date)
                const hasAvailability = availability.length > 0
                const isPast = isPastDate(date)
                const isCurrentDay = isToday(date)

                return (
                  <div
                    key={date.toISOString()}
                    className={`h-24 p-1 border rounded-lg cursor-pointer transition-colors ${
                      isCurrentDay 
                        ? 'border-blue-500 bg-blue-50' 
                        : isPast 
                          ? 'border-gray-200 bg-gray-50' 
                          : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                    }`}
                    onClick={() => editable && !isPast && handleDateClick(date)}
                  >
                    <div className="flex flex-col h-full">
                      <div className="flex items-center justify-between mb-1">
                        <span className={`text-sm font-medium ${
                          isCurrentDay 
                            ? 'text-blue-600' 
                            : isPast 
                              ? 'text-gray-400' 
                              : 'text-gray-900'
                        }`}>
                          {date.getDate()}
                        </span>
                        {hasAvailability && (
                          <Badge 
                            variant={isPast ? "secondary" : "default"} 
                            className="text-xs h-4 px-1"
                          >
                            {availability.length}
                          </Badge>
                        )}
                      </div>
                      
                      <div className="flex-1 space-y-1 overflow-hidden">
                        {availability.slice(0, 2).map((slot) => (
                          <div
                            key={slot.id}
                            className={`text-xs p-1 rounded border ${
                              isPast 
                                ? 'bg-gray-100 border-gray-200 text-gray-500' 
                                : 'bg-green-100 border-green-200 text-green-700'
                            } cursor-pointer hover:bg-opacity-80`}
                            onClick={(e) => {
                              e.stopPropagation()
                              if (editable && !isPast) {
                                handleEdit(slot)
                              }
                            }}
                          >
                            <div className="truncate">
                              {formatTimeRange(slot.start_time, slot.end_time)}
                            </div>
                          </div>
                        ))}
                        {availability.length > 2 && (
                          <div className="text-xs text-gray-500 text-center">
                            +{availability.length - 2} more
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Legend */}
            <div className="flex items-center gap-4 text-sm text-gray-600 pt-4 border-t">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-blue-100 border border-blue-500 rounded"></div>
                <span>Today</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-green-100 border border-green-200 rounded"></div>
                <span>Available</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-gray-100 border border-gray-200 rounded"></div>
                <span>Past/Unavailable</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {showForm && (
        <AvailabilityFormDialog
          open={showForm}
          onClose={handleCloseForm}
          slot={editingSlot}
          ptId={ptId}
          preselectedDay={selectedDate?.getDay() || undefined}
        />
      )}

      {showQuickAdd && selectedDate && (
        <QuickAddSlots
          open={showQuickAdd}
          onClose={() => setShowQuickAdd(false)}
          ptId={ptId}
          preselectedDay={selectedDate.getDay()}
        />
      )}
    </>
  )
}