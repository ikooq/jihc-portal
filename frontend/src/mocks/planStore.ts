import type { PlannedActivity } from '@/types'
import { seedPlan } from './activities'

/** In-memory activity plan, shared by the plan and the booking mocks */
let store: PlannedActivity[] | null = null

export const planStore = () => (store ??= seedPlan())

export function resetPlanStore() {
  store = null
}

/** a cancelled booking takes the plan item made with it along */
export function dropPlanFor(bookingId: string) {
  const s = planStore()
  const i = s.findIndex((p) => p.bookingId === bookingId)
  if (i >= 0) s.splice(i, 1)
}
