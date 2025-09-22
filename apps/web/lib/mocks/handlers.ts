import { http, HttpResponse } from 'msw'
import { 
  mockClients, 
  mockMeasurements, 
  mockNotes, 
  mockPrograms, 
  mockBookings, 
  mockPTProfiles, 
  mockAvailabilitySlots,
  mockAssignments,
  mockAdherenceRecords
} from '../mock-data'
import { Envelope, PaginationMeta } from '@/types/api'

const API_BASE = 'http://localhost:8080'

// Helper function to create paginated response
function createPaginatedResponse<T>(
  data: T[],
  page: number = 1,
  perPage: number = 10,
  msg: string = 'Success'
): Envelope<T[]> {
  const start = (page - 1) * perPage
  const end = start + perPage
  const items = data.slice(start, end)
  
  const meta: PaginationMeta = {
    current_count: items.length,
    current_page: page,
    per_page: perPage,
    total_pages: Math.ceil(data.length / perPage),
    total_items: data.length,
  }

  return {
    msg,
    data: items,
    meta: { pagination: meta },
  }
}

// Helper function to create single item response
function createResponse<T>(data: T, msg: string = 'Success'): Envelope<T> {
  return { msg, data }
}

export const handlers = [
  // Epic 1: Clients
  http.get(`${API_BASE}/clients`, ({ request }) => {
    const url = new URL(request.url)
    const page = parseInt(url.searchParams.get('page') || '1')
    const perPage = parseInt(url.searchParams.get('per_page') || '10')
    const search = url.searchParams.get('search')
    
    let filteredClients = mockClients
    if (search) {
      filteredClients = mockClients.filter(client => 
        client.name.toLowerCase().includes(search.toLowerCase()) ||
        client.email.toLowerCase().includes(search.toLowerCase())
      )
    }
    
    return HttpResponse.json(
      createPaginatedResponse(filteredClients, page, perPage, 'Clients retrieved successfully')
    )
  }),

  http.get(`${API_BASE}/clients/:id`, ({ params }) => {
    const client = mockClients.find(c => c.id === params.id)
    if (!client) {
      return HttpResponse.json(
        { code: 'CLIENT_NOT_FOUND', message: 'Client not found' },
        { status: 404 }
      )
    }
    return HttpResponse.json(createResponse(client, 'Client retrieved successfully'))
  }),

  http.post(`${API_BASE}/clients`, async ({ request }) => {
    const body = await request.json() as any
    const newClient = {
      id: Math.random().toString(36).substring(2, 9),
      ...body,
      pt_id: 'pt-1',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
    mockClients.push(newClient)
    return HttpResponse.json(createResponse(newClient, 'Client created successfully'), { status: 201 })
  }),

  http.put(`${API_BASE}/clients/:id`, async ({ params, request }) => {
    const body = await request.json() as any
    const clientIndex = mockClients.findIndex(c => c.id === params.id)
    if (clientIndex === -1) {
      return HttpResponse.json(
        { code: 'CLIENT_NOT_FOUND', message: 'Client not found' },
        { status: 404 }
      )
    }
    
    mockClients[clientIndex] = {
      ...mockClients[clientIndex],
      ...body,
      updated_at: new Date().toISOString(),
    }
    
    return HttpResponse.json(createResponse(mockClients[clientIndex], 'Client updated successfully'))
  }),

  http.delete(`${API_BASE}/clients/:id`, ({ params }) => {
    const clientIndex = mockClients.findIndex(c => c.id === params.id)
    if (clientIndex === -1) {
      return HttpResponse.json(
        { code: 'CLIENT_NOT_FOUND', message: 'Client not found' },
        { status: 404 }
      )
    }
    
    mockClients.splice(clientIndex, 1)
    return HttpResponse.json(createResponse(null, 'Client deleted successfully'))
  }),

  // Measurements
  http.get(`${API_BASE}/clients/:id/measurements`, ({ params, request }) => {
    const url = new URL(request.url)
    const page = parseInt(url.searchParams.get('page') || '1')
    const perPage = parseInt(url.searchParams.get('per_page') || '10')
    
    const clientMeasurements = mockMeasurements.filter(m => m.client_id === params.id)
    return HttpResponse.json(
      createPaginatedResponse(clientMeasurements, page, perPage, 'Measurements retrieved successfully')
    )
  }),

  http.post(`${API_BASE}/clients/:id/measurements`, async ({ params, request }) => {
    const body = await request.json() as any
    const newMeasurement = {
      id: Math.random().toString(36).substring(2, 9),
      client_id: params.id as string,
      ...body,
      measured_at: body.measured_at || new Date().toISOString(),
      created_at: new Date().toISOString(),
    }
    mockMeasurements.push(newMeasurement)
    return HttpResponse.json(createResponse(newMeasurement, 'Measurement created successfully'), { status: 201 })
  }),

  // Notes
  http.get(`${API_BASE}/clients/:id/notes`, ({ params, request }) => {
    const url = new URL(request.url)
    const page = parseInt(url.searchParams.get('page') || '1')
    const perPage = parseInt(url.searchParams.get('per_page') || '10')
    
    const clientNotes = mockNotes.filter(n => n.client_id === params.id)
    return HttpResponse.json(
      createPaginatedResponse(clientNotes, page, perPage, 'Notes retrieved successfully')
    )
  }),

  http.post(`${API_BASE}/clients/:id/notes`, async ({ params, request }) => {
    const body = await request.json() as any
    const newNote = {
      id: Math.random().toString(36).substring(2, 9),
      client_id: params.id as string,
      ...body,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
    mockNotes.push(newNote)
    return HttpResponse.json(createResponse(newNote, 'Note created successfully'), { status: 201 })
  }),

  // Export
  http.get(`${API_BASE}/clients/:id/export`, ({ params, request }) => {
    const url = new URL(request.url)
    const format = url.searchParams.get('format') || 'json'
    const client = mockClients.find(c => c.id === params.id)
    
    if (!client) {
      return HttpResponse.json(
        { code: 'CLIENT_NOT_FOUND', message: 'Client not found' },
        { status: 404 }
      )
    }

    const clientMeasurements = mockMeasurements.filter(m => m.client_id === params.id)
    const clientNotes = mockNotes.filter(n => n.client_id === params.id)
    
    const exportData = {
      client,
      measurements: clientMeasurements,
      notes: clientNotes,
      exported_at: new Date().toISOString(),
    }

    if (format === 'csv') {
      // In a real app, you'd generate CSV data here
      return HttpResponse.json(createResponse({ download_url: `/exports/client-${params.id}.csv` }, 'Export ready'))
    }
    
    return HttpResponse.json(createResponse(exportData, 'Data exported successfully'))
  }),

  // Epic 2: Programs
  http.get(`${API_BASE}/programs`, ({ request }) => {
    const url = new URL(request.url)
    const authorId = url.searchParams.get('author')
    const isTemplate = url.searchParams.get('is_template')
    const page = parseInt(url.searchParams.get('page') || '1')
    const perPage = parseInt(url.searchParams.get('per_page') || '10')
    
    let filteredPrograms = mockPrograms
    if (authorId) {
      filteredPrograms = filteredPrograms.filter(p => p.author_id === authorId)
    }
    if (isTemplate !== null && isTemplate !== undefined) {
      filteredPrograms = filteredPrograms.filter(p => p.is_template === (isTemplate === 'true'))
    }
    
    return HttpResponse.json(
      createPaginatedResponse(filteredPrograms, page, perPage, 'Programs retrieved successfully')
    )
  }),

  http.get(`${API_BASE}/programs/:id`, ({ params }) => {
    const program = mockPrograms.find(p => p.id === params.id)
    if (!program) {
      return HttpResponse.json(
        { code: 'PROGRAM_NOT_FOUND', message: 'Program not found' },
        { status: 404 }
      )
    }
    return HttpResponse.json(createResponse(program, 'Program retrieved successfully'))
  }),

  http.post(`${API_BASE}/programs`, async ({ request }) => {
    const body = await request.json() as any
    const newProgram = {
      id: Math.random().toString(36).substring(2, 9),
      ...body,
      author_id: 'pt-1',
      exercises: body.exercises.map((exercise: any, index: number) => ({
        ...exercise,
        id: Math.random().toString(36).substring(2, 9),
        order: index + 1,
      })),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
    mockPrograms.push(newProgram)
    return HttpResponse.json(createResponse(newProgram, 'Program created successfully'), { status: 201 })
  }),

  http.put(`${API_BASE}/programs/:id`, async ({ params, request }) => {
    const body = await request.json() as any
    const programIndex = mockPrograms.findIndex(p => p.id === params.id)
    
    if (programIndex === -1) {
      return HttpResponse.json(
        { code: 'PROGRAM_NOT_FOUND', message: 'Program not found' },
        { status: 404 }
      )
    }
    
    const updatedProgram = {
      ...mockPrograms[programIndex],
      ...body,
      exercises: body.exercises.map((exercise: any, index: number) => ({
        ...exercise,
        id: exercise.id || Math.random().toString(36).substring(2, 9),
        order: index + 1,
      })),
      updated_at: new Date().toISOString(),
    }
    
    mockPrograms[programIndex] = updatedProgram
    return HttpResponse.json(createResponse(updatedProgram, 'Program updated successfully'))
  }),

  http.delete(`${API_BASE}/programs/:id`, ({ params }) => {
    const programIndex = mockPrograms.findIndex(p => p.id === params.id)
    
    if (programIndex === -1) {
      return HttpResponse.json(
        { code: 'PROGRAM_NOT_FOUND', message: 'Program not found' },
        { status: 404 }
      )
    }
    
    mockPrograms.splice(programIndex, 1)
    return HttpResponse.json(createResponse(null, 'Program deleted successfully'))
  }),

  http.post(`${API_BASE}/programs/:id/duplicate`, ({ params }) => {
    const originalProgram = mockPrograms.find(p => p.id === params.id)
    
    if (!originalProgram) {
      return HttpResponse.json(
        { code: 'PROGRAM_NOT_FOUND', message: 'Program not found' },
        { status: 404 }
      )
    }
    
    const duplicatedProgram = {
      ...originalProgram,
      id: Math.random().toString(36).substring(2, 9),
      name: `${originalProgram.name} (Copy)`,
      exercises: originalProgram.exercises.map(exercise => ({
        ...exercise,
        id: Math.random().toString(36).substring(2, 9),
      })),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
    
    mockPrograms.push(duplicatedProgram)
    return HttpResponse.json(createResponse(duplicatedProgram, 'Program duplicated successfully'), { status: 201 })
  }),

  http.post(`${API_BASE}/programs/:id/assign`, async ({ params, request }) => {
    const body = await request.json() as any
    const program = mockPrograms.find(p => p.id === params.id)
    
    if (!program) {
      return HttpResponse.json(
        { code: 'PROGRAM_NOT_FOUND', message: 'Program not found' },
        { status: 404 }
      )
    }

    const assignment = {
      id: Math.random().toString(36).substring(2, 9),
      program_id: params.id as string,
      ...body,
      status: 'active' as const,
      created_at: new Date().toISOString(),
    }
    
    mockAssignments.push(assignment)
    return HttpResponse.json(createResponse(assignment, 'Program assigned successfully'), { status: 201 })
  }),

  // Assignments
  http.get(`${API_BASE}/assignments`, ({ request }) => {
    const url = new URL(request.url)
    const clientId = url.searchParams.get('client_id')
    const programId = url.searchParams.get('program_id')
    const page = parseInt(url.searchParams.get('page') || '1')
    const perPage = parseInt(url.searchParams.get('per_page') || '10')
    
    let filteredAssignments = mockAssignments
    if (clientId) {
      filteredAssignments = filteredAssignments.filter(a => a.client_id === clientId)
    }
    if (programId) {
      filteredAssignments = filteredAssignments.filter(a => a.program_id === programId)
    }
    
    return HttpResponse.json(
      createPaginatedResponse(filteredAssignments, page, perPage, 'Assignments retrieved successfully')
    )
  }),

  http.get(`${API_BASE}/assignments/:id`, ({ params }) => {
    const assignment = mockAssignments.find(a => a.id === params.id)
    if (!assignment) {
      return HttpResponse.json(
        { code: 'ASSIGNMENT_NOT_FOUND', message: 'Assignment not found' },
        { status: 404 }
      )
    }
    return HttpResponse.json(createResponse(assignment, 'Assignment retrieved successfully'))
  }),

  // Adherence Records
  http.get(`${API_BASE}/assignments/:id/adherence`, ({ params, request }) => {
    const url = new URL(request.url)
    const page = parseInt(url.searchParams.get('page') || '1')
    const perPage = parseInt(url.searchParams.get('per_page') || '10')
    
    const adherenceRecords = mockAdherenceRecords.filter(r => r.assignment_id === params.id)
    return HttpResponse.json(
      createPaginatedResponse(adherenceRecords, page, perPage, 'Adherence records retrieved successfully')
    )
  }),

  http.post(`${API_BASE}/assignments/:id/adherence`, async ({ params, request }) => {
    const body = await request.json() as any
    const newRecord = {
      id: Math.random().toString(36).substring(2, 9),
      assignment_id: params.id as string,
      ...body,
      completed_at: new Date().toISOString(),
    }
    mockAdherenceRecords.push(newRecord)
    return HttpResponse.json(createResponse(newRecord, 'Adherence record created successfully'), { status: 201 })
  }),

  // Epic 3: Scheduling & Booking
  http.get(`${API_BASE}/pt/availability`, ({ request }) => {
    const url = new URL(request.url)
    const ptId = url.searchParams.get('ptId')
    
    let filteredSlots = mockAvailabilitySlots
    if (ptId) {
      filteredSlots = filteredSlots.filter(slot => slot.pt_id === ptId)
    }
    
    return HttpResponse.json(createResponse(filteredSlots, 'Availability retrieved successfully'))
  }),

  http.post(`${API_BASE}/pt/availability`, async ({ request }) => {
    const body = await request.json() as any
    const newSlot = {
      id: Math.random().toString(36).substring(2, 9),
      ...body,
      is_available: true,
      created_at: new Date().toISOString(),
    }
    mockAvailabilitySlots.push(newSlot)
    return HttpResponse.json(createResponse(newSlot, 'Availability slot created successfully'), { status: 201 })
  }),

  http.get(`${API_BASE}/availability/:id`, ({ params }) => {
    const slot = mockAvailabilitySlots.find(s => s.id === params.id)
    if (!slot) {
      return HttpResponse.json(
        { code: 'AVAILABILITY_NOT_FOUND', message: 'Availability slot not found' },
        { status: 404 }
      )
    }
    return HttpResponse.json(createResponse(slot, 'Availability slot retrieved successfully'))
  }),

  http.put(`${API_BASE}/availability/:id`, async ({ params, request }) => {
    const body = await request.json() as any
    const slotIndex = mockAvailabilitySlots.findIndex(s => s.id === params.id)
    
    if (slotIndex === -1) {
      return HttpResponse.json(
        { code: 'AVAILABILITY_NOT_FOUND', message: 'Availability slot not found' },
        { status: 404 }
      )
    }
    
    mockAvailabilitySlots[slotIndex] = {
      ...mockAvailabilitySlots[slotIndex],
      ...body,
    }
    
    return HttpResponse.json(createResponse(mockAvailabilitySlots[slotIndex], 'Availability slot updated successfully'))
  }),

  http.delete(`${API_BASE}/availability/:id`, ({ params }) => {
    const slotIndex = mockAvailabilitySlots.findIndex(s => s.id === params.id)
    
    if (slotIndex === -1) {
      return HttpResponse.json(
        { code: 'AVAILABILITY_NOT_FOUND', message: 'Availability slot not found' },
        { status: 404 }
      )
    }
    
    mockAvailabilitySlots.splice(slotIndex, 1)
    return HttpResponse.json(createResponse(null, 'Availability slot deleted successfully'))
  }),

  http.get(`${API_BASE}/pt/bookings`, ({ request }) => {
    const url = new URL(request.url)
    const ptId = url.searchParams.get('ptId')
    const page = parseInt(url.searchParams.get('page') || '1')
    const perPage = parseInt(url.searchParams.get('per_page') || '10')
    
    let filteredBookings = mockBookings
    if (ptId) {
      filteredBookings = filteredBookings.filter(booking => booking.pt_id === ptId)
    }
    
    return HttpResponse.json(
      createPaginatedResponse(filteredBookings, page, perPage, 'Bookings retrieved successfully')
    )
  }),

  http.get(`${API_BASE}/me/bookings`, ({ request }) => {
    const url = new URL(request.url)
    const page = parseInt(url.searchParams.get('page') || '1')
    const perPage = parseInt(url.searchParams.get('per_page') || '10')
    
    // For demo, return bookings for client '1'
    const clientBookings = mockBookings.filter(booking => booking.client_id === '1')
    
    return HttpResponse.json(
      createPaginatedResponse(clientBookings, page, perPage, 'Client bookings retrieved successfully')
    )
  }),

  http.post(`${API_BASE}/pt/bookings`, async ({ request }) => {
    const body = await request.json() as any
    const newBooking = {
      id: Math.random().toString(36).substring(2, 9),
      ...body,
      status: 'pending' as const,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
    mockBookings.push(newBooking)
    return HttpResponse.json(createResponse(newBooking, 'Booking created successfully'), { status: 201 })
  }),

  http.get(`${API_BASE}/bookings/:id`, ({ params }) => {
    const booking = mockBookings.find(b => b.id === params.id)
    if (!booking) {
      return HttpResponse.json(
        { code: 'BOOKING_NOT_FOUND', message: 'Booking not found' },
        { status: 404 }
      )
    }
    return HttpResponse.json(createResponse(booking, 'Booking retrieved successfully'))
  }),

  http.get(`${API_BASE}/bookings/client/:clientId`, ({ params, request }) => {
    const url = new URL(request.url)
    const page = parseInt(url.searchParams.get('page') || '1')
    const perPage = parseInt(url.searchParams.get('per_page') || '10')
    
    const clientBookings = mockBookings.filter(booking => booking.client_id === params.clientId)
    
    return HttpResponse.json(
      createPaginatedResponse(clientBookings, page, perPage, 'Client bookings retrieved successfully')
    )
  }),

  http.get(`${API_BASE}/bookings`, ({ request }) => {
    const url = new URL(request.url)
    const startDate = url.searchParams.get('start_date')
    const endDate = url.searchParams.get('end_date')
    
    let filteredBookings = mockBookings
    
    if (startDate && endDate) {
      filteredBookings = mockBookings.filter(booking => {
        const bookingDate = new Date(booking.start_time)
        return bookingDate >= new Date(startDate) && bookingDate <= new Date(endDate)
      })
    }
    
    return HttpResponse.json(createResponse(filteredBookings, 'Bookings retrieved successfully'))
  }),

  http.patch(`${API_BASE}/pt/bookings/:id/status`, async ({ params, request }) => {
    const body = await request.json() as any
    const bookingIndex = mockBookings.findIndex(b => b.id === params.id)
    
    if (bookingIndex === -1) {
      return HttpResponse.json(
        { code: 'BOOKING_NOT_FOUND', message: 'Booking not found' },
        { status: 404 }
      )
    }
    
    mockBookings[bookingIndex] = {
      ...mockBookings[bookingIndex],
      status: body.status,
      notes: body.notes || mockBookings[bookingIndex].notes,
      updated_at: new Date().toISOString(),
    }
    
    return HttpResponse.json(createResponse(mockBookings[bookingIndex], 'Booking status updated successfully'))
  }),

  // PT Discovery
  http.get(`${API_BASE}/discover/pts`, ({ request }) => {
    const url = new URL(request.url)
    const area = url.searchParams.get('area')
    const specialty = url.searchParams.get('specialty')
    const page = parseInt(url.searchParams.get('page') || '1')
    const perPage = parseInt(url.searchParams.get('per_page') || '10')
    
    let filteredPTs = mockPTProfiles
    if (area) {
      filteredPTs = filteredPTs.filter(pt => 
        pt.location.toLowerCase().includes(area.toLowerCase())
      )
    }
    if (specialty) {
      filteredPTs = filteredPTs.filter(pt => 
        pt.specialties.some(s => s.toLowerCase().includes(specialty.toLowerCase()))
      )
    }
    
    return HttpResponse.json(
      createPaginatedResponse(filteredPTs, page, perPage, 'Personal trainers retrieved successfully')
    )
  }),
]