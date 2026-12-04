import { useEffect } from 'react'
import { getFloor } from '../data/floors'

interface DocumentTitleOptions {
  isDemoCafe: boolean
  isNotFound: boolean
  isMuseum: boolean
  pageYear: number
}

export function useDocumentTitle({
  isDemoCafe,
  isNotFound,
  isMuseum,
  pageYear,
}: DocumentTitleOptions) {
  useEffect(() => {
    if (isDemoCafe) {
      document.title = 'Démo Café - litha-coffee-component'
      return
    }
    if (isNotFound) {
      document.title = '404 - Étage introuvable | Musée de la Découverte Humaine'
      return
    }
    if (isMuseum) {
      if (pageYear === 2026) {
        document.title = 'Étage spécial Decathlon (2026) | Musée de la Découverte Humaine'
        return
      }
      const floor = getFloor(pageYear)
      document.title = floor
        ? `Étage ${floor.number} (${floor.from}–${floor.to}) - ${floor.title} | Musée`
        : `Époque ${pageYear} - Musée de la Découverte Humaine`
      return
    }
    document.title = 'Nuitudiants AI'
  }, [isDemoCafe, isMuseum, isNotFound, pageYear])
}
