import React, { useState, useEffect } from 'react'

interface CheckInModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (data: CheckInData) => void
}

interface CheckInData {
  emotionalState: string
  energyLevel: number
  stressLevel: number
  tags: string[]
  notes: string
}

const EMOTIONAL_STATES = [
  { value: 'very_low', label: 'Muy bajo', icon: '😔' },
  { value: 'low', label: 'Bajo', icon: '😕' },
  { value: 'neutral', label: 'Neutral', icon: '😐' },
  { value: 'good', label: 'Bueno', icon: '😊' },
  { value: 'very_good', label: 'Muy bueno', icon: '😄' },
]

export function CheckInModal({ isOpen, onClose, onSubmit }: CheckInModalProps) {
  const [emotionalState, setEmotionalState] = useState<string>('neutral')
  const [energyLevel, setEnergyLevel] = useState(7)
  const [stressLevel, setStressLevel] = useState(4)
  const [tags, setTags] = useState<string[]>(['trabajo', 'enfoque'])
  const [newTag, setNewTag] = useState('')
  const [notes, setNotes] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit({
      emotionalState,
      energyLevel,
      stressLevel,
      tags,
      notes,
    })
  }

  const addTag = () => {
    const trimmed = newTag.trim()
    if (trimmed && !tags.includes(trimmed)) {
      setTags([...tags, trimmed])
      setNewTag('')
    }
  }

  const removeTag = (tag: string) => {
    setTags(tags.filter(t => t !== tag))
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      addTag()
    }
  }

  const isValid = emotionalState && energyLevel > 0 && stressLevel > 0

  if (!isOpen) return null

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="checkin-title" aria-describedby="checkin-desc" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="document">
        <header className="modal-header">
          <div>
            <h1 id="checkin-title" className="modal-title">Buenos días, Alex</h1>
            <p id="checkin-desc" className="modal-subtitle">¿Cómo te encuentras hoy?</p>
          </div>
          <button className="close-btn" aria-label="Cerrar" onClick={onClose}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18"/>
              <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </header>
        <form id="checkin-form" className="modal-body" onSubmit={handleSubmit} noValidate>
          <div className="section">
            <h2 className="section-title">Estado emocional</h2>
            <div className="emotional-states" role="radiogroup" aria-label="Estado emocional">
              {EMOTIONAL_STATES.map(state => (
                <button
                  key={state.value}
                  type="button"
                  className={"emotional-btn " + (emotionalState === state.value ? 'selected' : '')}
                  role="radio"
                  aria-checked={emotionalState === state.value}
                  data-value={state.value}
                  onClick={() => setEmotionalState(state.value)}
                >
                  <span className="icon">{state.icon}</span>
                  <span className="label">{state.label}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="section">
            <h2 className="section-title">Energía</h2>
            <div className="slider-group">
              <div className="slider-label">
                <span>Energía</span>
                <span className="slider-value" id="energy-value">{energyLevel}</span>/10
              </div>
              <input
                type="range"
                className="slider"
                min="1"
                max="10"
                value={energyLevel}
                id="energy-slider"
                aria-label="Nivel de energía"
                onChange={e => setEnergyLevel(Number(e.target.value))}
                step="1"
              />
              <div style={{display:'flex',justifyContent:'space-between',fontSize:'var(--text-xs)',color:'var(--text-secondary)'}}>
                <span>Agotado</span>
                <span>Normal</span>
                <span>Lleno de energía</span>
              </div>
            </div>
          </div>
          <div className="section">
            <h2 className="section-title">Estrés</h2>
            <div className="slider-group">
              <div className="slider-label">
                <span>Estrés</span>
                <span className="slider-value" id="stress-value">{stressLevel}</span>/10
              </div>
              <input
                type="range"
                className="slider"
                min="1"
                max="10"
                value={stressLevel}
                id="stress-slider"
                aria-label="Nivel de estrés"
                onChange={e => setStressLevel(Number(e.target.value))}
                step="1"
              />
              <div style={{display:'flex',justifyContent:'space-between',fontSize:'var(--text-xs)',color:'var(--text-secondary)'}}>
                <span>Relajado</span>
                <span>Moderado</span>
                <span>Muy estresado</span>
              </div>
            </div>
          </div>
          <div className="section">
            <h2 className="section-title">Etiquetas</h2>
            <div className="tags-input" role="listbox" aria-label="Etiquetas">
              {tags.map(tag => (
                <span key={tag} className="tag" role="option">
                  {tag}
                  <button type="button" className="tag-remove" aria-label={"Eliminar " + tag} onClick={e => { e.preventDefault(); removeTag(tag); }}>
                    ×
                  </button>
                </span>
              ))}
              <input
                type="text"
                className="tag-input"
                placeholder="+ Añadir etiqueta"
                aria-label="Añadir etiqueta"
                value={newTag}
                onChange={e => setNewTag(e.target.value)}
                onKeyDown={handleKeyDown}
              />
            </div>
          </div>
          <div className="section">
            <h2 className="section-title">Nota (opcional)</h2>
            <textarea
              placeholder="¿Algo más que quieras anotar?"
              aria-label="Nota opcional"
              maxLength={500}
              value={notes}
              onChange={e => setNotes(e.target.value)}
              className="textarea"
            />
            <div style={{fontSize:'var(--text-xs)',color:'var(--text-secondary)',textAlign:'right',marginTop:'var(--space-1)'}}>
              <span>{notes.length}</span>/500
            </div>
          </div>
        </form>
        <footer className="modal-footer">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Omitir</button>
          <button type="submit" form="checkin-form" className="btn btn-primary" disabled={!isValid}>Guardar check-in</button>
        </footer>
      </div>
    </div>
  )
}