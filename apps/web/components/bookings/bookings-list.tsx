'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  useBookingsByPT, 
  getBookingStatusColor, 
  formatBookingDateTime, 
  formatBookingDuration,
  isBookingUpcoming,
  canCancelBooking,
  canRescheduleBooking
} from '@/hooks/use-bookings'
import { Plus, Calendar, Clock, User, MapPin, List } from 'lucide-react'
import { BookingFormDialog } from './booking-form-dialog'
import { BookingDetailsDialog } from './booking-details-dialog'
import { BookingsCalendarView } from './bookings-calendar-view'
import type { Booking } from '@/types/api'

interface BookingsListProps {
  ptId?: string
  viewMode?: 'pt' | 'client'
}

export function BookingsList({ ptId = 'pt-1', viewMode = 'pt' }: BookingsListProps) {
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null)
  const [activeTab, setActiveTab] = useState('upcoming')
  const [viewType, setViewType] = useState<'list' | 'calendar'>('list')
  
  const { data: bookingsResponse, isLoading } = useBookingsByPT(ptId)
  const bookings = bookingsResponse?.data || []

  const upcomingBookings = bookings.filter(booking => 
    isBookingUpcoming(booking.start_time) && 
    (booking.status === 'confirmed' || booking.status === 'pending')
  )

  const pastBookings = bookings.filter(booking => 
    !isBookingUpcoming(booking.start_time)
  )

  const canceledBookings = bookings.filter(booking => 
    booking.status === 'canceled' || booking.status === 'rescheduled'
  )

  const handleBookingClick = (booking: Booking) => {
    setSelectedBooking(booking)
  }

  const renderBookingCard = (booking: Booking) => (
    <Card 
      key={booking.id} 
      className="cursor-pointer hover:shadow-md transition-shadow"
      onClick={() => handleBookingClick(booking)}
    >
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-gray-500" />
            <span className="font-medium">
              {formatBookingDateTime(booking.start_time)}
            </span>
          </div>
          <Badge className={getBookingStatusColor(booking.status)}>
            {booking.status}
          </Badge>
        </div>

        <div className="space-y-2 text-sm text-gray-600">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4" />
            <span>
              Duration: {formatBookingDuration(booking.start_time, booking.end_time)}
            </span>
          </div>
          
          <div className="flex items-center gap-2">
            <User className="h-4 w-4" />
            <span>Client ID: {booking.client_id}</span>
          </div>

          {booking.notes && (
            <div className="flex items-start gap-2 mt-2">
              <MapPin className="h-4 w-4 mt-0.5" />
              <span className="text-xs">{booking.notes}</span>
            </div>
          )}
        </div>

        <div className="flex gap-2 mt-4">
          {canRescheduleBooking(booking) && (
            <Button variant="outline" size="sm" onClick={(e) => {
              e.stopPropagation()
              // Handle reschedule
            }}>
              Reschedule
            </Button>
          )}
          {canCancelBooking(booking) && (
            <Button variant="outline" size="sm" onClick={(e) => {
              e.stopPropagation()
              // Handle cancel
            }}>
              Cancel
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Bookings</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="text-gray-500">Loading bookings...</div>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (viewType === 'calendar') {
    return <BookingsCalendarView ptId={ptId} />
  }

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Bookings</CardTitle>
          <div className="flex items-center gap-2">
            <div className="flex rounded-lg border p-1">
              <Button
                variant={viewType === 'list' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewType('list')}
                className="h-8 px-3"
              >
                <List className="h-4 w-4 mr-1" />
                List
              </Button>
              <Button
                variant={viewType === 'calendar' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewType('calendar')}
                className="h-8 px-3"
              >
                <Calendar className="h-4 w-4 mr-1" />
                Calendar
              </Button>
            </div>
            <Button onClick={() => setShowCreateForm(true)} size="sm">
              <Plus className="h-4 w-4 mr-2" />
              New Booking
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="upcoming">
                Upcoming ({upcomingBookings.length})
              </TabsTrigger>
              <TabsTrigger value="past">
                Past ({pastBookings.length})
              </TabsTrigger>
              <TabsTrigger value="canceled">
                Canceled ({canceledBookings.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="upcoming" className="mt-4">
              {upcomingBookings.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  No upcoming bookings
                </div>
              ) : (
                <div className="space-y-4">
                  {upcomingBookings.map(renderBookingCard)}
                </div>
              )}
            </TabsContent>

            <TabsContent value="past" className="mt-4">
              {pastBookings.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  No past bookings
                </div>
              ) : (
                <div className="space-y-4">
                  {pastBookings.map(renderBookingCard)}
                </div>
              )}
            </TabsContent>

            <TabsContent value="canceled" className="mt-4">
              {canceledBookings.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  No canceled bookings
                </div>
              ) : (
                <div className="space-y-4">
                  {canceledBookings.map(renderBookingCard)}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {showCreateForm && (
        <BookingFormDialog
          open={showCreateForm}
          onClose={() => setShowCreateForm(false)}
          ptId={ptId}
        />
      )}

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