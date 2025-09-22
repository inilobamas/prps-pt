'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ChevronLeft, ChevronRight, Calendar, Clock } from 'lucide-react'
import { useAvailability } from '@/hooks/use-availability'
import { useBookingsByPT } from '@/hooks/use-bookings'
import { cn } from '@/lib/utils'

interface BookingCalendarProps {
  ptId: string
  selectedDate?: Date
  selectedTime?: string
  onDateSelect: (date: Date) => void
  onTimeSelect: (time: string) => void
  className?: string
}

export function BookingCalendar({
  ptId,
  selectedDate,
  selectedTime,
  onDateSelect,
  onTimeSelect,
  className
}: BookingCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date())
  
  const { data: availabilitySlots = [] } = useAvailability(ptId)
  const { data: bookingsResponse } = useBookingsByPT(ptId)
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

  const getAvailabilityForDate = (date: Date) => {
    const dayOfWeek = date.getDay()
    return availabilitySlots.filter(
      slot => slot.day_of_week === dayOfWeek && slot.is_available
    )
  }

  const getBookingsForDate = (date: Date) => {
    const dateStr = date.toISOString().split('T')[0]
    return bookings.filter(booking => {
      const bookingDate = new Date(booking.start_time).toISOString().split('T')[0]
      return bookingDate === dateStr && booking.status !== 'canceled'
    })
  }

  const getAvailableTimeSlotsForDate = (date: Date) => {
    const availability = getAvailabilityForDate(date)
    const existingBookings = getBookingsForDate(date)
    
    const timeSlots = []
    
    for (const slot of availability) {
      const startHour = parseInt(slot.start_time.split(':')[0])
      const startMinute = parseInt(slot.start_time.split(':')[1])
      const endHour = parseInt(slot.end_time.split(':')[0])
      const endMinute = parseInt(slot.end_time.split(':')[1])
      
      const startTime = startHour * 60 + startMinute
      const endTime = endHour * 60 + endMinute
      
      // Generate 1-hour slots
      for (let time = startTime; time < endTime; time += 60) {
        const hours = Math.floor(time / 60)
        const minutes = time % 60
        const timeString = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`
        
        // Check if this slot is already booked
        const isBooked = existingBookings.some(booking => {
          const bookingStartTime = new Date(booking.start_time)
          const bookingHour = bookingStartTime.getHours()
          const bookingMinute = bookingStartTime.getMinutes()
          const bookingTimeMinutes = bookingHour * 60 + bookingMinute
          
          // Check if the slot overlaps with existing booking
          return time >= bookingTimeMinutes && time < bookingTimeMinutes + 60
        })
        
        if (!isBooked) {
          timeSlots.push(timeString)
        }
      }
    }
    
    return timeSlots.sort()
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

  const isDateSelectable = (date: Date) => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    return date >= today && getAvailabilityForDate(date).length > 0
  }

  const getDayStatusInfo = (date: Date) => {
    const availability = getAvailabilityForDate(date)
    const bookings = getBookingsForDate(date)
    const availableSlots = getAvailableTimeSlotsForDate(date)
    
    if (availability.length === 0) {
      return { status: 'unavailable', count: 0, color: 'bg-muted text-muted-foreground' }
    }
    
    if (availableSlots.length === 0) {
      return { status: 'fully-booked', count: bookings.length, color: 'bg-destructive/10 text-destructive dark:bg-destructive/20' }
    }
    
    return { 
      status: 'available', 
      count: availableSlots.length, 
      color: 'bg-green-100 text-green-700 hover:bg-green-200 dark:bg-green-900/30 dark:text-green-400 dark:hover:bg-green-900/50' 
    }
  }

  const days = getDaysInMonth(currentDate)
  const availableTimeSlots = selectedDate ? getAvailableTimeSlotsForDate(selectedDate) : []

  return (
    <div className={cn("space-y-4", className)}>
      {/* Calendar */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Select Date
            </CardTitle>
            <div className="flex items-center gap-2">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => navigateMonth('prev')}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="font-medium min-w-[120px] text-center">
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
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-7 gap-1 mb-4">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="text-center text-sm font-medium text-muted-foreground py-2">
                {day}
              </div>
            ))}
          </div>
          
          <div className="grid grid-cols-7 gap-1">
            {days.map((date, index) => {
              if (!date) {
                return <div key={index} className="h-12" />
              }
              
              const dayInfo = getDayStatusInfo(date)
              const isSelected = selectedDate && 
                date.toDateString() === selectedDate.toDateString()
              const isSelectable = isDateSelectable(date)
              
              return (
                <button
                  key={date.toISOString()}
                  onClick={() => isSelectable && onDateSelect(date)}
                  disabled={!isSelectable}
                  className={cn(
                    "h-12 rounded-lg text-sm font-medium transition-colors relative",
                    isSelected 
                      ? "bg-primary text-primary-foreground" 
                      : dayInfo.color,
                    isSelectable 
                      ? "cursor-pointer" 
                      : "cursor-not-allowed opacity-50"
                  )}
                >
                  <div className="flex flex-col items-center justify-center h-full">
                    <span>{date.getDate()}</span>
                    {dayInfo.status === 'available' && (
                      <span className="text-xs">{dayInfo.count}</span>
                    )}
                  </div>
                </button>
              )
            })}
          </div>
          
          <div className="flex justify-center gap-4 mt-4 text-xs text-muted-foreground">
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-green-100 dark:bg-green-900/30 rounded"></div>
              <span>Available</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-destructive/10 dark:bg-destructive/20 rounded"></div>
              <span>Fully Booked</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-muted rounded"></div>
              <span>Unavailable</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Time Slots */}
      {selectedDate && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Available Times - {selectedDate.toLocaleDateString('en-US', { 
                weekday: 'long', 
                month: 'long', 
                day: 'numeric' 
              })}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {availableTimeSlots.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No available time slots for this date
              </div>
            ) : (
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
                {availableTimeSlots.map((time) => (
                  <Button
                    key={time}
                    variant={selectedTime === time ? "default" : "outline"}
                    size="sm"
                    onClick={() => onTimeSelect(time)}
                    className="w-full"
                  >
                    {time}
                  </Button>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}