import { exerciseKey, starterExercises } from '../src/exercises.js'

const starterByName = new Map(
  starterExercises.map((exercise) => [exerciseKey(exercise.name), exercise]),
)
const columns = 'name, muscle_group AS muscleGroup, equipment, description'

export async function listExercises(db) {
  const { results } = await db
    .prepare(`SELECT ${columns} FROM exercise_catalog ORDER BY name_key`)
    .all()
  return [...starterExercises, ...results].sort((a, b) =>
    a.name.localeCompare(b.name),
  )
}

export async function getExercise(db, name) {
  const key = exerciseKey(name)
  return (
    starterByName.get(key) ??
    db
      .prepare(`SELECT ${columns} FROM exercise_catalog WHERE name_key = ?`)
      .bind(key)
      .first()
  )
}

export async function addExercise(db, exercise) {
  const { name, muscleGroup, equipment = null, description = null } = exercise
  const key = exerciseKey(name)
  if (starterByName.has(key)) return { status: 'name_taken' }

  const result = await db
    .prepare(
      `INSERT INTO exercise_catalog (name_key, name, muscle_group, equipment, description)
     VALUES (?, ?, ?, ?, ?) ON CONFLICT(name_key) DO NOTHING`,
    )
    .bind(key, name, muscleGroup, equipment, description)
    .run()

  if (result.meta.changes) return { status: 'added', exercise }

  const saved = await getExercise(db, name)
  if (
    saved.name === name &&
    saved.muscleGroup === muscleGroup &&
    saved.equipment === equipment &&
    saved.description === description
  ) {
    return { status: 'already_added', exercise: saved }
  }
  return { status: 'name_taken' }
}
