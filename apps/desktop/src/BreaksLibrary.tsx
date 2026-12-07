import React, { useState } from 'react'

interface BreakType {
  id: string
  name: string
  icon: string
  description: string
  defaultDuration: string
  type: string
  iconClass: string
  actionLabel: string
  actionPrimary: boolean
}

const BREAK_TYPES: BreakType[] = [
  {
    id: 'micro',
    name: 'Micro-pausa',
    icon: '☕',
    description: '1-5 min · Respiración, estiramiento, grounding',
    defaultDuration: '3 min',
    type: 'Micro',
    iconClass: 'micro',
    actionLabel: 'Iniciar ahora',
    actionPrimary: true,
  },
  {
    id: 'short',
    name: 'Pausa Corta',
    icon: '🚶',
    description: '5-15 min · Caminata, estiramiento, café consciente',
    defaultDuration: '10 min',
    type: 'Corta',
    iconClass: 'short',
    actionLabel: 'Iniciar ahora',
    actionPrimary: true,
  },
  {
    id: 'long',
    name: 'Pausa Larga',
    icon: '🌳',
    description: '15-60 min · Almuerzo, siesta, ejercicio, exterior',
    defaultDuration: '30 min',
    type: 'Larga',
    iconClass: 'long',
    actionLabel: 'Iniciar ahora',
    actionPrimary: true,
  },
  {
    id: 'custom',
    name: 'Pausa Personalizada',
    icon: '⚙️',
    description: 'Duración, tipo, guía personalizada',
    defaultDuration: 'Configurable',
    type: 'Personalizada',
    iconClass: 'custom',
    actionLabel: 'Crear',
    actionPrimary: true,
  },
]

const TABS = [
  { id: 'library', label: 'Biblioteca' },
  { id: 'history', label: 'Historial' },
  { id: 'settings', label: 'Configuración' },
]

export function BreaksLibrary() {
  const [activeTab, setActiveTab] = useState('library')

  if (activeTab !== 'library') {
    return (
      <div className="page">
        <aside className="sidebar" role="navigation" aria-label="Navegación principal">
          <div className="sidebar-header">Gentle Health Care</div>
          <nav className="nav" aria-label="Navegación principal">
            <NavItem view="dashboard" icon={<HomeIcon />} label="Inicio" active={false} onClick={() => {}} />
            <NavItem view="tracking" icon={<ChartIcon />} label="Seguimiento" active={false} onClick={() => {}} />
            <NavItem view="breaks" icon={<ClockIcon />} label="Pausas" active={true} onClick={() => {}} />
            <NavItem view="companion" icon={<MessageIcon />} label="Acompañamiento" active={false} onClick={() => {}} />
            <NavItem view="burnout" icon={<ShieldIcon />} label="Burnout" active={false} onClick={() => {}} />
            <NavItem view="voice" icon={<MicIcon />} label="Voz" active={false} onClick={() => {}} />
            <NavItem view="settings" icon={<SettingsIcon />} label="Configuración" active={false} onClick={() => {}} />
          </nav>
        </aside>
        <main className="main" role="main">
          <header className="topbar">
            <h1 className="page-title">Pausas</h1>
            <div style={{display: 'flex', gap: '12px', alignItems: 'center'}}>
              <button className="btn btn-primary" style={{padding: '12px 24px', borderRadius: '8px', fontSize: '0.875rem', fontWeight: 500, border: 'none', cursor: 'pointer', minHeight: '44px'}}>+ Nueva pausa</button>
            </div>
          </header>
          <div className="tabs" role="tablist" aria-label="Tipos de pausa">
            {TABS.map(tab => (
              <button
                key={tab.id}
                className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  padding: '12px 24px',
                  border: 'none',
                  background: 'transparent',
                  color: activeTab === tab.id ? 'var(--accent-calm)' : 'var(--text-secondary)',
                  fontSize: '0.875rem',
                  fontWeight: 500,
                  borderRadius: '8px',
                  cursor: 'pointer',
                  transition: 'all 150ms',
                  minWidth: '44px',
                  minHeight: '44px',
                  borderBottom: activeTab === tab.id ? '2px solid var(--accent-calm)' : 'none',
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <div style={{textAlign: 'center', padding: '48px', color: 'var(--text-secondary)'}}>
            <p>{activeTab === 'history' ? 'Historial de pausas próximamente' : 'Configuración de pausas próximamente'}</p>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="page">
      <aside className="sidebar" role="navigation" aria-label="Navegación principal">
        <div className="sidebar-header">Gentle Health Care</div>
        <nav className="nav" aria-label="Navegación principal">
          <NavItem view="dashboard" icon={<HomeIcon />} label="Inicio" active={false} onClick={() => {}} />
          <NavItem view="tracking" icon={<ChartIcon />} label="Seguimiento" active={false} onClick={() => {}} />
          <NavItem view="breaks" icon={<ClockIcon />} label="Pausas" active={true} onClick={() => {}} />
          <NavItem view="companion" icon={<MessageIcon />} label="Acompañamiento" active={false} onClick={() => {}} />
          <NavItem view="burnout" icon={<ShieldIcon />} label="Burnout" active={false} onClick={() => {}} />
          <NavItem view="voice" icon={<MicIcon />} label="Voz" active={false} onClick={() => {}} />
          <NavItem view="settings" icon={<SettingsIcon />} label="Configuración" active={false} onClick={() => {}} />
        </nav>
      </aside>
      <main className="main" role="main">
        <header className="topbar">
          <h1 className="page-title">Pausas</h1>
          <div style={{display: 'flex', gap: '12px', alignItems: 'center'}}>
            <button className="btn btn-primary" style={{padding: '12px 24px', borderRadius: '8px', fontSize: '0.875rem', fontWeight: 500, border: 'none', cursor: 'pointer', minHeight: '44px'}}>+ Nueva pausa</button>
          </div>
        </header>

        <div className="tabs" role="tablist" aria-label="Tipos de pausa">
          {TABS.map(tab => (
            <button
              key={tab.id}
              className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: '12px 24px',
                border: 'none',
                background: 'transparent',
                color: activeTab === tab.id ? 'var(--accent-calm)' : 'var(--text-secondary)',
                fontSize: '0.875rem',
                fontWeight: 500,
                borderRadius: '8px',
                cursor: 'pointer',
                transition: 'all 150ms',
                minWidth: '44px',
                minHeight: '44px',
                borderBottom: activeTab === tab.id ? '2px solid var(--accent-calm)' : 'none',
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="card-grid" role="list" aria-label="Tipos de pausa disponibles">
          {BREAK_TYPES.map(breakType => (
            <article key={breakType.id} className="break-card" role="listitem" style={{
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '16px',
              padding: '24px',
              display: 'flex',
              flexDirection: 'column',
            }}>
              <div className="break-header" style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                marginBottom: '12px',
              }}>
                <div className={`break-icon ${breakType.iconClass}`} aria-hidden="true" style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.5rem',
                  background: breakType.iconClass === 'micro' ? 'var(--accent-calm-light)' :
                            breakType.iconClass === 'short' ? 'var(--accent-warm-light)' :
                            breakType.iconClass === 'long' ? 'var(--accent-green-light)' :
                            'var(--accent-amber-light)',
                  color: breakType.iconClass === 'micro' ? 'var(--accent-calm)' :
                       breakType.iconClass === 'short' ? 'var(--accent-warm)' :
                       breakType.iconClass === 'long' ? 'var(--accent-green)' :
                       'var(--accent-amber)',
                }}>
                  {breakType.icon}
                </div>
                <div className="break-info" style={{flex: 1}}>
                  <h2 className="break-title" style={{
                    fontSize: '1.125rem',
                    fontWeight: 600,
                    color: 'var(--text-primary)',
                  }}>
                    {breakType.name}
                  </h2>
                  <p className="break-desc" style={{
                    fontSize: '0.875rem',
                    color: 'var(--text-secondary)',
                    marginTop: '4px',
                  }}>
                    {breakType.description}
                  </p>
                </div>
              </div>
              <div className="break-meta" style={{
                display: 'flex',
                gap: '16px',
                marginTop: '12px',
                fontSize: '0.75rem',
                color: 'var(--text-secondary)',
              }}>
                <span>Duración por defecto: {breakType.defaultDuration}</span>
                <span>Tipo: {breakType.type}</span>
              </div>
              <div className="break-actions" style={{
                marginTop: 'auto',
                paddingTop: '16px',
                borderTop: '1px solid var(--border-subtle)',
                display: 'flex',
                gap: '8px',
              }}>
                <button
                  className={`btn ${breakType.actionPrimary ? 'btn-primary' : 'btn-secondary'} btn-full`}
                  type="button"
                  style={{
                    flex: 1,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    padding: '10px 20px',
                    borderRadius: '8px',
                    fontSize: '0.875rem',
                    fontWeight: 500,
                    border: 'none',
                    cursor: 'pointer',
                    transition: 'all 150ms',
                    minHeight: '44px',
                    background: breakType.actionPrimary ? 'var(--accent-calm)' : 'var(--bg-tertiary)',
                    color: breakType.actionPrimary ? 'var(--text-primary)' : 'var(--text-primary)',
                  }}
                >
                  {breakType.actionLabel}
                </button>
              </div>
            </article>
          ))}
        </div>
      </main>
    </div>
  )
}

function NavItem({ view, icon, label, active, onClick }: { view: string; icon: React.ReactNode; label: string; active: boolean; onClick: () => void }) {
  return (
    <button className={`nav-item ${active ? 'active' : ''}`} onClick={onClick} aria-current={active ? 'page' : undefined} style={{
      display: 'flex',
      alignItems: 'center',
      gap: 'var(--space-3)',
      padding: 'var(--space-3) var(--space-2)',
      borderRadius: 'var(--radius-md)',
      color: active ? 'var(--accent-calm)' : 'var(--text-secondary)',
      textDecoration: 'none',
      transition: 'background 150ms ease, color 150ms ease',
      minHeight: '44px',
      background: active ? 'var(--accent-calm-light)' : 'transparent',
      border: 'none',
      width: '100%',
      textAlign: 'left',
    }}>
      <span className="nav-icon" style={{width: 20, height: 20, flexShrink: 0}}>{icon}</span>
      <span>{label}</span>
    </button>
  )
}

function HomeIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg> }
function ChartIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg> }
function ClockIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg> }
function MessageIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg> }
function ShieldIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg> }
function MicIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 1a3 3 0 0 0-3 3v3a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/><line x1="8" y1="23" x2="16" y2="23"/></svg> }
function SettingsIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 1-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 1 1.82-.33H21a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-.09a1.65 1.65 0 0 1-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 1 1.82.33H5a2 2 0 0 0-2 2v.09a1.65 1.65 0 0 1-.33 1.82l-.06.06a2 2 0 0 1 0-2.83 2 2 0 0 1-2.83 0l-.06.06a1.65 1.65 0 0 1-1.82-.33H3a2 2 0 0 0-2 2v.09a1.65 1.65 0 0 1-.33 1.82l-.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06.06a1.65 1.65 0 0 1-1.82-.33H3a2 2 0 0 0-2-2V7a2 2 0 0 0 2-2h.09a1.65 1.65 0 0 1 .33-1.82l-.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 1 1.82-.33H17a2 2 0 0 0 2-2v-.09a1.65 1.65 0 0 1-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 1-1.82.33H5a2 2 0 0 0-2 2v.09a1.65 1.65 0 0 1-.33 1.82l-.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06.06a1.65 1.65 0 0 1-1.82.33H3a2 2 0 0 0-2 2v.09a1.65 1.65 0 0 1-.33 1.82l-.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 1 1.82.33H7"/></svg> }