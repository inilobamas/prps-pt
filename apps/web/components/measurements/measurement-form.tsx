"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { useCreateMeasurement } from "@/hooks/use-measurements"
import { CreateMeasurementRequest } from "@/types/api"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Plus, Weight, Activity, Heart, Ruler } from "lucide-react"
import { useToast } from "@/stores/ui"

const measurementCategories = {
  Body: {
    icon: Weight,
    color: "bg-blue-100 text-blue-800",
    types: [
      { name: "Weight", unit: "kg", step: 0.1 },
      { name: "Body Fat %", unit: "%", step: 0.1 },
      { name: "Muscle Mass", unit: "kg", step: 0.1 },
      { name: "BMI", unit: "kg/m²", step: 0.1 },
      { name: "Waist", unit: "cm", step: 0.5 },
      { name: "Chest", unit: "cm", step: 0.5 },
      { name: "Arms", unit: "cm", step: 0.5 },
      { name: "Thighs", unit: "cm", step: 0.5 },
    ]
  },
  Strength: {
    icon: Activity,
    color: "bg-green-100 text-green-800",
    types: [
      { name: "Bench Press 1RM", unit: "kg", step: 2.5 },
      { name: "Squat 1RM", unit: "kg", step: 2.5 },
      { name: "Deadlift 1RM", unit: "kg", step: 2.5 },
      { name: "Overhead Press 1RM", unit: "kg", step: 2.5 },
      { name: "Pull-ups Max", unit: "reps", step: 1 },
      { name: "Push-ups Max", unit: "reps", step: 1 },
      { name: "Plank Hold", unit: "seconds", step: 1 },
    ]
  },
  Endurance: {
    icon: Heart,
    color: "bg-red-100 text-red-800",
    types: [
      { name: "5K Run Time", unit: "minutes", step: 0.1 },
      { name: "10K Run Time", unit: "minutes", step: 0.1 },
      { name: "Resting Heart Rate", unit: "bpm", step: 1 },
      { name: "Max Heart Rate", unit: "bpm", step: 1 },
      { name: "VO2 Max", unit: "ml/kg/min", step: 0.1 },
      { name: "Mile Time", unit: "minutes", step: 0.1 },
    ]
  },
  Custom: {
    icon: Ruler,
    color: "bg-purple-100 text-purple-800",
    types: []
  }
}

const measurementSchema = z.object({
  category: z.enum(['Body', 'Strength', 'Endurance', 'Custom']),
  type: z.string().min(1, "Please select or enter a measurement type"),
  value: z.number().min(0, "Value must be positive"),
  unit: z.string().min(1, "Unit is required"),
  notes: z.string().optional(),
  measured_at: z.string().optional(),
})

type MeasurementFormData = z.infer<typeof measurementSchema>

interface MeasurementFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  clientId: string
  clientName: string
}

export function MeasurementForm({ open, onOpenChange, clientId, clientName }: MeasurementFormProps) {
  const [selectedCategory, setSelectedCategory] = useState<keyof typeof measurementCategories>('Body')
  const [customType, setCustomType] = useState("")
  const [customUnit, setCustomUnit] = useState("")
  
  const createMeasurementMutation = useCreateMeasurement()
  const { success, error } = useToast()

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<MeasurementFormData>({
    resolver: zodResolver(measurementSchema),
    defaultValues: {
      category: 'Body',
      measured_at: new Date().toISOString().split('T')[0],
    },
  })

  const category = watch('category')
  const selectedType = watch('type')
  const value = watch('value')

  const currentCategory = measurementCategories[selectedCategory]
  const currentTypeData = currentCategory.types.find(t => t.name === selectedType)

  const handleCategoryChange = (newCategory: keyof typeof measurementCategories) => {
    setSelectedCategory(newCategory)
    setValue('category', newCategory)
    setValue('type', '')
    setValue('unit', '')
    setCustomType("")
    setCustomUnit("")
  }

  const handleTypeSelect = (type: string) => {
    setValue('type', type)
    const typeData = currentCategory.types.find(t => t.name === type)
    if (typeData) {
      setValue('unit', typeData.unit)
    }
  }

  const onSubmit = async (data: MeasurementFormData) => {
    try {
      const requestData: CreateMeasurementRequest = {
        category: data.category,
        type: data.category === 'Custom' ? customType : data.type,
        value: data.value,
        unit: data.category === 'Custom' ? customUnit : data.unit,
        notes: data.notes || undefined,
        measured_at: data.measured_at || undefined,
      }

      await createMeasurementMutation.mutateAsync({
        clientId,
        data: requestData,
      })
      
      success(`Measurement added for ${clientName}`)
      reset()
      setCustomType("")
      setCustomUnit("")
      onOpenChange(false)
    } catch (err) {
      error("Failed to add measurement")
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5" />
            Add Measurement for {clientName}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Category Selection */}
          <div className="space-y-3">
            <Label className="text-base font-semibold">Category</Label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {Object.entries(measurementCategories).map(([key, category]) => {
                const IconComponent = category.icon
                const isSelected = selectedCategory === key
                
                return (
                  <Card 
                    key={key}
                    className={`cursor-pointer transition-all ${
                      isSelected ? 'ring-2 ring-primary shadow-md' : 'hover:shadow-sm'
                    }`}
                    onClick={() => handleCategoryChange(key as keyof typeof measurementCategories)}
                  >
                    <CardContent className="p-4 text-center">
                      <IconComponent className="h-8 w-8 mx-auto mb-2 text-primary" />
                      <p className="font-medium text-sm">{key}</p>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </div>

          {/* Type Selection */}
          <div className="space-y-3">
            <Label className="text-base font-semibold">Measurement Type</Label>
            
            {selectedCategory === 'Custom' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="customType">Custom Type</Label>
                  <Input
                    id="customType"
                    value={customType}
                    onChange={(e) => {
                      setCustomType(e.target.value)
                      setValue('type', e.target.value)
                    }}
                    placeholder="e.g., Flexibility Score"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="customUnit">Unit</Label>
                  <Input
                    id="customUnit"
                    value={customUnit}
                    onChange={(e) => {
                      setCustomUnit(e.target.value)
                      setValue('unit', e.target.value)
                    }}
                    placeholder="e.g., points, cm, etc."
                  />
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {currentCategory.types.map((type) => (
                  <Card
                    key={type.name}
                    className={`cursor-pointer transition-all ${
                      selectedType === type.name ? 'ring-2 ring-primary bg-primary/5' : 'hover:shadow-sm'
                    }`}
                    onClick={() => handleTypeSelect(type.name)}
                  >
                    <CardContent className="p-3">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-sm">{type.name}</span>
                        <Badge variant="outline" className="text-xs">
                          {type.unit}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* Value and Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="value">
                Value {currentTypeData && `(${currentTypeData.unit})`}
              </Label>
              <Input
                id="value"
                type="number"
                step={currentTypeData?.step || 0.1}
                min="0"
                {...register('value', { valueAsNumber: true })}
                placeholder="Enter measurement value"
              />
              {errors.value && (
                <p className="text-sm text-destructive">{errors.value.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="measured_at">Date Measured</Label>
              <Input
                id="measured_at"
                type="date"
                {...register('measured_at')}
                max={new Date().toISOString().split('T')[0]}
              />
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">Notes (Optional)</Label>
            <Textarea
              id="notes"
              {...register('notes')}
              placeholder="Add any notes about this measurement..."
              rows={3}
            />
          </div>

          {/* Preview */}
          {selectedType && value && (
            <Card className="bg-muted/50">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Badge className={currentCategory.color}>
                    {selectedCategory}
                  </Badge>
                  <span className="font-medium">
                    {selectedCategory === 'Custom' ? customType : selectedType}
                  </span>
                </div>
                <div className="text-2xl font-bold">
                  {value} {selectedCategory === 'Custom' ? customUnit : currentTypeData?.unit}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Actions */}
          <div className="flex items-center justify-end space-x-4 pt-4 border-t">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={createMeasurementMutation.isPending || !selectedType || !value}
            >
              {createMeasurementMutation.isPending ? "Adding..." : "Add Measurement"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}