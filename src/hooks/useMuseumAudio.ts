import { useEffect } from 'react'
import {
  playEndMusic,
  playErrorSound,
  playFloorMusic,
  playGlitchSound,
  stopEndMusic,
  stopErrorSound,
  stopFloorMusic,
  stopGlitchSound,
} from '../utils/museumAudio'

interface MuseumAudioOptions {
  isGlitch: boolean
  isFloorMusicActive: boolean
  isNotFound: boolean
}

export function useMuseumAudio({
  isGlitch,
  isFloorMusicActive,
  isNotFound,
}: MuseumAudioOptions) {
  useEffect(() => {
    if (isGlitch) {
      playGlitchSound()
      return () => stopGlitchSound()
    }
    stopGlitchSound()
  }, [isGlitch])

  useEffect(() => {
    if (!isFloorMusicActive) {
      stopFloorMusic()
      return
    }

    let cancelled = false
    let unlockCleanup: (() => void) | null = null

    void playFloorMusic().then((started) => {
      if (cancelled || started) return
      const unlock = () => {
        if (cancelled) return
        void playFloorMusic()
        unlockCleanup?.()
        unlockCleanup = null
      }
      window.addEventListener('pointerdown', unlock, { passive: true })
      window.addEventListener('keydown', unlock)
      window.addEventListener('wheel', unlock, { passive: true })
      unlockCleanup = () => {
        window.removeEventListener('pointerdown', unlock)
        window.removeEventListener('keydown', unlock)
        window.removeEventListener('wheel', unlock)
      }
    })

    return () => {
      cancelled = true
      unlockCleanup?.()
    }
  }, [isFloorMusicActive])

  useEffect(() => {
    if (!isNotFound) {
      stopErrorSound()
      stopEndMusic()
      return
    }

    let cancelled = false
    let unlockCleanup: (() => void) | null = null

    playErrorSound()
    void playEndMusic().then((started) => {
      if (cancelled || started) return
      const unlock = () => {
        if (cancelled) return
        void playEndMusic()
        unlockCleanup?.()
        unlockCleanup = null
      }
      window.addEventListener('pointerdown', unlock, { passive: true })
      window.addEventListener('keydown', unlock)
      unlockCleanup = () => {
        window.removeEventListener('pointerdown', unlock)
        window.removeEventListener('keydown', unlock)
      }
    })

    return () => {
      cancelled = true
      unlockCleanup?.()
      stopErrorSound()
      stopEndMusic()
    }
  }, [isNotFound])
}
