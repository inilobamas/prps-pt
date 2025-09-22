'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useBookingsByPT } from '@/hooks/use-bookings'
import { ChevronLeft, ChevronRight, Calendar, Plus } from 'lucide-react'
import { BookingFormDialog } from './booking-form-dialog'
import { BookingDetailsDialog } from './booking-details-dialog'
import type { Booking } from '@/types/api'
import { cn } from '@/lib/utils'

interface BookingsCalendarViewProps {
  ptId?: string
}

export function BookingsCalendarView({ ptId = 'pt-1' }: BookingsCalendarViewProps) {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null)
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)

  const { data: bookingsResponse, isLoading } = useBookingsByPT(ptId)
  const bookings = bookingsResponse?.data || []

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear()
    const month = date.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const daysInMonth = lastDay.getDate()
    const startingDayOfWeek = firstDay.getDay()

    const days = []
    
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null)
    }
    
    // Add all days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day))
    }
    
    return days
  }

  const getBookingsForDate = (date: Date) => {
    const dateStr = date.toISOString().split('T')[0]
    return bookings.filter(booking => {
      const bookingDate = new Date(booking.start_time).toISOString().split('T')[0]
      return bookingDate === dateStr
    })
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
    setShowCreateForm(true)
  }

  const handleBookingClick = (booking: Booking) => {
    setSelectedBooking(booking)
  }

  const handleCreateFormClose = () => {
    setShowCreateForm(false)
    setSelectedDate(null)
  }

  const days = getDaysInMonth(currentDate)
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Calendar View</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="text-muted-foreground">Loading calendar...</div>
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
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Calendar View
            </CardTitle>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => navigateMonth('prev')}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="font-medium min-w-[150px] text-center">
                  {formatMonthYear(currentDate)}
                </span>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => navigateMonth('next')}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
              <Button onClick={() => setShowCreateForm(true)} size="sm">
                <Plus className="h-4 w-4 mr-2" />
                New Booking
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Calendar Grid */}
          <div className="space-y-4">
            {/* Day headers */}
            <div className="grid grid-cols-7 gap-2">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                <div key={day} className="text-center text-sm font-medium text-muted-foreground py-2">
                  {day}
                </div>
              ))}
            </div>
            
            {/* Calendar days */}
            <div className="grid grid-cols-7 gap-2">
              {days.map((date, index) => {
                if (!date) {
                  return <div key={index} className="h-32" />
                }
                
                const dayBookings = getBookingsForDate(date)
                const isToday = date.toDateString() === today.toDateString()
                const isPast = date < today
                
                return (
                  <div
                    key={date.toISOString()}
                    className={cn(
                      "h-32 p-2 border rounded-lg cursor-pointer hover:bg-muted/50 transition-colors",
                      isToday && "bg-primary/10 border-primary/30 dark:bg-primary/20",
                      isPast && "bg-muted/30 text-muted-foreground"
                    )}
                    onClick={() => !isPast && handleDateClick(date)}
                  >
                    {/* Date number */}
                    <div className={cn(
                      "text-sm font-medium mb-1",
                      isToday && "text-primary font-bold"
                    )}>
                      {date.getDate()}
                    </div>
                    
                    {/* Bookings for this day */}
                    <div className="space-y-1 overflow-hidden">
                      {dayBookings.slice(0, 3).map((booking) => {
                        const startTime = new Date(booking.start_time)
                        const timeStr = startTime.toLocaleTimeString('en-US', { 
                          hour: 'numeric', 
                          minute: '2-digit',
                          hour12: true 
                        })
                        
                        return (
                          <div
                            key={booking.id}
                            onClick={(e) => {
                              e.stopPropagation()
                              handleBookingClick(booking)
                            }}
                            className={cn(
                              "text-xs p-1 rounded cursor-pointer truncate",
                              booking.status === 'confirmed' && "bg-green-100 text-green-800 hover:bg-green-200 dark:bg-green-900/40 dark:text-green-300 dark:hover:bg-green-900/60",
                              booking.status === 'pending' && "bg-yellow-100 text-yellow-800 hover:bg-yellow-200 dark:bg-yellow-900/40 dark:text-yellow-300 dark:hover:bg-yellow-900/60",
                              booking.status === 'canceled' && "bg-red-100 text-red-800 hover:bg-red-200 dark:bg-red-900/40 dark:text-red-300 dark:hover:bg-red-900/60",
                              booking.status === 'rescheduled' && "bg-muted text-muted-foreground hover:bg-muted/80"
                            )}
                            title={`${timeStr} - Client: ${booking.client_id}`}
                          >
                            <div className="font-medium">{timeStr}</div>
                            <div className="truncate">Client: {booking.client_id}</div>
                          </div>
                        )
                      })}
                      
                      {/* Show overflow indicator */}
                      {dayBookings.length > 3 && (
                        <div className="text-xs text-muted-foreground text-center py-1">
                          +{dayBookings.length - 3} more
                        </div>
                      )}
                      
                      {/* Empty state for clickable area */}
                      {dayBookings.length === 0 && !isPast && (
                        <div className="text-xs text-muted-foreground text-center py-2 border-2 border-dashed border-muted rounded">
                          Click to add booking
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
          
          {/* Legend */}
          <div className="flex justify-center gap-6 mt-6 text-xs text-muted-foreground">
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-green-100 dark:bg-green-900/40 rounded"></div>
              <span>Confirmed</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-yellow-100 dark:bg-yellow-900/40 rounded"></div>
              <span>Pending</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-red-100 dark:bg-red-900/40 rounded"></div>
              <span>Canceled</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-muted rounded"></div>
              <span>Rescheduled</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Create booking dialog */}
      {showCreateForm && (
        <BookingFormDialog
          open={showCreateForm}
          onClose={handleCreateFormClose}
          ptId={ptId}
          preselectedDate={selectedDate ? selectedDate.toISOString().split('T')[0] : undefined}
        />
      )}

      {/* Booking details dialog */}
      {selectedBooking && (
        <BookingDetailsDialog
          open={!!selectedBooking}
          onClose={() => setSelectedBooking(null)}
          booking={selectedBooking}
        />
      )}
    </>
  )
}