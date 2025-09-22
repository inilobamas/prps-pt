"use client"

import { useState, useEffect } from "react"
import { useRouter, useParams } from "next/navigation"
import { useForm, useFieldArray } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { useProgram, useUpdateProgram } from "@/hooks/use-programs"
import { CreateProgramRequest } from "@/types/api"
import { AppLayout } from "@/components/layout/app-layout"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { ArrowLeft, Plus, Minus, Save, Eye, GripVertical } from "lucide-react"
import Link from "next/link"
import { useToast } from "@/stores/ui"

const exerciseSchema = z.object({
  name: z.string().min(1, "Exercise name is required"),
  sets: z.number().min(1).optional(),
  reps: z.number().min(1).optional(),
  load: z.number().min(0).optional(),
  rest_seconds: z.number().min(0).optional(),
  notes: z.string().optional(),
})

const programSchema = z.object({
  name: z.string().min(2, "Program name must be at least 2 characters"),
  description: z.string().optional(),
  is_template: z.boolean(),
  exercises: z.array(exerciseSchema).min(1, "At least one exercise is required"),
})

type ProgramFormData = z.infer<typeof programSchema>

export default function EditProgramPage() {
  const router = useRouter()
  const params = useParams()
  const programId = params.id as string
  
  const { data: programData, isLoading } = useProgram(programId)
  const updateProgramMutation = useUpdateProgram()
  const { success, error } = useToast()

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<ProgramFormData>({
    resolver: zodResolver(programSchema),
    defaultValues: {
      name: "",
      description: "",
      is_template: true,
      exercises: [
        {
          name: "",
          sets: undefined,
          reps: undefined,
          load: undefined,
          rest_seconds: undefined,
          notes: "",
        },
      ],
    },
  })

  const { fields, append, remove, move } = useFieldArray({
    control,
    name: "exercises",
  })

  // Load program data when it's available
  useEffect(() => {
    if (programData?.data) {
      const program = programData.data
      reset({
        name: program.name,
        description: program.description || "",
        is_template: program.is_template,
        exercises: program.exercises.map(exercise => ({
          name: exercise.name,
          sets: exercise.sets,
          reps: exercise.reps,
          load: exercise.load,
          rest_seconds: exercise.rest_seconds,
          notes: exercise.notes || "",
        })),
      })
    }
  }, [programData, reset])

  const isTemplate = watch("is_template")
  const exercises = watch("exercises")

  const addExercise = () => {
    append({
      name: "",
      sets: undefined,
      reps: undefined,
      load: undefined,
      rest_seconds: undefined,
      notes: "",
    })
  }

  const onSubmit = async (data: ProgramFormData) => {
    try {
      // Filter out empty exercises and convert data
      const validExercises = data.exercises
        .filter(exercise => exercise.name.trim() !== "")
        .map((exercise, index) => ({
          ...exercise,
          order: index + 1,
          sets: exercise.sets || undefined,
          reps: exercise.reps || undefined,
          load: exercise.load || undefined,
          rest_seconds: exercise.rest_seconds || undefined,
          notes: exercise.notes || undefined,
        }))

      if (validExercises.length === 0) {
        error("Please add at least one exercise")
        return
      }

      const programData: CreateProgramRequest = {
        name: data.name,
        description: data.description || undefined,
        is_template: data.is_template,
        exercises: validExercises,
      }

      await updateProgramMutation.mutateAsync({ id: programId, data: programData })
      success(`Program "${data.name}" updated successfully`)
      router.push("/pt/programs")
    } catch (err) {
      error("Failed to update program")
    }
  }

  const formatRestTime = (seconds?: number) => {
    if (!seconds) return ""
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    if (minutes > 0) {
      return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`
    }
    return `${seconds}s`
  }

  if (isLoading) {
    return (
      <AppLayout>
        <div className="container mx-auto p-6 max-w-4xl">
          <div className="flex items-center justify-center py-8">
            <div className="text-sm text-muted-foreground">Loading program...</div>
          </div>
        </div>
      </AppLayout>
    )
  }

  if (!programData?.data) {
    return (
      <AppLayout>
        <div className="container mx-auto p-6 max-w-4xl">
          <div className="flex items-center justify-center py-8">
            <div className="text-center">
              <h2 className="text-lg font-semibold">Program not found</h2>
              <p className="text-sm text-muted-foreground mt-2">The program you're looking for doesn't exist.</p>
              <Button asChild className="mt-4">
                <Link href="/pt/programs">Back to Programs</Link>
              </Button>
            </div>
          </div>
        </div>
      </AppLayout>
    )
  }

  return (
    <AppLayout>
      <div className="container mx-auto p-6 max-w-4xl">
        <div className="space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button variant="ghost" size="icon" asChild>
                <Link href="/pt/programs">
                  <ArrowLeft className="w-4 h-4" />
                </Link>
              </Button>
              <div>
                <h1 className="text-3xl font-bold tracking-tight">Edit Program</h1>
                <p className="text-muted-foreground">
                  Modify your workout program
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Program Details */}
            <Card>
              <CardHeader>
                <CardTitle>Program Details</CardTitle>
                <CardDescription>
                  Basic information about your workout program
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Program Name *</Label>
                    <Input
                      id="name"
                      {...register("name")}
                      placeholder="e.g., Beginner Strength Training"
                    />
                    {errors.name && (
                      <p className="text-sm text-destructive">{errors.name.message}</p>
                    )}
                  </div>

                  <div className="flex items-center space-x-2">
                    <Switch
                      id="is_template"
                      checked={isTemplate}
                      onCheckedChange={(checked) => setValue("is_template", checked)}
                    />
                    <Label htmlFor="is_template">Save as template</Label>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    {...register("description")}
                    placeholder="Describe the program goals, target audience, and key features..."
                    rows={3}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Exercises */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <GripVertical className="h-5 w-5 text-muted-foreground" />
                      Exercises
                    </CardTitle>
                    <CardDescription>
                      Add exercises to your program in the desired order
                    </CardDescription>
                  </div>
                  <Badge variant="outline" className="bg-primary/10">
                    {exercises.filter(ex => ex.name.trim() !== "").length} exercises
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {fields.map((field, index) => (
                  <Card key={field.id} className="border-muted/50 bg-card/50 hover:border-primary/20 transition-colors">
                    <CardContent className="p-4">
                      <div className="flex items-start gap-4">
                        <div className="flex items-center gap-2 mt-8">
                          <GripVertical className="h-4 w-4 text-muted-foreground cursor-move hover:text-foreground transition-colors" />
                          <Badge variant="secondary" className="text-xs font-medium">
                            #{index + 1}
                          </Badge>
                        </div>

                        <div className="flex-1 space-y-4">
                          <div className="space-y-2">
                            <Label htmlFor={`exercises.${index}.name`}>Exercise Name *</Label>
                            <Input
                              {...register(`exercises.${index}.name`)}
                              placeholder="e.g., Bench Press"
                            />
                            {errors.exercises?.[index]?.name && (
                              <p className="text-sm text-destructive">
                                {errors.exercises[index]?.name?.message}
                              </p>
                            )}
                          </div>

                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div className="space-y-2">
                              <Label htmlFor={`exercises.${index}.sets`}>Sets</Label>
                              <Input
                                type="number"
                                min="1"
                                {...register(`exercises.${index}.sets`, { valueAsNumber: true })}
                                placeholder="3"
                              />
                            </div>

                            <div className="space-y-2">
                              <Label htmlFor={`exercises.${index}.reps`}>Reps</Label>
                              <Input
                                type="number"
                                min="1"
                                {...register(`exercises.${index}.reps`, { valueAsNumber: true })}
                                placeholder="8-12"
                              />
                            </div>

                            <div className="space-y-2">
                              <Label htmlFor={`exercises.${index}.load`}>Load (kg)</Label>
                              <Input
                                type="number"
                                min="0"
                                step="0.5"
                                {...register(`exercises.${index}.load`, { valueAsNumber: true })}
                                placeholder="60"
                              />
                            </div>

                            <div className="space-y-2">
                              <Label htmlFor={`exercises.${index}.rest_seconds`}>Rest (sec)</Label>
                              <Input
                                type="number"
                                min="0"
                                {...register(`exercises.${index}.rest_seconds`, { valueAsNumber: true })}
                                placeholder="120"
                              />
                            </div>
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor={`exercises.${index}.notes`}>Notes</Label>
                            <Textarea
                              {...register(`exercises.${index}.notes`)}
                              placeholder="Form cues, modifications, or additional instructions..."
                              rows={2}
                            />
                          </div>
                        </div>

                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => remove(index)}
                          disabled={fields.length === 1}
                          className="mt-8"
                        >
                          <Minus className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}

                <Button
                  type="button"
                  variant="outline"
                  onClick={addExercise}
                  className="w-full h-12 border-dashed border-2 hover:border-primary/50 hover:bg-primary/5 transition-all"
                >
                  <Plus className="h-5 w-5 mr-2" />
                  Add Another Exercise
                </Button>

                {errors.exercises && (
                  <p className="text-sm text-destructive">{errors.exercises.message}</p>
                )}
              </CardContent>
            </Card>

            {/* Preview */}
            {exercises.some(ex => ex.name.trim() !== "") && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Eye className="h-5 w-5" />
                    Preview
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h3 className="font-semibold text-lg">{watch("name") || "Untitled Program"}</h3>
                    {watch("description") && (
                      <p className="text-sm text-muted-foreground mt-1">{watch("description")}</p>
                    )}
                    <div className="flex items-center gap-2 mt-2">
                      <Badge variant={isTemplate ? "default" : "secondary"}>
                        {isTemplate ? "Template" : "Program"}
                      </Badge>
                      <Badge variant="outline">
                        {exercises.filter(ex => ex.name.trim() !== "").length} exercises
                      </Badge>
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-3">
                    {exercises
                      .filter(ex => ex.name.trim() !== "")
                      .map((exercise, index) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                          <div>
                            <p className="font-medium">{exercise.name}</p>
                            {exercise.notes && (
                              <p className="text-sm text-muted-foreground">{exercise.notes}</p>
                            )}
                          </div>
                          <div className="text-right text-sm">
                            {exercise.sets && exercise.reps && (
                              <p>{exercise.sets} × {exercise.reps}</p>
                            )}
                            {exercise.load && (
                              <p className="text-muted-foreground">{exercise.load} kg</p>
                            )}
                            {exercise.rest_seconds && (
                              <p className="text-muted-foreground">Rest: {formatRestTime(exercise.rest_seconds)}</p>
                            )}
                          </div>
                        </div>
                      ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Actions */}
            <div className="flex items-center justify-end space-x-4 pt-4 border-t">
              <Button type="button" variant="outline" asChild>
                <Link href="/pt/programs">Cancel</Link>
              </Button>
              <Button 
                type="submit" 
                disabled={updateProgramMutation.isPending}
              >
                <Save className="h-4 w-4 mr-2" />
                {updateProgramMutation.isPending ? "Updating..." : "Update Program"}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </AppLayout>
  )
}