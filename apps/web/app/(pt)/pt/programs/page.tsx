"use client"

import { useState } from "react"
import { AppLayout } from "@/components/layout/app-layout"
import { usePrograms, useDuplicateProgram } from "@/hooks/use-programs"
import { DeleteProgramDialog } from "@/components/programs/delete-program-dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Plus, Search, FileText, Users, Calendar, Edit, Copy, Trash2 } from "lucide-react"
import Link from "next/link"
import { useToast } from "@/stores/ui"

export default function ProgramsPage() {
  const [search, setSearch] = useState("")
  const duplicateProgramMutation = useDuplicateProgram()
  const { success, error } = useToast()
  
  const { data: templatesData, isLoading: templatesLoading } = usePrograms({ 
    isTemplate: true,
    authorId: "pt-1" // Mock PT ID
  })
  
  const { data: assignedData, isLoading: assignedLoading } = usePrograms({ 
    isTemplate: true,
    authorId: "pt-1" // Mock PT ID
  })

  const templates = templatesData?.data || []
  const assignedPrograms = assignedData?.data || []

  const handleDuplicate = async (programId: string, programName: string) => {
    try {
      await duplicateProgramMutation.mutateAsync(programId)
      success(`Program "${programName}" duplicated successfully`)
    } catch (err) {
      error("Failed to duplicate program")
    }
  }

  const filteredTemplates = templates.filter(program =>
    program.name.toLowerCase().includes(search.toLowerCase()) ||
    program.description?.toLowerCase().includes(search.toLowerCase())
  )

  const filteredAssigned = assignedPrograms.filter(program =>
    program.name.toLowerCase().includes(search.toLowerCase()) ||
    program.description?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <AppLayout>
      <div className="container mx-auto p-6">
        <div className="space-y-6">
          {/* Header */}
          <div className="flex flex-col space-y-4 md:flex-row md:items-center md:justify-between md:space-y-0">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Programs</h1>
              <p className="text-muted-foreground">
                Create and manage workout programs for your clients
              </p>
            </div>
            <Button asChild>
              <Link href="/pt/programs/create">
                <Plus className="w-4 h-4 mr-2" />
                Create Program
              </Link>
            </Button>
          </div>

          {/* Stats */}
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Program Templates</CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{templates.length}</div>
                <p className="text-xs text-muted-foreground">
                  Reusable templates
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Assignments</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{assignedPrograms.length}</div>
                <p className="text-xs text-muted-foreground">
                  Programs in use
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">This Week</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">3</div>
                <p className="text-xs text-muted-foreground">
                  New assignments
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Search */}
          <div className="flex items-center space-x-2">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search programs..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-8"
              />
            </div>
          </div>

          {/* Content */}
          <Tabs defaultValue="templates" className="space-y-6">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="templates">
                <FileText className="w-4 h-4 mr-2" />
                Templates ({templates.length})
              </TabsTrigger>
              <TabsTrigger value="assigned">
                <Users className="w-4 h-4 mr-2" />
                Assigned ({assignedPrograms.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="templates" className="space-y-4">
              {templatesLoading ? (
                <div className="flex items-center justify-center py-8">
                  <div className="text-sm text-muted-foreground">Loading templates...</div>
                </div>
              ) : filteredTemplates.length === 0 ? (
                <Card>
                  <CardHeader>
                    <CardTitle>No templates found</CardTitle>
                    <CardDescription>
                      {search ? "No templates match your search criteria" : "Create your first program template"}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button asChild>
                      <Link href="/pt/programs/create">
                        <Plus className="w-4 h-4 mr-2" />
                        Create First Template
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                  {filteredTemplates.map((program) => (
                    <Card key={program.id} className="group hover:shadow-lg transition-all duration-200 border-muted hover:border-primary/20">
                      <CardHeader className="pb-3">
                        <div className="space-y-3">
                          <div className="flex items-start justify-between">
                            <CardTitle className="text-lg font-semibold line-clamp-1 group-hover:text-primary transition-colors">
                              {program.name}
                            </CardTitle>
                          </div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <Badge variant="secondary" className="text-xs">
                              <FileText className="w-3 h-3 mr-1" />
                              Template
                            </Badge>
                            <Badge variant="outline" className="text-xs">
                              {program.exercises.length} exercises
                            </Badge>
                          </div>
                        </div>
                      </CardHeader>
                      
                      <CardContent className="space-y-4 pt-0">
                        {program.description && (
                          <p className="text-sm text-muted-foreground line-clamp-3 leading-relaxed">
                            {program.description}
                          </p>
                        )}
                        
                        <div className="space-y-3">
                          <div className="flex items-center justify-between text-xs text-muted-foreground">
                            <span>Created {new Date(program.created_at).toLocaleDateString()}</span>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            <Button size="sm" variant="outline" className="flex-1 h-8" asChild>
                              <Link href={`/pt/programs/${program.id}/edit`}>
                                <Edit className="w-3 h-3 mr-1" />
                                Edit
                              </Link>
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline" 
                              className="flex-1 h-8"
                              onClick={() => handleDuplicate(program.id, program.name)}
                              disabled={duplicateProgramMutation.isPending}
                            >
                              <Copy className="w-3 h-3 mr-1" />
                              Copy
                            </Button>
                            <DeleteProgramDialog program={program}>
                              <Button size="sm" variant="outline" className="h-8 px-2">
                                <Trash2 className="w-3 h-3" />
                              </Button>
                            </DeleteProgramDialog>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="assigned" className="space-y-4">
              {assignedLoading ? (
                <div className="flex items-center justify-center py-8">
                  <div className="text-sm text-muted-foreground">Loading assigned programs...</div>
                </div>
              ) : filteredAssigned.length === 0 ? (
                <Card>
                  <CardHeader>
                    <CardTitle>No assigned programs</CardTitle>
                    <CardDescription>
                      Programs assigned to clients will appear here
                    </CardDescription>
                  </CardHeader>
                </Card>
              ) : (
                <div className="space-y-4">
                  {filteredAssigned.map((program) => {
                    // Map program to client info
                    const getClientInfo = (programId: string) => {
                      switch(programId) {
                        case '1': return { name: 'Bamas Angkasa', progress: 95, remaining: '2 weeks remaining', status: 'excellent' }
                        case '2': return { name: 'Feriyal Susanto', progress: 88, remaining: '4 weeks remaining', status: 'good' }
                        case '3': return { name: 'Rizal Pratama', progress: 92, remaining: '8 weeks remaining', status: 'excellent' }
                        case '4': return { name: 'Arief', progress: 10, remaining: '12 weeks remaining', status: 'needs-attention' }
                        default: return { name: 'Unknown Client', progress: 0, remaining: 'Not started', status: 'not-started' }
                      }
                    }
                    const clientInfo = getClientInfo(program.id)
                    
                    const getProgressColor = (progress: number) => {
                      if (progress >= 90) return 'text-green-600'
                      if (progress >= 70) return 'text-blue-600'
                      if (progress >= 50) return 'text-yellow-600'
                      return 'text-red-600'
                    }
                    
                    return (
                      <Card key={program.id} className="hover:shadow-md transition-shadow">
                        <CardContent className="p-6">
                          <div className="flex items-start justify-between">
                            <div className="space-y-3 flex-1">
                              <div className="space-y-2">
                                <h3 className="font-semibold text-lg">{program.name}</h3>
                                <div className="flex items-center gap-3 flex-wrap">
                                  <Badge variant="default" className="text-xs">
                                    <Users className="w-3 h-3 mr-1" />
                                    Active
                                  </Badge>
                                  <span className="text-sm text-muted-foreground">
                                    <span className="font-medium">Client:</span> {clientInfo.name}
                                  </span>
                                  <Badge variant="outline" className="text-xs">
                                    {program.exercises.length} exercises
                                  </Badge>
                                </div>
                              </div>
                              {program.description && (
                                <p className="text-sm text-muted-foreground leading-relaxed max-w-2xl">
                                  {program.description}
                                </p>
                              )}
                            </div>
                            <div className="text-right space-y-2 ml-6">
                              <div className="space-y-1">
                                <div className={`text-sm font-semibold ${getProgressColor(clientInfo.progress)}`}>
                                  {clientInfo.progress}% Adherence
                                </div>
                                <div className="w-24 bg-muted rounded-full h-2">
                                  <div 
                                    className={`h-2 rounded-full transition-all ${
                                      clientInfo.progress >= 90 ? 'bg-green-500' :
                                      clientInfo.progress >= 70 ? 'bg-blue-500' :
                                      clientInfo.progress >= 50 ? 'bg-yellow-500' :
                                      'bg-red-500'
                                    }`}
                                    style={{ width: `${Math.min(clientInfo.progress, 100)}%` }}
                                  />
                                </div>
                              </div>
                              <div className="text-xs text-muted-foreground">
                                {clientInfo.remaining}
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    )
                  })}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </AppLayout>
  )
}