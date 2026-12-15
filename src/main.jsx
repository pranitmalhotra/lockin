import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Activity,
  ArrowDownToLine,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  Clock3,
  Dumbbell,
  Flame,
  History,
  LayoutDashboard,
  Plus,
  Search,
  Settings,
  Target,
  Trash2,
  TrendingUp,
  Weight,
  X,
} from 'lucide-react'
import {
  completedSets,
  dateLabel,
  dayOffset,
  duration,
  emptySet,
  library,
  makeSamples,
  newExercise,
  newId,
  number,
  read,
  starterRoutines,
  volume,
  weekStart,
} from './workouts'
import './styles.css'

const navigation = [
  ['Overview', LayoutDashboard],
  ['Routines', ClipboardList],
  ['History', History],
  ['Progress', BarChart3],
]
const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const samples = makeSamples()
const isAndroidApp = navigator.userAgent.includes('LockInAndroid')
const isInstalled = () =>
  isAndroidApp ||
  matchMedia('(display-mode: standalone)').matches ||
  navigator.standalone === true

function Badge({ color = 'purple', icon: Icon = Dumbbell, small = false }) {
  return (
    <span className={`badge ${color}${small ? ' small' : ''}`}>
      <Icon size={small ? 17 : 21} strokeWidth={2} />
    </span>
  )
}

function Modal({ title, onClose, children }) {
  const ref = useRef(null)
  useEffect(() => {
    const closeOnEscape = (event) => {
      if (
        event.key === 'Escape' &&
        ref.current === [...document.querySelectorAll('.modal')].at(-1)
      )
        onClose()
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [onClose])
  return (
    <div
      className="overlay"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section
        ref={ref}
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="modal-head">
          <h2>{title}</h2>
          <button className="icon-button" title="Close" onClick={onClose}>
            <X size={20} />
          </button>
        </div>
        {children}
      </section>
    </div>
  )
}

function ExercisePicker({ selected = [], onSelect, onClose }) {
  const [query, setQuery] = useState('')
  const results = library.filter(([name, group]) =>
    `${name} ${group}`.toLowerCase().includes(query.trim().toLowerCase()),
  )
  const custom = query.trim()
  const customExists = [...library.map(([name]) => name), ...selected].some(
    (name) => name.toLowerCase() === custom.toLowerCase(),
  )
  return (
    <Modal title="Add exercise" onClose={onClose}>
      <label className="search">
        <Search size={19} />
        <input
          autoFocus
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          aria-label="Search exercises"
          placeholder="Search exercises"
        />
      </label>
      <div className="exercise-results">
        {results.map(([name, group]) => (
          <button
            className="exercise-option"
            key={name}
            disabled={selected.includes(name)}
            onClick={() => onSelect(name)}
          >
            <Badge small />
            <span>
              <strong>{name}</strong>
              <small>{group}</small>
            </span>
            {selected.includes(name) ? <Check size={18} /> : <Plus size={18} />}
          </button>
        ))}
        {custom && !customExists && (
          <button className="exercise-option" onClick={() => onSelect(custom)}>
            <Badge icon={Plus} small />
            <span>
              <strong>Add “{custom}”</strong>
              <small>Custom exercise</small>
            </span>
            <Plus size={18} />
          </button>
        )}
        {!results.length && customExists && (
          <p className="muted">No matching exercises.</p>
        )}
      </div>
    </Modal>
  )
}

function RoutineCard({ routine, onStart, onEdit }) {
  const Icon =
    routine.id === 'pull' ? Activity : routine.id === 'legs' ? Flame : Dumbbell
  return (
    <article className="routine-card">
      <button
        className="routine-main"
        onClick={onEdit}
        aria-label={`Edit ${routine.name}`}
      >
        <Badge color={routine.color} icon={Icon} />
        <span>
          <strong>{routine.name}</strong>
          <small>{routine.group || 'Custom routine'}</small>
        </span>
        <ChevronRight className="routine-chevron" size={17} />
      </button>
      <div className="routine-bottom">
        <span>{routine.exercises.length} exercises</span>
        <button onClick={onStart}>
          Start <ArrowRight size={14} />
        </button>
      </div>
    </article>
  )
}

function HistoryList({ workouts, demo, onOpen }) {
  if (!workouts.length)
    return (
      <div className="empty">
        <Badge icon={History} />
        <h3>No workouts yet</h3>
        <p>Your completed workouts will appear here.</p>
      </div>
    )
  return (
    <div className="history-list">
      {workouts.map((workout) => (
        <button
          className="history-row"
          key={workout.id}
          onClick={() => onOpen(workout)}
        >
          <Badge
            color={workout.color}
            icon={
              workout.routineId === 'legs'
                ? Flame
                : workout.routineId === 'pull'
                  ? Activity
                  : Dumbbell
            }
          />
          <span className="history-name">
            <strong>{workout.name}</strong>
            <small>
              {dateLabel(workout.date)}
              {demo && <span className="sample-label"> · Sample</span>}
            </small>
          </span>
          <span className="history-measure">
            <Clock3 size={15} />
            {Math.round(workout.seconds / 60)} min
          </span>
          <span className="history-measure history-volume">
            <Weight size={15} />
            {number(volume(workout))} kg
          </span>
          <ChevronRight size={17} className="row-chevron" />
        </button>
      ))}
    </div>
  )
}

function WeekCard({ workouts }) {
  const start = weekStart()
  const days = labels.map((label, index) => {
    const date = dayOffset(index, start)
    return {
      label,
      date,
      trained: workouts.some(
        (workout) =>
          new Date(workout.date).toDateString() === date.toDateString(),
      ),
    }
  })
  const weekCount = workouts.filter(
    (workout) => new Date(workout.date) >= start,
  ).length
  return (
    <section className="panel week-card">
      <div className="panel-heading">
        <h2>This week</h2>
        <CalendarDays size={19} />
      </div>
      <div className="week-days">
        {days.map(({ label, date, trained }) => (
          <div key={label} className="day">
            <span>{label}</span>
            <span
              title={date.toDateString()}
              className={`day-number${trained ? ' trained' : ''}${date.toDateString() === new Date().toDateString() ? ' today' : ''}`}
            >
              {trained ? <Check size={15} strokeWidth={2.7} /> : date.getDate()}
            </span>
          </div>
        ))}
      </div>
      <div className="week-footer">
        <Target size={16} />
        <span>
          <strong>{weekCount} of 3</strong> workouts this week
        </span>
      </div>
    </section>
  )
}

function VolumeChart({ workouts }) {
  const [range, setRange] = useState(4)
  const start = weekStart()
  const weeks = Array.from({ length: range }, (_, i) => {
    const first = dayOffset((i - range + 1) * 7, start)
    const end = dayOffset(7, first)
    return {
      first,
      value: workouts
        .filter(
          (workout) =>
            new Date(workout.date) >= first && new Date(workout.date) < end,
        )
        .reduce((total, workout) => total + volume(workout), 0),
    }
  })
  const highest = Math.max(...weeks.map((week) => week.value), 1)
  const step = highest >= 4000 ? 1000 : highest >= 400 ? 100 : 10
  const max = Math.ceil(highest / (4 * step)) * 4 * step
  const total = weeks.reduce((sum, week) => sum + week.value, 0)
  const axis = (value) =>
    value >= 1000 ? `${number(value / 1000)}k` : number(value)
  return (
    <section className="panel chart-card">
      <div className="panel-heading">
        <h2>Training volume</h2>
        <label className="chart-select">
          <select
            aria-label="Training volume date range"
            value={range}
            onChange={(event) => setRange(Number(event.target.value))}
          >
            <option value={4}>4 weeks</option>
            <option value={8}>8 weeks</option>
            <option value={12}>12 weeks</option>
          </select>
          <ChevronDown size={13} />
        </label>
      </div>
      <div className="chart-total">
        {number(total)} <span>kg</span>
      </div>
      <p className="chart-subtitle">Total weight lifted</p>
      <div
        className="chart"
        role="img"
        aria-label={weeks
          .map(
            ({ first, value }) =>
              `${dateLabel(first)}: ${number(value)} kilograms`,
          )
          .join(', ')}
      >
        <div className="chart-grid">
          {[4, 3, 2, 1, 0].map((mark) => (
            <div key={mark}>
              <span>{axis((max * mark) / 4)}</span>
              <i />
            </div>
          ))}
        </div>
        <div className="chart-bars">
          {weeks.map(({ first, value }, index) => (
            <div className="bar-column" key={first.toISOString()}>
              <div
                title={`${dateLabel(first)} · ${number(value)} kg`}
                className={`bar${index === weeks.length - 1 ? ' current' : ''}`}
                style={{ height: `${Math.max(2, (value / max) * 100)}%` }}
              />
              {(range <= 4 || index % 2 === 0) && (
                <span>
                  {first.toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                  })}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function Stats({ workouts }) {
  const stats = [
    {
      icon: Dumbbell,
      color: 'purple',
      title: 'Workouts',
      value: workouts.length,
      caption: 'Total sessions',
    },
    {
      icon: Weight,
      color: 'blue',
      title: 'Volume lifted',
      value: number(
        workouts.reduce((total, workout) => total + volume(workout), 0),
      ),
      unit: 'kg',
      caption: 'Across all workouts',
    },
    {
      icon: Clock3,
      color: 'orange',
      title: 'Time training',
      value: number(
        workouts.reduce((total, workout) => total + workout.seconds, 0) / 3600,
      ),
      unit: 'hrs',
      caption: 'Total time logged',
    },
  ]
  return (
    <div className="stats">
      {stats.map(({ icon, color, title, value, unit, caption }) => (
        <article className="stat-card" key={title}>
          <div className="stat-label">
            <Badge icon={icon} color={color} small />
            {title}
          </div>
          <div className="stat-value">
            {value}
            {unit && <span> {unit}</span>}
          </div>
          <small>{caption}</small>
        </article>
      ))}
    </div>
  )
}

function ActiveWorkout({ active, onChange, onFinish, onDiscard }) {
  const [now, setNow] = useState(Date.now())
  const [picker, setPicker] = useState(false)
  const [discard, setDiscard] = useState(false)
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])
  const seconds = Math.max(0, Math.floor((now - active.started) / 1000))
  const count = completedSets(active).length
  const changeExercise = (id, update) =>
    onChange({
      ...active,
      exercises: active.exercises.map((exercise) =>
        exercise.id === id ? update(exercise) : exercise,
      ),
    })
  const changeSet = (exerciseId, setId, changes) =>
    changeExercise(exerciseId, (exercise) => ({
      ...exercise,
      sets: exercise.sets.map((set) =>
        set.id === setId ? { ...set, ...changes } : set,
      ),
    }))
  return (
    <>
      <div className="page-head">
        <div>
          <h1>Workout in progress</h1>
          <p>
            <Clock3 size={16} /> {duration(seconds)}{' '}
            <span className="inline-dot">·</span> {count} completed{' '}
            {count === 1 ? 'set' : 'sets'}
          </p>
        </div>
        <button
          className="primary"
          disabled={!count}
          onClick={() => onFinish(seconds)}
        >
          <Check size={18} /> Finish workout
        </button>
      </div>
      <label className="field workout-title">
        Workout name
        <input
          value={active.name}
          onChange={(event) =>
            onChange({ ...active, name: event.target.value })
          }
        />
      </label>
      <div className="active-exercises">
        {active.exercises.map((exercise) => (
          <section className="panel log-card" key={exercise.id}>
            <div className="log-heading">
              <Badge small />
              <h2>{exercise.name}</h2>
              <button
                className="icon-button"
                title={`Remove ${exercise.name}`}
                onClick={() =>
                  onChange({
                    ...active,
                    exercises: active.exercises.filter(
                      (item) => item.id !== exercise.id,
                    ),
                  })
                }
              >
                <Trash2 size={17} />
              </button>
            </div>
            <div className="set-grid set-labels">
              <span>Set</span>
              <span>Weight (kg)</span>
              <span>Reps</span>
              <span>Done</span>
              <span />
            </div>
            {exercise.sets.map((set, index) => {
              const valid =
                set.reps !== '' &&
                Number.isInteger(Number(set.reps)) &&
                Number(set.reps) > 0 &&
                Number(set.weight || 0) >= 0
              return (
                <div
                  className={`set-grid set-row${set.done ? ' completed' : ''}`}
                  key={set.id}
                >
                  <span>{index + 1}</span>
                  <input
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="any"
                    value={set.weight}
                    placeholder="0"
                    aria-label={`${exercise.name} set ${index + 1} weight`}
                    onChange={(event) =>
                      changeSet(exercise.id, set.id, {
                        weight: event.target.value,
                        done: false,
                      })
                    }
                  />
                  <input
                    type="number"
                    inputMode="numeric"
                    min="1"
                    step="1"
                    value={set.reps}
                    placeholder="0"
                    aria-label={`${exercise.name} set ${index + 1} reps`}
                    onChange={(event) =>
                      changeSet(exercise.id, set.id, {
                        reps: event.target.value,
                        done: false,
                      })
                    }
                  />
                  <button
                    className="set-check"
                    disabled={!valid}
                    aria-pressed={set.done}
                    title={`Mark set ${index + 1} ${set.done ? 'incomplete' : 'complete'}`}
                    onClick={() =>
                      changeSet(exercise.id, set.id, { done: !set.done })
                    }
                  >
                    <Check size={17} />
                  </button>
                  <button
                    className="icon-button remove-set"
                    title={`Remove set ${index + 1}`}
                    onClick={() =>
                      changeExercise(exercise.id, (item) => ({
                        ...item,
                        sets: item.sets.filter((row) => row.id !== set.id),
                      }))
                    }
                  >
                    <X size={15} />
                  </button>
                </div>
              )
            })}
            <button
              className="soft-button add-set"
              onClick={() =>
                changeExercise(exercise.id, (item) => ({
                  ...item,
                  sets: [...item.sets, emptySet()],
                }))
              }
            >
              <Plus size={16} /> Add set
            </button>
          </section>
        ))}
      </div>
      {active.exercises.length === 0 && (
        <div className="panel empty">
          <Badge />
          <h3>Add your first exercise</h3>
          <p>Choose an exercise to start logging sets.</p>
        </div>
      )}
      <div className="workout-actions">
        <button className="primary" onClick={() => setPicker(true)}>
          <Plus size={18} /> Add exercise
        </button>
        <button className="danger-button" onClick={() => setDiscard(true)}>
          Discard workout
        </button>
      </div>
      {picker && (
        <ExercisePicker
          selected={active.exercises.map((exercise) => exercise.name)}
          onClose={() => setPicker(false)}
          onSelect={(name) => {
            onChange({
              ...active,
              exercises: [...active.exercises, newExercise(name)],
            })
            setPicker(false)
          }}
        />
      )}
      {discard && (
        <Modal title="Discard workout?" onClose={() => setDiscard(false)}>
          <p className="muted">
            This will remove the exercises and sets from your current session.
          </p>
          <div className="modal-actions">
            <button className="secondary" onClick={() => setDiscard(false)}>
              Keep workout
            </button>
            <button className="primary danger" onClick={onDiscard}>
              Discard
            </button>
          </div>
        </Modal>
      )}
    </>
  )
}

function RoutineEditor({ routine, onSave, onDelete, onClose }) {
  const [name, setName] = useState(routine?.name ?? '')
  const [group, setGroup] = useState(routine?.group ?? '')
  const [exercises, setExercises] = useState(routine?.exercises ?? [])
  const [picker, setPicker] = useState(false)
  const [deleting, setDeleting] = useState(false)
  return (
    <>
      <Modal title={routine ? 'Edit routine' : 'New routine'} onClose={onClose}>
        <form
          onSubmit={(event) => {
            event.preventDefault()
            if (name.trim() && exercises.length)
              onSave({
                id: routine?.id ?? newId(),
                name: name.trim(),
                group: group.trim(),
                color: routine?.color ?? 'purple',
                exercises,
              })
          }}
        >
          <label className="field">
            Routine name
            <input
              autoFocus
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Upper Body"
              required
              maxLength={80}
            />
          </label>
          <label className="field">
            Description <span>(optional)</span>
            <input
              value={group}
              onChange={(event) => setGroup(event.target.value)}
              placeholder="e.g. Chest and back"
              maxLength={100}
            />
          </label>
          <div className="mini-exercises">
            {exercises.map((exercise) => (
              <div key={exercise}>
                <span>{exercise}</span>
                <button
                  className="icon-button"
                  type="button"
                  title={`Remove ${exercise}`}
                  onClick={() =>
                    setExercises(exercises.filter((item) => item !== exercise))
                  }
                >
                  <X size={16} />
                </button>
              </div>
            ))}
          </div>
          <button
            className="soft-button"
            type="button"
            onClick={() => setPicker(true)}
          >
            <Plus size={17} /> Add exercise
          </button>
          <div className="modal-actions">
            {routine && (
              <button
                className="danger-button push-left"
                type="button"
                onClick={() => setDeleting(true)}
              >
                Delete routine
              </button>
            )}
            <button
              className="primary"
              disabled={!name.trim() || !exercises.length}
              type="submit"
            >
              Save routine
            </button>
          </div>
        </form>
      </Modal>
      {picker && (
        <ExercisePicker
          selected={exercises}
          onClose={() => setPicker(false)}
          onSelect={(exercise) => {
            setExercises([...exercises, exercise])
            setPicker(false)
          }}
        />
      )}
      {deleting && (
        <Modal title="Delete this routine?" onClose={() => setDeleting(false)}>
          <p className="muted">
            Past workouts logged with this routine will still appear in your
            history.
          </p>
          <div className="modal-actions">
            <button className="secondary" onClick={() => setDeleting(false)}>
              Cancel
            </button>
            <button className="primary danger" onClick={onDelete}>
              Delete routine
            </button>
          </div>
        </Modal>
      )}
    </>
  )
}

function WorkoutDetails({ workout, onClose, sample, onDelete }) {
  const [deleting, setDeleting] = useState(false)
  return (
    <Modal title={workout.name} onClose={onClose}>
      <p className="detail-meta">
        {dateLabel(workout.date)} · {duration(workout.seconds)} ·{' '}
        {number(volume(workout))} kg
      </p>
      <div className="detail-exercises">
        {workout.exercises.map((exercise) => (
          <section key={exercise.id}>
            <h3>{exercise.name}</h3>
            {exercise.sets
              .filter((set) => set.done)
              .map((set, index) => (
                <div key={set.id}>
                  <span>Set {index + 1}</span>
                  <strong>
                    {number(Number(set.weight || 0))} kg × {set.reps}
                  </strong>
                </div>
              ))}
          </section>
        ))}
      </div>
      {!sample && (
        <div className="modal-actions">
          {deleting ? (
            <>
              <button className="secondary" onClick={() => setDeleting(false)}>
                Cancel
              </button>
              <button className="primary danger" onClick={onDelete}>
                Delete this workout
              </button>
            </>
          ) : (
            <button className="danger-button" onClick={() => setDeleting(true)}>
              Delete workout
            </button>
          )}
        </div>
      )}
    </Modal>
  )
}

function App() {
  const [routines, setRoutines] = useState(() =>
    read('routines', starterRoutines),
  )
  const [history, setHistory] = useState(() => read('history', []))
  const [demo, setDemo] = useState(() => read('demo', true))
  const [active, setActive] = useState(() => read('active', null))
  const [page, setPage] = useState(() => (active ? 'Active' : 'Overview'))
  const [modal, setModal] = useState(null)
  const [toast, setToast] = useState('')
  const [installPrompt, setInstallPrompt] = useState(null)
  const [installed, setInstalled] = useState(isInstalled)
  const workouts = demo && !history.length ? samples : history
  const showingSamples = workouts === samples
  const closeModal = () => setModal(null)

  useEffect(() => {
    localStorage.setItem('lockin-routines', JSON.stringify(routines))
  }, [routines])
  useEffect(() => {
    localStorage.setItem('lockin-history', JSON.stringify(history))
  }, [history])
  useEffect(() => {
    localStorage.setItem('lockin-active', JSON.stringify(active))
  }, [active])
  useEffect(() => {
    localStorage.setItem('lockin-demo', JSON.stringify(demo))
  }, [demo])
  useEffect(() => {
    if (!toast) return
    const timeout = setTimeout(() => setToast(''), 3000)
    return () => clearTimeout(timeout)
  }, [toast])
  useEffect(() => {
    const capture = (event) => {
      event.preventDefault()
      setInstallPrompt(event)
    }
    const markInstalled = () => {
      setInstallPrompt(null)
      setInstalled(true)
      setModal(null)
    }
    window.addEventListener('beforeinstallprompt', capture)
    window.addEventListener('appinstalled', markInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', capture)
      window.removeEventListener('appinstalled', markInstalled)
    }
  }, [])

  function navigate(destination) {
    setPage(destination)
    window.scrollTo(0, 0)
  }

  async function install() {
    if (!installPrompt) {
      setModal({ type: 'install' })
      return
    }
    await installPrompt.prompt()
    setInstallPrompt(null)
  }

  function start(routine) {
    if (!active) {
      const name = routine?.name ?? 'Workout'
      setActive({
        id: newId(),
        name,
        routineId: routine?.id ?? null,
        color: routine?.color ?? 'purple',
        started: Date.now(),
        exercises:
          routine?.exercises.map((exercise) => newExercise(exercise)) ?? [],
      })
    }
    navigate('Active')
  }

  function finish(seconds) {
    const exercises = active.exercises
      .map((exercise) => ({
        ...exercise,
        sets: exercise.sets.filter((set) => set.done),
      }))
      .filter((exercise) => exercise.sets.length)
    if (!exercises.length) return
    setHistory([
      {
        ...active,
        name: active.name.trim() || 'Workout',
        date: new Date().toISOString(),
        seconds,
        exercises,
      },
      ...history,
    ])
    setDemo(false)
    setActive(null)
    navigate('History')
    setToast('Workout saved')
  }

  const routineCards = (items = routines) =>
    items.map((routine) => (
      <RoutineCard
        key={routine.id}
        routine={routine}
        onStart={() => start(routine)}
        onEdit={() => setModal({ type: 'routine', routine })}
      />
    ))
  const historyList = (items) => (
    <HistoryList
      workouts={items}
      demo={showingSamples}
      onOpen={(workout) => setModal({ type: 'workout', workout })}
    />
  )
  const today = new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <button
          className="brand"
          onClick={() => navigate('Overview')}
          aria-label="Lock In overview"
        >
          <span className="brand-mark">
            <Dumbbell size={24} strokeWidth={2.6} />
          </span>
          <span>
            lock<span>in</span>
            <b>.</b>
          </span>
        </button>
        <div className="nav-section">
          <p>Workspace</p>
          <nav aria-label="Main navigation">
            {navigation.map(([name, Icon]) => (
              <button
                key={name}
                className={page === name ? 'selected' : ''}
                aria-current={page === name ? 'page' : undefined}
                onClick={() => navigate(name)}
              >
                <Icon size={19} />
                <span>{name}</span>
              </button>
            ))}
          </nav>
        </div>
        <div className="sidebar-bottom">
          {!installed && (
            <button className="sidebar-install" onClick={install}>
              <ArrowDownToLine size={18} />
              <span>Install app</span>
            </button>
          )}
          <button
            className="profile"
            onClick={() => setModal({ type: 'settings' })}
          >
            <span className="avatar">
              <Dumbbell size={18} />
            </span>
            <span>
              <strong>My training</strong>
              <small>Personal workspace</small>
            </span>
            <Settings size={17} />
          </button>
        </div>
      </aside>
      <main className="main">
        <div className="mobile-top">
          <button
            className="brand"
            onClick={() => navigate('Overview')}
            aria-label="Lock In overview"
          >
            <span className="brand-mark">
              <Dumbbell size={20} strokeWidth={2.6} />
            </span>
            <span>
              lock<span>in</span>
              <b>.</b>
            </span>
          </button>
          <div>
            {!installed && (
              <button
                className="icon-button"
                title="Install app"
                onClick={install}
              >
                <ArrowDownToLine size={20} />
              </button>
            )}
            <button
              className="icon-button"
              title="Settings"
              onClick={() => setModal({ type: 'settings' })}
            >
              <Settings size={20} />
            </button>
          </div>
        </div>
        {page === 'Overview' && (
          <>
            <div className="page-head dashboard-head">
              <div>
                <p className="eyebrow">{today}</p>
                <h1>Training overview</h1>
                <p>
                  {showingSamples
                    ? 'Showing sample data until you log your first workout.'
                    : 'Track your workouts and see your progress.'}
                </p>
              </div>
              <button
                className="primary overview-start"
                onClick={() => start()}
              >
                {active ? <Activity size={19} /> : <Plus size={19} />}
                {active ? 'Resume workout' : 'New workout'}
              </button>
            </div>
            <div className="dashboard">
              <div className="dashboard-main">
                <section className="hero">
                  <div className="hero-content">
                    <span className="hero-label">
                      <span /> WORKOUT TRACKER
                    </span>
                    <h2>
                      <span>Make every</span> rep count.
                    </h2>
                    <button onClick={() => start()}>
                      {active ? 'Resume workout' : 'Start a workout'}
                      <ArrowRight size={16} strokeWidth={2.6} />
                    </button>
                  </div>
                </section>
                <Stats workouts={workouts} />
                <section className="dashboard-section">
                  <div className="section-heading">
                    <h2>My routines</h2>
                    <button
                      className="text-button"
                      onClick={() => setModal({ type: 'routine' })}
                    >
                      <Plus size={17} /> New routine
                    </button>
                  </div>
                  {routines.length ? (
                    <div className="routine-grid">
                      {routineCards(routines.slice(0, 3))}
                    </div>
                  ) : (
                    <div className="panel empty">
                      <h3>No routines yet</h3>
                      <p>Save a group of exercises to reuse it later.</p>
                    </div>
                  )}
                  {routines.length > 3 && (
                    <button
                      className="text-button more-routines"
                      onClick={() => navigate('Routines')}
                    >
                      View all routines <ArrowRight size={15} />
                    </button>
                  )}
                </section>
                <section className="dashboard-section recent">
                  <div className="section-heading">
                    <h2>Recent workouts</h2>
                    <button
                      className="text-button"
                      onClick={() => navigate('History')}
                    >
                      View history <ArrowUpRight size={16} />
                    </button>
                  </div>
                  <div className="panel">
                    {historyList(workouts.slice(0, 3))}
                  </div>
                </section>
              </div>
              <aside className="dashboard-side">
                <WeekCard workouts={workouts} />
                <VolumeChart workouts={workouts} />
                <section className="panel quick-card">
                  <div className="quick-copy">
                    <Badge icon={TrendingUp} small />
                    <h2>Workout progress</h2>
                    <p>See your best sets across workouts.</p>
                  </div>
                  <button
                    className="text-button"
                    onClick={() => navigate('Progress')}
                  >
                    View progress <ArrowRight size={15} />
                  </button>
                </section>
              </aside>
            </div>
          </>
        )}
        {page === 'Routines' && (
          <>
            <div className="page-head">
              <div>
                <h1>My routines</h1>
                <p>Save your go-to workouts so they’re ready next time.</p>
              </div>
              <button
                className="primary"
                onClick={() => setModal({ type: 'routine' })}
              >
                <Plus size={18} /> New routine
              </button>
            </div>
            {routines.length ? (
              <div className="routine-grid full-routines">{routineCards()}</div>
            ) : (
              <div className="panel empty">
                <Badge icon={ClipboardList} />
                <h3>No routines yet</h3>
                <p>Create a routine to get started.</p>
              </div>
            )}
          </>
        )}
        {page === 'History' && (
          <>
            <div className="page-head">
              <div>
                <h1>Workout history</h1>
                <p>
                  {showingSamples
                    ? 'Sample workouts. Your first saved workout replaces these.'
                    : 'See the exercises and sets from past workouts.'}
                </p>
              </div>
              <button className="primary" onClick={() => start()}>
                <Plus size={18} /> {active ? 'Resume workout' : 'New workout'}
              </button>
            </div>
            <div className="panel">{historyList(workouts)}</div>
          </>
        )}
        {page === 'Progress' && (
          <Progress workouts={workouts} demo={showingSamples} />
        )}
        {page === 'Active' && active && (
          <>
            <button
              className="text-button back-button"
              onClick={() => navigate('Overview')}
            >
              <ArrowLeft size={16} /> Overview
            </button>
            <ActiveWorkout
              active={active}
              onChange={setActive}
              onFinish={finish}
              onDiscard={() => {
                setActive(null)
                navigate('Overview')
              }}
            />
          </>
        )}
      </main>
      {page !== 'Active' && active && (
        <button className="resume-fab primary" onClick={() => start()}>
          <Activity size={18} /> Resume workout
        </button>
      )}
      {modal?.type === 'routine' && (
        <RoutineEditor
          routine={modal.routine}
          onClose={closeModal}
          onDelete={() => {
            setRoutines(routines.filter((item) => item.id !== modal.routine.id))
            closeModal()
          }}
          onSave={(routine) => {
            setRoutines(
              modal.routine
                ? routines.map((item) =>
                    item.id === routine.id ? routine : item,
                  )
                : [...routines, routine],
            )
            closeModal()
            setToast('Routine saved')
          }}
        />
      )}
      {modal?.type === 'workout' && (
        <WorkoutDetails
          workout={modal.workout}
          sample={showingSamples}
          onClose={closeModal}
          onDelete={() => {
            setHistory(
              history.filter((workout) => workout.id !== modal.workout.id),
            )
            closeModal()
            setToast('Workout deleted')
          }}
        />
      )}
      {modal?.type === 'install' && (
        <Modal title="Install Lock In" onClose={closeModal}>
          <p className="muted">
            On iPhone or iPad, open this page in Safari, tap Share, then tap Add
            to Home Screen.
          </p>
          <p className="muted">
            On Android or desktop, open the browser menu and look for Install or
            Add to Home Screen.
          </p>
          <div className="modal-actions">
            <button className="primary" onClick={closeModal}>
              Done
            </button>
          </div>
        </Modal>
      )}
      {modal?.type === 'settings' && (
        <Modal title="Settings" onClose={closeModal}>
          <p className="muted">
            Lock In stores your workouts and routines on this device. Weights
            are logged in kilograms.
          </p>
          {history.length === 0 && (
            <label className="setting-row">
              <span>Show sample workouts</span>
              <input
                type="checkbox"
                checked={demo}
                onChange={(event) => setDemo(event.target.checked)}
              />
            </label>
          )}
          {!installed && (
            <button className="soft-button" onClick={install}>
              <ArrowDownToLine size={17} /> Install app
            </button>
          )}
        </Modal>
      )}
      {toast && (
        <div className="toast" role="status">
          <Check size={19} />
          {toast}
        </div>
      )}
    </div>
  )
}

function Progress({ workouts, demo }) {
  const best = new Map()
  for (const workout of workouts) {
    for (const exercise of workout.exercises) {
      for (const set of exercise.sets.filter((item) => item.done)) {
        const previous = best.get(exercise.name)
        const weight = Number(set.weight || 0)
        const reps = Number(set.reps)
        if (
          !previous ||
          weight > previous.weight ||
          (weight === previous.weight && reps > previous.reps)
        )
          best.set(exercise.name, { weight, reps })
      }
    }
  }
  return (
    <>
      <div className="page-head">
        <div>
          <h1>Progress</h1>
          <p>
            {demo
              ? 'Training trends and best sets from sample workouts.'
              : 'Training volume and your heaviest sets.'}
          </p>
        </div>
      </div>
      <div className="progress-grid">
        <VolumeChart workouts={workouts} />
        <WeekCard workouts={workouts} />
      </div>
      <section className="dashboard-section">
        <div className="section-heading">
          <h2>Best sets</h2>
        </div>
        <div className="panel best-list">
          {best.size ? (
            [...best.entries()]
              .sort(([first], [second]) => first.localeCompare(second))
              .map(([name, set]) => (
                <div key={name}>
                  <Badge small />
                  <strong>{name}</strong>
                  <span>
                    {number(set.weight)} kg × {set.reps}
                  </span>
                </div>
              ))
          ) : (
            <div className="empty">
              <h3>No sets logged yet</h3>
              <p>Finish a workout to see your best sets.</p>
            </div>
          )}
        </div>
      </section>
    </>
  )
}

createRoot(document.getElementById('root')).render(<App />)
if (import.meta.env.PROD && !isAndroidApp && 'serviceWorker' in navigator) {
  navigator.serviceWorker
    .register('/sw.js')
    .catch((error) => console.warn('Offline setup failed', error))
}
