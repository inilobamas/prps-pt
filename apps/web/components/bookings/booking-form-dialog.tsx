'use client'

import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { useCreateBooking } from '@/hooks/use-bookings'
import { useClients } from '@/hooks/use-clients'
import { useAvailability } from '@/hooks/use-availability'
import { toast } from 'sonner'
import { Calendar, Clock } from 'lucide-react'

interface BookingFormDialogProps {
  open: boolean
  onClose: () => void
  ptId: string
  clientId?: string
  preselectedDate?: string
  preselectedTime?: string
}

export function BookingFormDialog({ 
  open, 
  onClose, 
  ptId, 
  clientId,
  preselectedDate,
  preselectedTime 
}: BookingFormDialogProps) {
  const [formData, setFormData] = useState({
    client_id: clientId || '',
    date: preselectedDate || '',
    start_time: preselectedTime || '09:00',
    duration: 60, // minutes
    notes: '',
  })

  const createMutation = useCreateBooking()
  const { data: clientsResponse } = useClients(ptId)
  const { data: availabilitySlots = [] } = useAvailability(ptId)
  const clients = clientsResponse?.data || []

  useEffect(() => {
    if (clientId) {
      setFormData(prev => ({ ...prev, client_id: clientId }))
    }
    if (preselectedDate) {
      setFormData(prev => ({ ...prev, date: preselectedDate }))
    }
    if (preselectedTime) {
      setFormData(prev => ({ ...prev, start_time: preselectedTime }))
    }
  }, [clientId, preselectedDate, preselectedTime])

  const getAvailableTimeSlots = () => {
    if (!formData.date) return []
    
    const selectedDate = new Date(formData.date)
    const dayOfWeek = selectedDate.getDay()
    
    const daySlots = availabilitySlots.filter(
      slot => slot.day_of_week === dayOfWeek && slot.is_available
    )
    
    const timeSlots = []
    for (const slot of daySlots) {
      const startHour = parseInt(slot.start_time.split(':')[0])
      const startMinute = parseInt(slot.start_time.split(':')[1])
      const endHour = parseInt(slot.end_time.split(':')[0])
      const endMinute = parseInt(slot.end_time.split(':')[1])
      
      const startTime = startHour * 60 + startMinute
      const endTime = endHour * 60 + endMinute
      
      for (let time = startTime; time < endTime; time += 60) {
        const hours = Math.floor(time / 60)
        const minutes = time % 60
        const timeString = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`
        timeSlots.push(timeString)
      }
    }
    
    return timeSlots.sort()
  }

  const calculateEndTime = () => {
    if (!formData.start_time || !formData.duration) return ''
    
    const [hours, minutes] = formData.start_time.split(':').map(Number)
    const startMinutes = hours * 60 + minutes
    const endMinutes = startMinutes + formData.duration
    
    const endHours = Math.floor(endMinutes / 60)
    const endMins = endMinutes % 60
    
    return `${endHours.toString().padStart(2, '0')}:${endMins.toString().padStart(2, '0')}`
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.client_id || !formData.date || !formData.start_time) {
      toast.error('Please fill in all required fields')
      return
    }

    const startDateTime = new Date(`${formData.date}T${formData.start_time}:00`)
    const endDateTime = new Date(startDateTime.getTime() + formData.duration * 60000)

    try {
      await createMutation.mutateAsync({
        pt_id: ptId,
        client_id: formData.client_id,
        start_time: startDateTime.toISOString(),
        end_time: endDateTime.toISOString(),
        notes: formData.notes,
      })
      toast.success('Booking created successfully')
      onClose()
    } catch (error) {
      toast.error('Failed to create booking')
    }
  }

  const availableTimeSlots = getAvailableTimeSlots()
  const endTime = calculateEndTime()

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create New Booking</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="client_id">Client *</Label>
            <Select
              value={formData.client_id}
              onValueChange={(value) => setFormData(prev => ({ ...prev, client_id: value }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select client" />
              </SelectTrigger>
              <SelectContent>
                {clients.map((client) => (
                  <SelectItem key={client.id} value={client.id}>
                    {client.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="date">Date *</Label>
            <div className="relative">
              <Calendar className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                id="date"
                type="date"
                value={formData.date}
                onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
                className="pl-10"
                min={new Date().toISOString().split('T')[0]}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="start_time">Start Time *</Label>
              <Select
                value={formData.start_time}
                onValueChange={(value) => setFormData(prev => ({ ...prev, start_time: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select time" />
                </SelectTrigger>
                <SelectContent>
                  {availableTimeSlots.length === 0 ? (
                    <SelectItem value="" disabled>
                      No available times
                    </SelectItem>
                  ) : (
                    availableTimeSlots.map((time) => (
                      <SelectItem key={time} value={time}>
                        {time}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="duration">Duration (minutes)</Label>
              <Select
                value={formData.duration.toString()}
                onValueChange={(value) => setFormData(prev => ({ ...prev, duration: parseInt(value) }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="30">30 minutes</SelectItem>
                  <SelectItem value="60">1 hour</SelectItem>
                  <SelectItem value="90">1.5 hours</SelectItem>
                  <SelectItem value="120">2 hours</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {endTime && (
            <div className="text-sm text-gray-600 flex items-center gap-2">
              <Clock className="h-4 w-4" />
              <span>Session will end at {endTime}</span>
            </div>
          )}

          <div>
            <Label htmlFor="notes">Notes (optional)</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
              placeholder="Add any notes about this session..."
              rows={3}
            />
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={createMutation.isPending || !formData.client_id || !formData.date || !formData.start_time}
            >
              {createMutation.isPending ? 'Creating...' : 'Create Booking'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}