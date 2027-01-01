import { EventEmitter } from 'events'

// Next.js can load the webhook and SSE routes in separate module bundles.
// Share one bus per server process, including across development reloads.
function createActivityBus() {
  const emitter = new EventEmitter()
  const state = { emitter, lastActivityTime: null as Date | null }
  emitter.setMaxListeners(100)
  emitter.on('activity', () => {
    state.lastActivityTime = new Date()
  })
  return state
}

const server = globalThis as typeof globalThis & {
  userStreamBus?: ReturnType<typeof createActivityBus>
}
const bus = server.userStreamBus ??= createActivityBus()

export const activityEmitter = bus.emitter

export function getLastActivityTime(): Date | null {
  return bus.lastActivityTime
}
