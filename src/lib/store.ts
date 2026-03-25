import { create } from 'zustand'

interface Store {
  transitioning: boolean
  hoveredLayer:  number   // -1 = none

  setTransitioning: (v: boolean) => void
  setHoveredLayer:  (i: number) => void
}

export const useStore = create<Store>((set) => ({
  transitioning: false,
  hoveredLayer:  -1,

  setTransitioning: (v) => set({ transitioning: v }),
  setHoveredLayer:  (i) => set({ hoveredLayer: i }),
}))
