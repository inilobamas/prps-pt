'use client'

import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { useCreateAvailability, useUpdateAvailability, useDeleteAvailability } from '@/hooks/use-availability'
import { toast } from 'sonner'
import type { AvailabilitySlot } from '@/types/api'

interface AvailabilityFormDialogProps {
  open: boolean
  onClose: () => void
  slot?: AvailabilitySlot | null
  ptId: string
  preselectedDay?: number | null
}

export function AvailabilityFormDialog({ open, onClose, slot, ptId, preselectedDay }: AvailabilityFormDialogProps) {
  const [formData, setFormData] = useState({
    day_of_week: 1,
    start_time: '09:00',
    end_time: '17:00',
    is_available: true,
  })

  const createMutation = useCreateAvailability()
  const updateMutation = useUpdateAvailability(slot?.id || '')
  const deleteMutation = useDeleteAvailability()

  const isEditing = !!slot

  useEffect(() => {
    if (slot) {
      setFormData({
        day_of_week: slot.day_of_week,
        start_time: slot.start_time,
        end_time: slot.end_time,
        is_available: slot.is_available,
      })
    } else {
      setFormData({
        day_of_week: preselectedDay !== null ? preselectedDay : 1,
        start_time: '09:00',
        end_time: '17:00',
        is_available: true,
      })
    }
  }, [slot, preselectedDay])

  const daysOfWeek = [
    { value: 1, label: 'Monday' },
    { value: 2, label: 'Tuesday' },
    { value: 3, label: 'Wednesday' },
    { value: 4, label: 'Thursday' },
    { value: 5, label: 'Friday' },
    { value: 6, label: 'Saturday' },
    { value: 0, label: 'Sunday' },
  ]

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      if (isEditing) {
        await updateMutation.mutateAsync({
          day_of_week: formData.day_of_week,
          start_time: formData.start_time,
          end_time: formData.end_time,
        })
        toast.success('Availability updated successfully')
      } else {
        await createMutation.mutateAsync({
          day_of_week: formData.day_of_week,
          start_time: formData.start_time,
          end_time: formData.end_time,
          pt_id: ptId,
        })
        toast.success('Availability slot created successfully')
      }
      onClose()
    } catch (error) {
      toast.error(isEditing ? 'Failed to update availability' : 'Failed to create availability slot')
    }
  }

  const handleDelete = async () => {
    if (!slot?.id) return

    try {
      await deleteMutation.mutateAsync(slot.id)
      toast.success('Availability slot deleted successfully')
      onClose()
    } catch (error) {
      toast.error('Failed to delete availability slot')
    }
  }

  const validateTimes = () => {
    return formData.start_time < formData.end_time
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? 'Edit Availability Slot' : 'Add Availability Slot'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="day_of_week">Day of Week</Label>
            <Select
              value={formData.day_of_week.toString()}
              onValueChange={(value) => setFormData(prev => ({ ...prev, day_of_week: parseInt(value) }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select day" />
              </SelectTrigger>
              <SelectContent>
                {daysOfWeek.map((day) => (
                  <SelectItem key={day.value} value={day.value.toString()}>
                    {day.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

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

          {!validateTimes() && (
            <div className="text-sm text-red-600">
              End time must be after start time
            </div>
          )}

          {isEditing && (
            <div className="flex items-center space-x-2">
              <Switch
                id="is_available"
                checked={formData.is_available}
                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_available: checked }))}
              />
              <Label htmlFor="is_available">Available for booking</Label>
            </div>
          )}

          <div className="flex justify-between pt-4">
            <div>
              {isEditing && (
                <Button
                  type="button"
                  variant="destructive"
                  onClick={handleDelete}
                  disabled={deleteMutation.isPending}
                >
                  {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
                </Button>
              )}
            </div>
            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={!validateTimes() || createMutation.isPending || updateMutation.isPending}
              >
                {createMutation.isPending || updateMutation.isPending
                  ? 'Saving...'
                  : isEditing
                  ? 'Update'
                  : 'Create'
                }
              </Button>
            </div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}