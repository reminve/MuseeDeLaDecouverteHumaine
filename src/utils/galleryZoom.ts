export type GalleryZoom = {
  scale: number
  x: number
  y: number
}

const DIALOG_RIGHT = 48
const DIALOG_GAP = 32
const TARGET_Y = 0.48
const MAX_SCALE = 2.2

function dialogWidth(viewportWidth: number): number {
  return Math.min(460, Math.max(320, viewportWidth * 0.34))
}

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

export function computeExhibitZoom(
  frame: HTMLElement,
  floorEl: HTMLElement,
  scrollLeft: number,
  currentZoom: GalleryZoom | null,
): GalleryZoom {
  const box = frame.getBoundingClientRect()
  const label = frame.parentElement?.querySelector('.exhibit__label')?.getBoundingClientRect()
  const bottom = label ? label.bottom : box.bottom
  const area = floorEl.getBoundingClientRect()

  const cur = currentZoom ?? { scale: 1, x: 0, y: 0 }
  const left = (box.left - area.left + scrollLeft - cur.x) / cur.scale
  const top = (box.top - area.top - cur.y) / cur.scale
  const width = box.width / cur.scale
  const height = (bottom - box.top) / cur.scale

  const freeWidth = area.width - DIALOG_RIGHT - dialogWidth(area.width) - DIALOG_GAP
  const scale = Math.min(MAX_SCALE, (area.height * 0.7) / height, (freeWidth * 0.85) / width)
  const y = area.height * TARGET_Y - (top + height / 2) * scale

  return {
    scale,
    x: freeWidth / 2 + scrollLeft - (left + width / 2) * scale,
    y: Math.min(0, Math.max(area.height * (1 - scale), y)),
  }
}
