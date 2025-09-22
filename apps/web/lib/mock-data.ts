import { 
  Client, 
  Measurement, 
  Note, 
  Program, 
  Assignment, 
  Booking, 
  PTProfile, 
  AvailabilitySlot,
  Exercise,
  AdherenceRecord
} from '@/types/api'

// Mock Clients
export const mockClients: Client[] = [
  {
    id: '1',
    name: 'Bamas Angkasa',
    email: 'bamas.angkasa@email.com',
    phone: '+62-812-3456-7890',
    date_of_birth: '1992-03-15',
    age: 32,
    gender: 'male',
    height: 178,
    weight: 85,
    pt_id: 'pt-1',
    created_at: '2024-08-01T10:00:00Z',
    updated_at: '2024-09-20T10:00:00Z',
  },
  {
    id: '2',
    name: 'Feriyal Foru',
    email: 'feriyal.foru@email.com',
    phone: '+62-813-4567-8901',
    date_of_birth: '1988-07-22',
    age: 36,
    gender: 'female',
    height: 165,
    weight: 68,
    pt_id: 'pt-1',
    created_at: '2024-08-15T10:00:00Z',
    updated_at: '2024-09-18T10:00:00Z',
  },
  {
    id: '3',
    name: 'Rizal Pratama',
    email: 'rizal.pratama@email.com',
    phone: '+62-814-5678-9012',
    date_of_birth: '1995-11-10',
    age: 28,
    gender: 'male',
    height: 175,
    weight: 72,
    pt_id: 'pt-1',
    created_at: '2024-09-01T10:00:00Z',
    updated_at: '2024-09-15T10:00:00Z',
  },
]

// Mock Measurements
export const mockMeasurements: Measurement[] = [
  // Bamas Angkasa (Powerlifting focused)
  {
    id: '1',
    client_id: '1',
    category: 'Body',
    type: 'Weight',
    value: 85,
    unit: 'kg',
    measured_at: '2024-09-20T09:00:00Z',
    created_at: '2024-09-20T09:00:00Z',
  },
  {
    id: '2',
    client_id: '1',
    category: 'Body',
    type: 'Body Fat %',
    value: 12,
    unit: '%',
    measured_at: '2024-09-20T09:00:00Z',
    created_at: '2024-09-20T09:00:00Z',
  },
  {
    id: '3',
    client_id: '1',
    category: 'Strength',
    type: 'Squat 1RM',
    value: 140,
    unit: 'kg',
    measured_at: '2024-09-18T10:00:00Z',
    created_at: '2024-09-18T10:00:00Z',
  },
  {
    id: '4',
    client_id: '1',
    category: 'Strength',
    type: 'Bench Press 1RM',
    value: 110,
    unit: 'kg',
    measured_at: '2024-09-18T10:00:00Z',
    created_at: '2024-09-18T10:00:00Z',
  },
  {
    id: '5',
    client_id: '1',
    category: 'Strength',
    type: 'Deadlift 1RM',
    value: 160,
    unit: 'kg',
    measured_at: '2024-09-18T10:00:00Z',
    created_at: '2024-09-18T10:00:00Z',
  },
  // Feriyal Foru (Fat loss focused)
  {
    id: '6',
    client_id: '2',
    category: 'Body',
    type: 'Weight',
    value: 68,
    unit: 'kg',
    measured_at: '2024-09-18T09:00:00Z',
    created_at: '2024-09-18T09:00:00Z',
  },
  {
    id: '7',
    client_id: '2',
    category: 'Body',
    type: 'Body Fat %',
    value: 22,
    unit: '%',
    measured_at: '2024-09-18T09:00:00Z',
    created_at: '2024-09-18T09:00:00Z',
  },
  {
    id: '8',
    client_id: '2',
    category: 'Body',
    type: 'Waist Circumference',
    value: 78,
    unit: 'cm',
    measured_at: '2024-09-18T09:00:00Z',
    created_at: '2024-09-18T09:00:00Z',
  },
  {
    id: '9',
    client_id: '2',
    category: 'Endurance',
    type: '10K Walk Time',
    value: 55,
    unit: 'minutes',
    measured_at: '2024-09-15T07:00:00Z',
    created_at: '2024-09-15T07:00:00Z',
  },
  // Rizal Pratama (Muscle building)
  {
    id: '10',
    client_id: '3',
    category: 'Body',
    type: 'Weight',
    value: 72,
    unit: 'kg',
    measured_at: '2024-09-15T09:00:00Z',
    created_at: '2024-09-15T09:00:00Z',
  },
  {
    id: '11',
    client_id: '3',
    category: 'Body',
    type: 'Body Fat %',
    value: 15,
    unit: '%',
    measured_at: '2024-09-15T09:00:00Z',
    created_at: '2024-09-15T09:00:00Z',
  },
  {
    id: '12',
    client_id: '3',
    category: 'Body',
    type: 'Muscle Mass',
    value: 58,
    unit: 'kg',
    measured_at: '2024-09-15T09:00:00Z',
    created_at: '2024-09-15T09:00:00Z',
  },
]

// Mock Notes
export const mockNotes: Note[] = [
  {
    id: '1',
    client_id: '1',
    content: 'Client showed excellent form during bench press session. Ready to increase weight next week.',
    type: 'workout',
    created_at: '2024-01-20T11:00:00Z',
    updated_at: '2024-01-20T11:00:00Z',
  },
  {
    id: '2',
    client_id: '1',
    content: 'Discussed nutrition goals. Client wants to focus on protein intake.',
    type: 'nutrition',
    created_at: '2024-01-18T11:30:00Z',
    updated_at: '2024-01-18T11:30:00Z',
  },
  {
    id: '3',
    client_id: '2',
    content: 'Great improvement in running endurance. Reduced 5K time by 2 minutes.',
    type: 'workout',
    created_at: '2024-01-19T10:00:00Z',
    updated_at: '2024-01-19T10:00:00Z',
  },
]

// Mock Exercises for different programs
const powerliftingExercises: Exercise[] = [
  {
    id: '1',
    name: 'Back Squat',
    sets: 5,
    reps: 3,
    load: 120,
    rest_seconds: 180,
    notes: 'Focus on depth and form',
    order: 1,
  },
  {
    id: '2',
    name: 'Bench Press',
    sets: 5,
    reps: 3,
    load: 100,
    rest_seconds: 180,
    notes: 'Controlled descent, explosive press',
    order: 2,
  },
  {
    id: '3',
    name: 'Deadlift',
    sets: 5,
    reps: 1,
    load: 150,
    rest_seconds: 240,
    notes: 'Perfect form over heavy weight',
    order: 3,
  },
  {
    id: '4',
    name: 'Overhead Press',
    sets: 4,
    reps: 5,
    load: 60,
    rest_seconds: 120,
    notes: 'Core tight, vertical bar path',
    order: 4,
  },
]

const fatLossExercises: Exercise[] = [
  {
    id: '5',
    name: 'Incline Walk',
    sets: 1,
    reps: 30,
    rest_seconds: 60,
    notes: '15% incline, moderate pace',
    order: 1,
  },
  {
    id: '6',
    name: 'Bodyweight Squats',
    sets: 3,
    reps: 15,
    rest_seconds: 45,
    notes: 'Full range of motion',
    order: 2,
  },
  {
    id: '7',
    name: 'Push-ups',
    sets: 3,
    reps: 10,
    rest_seconds: 45,
    notes: 'Modify as needed',
    order: 3,
  },
  {
    id: '8',
    name: 'Plank',
    sets: 3,
    reps: 1,
    rest_seconds: 60,
    notes: 'Hold for 30-60 seconds',
    order: 4,
  },
]

const muscleBuildingExercises: Exercise[] = [
  {
    id: '9',
    name: 'Dumbbell Bench Press',
    sets: 4,
    reps: 8,
    load: 30,
    rest_seconds: 90,
    notes: 'Focus on muscle contraction',
    order: 1,
  },
  {
    id: '10',
    name: 'Lat Pulldown',
    sets: 4,
    reps: 10,
    load: 50,
    rest_seconds: 90,
    notes: 'Pull to chest, squeeze lats',
    order: 2,
  },
  {
    id: '11',
    name: 'Leg Press',
    sets: 4,
    reps: 12,
    load: 100,
    rest_seconds: 90,
    notes: 'Deep range of motion',
    order: 3,
  },
  {
    id: '12',
    name: 'Dumbbell Rows',
    sets: 4,
    reps: 10,
    load: 25,
    rest_seconds: 90,
    notes: 'One arm at a time',
    order: 4,
  },
]

// Mock Programs
export const mockPrograms: Program[] = [
  {
    id: '1',
    name: 'Powerlifting Program',
    description: '12 weeks program, 6 days a week. Focus on the big three: squat, bench, deadlift. Perfect for strength athletes.',
    author_id: 'pt-1',
    is_template: true,
    exercises: powerliftingExercises,
    created_at: '2024-08-01T10:00:00Z',
    updated_at: '2024-09-15T10:00:00Z',
  },
  {
    id: '2',
    name: 'AI Fat Loss Program',
    description: '10 weeks program, 4 days a week. Combination of cardio and strength training for effective fat loss.',
    author_id: 'pt-1',
    is_template: true,
    exercises: fatLossExercises,
    created_at: '2024-08-15T10:00:00Z',
    updated_at: '2024-09-10T10:00:00Z',
  },
  {
    id: '3',
    name: 'Build Muscle Program',
    description: 'Hypertrophy focused program for muscle building. Progressive overload approach for maximum gains.',
    author_id: 'pt-1',
    is_template: true,
    exercises: muscleBuildingExercises,
    created_at: '2024-09-01T10:00:00Z',
    updated_at: '2024-09-10T10:00:00Z',
  },
  {
    id: '4',
    name: 'General Strength Template',
    description: 'Basic template program for general strength building and beginners.',
    author_id: 'pt-1',
    is_template: true,
    exercises: powerliftingExercises.slice(0, 3),
    created_at: '2024-07-01T10:00:00Z',
    updated_at: '2024-07-01T10:00:00Z',
  },
]

export const mockExercises: Exercise[] = [
  ...powerliftingExercises,
  ...fatLossExercises,
  ...muscleBuildingExercises,
]

// Mock Program Assignments - connecting clients to their programs
export const mockAssignments: Assignment[] = [
  {
    id: '1',
    program_id: '1', // Powerlifting Program
    client_id: '1', // Bamas Angkasa
    start_date: '2024-08-01',
    end_date: '2024-10-24', // 12 weeks
    status: 'active',
    adherence_rate: 95,
    created_at: '2024-08-01T10:00:00Z',
  },
  {
    id: '2',
    program_id: '2', // AI Fat Loss Program
    client_id: '2', // Feriyal Foru
    start_date: '2024-08-15',
    end_date: '2024-10-24', // 10 weeks
    status: 'active',
    adherence_rate: 88,
    created_at: '2024-08-15T10:00:00Z',
  },
  {
    id: '3',
    program_id: '3', // Build Muscle Program
    client_id: '3', // Rizal Pratama
    start_date: '2024-09-01',
    end_date: '2024-12-01', // ~3 months
    status: 'active',
    adherence_rate: 92,
    created_at: '2024-09-01T10:00:00Z',
  },
]

// Mock Adherence Records - tracking exercise completion
export const mockAdherenceRecords: AdherenceRecord[] = [
  // Bamas Angkasa - Powerlifting Program adherence
  {
    id: '1',
    assignment_id: '1',
    exercise_id: '1', // Back Squat
    completed: true,
    actual_sets: 5,
    actual_reps: 3,
    actual_load: 125,
    notes: 'Felt strong today, increased weight slightly',
    completed_at: '2024-09-20T10:00:00Z',
  },
  {
    id: '2',
    assignment_id: '1',
    exercise_id: '2', // Bench Press
    completed: true,
    actual_sets: 5,
    actual_reps: 3,
    actual_load: 105,
    notes: 'Good form maintained throughout',
    completed_at: '2024-09-20T10:30:00Z',
  },
  {
    id: '3',
    assignment_id: '1',
    exercise_id: '3', // Deadlift
    completed: true,
    actual_sets: 5,
    actual_reps: 1,
    actual_load: 155,
    notes: 'Personal record attempt successful',
    completed_at: '2024-09-18T11:00:00Z',
  },
  // Feriyal Foru - Fat Loss Program adherence
  {
    id: '4',
    assignment_id: '2',
    exercise_id: '5', // Incline Walk
    completed: true,
    actual_sets: 1,
    actual_reps: 35,
    notes: 'Extended cardio session, felt energetic',
    completed_at: '2024-09-19T16:00:00Z',
  },
  {
    id: '5',
    assignment_id: '2',
    exercise_id: '6', // Bodyweight Squats
    completed: true,
    actual_sets: 3,
    actual_reps: 18,
    notes: 'Improved range of motion',
    completed_at: '2024-09-19T16:15:00Z',
  },
  {
    id: '6',
    assignment_id: '2',
    exercise_id: '7', // Push-ups
    completed: true,
    actual_sets: 3,
    actual_reps: 12,
    notes: 'No modifications needed today',
    completed_at: '2024-09-19T16:25:00Z',
  },
  // Rizal Pratama - Muscle Building adherence
  {
    id: '7',
    assignment_id: '3',
    exercise_id: '9', // Dumbbell Bench Press
    completed: true,
    actual_sets: 4,
    actual_reps: 8,
    actual_load: 32,
    notes: 'Progressive overload applied',
    completed_at: '2024-09-21T12:00:00Z',
  },
  {
    id: '8',
    assignment_id: '3',
    exercise_id: '10', // Lat Pulldown
    completed: true,
    actual_sets: 4,
    actual_reps: 10,
    actual_load: 55,
    notes: 'Great mind-muscle connection',
    completed_at: '2024-09-21T12:15:00Z',
  },
]

// Mock PT Profiles
export const mockPTProfiles: PTProfile[] = [
  {
    id: 'pt-1',
    name: 'Alex Thompson',
    email: 'alex.thompson@email.com',
    bio: 'Certified personal trainer with 5+ years experience in strength training and nutrition.',
    specialties: ['Strength Training', 'Weight Loss', 'Nutrition'],
    location: 'New York, NY',
    rating: 4.8,
    price_per_session: 75,
    is_available: true,
    created_at: '2024-01-01T10:00:00Z',
  },
  {
    id: 'pt-2',
    name: 'Maria Garcia',
    email: 'maria.garcia@email.com',
    bio: 'Yoga instructor and fitness coach specializing in flexibility and mindfulness.',
    specialties: ['Yoga', 'Flexibility', 'Mindfulness'],
    location: 'Los Angeles, CA',
    rating: 4.9,
    price_per_session: 80,
    is_available: true,
    created_at: '2024-01-01T10:00:00Z',
  },
]

// Mock Bookings - Realistic coaching sessions based on programs
export const mockBookings: Booking[] = [
  // Bamas Angkasa - Powerlifting sessions (20 sessions planned)
  {
    id: '1',
    pt_id: 'pt-1',
    client_id: '1',
    start_time: '2024-09-23T09:00:00Z',
    end_time: '2024-09-23T10:30:00Z',
    status: 'confirmed',
    notes: 'Powerlifting - Squat form check and max testing',
    created_at: '2024-09-20T12:00:00Z',
    updated_at: '2024-09-20T12:00:00Z',
  },
  {
    id: '2',
    pt_id: 'pt-1',
    client_id: '1',
    start_time: '2024-09-25T09:00:00Z',
    end_time: '2024-09-25T10:30:00Z',
    status: 'confirmed',
    notes: 'Bench press technique refinement',
    created_at: '2024-09-22T12:00:00Z',
    updated_at: '2024-09-22T12:00:00Z',
  },
  {
    id: '3',
    pt_id: 'pt-1',
    client_id: '1',
    start_time: '2024-09-27T09:00:00Z',
    end_time: '2024-09-27T10:30:00Z',
    status: 'confirmed',
    notes: 'Deadlift form coaching and progressive loading',
    created_at: '2024-09-24T12:00:00Z',
    updated_at: '2024-09-24T12:00:00Z',
  },
  {
    id: '4',
    pt_id: 'pt-1',
    client_id: '1',
    start_time: '2024-09-30T09:00:00Z',
    end_time: '2024-09-30T10:30:00Z',
    status: 'pending',
    notes: 'Overhead press and accessory work',
    created_at: '2024-09-26T12:00:00Z',
    updated_at: '2024-09-26T12:00:00Z',
  },
  // Feriyal Foru - Fat loss sessions (12 sessions planned)
  {
    id: '5',
    pt_id: 'pt-1',
    client_id: '2',
    start_time: '2024-09-24T15:00:00Z',
    end_time: '2024-09-24T16:00:00Z',
    status: 'confirmed',
    notes: 'Cardio interval training and nutrition check-in',
    created_at: '2024-09-21T12:00:00Z',
    updated_at: '2024-09-21T12:00:00Z',
  },
  {
    id: '6',
    pt_id: 'pt-1',
    client_id: '2',
    start_time: '2024-09-26T15:00:00Z',
    end_time: '2024-09-26T16:00:00Z',
    status: 'confirmed',
    notes: 'Strength circuit for fat loss',
    created_at: '2024-09-23T12:00:00Z',
    updated_at: '2024-09-23T12:00:00Z',
  },
  {
    id: '7',
    pt_id: 'pt-1',
    client_id: '2',
    start_time: '2024-09-28T15:00:00Z',
    end_time: '2024-09-28T16:00:00Z',
    status: 'pending',
    notes: 'HIIT workout and progress measurements',
    created_at: '2024-09-25T12:00:00Z',
    updated_at: '2024-09-25T12:00:00Z',
  },
  // Rizal Pratama - Muscle building sessions
  {
    id: '8',
    pt_id: 'pt-1',
    client_id: '3',
    start_time: '2024-09-24T11:00:00Z',
    end_time: '2024-09-24T12:00:00Z',
    status: 'confirmed',
    notes: 'Upper body hypertrophy training',
    created_at: '2024-09-21T12:00:00Z',
    updated_at: '2024-09-21T12:00:00Z',
  },
  {
    id: '9',
    pt_id: 'pt-1',
    client_id: '3',
    start_time: '2024-09-26T11:00:00Z',
    end_time: '2024-09-26T12:00:00Z',
    status: 'confirmed',
    notes: 'Lower body muscle building focus',
    created_at: '2024-09-23T12:00:00Z',
    updated_at: '2024-09-23T12:00:00Z',
  },
  {
    id: '10',
    pt_id: 'pt-1',
    client_id: '3',
    start_time: '2024-09-28T11:00:00Z',
    end_time: '2024-09-28T12:00:00Z',
    status: 'pending',
    notes: 'Progressive overload assessment',
    created_at: '2024-09-25T12:00:00Z',
    updated_at: '2024-09-25T12:00:00Z',
  },
  // Past sessions for progress tracking
  {
    id: '11',
    pt_id: 'pt-1',
    client_id: '1',
    start_time: '2024-09-20T09:00:00Z',
    end_time: '2024-09-20T10:30:00Z',
    status: 'confirmed',
    notes: 'Program introduction and baseline testing',
    created_at: '2024-09-18T12:00:00Z',
    updated_at: '2024-09-20T12:00:00Z',
  },
  {
    id: '12',
    pt_id: 'pt-1',
    client_id: '2',
    start_time: '2024-09-19T15:00:00Z',
    end_time: '2024-09-19T16:00:00Z',
    status: 'confirmed',
    notes: 'Initial assessment and goal setting',
    created_at: '2024-09-17T12:00:00Z',
    updated_at: '2024-09-19T12:00:00Z',
  },
  {
    id: '13',
    pt_id: 'pt-1',
    client_id: '3',
    start_time: '2024-09-21T11:00:00Z',
    end_time: '2024-09-21T12:00:00Z',
    status: 'confirmed',
    notes: 'Program design consultation',
    created_at: '2024-09-19T12:00:00Z',
    updated_at: '2024-09-21T12:00:00Z',
  },
]

// Mock Availability Slots
export const mockAvailabilitySlots: AvailabilitySlot[] = [
  {
    id: '1',
    pt_id: 'pt-1',
    day_of_week: 1, // Monday
    start_time: '09:00',
    end_time: '12:00',
    is_available: true,
    created_at: '2024-09-15T10:00:00Z',
  },
  {
    id: '2',
    pt_id: 'pt-1',
    day_of_week: 1, // Monday
    start_time: '14:00',
    end_time: '18:00',
    is_available: true,
    created_at: '2024-09-15T10:00:00Z',
  },
  {
    id: '3',
    pt_id: 'pt-1',
    day_of_week: 2, // Tuesday
    start_time: '10:00',
    end_time: '16:00',
    is_available: true,
    created_at: '2024-09-15T10:00:00Z',
  },
  {
    id: '4',
    pt_id: 'pt-1',
    day_of_week: 3, // Wednesday
    start_time: '09:00',
    end_time: '12:00',
    is_available: true,
    created_at: '2024-09-15T10:00:00Z',
  },
  {
    id: '5',
    pt_id: 'pt-1',
    day_of_week: 3, // Wednesday
    start_time: '14:00',
    end_time: '17:00',
    is_available: true,
    created_at: '2024-09-15T10:00:00Z',
  },
  {
    id: '6',
    pt_id: 'pt-1',
    day_of_week: 5, // Friday
    start_time: '09:00',
    end_time: '12:00',
    is_available: true,
    created_at: '2024-09-15T10:00:00Z',
  },
  {
    id: '7',
    pt_id: 'pt-2',
    day_of_week: 1, // Monday
    start_time: '08:00',
    end_time: '11:00',
    is_available: true,
    created_at: '2024-09-15T10:00:00Z',
  },
  {
    id: '8',
    pt_id: 'pt-2',
    day_of_week: 2, // Tuesday
    start_time: '15:00',
    end_time: '19:00',
    is_available: true,
    created_at: '2024-09-15T10:00:00Z',
  },
  {
    id: '9',
    pt_id: 'pt-2',
    day_of_week: 4, // Thursday
    start_time: '07:00',
    end_time: '12:00',
    is_available: true,
    created_at: '2024-09-15T10:00:00Z',
  },
  {
    id: '10',
    pt_id: 'pt-2',
    day_of_week: 6, // Saturday
    start_time: '09:00',
    end_time: '14:00',
    is_available: true,
    created_at: '2024-09-15T10:00:00Z',
  },
]

// Mock PT Earnings Summary
export const mockPTEarnings = {
  totalEarnings: 8750000, // IDR 8.75M
  sessionsSold: 35,
  sessionsUsed: 23,
  sessionsRemaining: 12,
}

// Mock Client Earnings Data
export const mockClientEarnings = [
  {
    id: '1',
    clientName: 'Bamas Angkasa',
    packageName: 'Powerlifting Program - Premium',
    sessionsUsed: 7,
    totalSessions: 10,
    totalAmount: 3750000, // IDR 3.75M
    lastAttended: '2024-09-20T09:00:00Z',
    status: 'active',
  },
  {
    id: '2',
    clientName: 'Feriyal Foru',
    packageName: 'Fat Loss Program - Standard',
    sessionsUsed: 5,
    totalSessions: 8,
    totalAmount: 2400000, // IDR 2.4M
    lastAttended: '2024-09-19T15:00:00Z',
    status: 'active',
  },
  {
    id: '3',
    clientName: 'Rizal Pratama',
    packageName: 'Muscle Building - Premium',
    sessionsUsed: 4,
    totalSessions: 6,
    totalAmount: 2250000, // IDR 2.25M
    lastAttended: '2024-09-21T11:00:00Z',
    status: 'active',
  },
  {
    id: '4',
    clientName: 'Sinta Permata',
    packageName: 'General Fitness - Basic',
    sessionsUsed: 8,
    totalSessions: 8,
    totalAmount: 1600000, // IDR 1.6M
    lastAttended: '2024-09-18T14:00:00Z',
    status: 'completed',
  },
  {
    id: '5',
    clientName: 'Dani Kurniawan',
    packageName: 'Strength Training - Standard',
    sessionsUsed: 3,
    totalSessions: 12,
    totalAmount: 3600000, // IDR 3.6M
    lastAttended: '2024-09-15T10:00:00Z',
    status: 'active',
  },
]