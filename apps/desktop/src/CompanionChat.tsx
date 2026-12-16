import React, { useState, useEffect, useRef } from 'react'

interface Message {
  id: string
  text: string
  isUser: boolean
  timestamp: Date
}

const QUICK_ACTIONS = [
  { label: '🧘 Respiración 2\'', command: 'breathing' },
  { label: '⏸️ Pausa 5\'', command: 'pause' },
  { label: '📝 Check-in', command: 'checkin' },
  { label: '💪 Ejercicio impostor', command: 'impostor' },
  { label: '🔥 Evaluar burnout', command: 'burnout' },
]

export function CompanionChat() {
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', text: '¡Hola! ¿Cómo va tu día? ¿Hay algo en lo que te pueda ayudar?', isUser: false, timestamp: new Date() },
  ])
  const [inputValue, setInputValue] = useState('')
  const [isListening, setIsListening] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const waveformRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const addMessage = (text: string, isUser: boolean) => {
    const newMessage: Message = {
      id: Date.now().toString(),
      text,
      isUser,
      timestamp: new Date(),
    }
    setMessages(prev => [...prev, newMessage])
  }

  const handleSend = () => {
    if (!inputValue.trim()) return
    addMessage(inputValue, true)
    const userText = inputValue
    setInputValue('')

    setTimeout(() => {
      const responses = [
        "Entiendo. ¿Quieres que exploremos eso juntos?",
        "Eso suena desafiante. ¿Has probado hacer una pausa corta?",
        "Gracias por compartirlo. ¿Te ayudo a priorizar tus tareas?",
        "A veces ponerlo en palabras ya ayuda. ¿Qué necesitas ahora?",
        "Estoy aquí para lo que necesites. ¿Seguimos?",
      ]
      const response = responses[Math.floor(Math.random() * responses.length)]
      addMessage(response, false)
      speak(response)
    }, 500)
  }

  const handleQuickAction = (command: string) => {
    const commands: Record<string, string> = {
      breathing: 'Iniciando respiración 4-7-8. Inhala 4 segundos, retén 7, exhala 8...',
      pause: 'Pausa de 5 minutos activada. Desconecta y respira...',
      checkin: 'Perfecto, abramos el check-in matutino...',
      impostor: 'Ejercicio 1: Escribe 3 logros de esta semana, por pequeños que sean.',
      burnout: 'Tu riesgo actual es moderado (52%). Recomiendo pausas cada 90 min.',
    }
    addMessage(QUICK_ACTIONS.find(a => a.command === command)?.label ?? command, true)
    setTimeout(() => {
      addMessage(commands[command] || 'Comando ejecutado', false)
      speak(commands[command] || 'Comando ejecutado')
    }, 500)
  }

  const speak = (text: string) => {
    setIsSpeaking(true)
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.lang = 'es-ES'
      utterance.rate = 1.0
      utterance.onend = () => setIsSpeaking(false)
      speechSynthesis.speak(utterance)
    } else {
      setTimeout(() => setIsSpeaking(false), 1000)
    }
  }

  const toggleListening = () => {
    setIsListening(!isListening)
    if (isListening) {
      if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
        const recognition = new SpeechRecognition()
        recognition.lang = 'es-ES'
        recognition.continuous = false
        recognition.interimResults = true
        recognition.onresult = (event: any) => {
          const transcript = Array.from(event.results)
            .map((result: any) => result[0].transcript)
            .join('')
          setInputValue(transcript)
        }
        recognition.onend = () => setIsListening(false)
        recognition.start()
      }
    }
  }

  return (
    <div className="page">
      <aside className="sidebar" role="navigation" aria-label="Navegación principal">
        <div className="sidebar-header">Gentle Health Care</div>
        <nav className="nav" aria-label="Navegación principal">
          <NavItem href="/" icon={<HomeIcon />} label="Inicio" />
          <NavItem href="/tracking" icon={<ChartIcon />} label="Seguimiento" />
          <NavItem href="/breaks" icon={<ClockIcon />} label="Pausas" />
          <NavItem href="/companion" icon={<MessageIcon />} label="Acompañamiento" active />
          <NavItem href="/burnout" icon={<ShieldIcon />} label="Burnout" />
          <NavItem href="/voice" icon={<MicIcon />} label="Voz" />
          <NavItem href="/settings" icon={<SettingsIcon />} label="Configuración" />
        </nav>
      </aside>

      <main className="main" role="main">
        <header className="topbar">
          <h1 className="page-title">Acompañamiento</h1>
          <div className="topbar-actions">
            <button className="btn btn-ghost btn-sm" aria-label="Tema"><ThemeIcon /></button>
            <button className="btn btn-ghost btn-sm" aria-label="Notificaciones"><BellIcon /></button>
            <div style={{width:36, height:36, borderRadius:'50%', background:'var(--accent-calm-light)', display:'flex', alignItems:'center', justifyContent:'center', color:'var(--accent-calm)'}}>AL</div>
          </div>
        </header>

        <div className="chat-container" style={{display: 'flex', flexDirection: 'column', height: 'calc(100vh - 160px)', maxHeight: 'calc(100vh - 160px)'}}>
          <div className="chat-header" style={{display: 'flex', alignItems: 'center', gap: 'var(--space-3)', padding: 'var(--space-4)', background: 'var(--bg-secondary)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-lg)', marginBottom: 'var(--space-4)'}}>
            <div className="chat-avatar" style={{width: 40, height: 40, borderRadius: '50%', background: 'var(--accent-calm-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.25rem'}} aria-hidden="true">🤖</div>
            <div className="chat-info" style={{flex: 1}}>
              <div className="chat-name" style={{fontWeight: 600, fontSize: 'var(--text-base)'}}>Gentle</div>
              <div className="chat-status" style={{fontSize: 'var(--text-xs)', color: 'var(--accent-green)'}}>● En línea</div>
            </div>
            <button className="voice-btn" style={{width: 44, height: 44, borderRadius: '50%', border: 'none', background: isListening ? 'var(--accent-rose)' : 'var(--accent-calm)', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 150ms ease'}} aria-label={isListening ? 'Detener escucha' : 'Hablar con Gentle'} onClick={toggleListening}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 1a3 3 0 0 0-3 3v3a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/><line x1="8" y1="23" x2="16" y2="23"/></svg>
            </button>
          </div>

          <div className="chat-messages" role="log" aria-label="Conversación" aria-live="polite" style={{flex: 1, overflowY: 'auto', padding: 'var(--space-4)', display: 'flex', flexDirection: 'column', gap: 'var(--space-4)'}}>
            {messages.map(msg => (
              <div key={msg.id} className={`message ${msg.isUser ? 'user' : 'assistant'}`} style={{display: 'flex', gap: 'var(--space-2)', maxWidth: '80%', alignSelf: msg.isUser ? 'flex-end' : 'flex-start', flexDirection: msg.isUser ? 'row-reverse' : 'row', animation: 'fadeIn 200ms ease-out'}}>
                {!msg.isUser && <div className="message-avatar" style={{width: 32, height: 32, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem', flexShrink: 0, background: 'var(--bg-tertiary)', color: 'var(--text-secondary)'}} aria-hidden="true">🤖</div>}
                <div className="message-content" style={{background: msg.isUser ? 'var(--accent-calm)' : 'var(--bg-secondary)', color: msg.isUser ? 'white' : 'var(--text-primary)', border: '1px solid ' + (msg.isUser ? 'var(--accent-calm)' : 'var(--border-subtle)'), borderRadius: 'var(--radius-lg)', padding: 'var(--space-3) var(--space-4)', borderBottomLeftRadius: msg.isUser ? 'var(--radius-sm)' : 'var(--radius-lg)', borderBottomRightRadius: msg.isUser ? 'var(--radius-lg)' : 'var(--radius-sm)'}}>
                  <div className="message-text" style={{lineHeight: 'var(--leading-normal)'}}>{msg.text}</div>
                  <div className="message-time" style={{fontSize: 'var(--text-xs)', color: msg.isUser ? 'rgba(255,255,255,0.7)' : 'var(--text-muted)', marginTop: 'var(--space-1)', textAlign: 'right'}}>{msg.timestamp.toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'})}</div>
                </div>
                {msg.isUser && <div className="message-avatar" style={{width: 32, height: 32, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem', flexShrink: 0, background: 'var(--accent-calm-light)', color: 'var(--accent-calm)'}} aria-hidden="true">👤</div>}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          <div className="chat-quick-actions" role="group" aria-label="Acciones rápidas" style={{display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap', padding: 'var(--space-4)', background: 'var(--bg-secondary)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-lg)', marginBottom: 'var(--space-4)'}}>
            {QUICK_ACTIONS.map(action => (
              <button key={action.command} className="quick-action-btn" type="button" style={{padding: 'var(--space-2) var(--space-3)', background: 'var(--bg-tertiary)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-full)', fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', cursor: 'pointer', transition: 'all 150ms ease', minHeight: 44}} onClick={() => handleQuickAction(action.command)}>
                {action.label}
              </button>
            ))}
          </div>

          <div className="chat-input-area" style={{display: 'flex', gap: 'var(--space-3)', padding: 'var(--space-4)', background: 'var(--bg-secondary)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-lg)'}}>
            <input type="text" className="chat-input" placeholder="Escribe un mensaje..." aria-label="Mensaje" value={inputValue} onChange={e => setInputValue(e.target.value)} onKeyPress={e => e.key === 'Enter' && handleSend()} style={{flex: 1, border: 'none', outline: 'none', font: 'inherit', fontSize: 'var(--text-base)', padding: 'var(--space-3)', background: 'var(--bg-primary)', borderRadius: 'var(--radius-md)', minHeight: 44}} />
            <button className="send-btn" aria-label="Enviar mensaje" onClick={handleSend} disabled={!inputValue.trim()} style={{width: 44, height: 44, borderRadius: '50%', border: 'none', background: inputValue.trim() ? 'var(--accent-calm)' : 'var(--bg-tertiary)', color: inputValue.trim() ? 'white' : 'var(--text-muted)', cursor: inputValue.trim() ? 'pointer' : 'not-allowed', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 150ms ease', flexShrink: 0}}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
            </button>
          </div>
        </div>
      </main>
    </div>
  )
}

function NavItem({ href, icon, label, active = false }: { href: string; icon: React.ReactNode; label: string; active?: boolean }) {
  return <a href={href} className={`nav-item ${active ? 'active' : ''}`} aria-current={active ? 'page' : undefined}><span className="nav-icon">{icon}</span><span>{label}</span></a>
}

function HomeIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg> }
function ChartIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg> }
function ClockIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg> }
function MessageIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg> }
function ShieldIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg> }
function MicIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 1a3 3 0 0 0-3 3v3a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/><line x1="8" y1="23" x2="16" y2="23"/></svg> }
function SettingsIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 1-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 1 1.82-.33H21a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-.09a1.65 1.65 0 0 1-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 1 1.82.33H5a2 2 0 0 0-2 2v.09a1.65 1.65 0 0 1-.33 1.82l-.06.06a2 2 0 0 1 0-2.83 2 2 0 0 1-2.83 0l-.06.06a1.65 1.65 0 0 1-1.82-.33H3a2 2 0 0 0-2 2v.09a1.65 1.65 0 0 1-.33 1.82l-.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06.06a1.65 1.65 0 0 1-1.82-.33H3a2 2 0 0 0-2-2V7a2 2 0 0 0 2-2h.09a1.65 1.65 0 0 1 .33-1.82l-.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 1 1.82-.33H17a2 2 0 0 0 2-2v-.09a1.65 1.65 0 0 1-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 1-1.82.33H5a2 2 0 0 0-2 2v.09a1.65 1.65 0 0 1-.33 1.82l-.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06.06a1.65 1.65 0 0 1-1.82.33H3a2 2 0 0 0-2 2v.09a1.65 1.65 0 0 1-.33 1.82l-.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 1 1.82.33H7"/></svg> }
function ThemeIcon() { return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="5"/><path d="M12 1v2"/><path d="M12 21v2"/><path d="M4.22 4.22l1.42 1.42"/><path d="M18.36 18.36l1.42 1.42"/><path d="M1 12h2"/><path d="M21 12h2"/><path d="M4.22 19.78l1.42-1.42"/><path d="M18.36 5.64l1.42-1.42"/></svg> }
function BellIcon() { return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg> }