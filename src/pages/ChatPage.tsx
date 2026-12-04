import { useState, type FormEvent, type KeyboardEvent } from 'react'
import logo from '../assets/logo.png'
import './ChatPage.css'

type Props = {
  prompt: string | null
  thinking: boolean
  onSubmit: (value: string) => void
  ghost?: boolean
}

export default function ChatPage({ prompt, thinking, onSubmit, ghost }: Props) {
  const [value, setValue] = useState('')
  const locked = prompt !== null

  function submit(e?: FormEvent) {
    e?.preventDefault()
    const text = value.trim()
    if (!text || locked) return
    onSubmit(text)
    setValue('')
  }

  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault()
      submit()
    }
  }

  return (
    <div className="chat" aria-hidden={ghost || undefined} inert={ghost || undefined}>
      <main className="chat__main">
        {locked ? (
          <div className="chat__messages">
            <div className="msg msg--user">{prompt}</div>
            {thinking && (
              <div className="thinking" role="status" aria-label="Nuitudiants AI réfléchit">
                <i />
                <i />
                <i />
              </div>
            )}
          </div>
        ) : (
          <img className="chat__logo" src={logo} alt="Nuitudiants AI" />
        )}

        <form className="chat__composer" onSubmit={submit}>
          <textarea
            value={ghost ? '' : value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Demander à Nuitudiants AI"
            aria-label="Demander à Nuitudiants AI"
            rows={1}
            disabled={locked}
            autoFocus={!ghost}
          />
          <button
            type="submit"
            disabled={locked || !value.trim()}
            aria-label="Envoyer"
            tabIndex={ghost ? -1 : 0}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 20V5M5 12l7-7 7 7" />
            </svg>
          </button>
        </form>
      </main>
      <footer className="chat__credits">
        Nuit de l&apos;Info · Équipe RFC9110 - Yanis, Matthieu et Rémi
      </footer>
    </div>
  )
}
