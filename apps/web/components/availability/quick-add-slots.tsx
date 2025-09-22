'use client'

import { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { useCreateAvailability } from '@/hooks/use-availability'
import { toast } from 'sonner'

interface QuickAddSlotsProps {
  open: boolean
  onClose: () => void
  ptId: string
  preselectedDay?: number | null
}

export function QuickAddSlots({ open, onClose, ptId, preselectedDay }: QuickAddSlotsProps) {
  const [formData, setFormData] = useState({
    start_time: '09:00',
    end_time: '17:00',
    slot_duration: 60, // minutes
    break_duration: 0, // minutes between slots
    selected_days: preselectedDay !== null ? [preselectedDay] : [] as number[],
  })

  const createMutation = useCreateAvailability()

  const daysOfWeek = [
    { value: 1, label: 'Monday' },
    { value: 2, label: 'Tuesday' },
    { value: 3, label: 'Wednesday' },
    { value: 4, label: 'Thursday' },
    { value: 5, label: 'Friday' },
    { value: 6, label: 'Saturday' },
    { value: 0, label: 'Sunday' },
  ]

  const generateTimeSlots = () => {
    const slots = []
    const startMinutes = timeToMinutes(formData.start_time)
    const endMinutes = timeToMinutes(formData.end_time)
    
    let current = startMinutes
    while (current + formData.slot_duration <= endMinutes) {
      const slotStart = minutesToTime(current)
      const slotEnd = minutesToTime(current + formData.slot_duration)
      slots.push({ start: slotStart, end: slotEnd })
      current += formData.slot_duration + formData.break_duration
    }
    
    return slots
  }

  const timeToMinutes = (time: string) => {
    const [hours, minutes] = time.split(':').map(Number)
    return hours * 60 + minutes
  }

  const minutesToTime = (minutes: number) => {
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`
  }

  const handleDayToggle = (dayValue: number, checked: boolean) => {
    if (checked) {
      setFormData(prev => ({
        ...prev,
        selected_days: [...prev.selected_days, dayValue]
      }))
    } else {
      setFormData(prev => ({
        ...prev,
        selected_days: prev.selected_days.filter(day => day !== dayValue)
      }))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (formData.selected_days.length === 0) {
      toast.error('Please select at least one day')
      return
    }

    const timeSlots = generateTimeSlots()
    if (timeSlots.length === 0) {
      toast.error('No valid time slots can be generated with these settings')
      return
    }

    try {
      const promises = []
      
      for (const day of formData.selected_days) {
        for (const slot of timeSlots) {
          promises.push(
            createMutation.mutateAsync({
              day_of_week: day,
              start_time: slot.start,
              end_time: slot.end,
              pt_id: ptId,
            })
          )
        }
      }

      await Promise.all(promises)
      
      const totalSlots = formData.selected_days.length * timeSlots.length
      toast.success(`Created ${totalSlots} availability slots successfully`)
      onClose()
    } catch (error) {
      toast.error('Failed to create availability slots')
    }
  }

  const previewSlots = generateTimeSlots()

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Quick Add Availability Slots</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Days Selection */}
          <div>
            <Label className="text-base font-medium">Select Days</Label>
            <div className="grid grid-cols-2 gap-2 mt-2">
              {daysOfWeek.map((day) => (
                <div key={day.value} className="flex items-center space-x-2">
                  <Checkbox
                    id={`day-${day.value}`}
                    checked={formData.selected_days.includes(day.value)}
                    onCheckedChange={(checked) => handleDayToggle(day.value, checked as boolean)}
                  />
                  <Label htmlFor={`day-${day.value}`} className="text-sm">
                    {day.label}
                  </Label>
                </div>
              ))}
            </div>
          </div>

          {/* Time Range */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="start_time">Start Time</Label>
              <Input
                id="start_time"
                type="time"
                value={formData.start_time}
                onChange={(e) => setFormData(prev => ({ ...prev, start_time: e.target.value }))}
                required
              />
            </div>
            <div>
              <Label htmlFor="end_time">End Time</Label>
              <Input
                id="end_time"
                type="time"
                value={formData.end_time}
                onChange={(e) => setFormData(prev => ({ ...prev, end_time: e.target.value }))}
                required
              />
            </div>
          </div>

          {/* Slot Settings */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="slot_duration">Slot Duration (minutes)</Label>
              <Select
                value={formData.slot_duration.toString()}
                onValueChange={(value) => setFormData(prev => ({ ...prev, slot_duration: parseInt(value) }))}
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
            <div>
              <Label htmlFor="break_duration">Break Between Slots (minutes)</Label>
              <Select
                value={formData.break_duration.toString()}
                onValueChange={(value) => setFormData(prev => ({ ...prev, break_duration: parseInt(value) }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="0">No break</SelectItem>
                  <SelectItem value="15">15 minutes</SelectItem>
                  <SelectItem value="30">30 minutes</SelectItem>
                  <SelectItem value="60">1 hour</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Preview */}
          {previewSlots.length > 0 && (
            <div className="border rounded-lg p-3 bg-gray-50">
              <Label className="text-sm font-medium">Preview (per day):</Label>
              <div className="mt-2 text-sm text-gray-600">
                <div className="flex flex-wrap gap-1">
                  {previewSlots.map((slot, index) => (
                    <span key={index} className="bg-white px-2 py-1 rounded text-xs">
                      {slot.start}-{slot.end}
                    </span>
                  ))}
                </div>
                <div className="mt-2 text-xs">
                  {previewSlots.length} slots per day × {formData.selected_days.length} days = {previewSlots.length * formData.selected_days.length} total slots
                </div>
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={formData.selected_days.length === 0 || previewSlots.length === 0 || createMutation.isPending}
            >
              {createMutation.isPending ? 'Creating...' : `Create ${previewSlots.length * formData.selected_days.length} Slots`}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}