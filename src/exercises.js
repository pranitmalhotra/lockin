const starters = [
  ['Barbell Bench Press', 'Chest', 'Barbell'],
  ['Incline Dumbbell Press', 'Chest', 'Dumbbells'],
  ['Cable Fly', 'Chest', 'Cable machine'],
  ['Overhead Press', 'Shoulders', 'Barbell'],
  ['Lateral Raise', 'Shoulders', 'Dumbbells'],
  ['Triceps Pushdown', 'Arms', 'Cable machine'],
  ['Lat Pulldown', 'Back', 'Cable machine'],
  ['Barbell Row', 'Back', 'Barbell'],
  ['Seated Cable Row', 'Back', 'Cable machine'],
  ['Dumbbell Curl', 'Arms', 'Dumbbells'],
  ['Face Pull', 'Shoulders', 'Cable machine'],
  ['Barbell Squat', 'Legs', 'Barbell'],
  ['Romanian Deadlift', 'Legs', 'Barbell'],
  ['Leg Press', 'Legs', 'Leg press machine'],
  ['Leg Curl', 'Legs', 'Leg curl machine'],
  ['Standing Calf Raise', 'Legs', 'Calf raise machine'],
  ['Deadlift', 'Back', 'Barbell'],
  ['Pull-up', 'Back', 'Pull-up bar'],
  ['Push-up', 'Chest', 'Bodyweight'],
  ['Crunch', 'Core', 'Bodyweight'],
]

export const starterExercises = starters.map(
  ([name, muscleGroup, equipment]) => ({
    name,
    muscleGroup,
    equipment,
  }),
)

export const exerciseKey = (name) =>
  name.normalize('NFKC').trim().replace(/\s+/gu, ' ').toLowerCase()
