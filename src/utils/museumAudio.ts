import ballSoundUrl from '../assets/sounds/ballsound.mp3'
import endMusicUrl from '../assets/sounds/endmusic.mp3'
import errorSoundUrl from '../assets/sounds/errorsound.mp3'
import floorMusicUrl from '../assets/sounds/floormusic.mp3'
import glitchSoundUrl from '../assets/sounds/glitchsound.mp3'

interface ManagedTrack {
  audio: HTMLAudioElement
  targetVolume: number
  fadeRaf: number | null
}

let audioMuted = false

let tracks: {
  floor: ManagedTrack
  glitch: ManagedTrack
  error: ManagedTrack
  end: ManagedTrack
} | null = null

let ballPool: HTMLAudioElement[] | null = null
let ballPoolIndex = 0

function createTrack(src: string, targetVolume: number, loop: boolean): ManagedTrack {
  const audio = new Audio(src)
  audio.loop = loop
  audio.preload = 'auto'
  audio.volume = targetVolume
  audio.muted = audioMuted
  return { audio, targetVolume, fadeRaf: null }
}

function getTracks() {
  if (!tracks && typeof Audio !== 'undefined') {
    tracks = {
      floor: createTrack(floorMusicUrl, 0.24, true),
      glitch: createTrack(glitchSoundUrl, 0.55, false),
      error: createTrack(errorSoundUrl, 0.55, false),
      end: createTrack(endMusicUrl, 0.3, true),
    }
  }
  return tracks
}

function cancelFade(track: ManagedTrack) {
  if (track.fadeRaf !== null) {
    window.cancelAnimationFrame(track.fadeRaf)
    track.fadeRaf = null
  }
}

function startTrack(track: ManagedTrack, restart: boolean): Promise<boolean> {
  cancelFade(track)
  track.audio.muted = audioMuted
  if (restart) {
    track.audio.currentTime = 0
  }
  track.audio.volume = track.targetVolume
  const result = track.audio.play()
  if (result && typeof result.then === 'function') {
    return result.then(() => true).catch(() => false)
  }
  return Promise.resolve(true)
}

function fadeOutTrack(track: ManagedTrack, durationMs: number, resetOnStop: boolean) {
  cancelFade(track)
  if (track.audio.paused) {
    if (resetOnStop) track.audio.currentTime = 0
    return
  }
  const startVolume = track.audio.volume
  if (durationMs <= 0 || startVolume <= 0.01) {
    track.audio.pause()
    if (resetOnStop) track.audio.currentTime = 0
    track.audio.volume = track.targetVolume
    return
  }
  const startTime = performance.now()
  const step = (now: number) => {
    const t = Math.min(1, (now - startTime) / durationMs)
    track.audio.volume = Math.max(0, startVolume * (1 - t))
    if (t < 1) {
      track.fadeRaf = window.requestAnimationFrame(step)
    } else {
      track.fadeRaf = null
      track.audio.pause()
      if (resetOnStop) track.audio.currentTime = 0
      track.audio.volume = track.targetVolume
    }
  }
  track.fadeRaf = window.requestAnimationFrame(step)
}

export function setMuseumAudioMuted(muted: boolean) {
  audioMuted = muted
  if (tracks) {
    tracks.floor.audio.muted = muted
    tracks.glitch.audio.muted = muted
    tracks.error.audio.muted = muted
    tracks.end.audio.muted = muted
  }
  if (ballPool) {
    for (const audio of ballPool) {
      audio.muted = muted
    }
  }
}

export function playBallSound() {
  if (typeof Audio === 'undefined' || audioMuted) return
  if (!ballPool) {
    ballPool = Array.from({ length: 4 }, () => {
      const audio = new Audio(ballSoundUrl)
      audio.preload = 'auto'
      audio.volume = 0.28
      audio.muted = audioMuted
      return audio
    })
  }
  const audio = ballPool[ballPoolIndex]
  ballPoolIndex = (ballPoolIndex + 1) % ballPool.length
  audio.muted = audioMuted
  audio.currentTime = 0
  const result = audio.play()
  if (result && typeof result.catch === 'function') {
    result.catch(() => {})
  }
}

export function playFloorMusic(): Promise<boolean> {
  const t = getTracks()
  if (!t) return Promise.resolve(false)
  return startTrack(t.floor, false)
}

export function stopFloorMusic() {
  const t = getTracks()
  if (!t) return
  fadeOutTrack(t.floor, 320, false)
}

export function playGlitchSound() {
  const t = getTracks()
  if (!t) return
  void startTrack(t.glitch, true)
}

export function stopGlitchSound() {
  const t = getTracks()
  if (!t) return
  fadeOutTrack(t.glitch, 180, true)
}

export function playErrorSound() {
  const t = getTracks()
  if (!t) return
  void startTrack(t.error, true)
}

export function stopErrorSound() {
  const t = getTracks()
  if (!t) return
  fadeOutTrack(t.error, 220, true)
}

export function playEndMusic(): Promise<boolean> {
  const t = getTracks()
  if (!t) return Promise.resolve(false)
  return startTrack(t.end, true)
}

export function stopEndMusic() {
  const t = getTracks()
  if (!t) return
  fadeOutTrack(t.end, 320, true)
}

export function stopAllMuseumAudio() {
  stopFloorMusic()
  stopGlitchSound()
  stopErrorSound()
  stopEndMusic()
}
