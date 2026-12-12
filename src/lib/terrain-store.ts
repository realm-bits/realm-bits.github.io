import { useSyncExternalStore } from 'react'
import type { Page } from '@/lib/router'

/**
 * Tiny shared store between the React pages and the WebGL terrain, so the lazily
 * loaded engine never needs props threaded through the tree.
 *  - page: the current page, which sets the camera view behind its header
 *  - layers: which research areas are highlighted (PILLAR_ORDER order)
 *  - visiblePubIds: papers that pass the current publication filters
 *  - activePubId: the paper whose pin pulses (publications page only)
 */
export type TerrainState = {
  readonly page: Page
  readonly layers: readonly boolean[]
  readonly visiblePubIds: ReadonlySet<string> | null
  readonly activePubId: string | null
}

let state: TerrainState = {
  page: 'home',
  layers: [true, true, true, true],
  visiblePubIds: null,
  activePubId: null,
}

const listeners = new Set<() => void>()

export const terrainStore = {
  get: (): TerrainState => state,
  set(patch: Partial<TerrainState>) {
    state = { ...state, ...patch }
    listeners.forEach((l) => l())
  },
  subscribe(listener: () => void): () => void {
    listeners.add(listener)
    return () => listeners.delete(listener)
  },
}

export function useTerrainState<T>(select: (s: TerrainState) => T): T {
  return useSyncExternalStore(terrainStore.subscribe, () => select(state))
}
