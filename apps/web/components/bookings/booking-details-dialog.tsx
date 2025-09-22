'use client'

import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { 
  useUpdateBookingStatus,
  getBookingStatusColor, 
  formatBookingDateTime, 
  formatBookingDuration,
  canCancelBooking,
  canRescheduleBooking
} from '@/hooks/use-bookings'
import { toast } from 'sonner'
import { Calendar, Clock, User, FileText, MapPin } from 'lucide-react'
import type { Booking } from '@/types/api'

interface BookingDetailsDialogProps {
  open: boolean
  onClose: () => void
  booking: Booking
}

export function BookingDetailsDialog({ open, onClose, booking }: BookingDetailsDialogProps) {
  const updateStatusMutation = useUpdateBookingStatus(booking.id)

  const handleStatusUpdate = async (status: 'confirmed' | 'canceled' | 'rescheduled') => {
    try {
      await updateStatusMutation.mutateAsync({ status })
      toast.success(`Booking ${status} successfully`)
      onClose()
    } catch (error) {
      toast.error(`Failed to ${status} booking`)
    }
  }

  const handleConfirm = () => handleStatusUpdate('confirmed')
  const handleCancel = () => handleStatusUpdate('canceled')
  const handleReschedule = () => {
    // For now, just mark as rescheduled
    // In a real app, you'd open a reschedule dialog
    handleStatusUpdate('rescheduled')
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Booking Details</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Status */}
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-500">Status</span>
            <Badge className={getBookingStatusColor(booking.status)}>
              {booking.status}
            </Badge>
          </div>

          <Separator />

          {/* Date & Time */}
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <Calendar className="h-5 w-5 text-gray-500" />
              <div>
                <div className="font-medium">
                  {formatBookingDateTime(booking.start_time)}
                </div>
                <div className="text-sm text-gray-500">
                  Duration: {formatBookingDuration(booking.start_time, booking.end_time)}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Clock className="h-5 w-5 text-gray-500" />
              <div className="text-sm">
                <div>Start: {new Date(booking.start_time).toLocaleTimeString('en-US', { 
                  hour: 'numeric', 
                  minute: '2-digit',
                  hour12: true 
                })}</div>
                <div>End: {new Date(booking.end_time).toLocaleTimeString('en-US', { 
                  hour: 'numeric', 
                  minute: '2-digit',
                  hour12: true 
                })}</div>
              </div>
            </div>
          </div>

          <Separator />

          {/* Participants */}
          <div className="space-y-3">
            <h4 className="font-medium">Participants</h4>
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <User className="h-4 w-4 text-gray-500" />
                <div className="text-sm">
                  <div className="font-medium">Personal Trainer</div>
                  <div className="text-gray-500">ID: {booking.pt_id}</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <User className="h-4 w-4 text-gray-500" />
                <div className="text-sm">
                  <div className="font-medium">Client</div>
                  <div className="text-gray-500">ID: {booking.client_id}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Notes */}
          {booking.notes && (
            <>
              <Separator />
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-gray-500" />
                  <span className="font-medium text-sm">Notes</span>
                </div>
                <div className="text-sm text-gray-700 bg-gray-50 p-3 rounded-lg">
                  {booking.notes}
                </div>
              </div>
            </>
          )}

          {/* Booking Info */}
          <Separator />
          <div className="text-xs text-gray-500 space-y-1">
            <div>Created: {new Date(booking.created_at).toLocaleString()}</div>
            <div>Updated: {new Date(booking.updated_at).toLocaleString()}</div>
            <div>Booking ID: {booking.id}</div>
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-4">
            {booking.status === 'pending' && (
              <Button 
                onClick={handleConfirm}
                disabled={updateStatusMutation.isPending}
                className="flex-1"
              >
                Confirm
              </Button>
            )}
            
            {canRescheduleBooking(booking) && (
              <Button 
                variant="outline" 
                onClick={handleReschedule}
                disabled={updateStatusMutation.isPending}
                className="flex-1"
              >
                Reschedule
              </Button>
            )}
            
            {canCancelBooking(booking) && (
              <Button 
                variant="destructive" 
                onClick={handleCancel}
                disabled={updateStatusMutation.isPending}
                className="flex-1"
              >
                Cancel
              </Button>
            )}
          </div>

          <div className="flex justify-end">
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}