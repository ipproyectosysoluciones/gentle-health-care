import React, { useState } from 'react'
import { CheckInModal } from './CheckInModal'
import { CompanionChat } from './CompanionChat'
import { ImpostorSupport } from './ImpostorSupport'
import { BurnoutPrevention } from './BurnoutPrevention'
import { BurnoutSafety } from './BurnoutSafety'
import { SettingsPrivacy } from './SettingsPrivacy'
import { SettingsVoice } from './SettingsVoice'
import { StressMonitor } from './StressMonitor'
import { BreaksLibrary } from './BreaksLibrary'

type View = 'dashboard' | 'tracking' | 'breaks' | 'companion' | 'burnout' | 'voice' | 'settings' | 'checkin' | 'impostor'

function NavIcon({ icon }: { icon: React.ReactNode }) {
  return <span className="nav-icon">{icon}</span>
}

function NavItem({ view, icon, label, active, onClick }: { view: View; icon: React.ReactNode; label: string; active: boolean; onClick: () => void }) {
  return (
    <button className={`nav-item ${active ? 'active' : ''}`} onClick={onClick} aria-current={active ? 'page' : undefined}>
      <NavIcon icon={icon} />
      <span>{label}</span>
    </button>
  )
}

function MetricCard({ label, value, trend, trendClass }: { label: string; value: React.ReactNode; trend?: React.ReactNode; trendClass?: string }) {
  return (
    <article className="metric-card">
      <div className="metric-label">{label}</div>
      <div className="metric-value">{value}</div>
      {trend && <div className={`metric-trend ${trendClass || ''}`}>{trend}</div>}
    </article>
  )
}

function CompanionCard() {
  return (
    <section className="companion-card" aria-label="Acompañamiento">
      <div className="companion-header">
        <div className="companion-avatar" aria-hidden="true">🤖</div>
        <strong>Gentle</strong>
      </div>
      <p className="companion-text">"¿Cómo va la mañana? ¿Necesitas una micro-pausa de respiración entre la 2ª y 3ª reunión?"</p>
      <div className="quick-actions">
        <button className="btn btn-primary btn-sm">Conversar</button>
        <button className="btn btn-ghost btn-sm">⏸️ Pausa 5'</button>
        <button className="btn btn-ghost btn-sm">🧘 Respirar 2'</button>
        <button className="btn btn-ghost btn-sm">Después</button>
      </div>
    </section>
  )
}

function QuickAction({ icon, label, desc, onClick }: { icon: string; label: string; desc: string; onClick: () => void }) {
  return (
    <button className="quick-action" onClick={onClick} style={{background: 'var(--bg-secondary)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-lg)', padding: 'var(--space-5)', textAlign: 'center', textDecoration: 'none', color: 'var(--text-primary)', transition: 'all 150ms ease', cursor: 'pointer'}}>
      <span className="quick-action-icon" style={{fontSize: '1.5rem', marginBottom: 'var(--space-2)'}}>{icon}</span>
      <div className="quick-action-label" style={{fontSize: 'var(--text-sm)', fontWeight: 500}}>{label}</div>
      <div className="quick-action-desc" style={{fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', marginTop: 'var(--space-1)'}}>{desc}</div>
    </button>
  )
}

// SVG Icons
function HomeIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg> }
function ChartIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg> }
function ClockIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg> }
function MessageIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg> }
function ShieldIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg> }
function MicIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 1a3 3 0 0 0-3 3v3a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/><line x1="8" y1="23" x2="16" y2="23"/></svg> }
function SettingsIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 1-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 1 1.82-.33H21a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-.09a1.65 1.65 0 0 1-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 1 1.82.33H5a2 2 0 0 0-2 2v.09a1.65 1.65 0 0 1-.33 1.82l-.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06.06a1.65 1.65 0 0 1-1.82-.33H3a2 2 0 0 0-2 2v.09a1.65 1.65 0 0 1-.33 1.82l-.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 1 1.82.33H7a2 2 0 0 0 2 2v.09a1.65 1.65 0 0 1 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06.06a1.65 1.65 0 0 1-1.82-.33H3a2 2 0 0 0-2-2V7a2 2 0 0 0 2-2h.09a1.65 1.65 0 0 1 .33-1.82l-.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 1 1.82-.33H17a2 2 0 0 0 2-2v-.09a1.65 1.65 0 0 1-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 1-1.82.33H5a2 2 0 0 0-2 2v.09a1.65 1.65 0 0 1-.33 1.82l-.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06.06a1.65 1.65 0 0 1-1.82.33H3a2 2 0 0 0-2 2v.09a1.65 1.65 0 0 1-.33 1.82l-.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06.06a1.65 1.65 0 0 1-1.82.33H3a2 2 0 0 0-2-2V7a2 2 0 0 0 2-2h.09a1.65 1.65 0 0 1 .33-1.82l-.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 1 1.82-.33H5a2 2 0 0 0-2 2v.09a1.65 1.65 0 0 1-.33 1.82l-.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06.06a1.65 1.65 0 0 1-1.82.33H3a2 2 0 0 0-2 2v.09a1.65 1.65 0 0 1-.33 1.82l-.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 1 1.82.33H7"/></svg> }
function ThemeIcon() { return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="5"/><path d="M12 1v2"/><path d="M12 21v2"/><path d="M4.22 4.22l1.42 1.42"/><path d="M18.36 18.36l1.42 1.42"/><path d="M1 12h2"/><path d="M21 12h2"/><path d="M4.22 19.78l1.42-1.42"/><path d="M18.36 5.64l1.42-1.42"/></svg> }
function BellIcon() { return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg> }

export default function App() {
  const [currentView, setCurrentView] = useState<View>('dashboard')
  const [showCheckIn, setShowCheckIn] = useState(false)

  const handleCheckInSubmit = (data: any) => {
    console.log('Check-in submitted:', data)
    setShowCheckIn(false)
  }

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return (
          <>
            <header className="topbar">
              <h1 className="page-title">Dashboard</h1>
              <div className="topbar-actions">
                <button className="btn btn-ghost btn-sm" aria-label="Tema"><ThemeIcon /></button>
                <button className="btn btn-ghost btn-sm" aria-label="Notificaciones"><BellIcon /></button>
                <div style={{width:36, height:36, borderRadius:'50%', background:'var(--accent-calm-light)', display:'flex', alignItems:'center', justifyContent:'center', color:'var(--accent-calm)'}}>AL</div>
              </div>
            </header>

            <div className="card-grid" role="region" aria-label="Métricas principales">
              <MetricCard label="Estado actual" value={<span style={{color: 'var(--accent-calm)'}}>● Neutral</span>} trend={<><span className="trend-down">▼</span><span> Energia: 8/10</span></>} />
              <MetricCard label="Estrés hoy" value={<span>████░░░░░░ 4/10</span>} trend={<span className="trend-down">▼ 12% vs semana pasada</span>} trendClass="trend-down" />
              <MetricCard label="Próxima pausa" value={<span>⏸️ Micro en 12 min</span>} trend={<span>Duración: 3 min</span>} />
            </div>

            <CompanionCard />

            <div className="quick-actions-grid" role="list" aria-label="Accesos rápidos" style={{display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 'var(--space-3)', marginTop: 'var(--space-6)'}}>
              <QuickAction icon="💬" label="Check-in" desc="Registro emocional matutino" onClick={() => setShowCheckIn(true)} />
              <QuickAction icon="⏸️" label="Pausa ahora" desc="Micro-pausa de 3 min" onClick={() => setCurrentView('breaks')} />
              <QuickAction icon="📊" label="Ver gráficos" desc="Estrés, energía, tendencias" onClick={() => setCurrentView('tracking')} />
              <QuickAction icon="⚙️" label="Configuración" desc="Privacidad, voz, accesibilidad" onClick={() => setCurrentView('settings')} />
            </div>

            <button className="btn btn-primary" onClick={() => setShowCheckIn(true)} style={{marginTop: 'var(--space-6)', width: '100%'}}>Nuevo Check-in</button>
          </>
        );
      case 'tracking':
        return <StressMonitor />;
      case 'breaks':
        return <BreaksLibrary />;
      case 'companion':
        return <CompanionChat />;
      case 'burnout':
        return <BurnoutPrevention />;
      case 'impostor':
        return <ImpostorSupport />;
      case 'voice':
        return <SettingsVoice />;
      case 'settings':
        return <SettingsPrivacy />;
      default:
        return (<header className="topbar"><h1 className="page-title">Dashboard</h1></header>);
    }
  };

  return (
    <div className="page">
      <aside className="sidebar" role="navigation" aria-label="Navegación principal">
        <div className="sidebar-header">Gentle Health Care</div>
        <nav className="nav" aria-label="Navegación principal">
          <NavItem view="dashboard" icon={<HomeIcon />} label="Inicio" active={currentView === 'dashboard'} onClick={() => setCurrentView('dashboard')} />
          <NavItem view="tracking" icon={<ChartIcon />} label="Seguimiento" active={currentView === 'tracking'} onClick={() => setCurrentView('tracking')} />
          <NavItem view="breaks" icon={<ClockIcon />} label="Pausas" active={currentView === 'breaks'} onClick={() => setCurrentView('breaks')} />
          <NavItem view="companion" icon={<MessageIcon />} label="Acompañamiento" active={currentView === 'companion'} onClick={() => setCurrentView('companion')} />
          <NavItem view="burnout" icon={<ShieldIcon />} label="Burnout" active={currentView === 'burnout'} onClick={() => setCurrentView('burnout')} />
          <NavItem view="impostor" icon={<MicIcon />} label="Impostor" active={currentView === 'impostor'} onClick={() => setCurrentView('impostor')} />
          <NavItem view="voice" icon={<MicIcon />} label="Voz" active={currentView === 'voice'} onClick={() => setCurrentView('voice')} />
          <NavItem view="settings" icon={<SettingsIcon />} label="Configuración" active={currentView === 'settings'} onClick={() => setCurrentView('settings')} />
        </nav>
      </aside>

      <main className="main" role="main">
        {renderView()}

        <CheckInModal isOpen={showCheckIn} onClose={() => setShowCheckIn(false)} onSubmit={handleCheckInSubmit} />
      </main>
    </div>
  )
}
