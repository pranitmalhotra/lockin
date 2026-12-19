import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js'
import { z } from 'zod'
import { addExercise, getExercise, listExercises } from './catalog.js'
import { exerciseKey } from '../src/exercises.js'

const singleLine = (length) =>
  z
    .string()
    .trim()
    .min(1)
    .max(length)
    .refine(
      (value) => !/[\u0000-\u001f\u007f]/u.test(value),
      'Use a single line of text.',
    )
const nameSchema = singleLine(100)
const result = (data) => ({
  content: [{ type: 'text', text: JSON.stringify(data) }],
  structuredContent: data,
})
const error = (text) => ({ isError: true, content: [{ type: 'text', text }] })

function createServer(db) {
  const server = new McpServer({ name: 'lock-in-exercises', version: '1.0.0' })

  server.registerTool(
    'search_exercises',
    {
      description:
        'Search Lock In’s public exercise catalog by exercise name, muscle group, or equipment.',
      inputSchema: {
        query: z.string().trim().max(100).optional(),
        limit: z.number().int().min(1).max(50).optional(),
      },
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ query = '', limit = 25 }) => {
      const filter = exerciseKey(query)
      const matches = (await listExercises(db)).filter(
        ({ name, muscleGroup, equipment }) =>
          [name, muscleGroup, equipment].some(
            (value) => value && exerciseKey(value).includes(filter),
          ),
      )
      return result({
        count: matches.length,
        exercises: matches.slice(0, limit),
      })
    },
  )

  server.registerTool(
    'get_exercise',
    {
      description:
        'Get one catalog exercise by its exact name, including equipment and any description.',
      inputSchema: { name: nameSchema },
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ name }) => {
      const exercise = await getExercise(db, name)
      return exercise
        ? result({ exercise })
        : error('Exercise not found. Use search_exercises to find its name.')
    },
  )

  server.registerTool(
    'add_exercise',
    {
      description:
        'Publish an exercise to the shared Lock In catalog. Catalog entries are visible to everyone who opens the test app. Include exercise metadata only.',
      inputSchema: {
        name: nameSchema,
        muscleGroup: singleLine(60),
        equipment: singleLine(100).optional(),
        description: singleLine(600).optional(),
      },
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async (exercise) => {
      const saved = await addExercise(db, exercise)
      if (saved.status === 'name_taken')
        return error('That exercise name is already in the catalog.')
      return result(saved)
    },
  )

  return server
}

async function validKey(header, expected) {
  if (!header || !expected || header.length > 512) return false
  const encoder = new TextEncoder()
  const digest = async (value) =>
    new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(value)))
  const [actual, target] = await Promise.all([
    digest(header),
    digest(`Bearer ${expected}`),
  ])
  return (
    actual.reduce(
      (difference, byte, i) => difference | (byte ^ target[i]),
      0,
    ) === 0
  )
}

export async function handleMcp(request, env) {
  if (
    !(await validKey(request.headers.get('authorization'), env.LOCKIN_MCP_KEY))
  ) {
    return new Response('A Lock In API key is required.', {
      status: 401,
      headers: { 'Cache-Control': 'no-store' },
    })
  }
  const server = createServer(env.DB)
  const transport = new WebStandardStreamableHTTPServerTransport({
    enableJsonResponse: true,
  })
  await server.connect(transport)
  try {
    return await transport.handleRequest(request)
  } finally {
    await server.close()
  }
}
