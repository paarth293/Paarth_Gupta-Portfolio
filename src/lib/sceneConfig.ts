// ── Palette ───────────────────────────────────────────────
export const COLOR_BG       = 0x0F0F0F
export const COLOR_LAYER    = 0x1A1210
export const COLOR_CYAN     = 0xE07A5F   // terracotta
export const COLOR_PURPLE   = 0xFFB74D   // soft orange
export const COLOR_EMISSIVE = 0x1A0A05   // warm dark emissive
export const COLOR_AMB      = 0x403530   // warm ambient
export const COLOR_KEY      = 0xFFE8D6   // warm key light

// ── Landing Page Layer Colors (Contrasting, No Gold) ──────
export const LAYER_COLORS = [
  0x2A9D8F, // Emerald Green (CONTACT)
  0x48CAE4, // Cerulean Blue (PROJECTS)
  0x9D4EDD, // Amethyst Purple (EXPERIENCE)
  0xE63946, // Ruby Red (SKILLS)
  0xE07A5F, // Terracotta (HERO)
]

// ── Sections ──────────────────────────────────────────────
export const SECTIONS = ['CONTACT', 'PROJECTS', 'EXPERIENCE', 'SKILLS', 'HERO'] as const
export type SectionName = typeof SECTIONS[number]

export const SECTION_ROUTES: Record<SectionName, string> = {
  HERO:       '/home',
  SKILLS:     '/skills',
  EXPERIENCE: '/experience',
  PROJECTS:   '/projects',
  CONTACT:    '/contact',
}

export const SECTION_META: Record<SectionName, { tag: string; sub: string; badge: string }> = {
  HERO:       { tag: '01 / Introduction', sub: 'Full hero section',              badge: 'blockchain developer · web3 builder'      },
  SKILLS:     { tag: '02 / Capabilities', sub: 'Interactive 3D skill network',   badge: 'solidity · react · three.js · rust'       },
  EXPERIENCE: { tag: '03 / Journey',      sub: 'Timeline & hackathons',          badge: 'hackathons · open source · research'      },
  PROJECTS:   { tag: '04 / Work',         sub: 'Cube card carousel',             badge: 'ai agents · crm · resume analyzer'        },
  CONTACT:    { tag: '05 / Connect',      sub: 'Cube-form contact UI',           badge: 'github · linkedin · mail'                 },
}

// ── Layer geometry ────────────────────────────────────────
export const NL       = 5
export const LW       = 2.2
export const LD       = 2.2
export const LH       = 0.15
export const BASE_GAP = 0.09
export const LIFT     = 1.9
export const NG       = NL - 1

export function restY(i: number) {
  return i * (LH + BASE_GAP) - (NL - 1) * (LH + BASE_GAP) / 2
}

// ── Hourglass dot pipes ───────────────────────────────────
export const R_WIDE   = 0.78
export const R_WAIST  = 0.18
export const H_SLICES = 28
export const D_PER_SL = 28
export const TDOTS    = NG * H_SLICES * D_PER_SL

export function hourglassR(t: number) {
  return R_WIDE - (R_WIDE - R_WAIST) * Math.sin(t * Math.PI)
}

// ── Camera ────────────────────────────────────────────────
export const CAM_POS = [3.6, 2.6, 6.0] as const
export const CAM_FOV = 40

// ── Mini cube ─────────────────────────────────────────────
export const MINI_SCALE = 0.28
export const MINI_CAM   = [1.2, 0.9, 2.0] as const

// ── BG particles ─────────────────────────────────────────
export const BG_N = 280

// ── 2D transition dots ────────────────────────────────────
export const TRANS_N    = 140
export const TRANS_DUR  = 0.38
