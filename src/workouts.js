export const library = [
  ['Barbell Bench Press', 'Chest'],
  ['Incline Dumbbell Press', 'Chest'],
  ['Cable Fly', 'Chest'],
  ['Overhead Press', 'Shoulders'],
  ['Lateral Raise', 'Shoulders'],
  ['Triceps Pushdown', 'Arms'],
  ['Lat Pulldown', 'Back'],
  ['Barbell Row', 'Back'],
  ['Seated Cable Row', 'Back'],
  ['Dumbbell Curl', 'Arms'],
  ['Face Pull', 'Shoulders'],
  ['Barbell Squat', 'Legs'],
  ['Romanian Deadlift', 'Legs'],
  ['Leg Press', 'Legs'],
  ['Leg Curl', 'Legs'],
  ['Standing Calf Raise', 'Legs'],
  ['Deadlift', 'Back'],
  ['Pull-up', 'Back'],
  ['Push-up', 'Chest'],
  ['Crunch', 'Core'],
]

export const starterRoutines = [
  {
    id: 'push',
    name: 'Push Day',
    group: 'Chest, shoulders & triceps',
    color: 'purple',
    exercises: [
      'Barbell Bench Press',
      'Incline Dumbbell Press',
      'Overhead Press',
      'Lateral Raise',
      'Triceps Pushdown',
    ],
  },
  {
    id: 'pull',
    name: 'Pull Day',
    group: 'Back & biceps',
    color: 'blue',
    exercises: [
      'Lat Pulldown',
      'Barbell Row',
      'Seated Cable Row',
      'Dumbbell Curl',
    ],
  },
  {
    id: 'legs',
    name: 'Leg Day',
    group: 'Quads, hamstrings & calves',
    color: 'orange',
    exercises: [
      'Barbell Squat',
      'Romanian Deadlift',
      'Leg Press',
      'Leg Curl',
      'Standing Calf Raise',
    ],
  },
]

export const newId = () =>
  globalThis.crypto?.randomUUID?.() ??
  `${Date.now()}-${Math.random().toString(36).slice(2)}`
export const emptySet = () => ({
  id: newId(),
  weight: '',
  reps: '',
  done: false,
})
export const newExercise = (name, count = 3) => ({
  id: newId(),
  name,
  sets: Array.from({ length: count }, emptySet),
})
export const completedSets = (workout) =>
  workout.exercises.flatMap((exercise) =>
    exercise.sets.filter((set) => set.done),
  )
export const volume = (workout) =>
  completedSets(workout).reduce(
    (total, set) => total + Number(set.weight || 0) * Number(set.reps),
    0,
  )
export const number = (value) =>
  new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 }).format(value)
export const dateLabel = (value) =>
  new Date(value).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
export const duration = (seconds) =>
  `${Math.floor(seconds / 60)}m ${String(seconds % 60).padStart(2, '0')}s`
export const read = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(`lockin-${key}`)) ?? fallback
  } catch {
    return fallback
  }
}

export function dayOffset(offset, from = new Date()) {
  const date = new Date(from)
  date.setDate(date.getDate() + offset)
  return date
}

export function weekStart(from = new Date()) {
  const date = dayOffset(-((from.getDay() + 6) % 7), from)
  date.setHours(0, 0, 0, 0)
  return date
}

export function makeSamples() {
  const today = new Date()
  return [0, 2, 4, 7, 9, 11, 14, 18, 21, 23, 25].map((offset, i) => {
    const routine = starterRoutines[i % starterRoutines.length]
    const exercises = routine.exercises.map((name, j) => ({
      id: `sample-${i}-${j}`,
      name,
      sets: Array.from({ length: 3 }, (_, k) => ({
        id: `sample-${i}-${j}-${k}`,
        weight: Math.max(10, 70 - j * 12 - i * 2),
        reps: 8 + j,
        done: true,
      })),
    }))
    const date = dayOffset(-offset, today)
    return {
      id: `sample-${i}`,
      name: routine.name,
      routineId: routine.id,
      color: routine.color,
      date: date.toISOString(),
      seconds: 2280 + ((i * 379) % 1250),
      exercises,
    }
  })
}
