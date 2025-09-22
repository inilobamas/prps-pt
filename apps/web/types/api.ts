export interface Envelope<T> {
  msg: string
  data: T
  meta?: {
    pagination?: {
      current_count: number
      current_page: number
      per_page: number
      total_pages: number
      total_items: number
    }
  }
}

export interface PaginationMeta {
  current_count: number
  current_page: number
  per_page: number
  total_pages: number
  total_items: number
}


// Epic 1: Clients, Measurements, Notes
export interface Client {
  id: string
  name: string
  email: string
  phone?: string
  date_of_birth?: string
  age?: number
  gender?: 'male' | 'female' | 'other'
  height?: number
  weight?: number
  pt_id: string
  created_at: string
  updated_at: string
}

export interface Measurement {
  id: string
  client_id: string
  category: 'Body' | 'Strength' | 'Endurance' | 'Custom'
  type: string
  value: number
  unit: string
  notes?: string
  measured_at: string
  created_at: string
}

export interface Note {
  id: string
  client_id: string
  content: string
  type: 'general' | 'workout' | 'nutrition' | 'health'
  created_at: string
  updated_at: string
}

// Epic 2: Programs & Assignments
export interface Exercise {
  id: string
  name: string
  sets?: number
  reps?: number
  load?: number
  rest_seconds?: number
  notes?: string
  order: number
}

export interface Program {
  id: string
  name: string
  description?: string
  author_id: string
  is_template: boolean
  exercises: Exercise[]
  created_at: string
  updated_at: string
}

export interface Assignment {
  id: string
  program_id: string
  client_id: string
  start_date: string
  end_date?: string
  status: 'active' | 'completed' | 'paused'
  adherence_rate?: number
  created_at: string
}

export interface AdherenceRecord {
  id: string
  assignment_id: string
  exercise_id: string
  completed: boolean
  actual_sets?: number
  actual_reps?: number
  actual_load?: number
  notes?: string
  completed_at: string
}

// Epic 3: Scheduling & Booking
export interface AvailabilitySlot {
  id: string
  pt_id: string
  day_of_week: number // 0 = Sunday, 1 = Monday, etc.
  start_time: string // HH:MM format
  end_time: string // HH:MM format
  is_available: boolean
  created_at: string
}

export interface Booking {
  id: string
  pt_id: string
  client_id: string
  start_time: string // ISO datetime
  end_time: string // ISO datetime
  status: 'pending' | 'confirmed' | 'rescheduled' | 'canceled'
  notes?: string
  created_at: string
  updated_at: string
}

export interface PTProfile {
  id: string
  name: string
  email: string
  bio?: string
  specialties: string[]
  location: string
  rating?: number
  price_per_session?: number
  profile_image?: string
  is_available: boolean
  created_at: string
}

// User roles and auth
export type UserRole = 'PT' | 'CLIENT' | 'OWNER'

export interface User {
  id: string
  email: string
  name: string
  role: UserRole
  profile?: Client | PTProfile
  created_at: string
}

// API Request/Response types
export interface CreateClientRequest {
  name: string
  email: string
  phone?: string
  date_of_birth?: string
  gender?: 'male' | 'female' | 'other'
  height?: number
  weight?: number
}

export interface UpdateClientRequest extends Partial<CreateClientRequest> {}

export interface CreateMeasurementRequest {
  category: 'Body' | 'Strength' | 'Endurance' | 'Custom'
  type: string
  value: number
  unit: string
  notes?: string
  measured_at?: string
}

export interface CreateNoteRequest {
  content: string
  type: 'general' | 'workout' | 'nutrition' | 'health'
}

export interface CreateProgramRequest {
  name: string
  description?: string
  is_template: boolean
  exercises: Omit<Exercise, 'id'>[]
}

export interface AssignProgramRequest {
  client_id: string
  start_date: string
  end_date?: string
}

export interface CreateBookingRequest {
  pt_id: string
  client_id: string
  start_time: string
  end_time: string
  notes?: string
}

export interface UpdateBookingStatusRequest {
  status: 'confirmed' | 'rescheduled' | 'canceled'
  notes?: string
}

export interface PTSearchFilters {
  area?: string
  specialty?: string
  availableAt?: string
  minRating?: number
  maxPrice?: number
}