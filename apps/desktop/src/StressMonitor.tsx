import React, { useState, useRef, useEffect } from 'react'

interface StatCardProps {
  label: string
  value: string | number
  trend?: string
  trendColor?: string
}

function StatCard({ label, value, trend, trendColor }: StatCardProps) {
  return (
    <article className="stat-card" style={{background: 'var(--bg-secondary)', border: '1px solid var(--border-subtle)', borderRadius: '12px', padding: '20px', textAlign: 'center'}}>
      <div className="stat-value" style={{fontSize: '2rem', fontWeight: 700, color: 'var(--text-primary)'}}>{value}</div>
      <div className="stat-label" style={{fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px'}}>{label}</div>
      {trend && <div style={{fontSize: '0.75rem', fontWeight: 500, marginTop: '8px', color: trendColor}}>{trend}</div>}
    </article>
  )
}

interface IndicatorCardProps {
  name: string
  value: number
  color: string
  icon: React.ReactNode
  description: string
}

function IndicatorCard({ name, value, color, icon, description }: IndicatorCardProps) {
  return (
    <article className="indicator-card" style={{background: 'var(--bg-secondary)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-lg)', padding: 'var(--space-5)'}}>
      <div className="indicator-header" style={{display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginBottom: 'var(--space-3)'}}>
        <div className="indicator-icon" style={{width: 40, height: 40, borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.25rem', background: `${color}20`, color: color}} aria-hidden="true">{icon}</div>
        <div className="indicator-info" style={{flex: 1}}>
          <div className="indicator-name" style={{fontWeight: 600, fontSize: 'var(--text-base)'}}>{name}</div>
          <div className="indicator-value" style={{fontSize: 'var(--text-xl)', fontWeight: 700, color: color}}>{value}%</div>
        </div>
      </div>
      <div className="indicator-bar" style={{height: 6, background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-full)', overflow: 'hidden'}}>
        <div className="indicator-bar-fill" style={{height: '100%', background: color, borderRadius: 'var(--radius-full)', transition: 'width 300ms ease', width: `${value}%`}}></div>
      </div>
    </article>
  )
}

interface TrendCardProps {
  label: string
  value: string
  trend: 'up' | 'down' | 'neutral'
  description: string
}

function TrendCard({ label, value, trend, description }: TrendCardProps) {
  const trendColors = { up: 'var(--accent-green)', down: 'var(--accent-rose)', neutral: 'var(--text-muted)' }
  const trendIcons = { up: '▲', down: '▼', neutral: '●' }
  return (
    <article className="trend-card" style={{background: 'var(--bg-secondary)', border: '1px solid var(--border-subtle)', borderRadius: '12px', padding: '16px'}}>
      <div className="trend-value" style={{fontSize: '1.5rem', fontWeight: 700, color: trendColors[trend]}}>{trendIcons[trend]} {value}</div>
      <div className="trend-label" style={{fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px'}}>{label}</div>
      <div style={{fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', marginTop: '8px'}}>{description}</div>
    </article>
  )
}

interface ActionCardProps {
  icon: string
  name: string
  description: string
  primary: boolean
  onClick: () => void
}

function ActionCard({ icon, name, description, primary, onClick }: ActionCardProps) {
  return (
    <article className="action-card" style={{background: 'var(--bg-secondary)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-lg)', padding: 'var(--space-5)', textAlign: 'center', transition: 'all 150ms ease'}}>
      <div className="action-icon" style={{fontSize: '2rem', marginBottom: 'var(--space-3)'}} aria-hidden="true">{icon}</div>
      <h3 className="action-name" style={{fontSize: 'var(--text-lg)', fontWeight: 600, marginBottom: 'var(--space-2)'}}>{name}</h3>
      <p className="action-desc" style={{fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', marginBottom: 'var(--space-4)'}}>{description}</p>
      <button className={`action-btn ${primary ? 'action-btn-primary' : 'action-btn-secondary'}`} type="button" style={{width: '100%', padding: 'var(--space-3) var(--space-4)', borderRadius: 'var(--radius-md)', fontSize: 'var(--text-sm)', fontWeight: 500, border: 'none', cursor: 'pointer', transition: 'all 150ms ease', minHeight: 44, background: primary ? 'var(--accent-calm)' : 'var(--bg-tertiary)', color: primary ? 'var(--text-primary)' : 'var(--text-secondary)'}} onClick={onClick}>
        {primary ? 'Ejecutar' : 'Ver más'}
      </button>
    </article>
  )
}

const INDICATORS = [
  { name: 'Estrés sostenido', value: 68, color: 'var(--accent-amber)', description: 'Nivel de estrés mantenido en el tiempo', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg> },
  { name: 'Recuperación', value: 72, color: 'var(--accent-green)', description: 'Capacidad de recuperación entre jornadas', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg> },
  { name: 'Carga laboral', value: 78, color: 'var(--accent-rose)', description: 'Intensidad y volumen de trabajo actual', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg> },
  { name: 'Satisfacción', value: 65, color: 'var(--accent-green)', description: 'Satisfacción general con el trabajo', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg> },
]

const TRENDS = [
  { label: 'Estrés semanal', value: '12%', trend: 'down' as const, description: 'Reducción vs semana anterior' },
  { label: 'Recuperación', value: '8%', trend: 'up' as const, description: 'Mejora en calidad de pausas' },
  { label: 'Carga laboral', value: '5%', trend: 'up' as const, description: 'Incremento leve de tareas' },
  { label: 'Satisfacción', value: '3%', trend: 'up' as const, description: 'Mayor bienestar percibido' },
]

const ACTIONS = [
  { icon: '⏸️', name: 'Programar pausas', description: 'Tu carga laboral está alta. Programa micro-pausas cada 90 min.', primary: true, onClick: () => alert('Configurando recordatorios de pausa...') },
  { icon: '🧘', name: 'Respiración guiada', description: 'Reduce el estrés sostenido con ejercicios de 3 minutos.', primary: true, onClick: () => alert('Iniciando respiración guiada...') },
  { icon: '💬', name: 'Hablar con Gentle', description: 'Conversa sobre tus preocupaciones y recibe apoyo personalizado.', primary: false, onClick: () => alert('Abriendo chat con Gentle...') },
  { icon: '📊', name: 'Ver informe detallado', description: 'Análisis completo de tendencias y recomendaciones personalizadas.', primary: false, onClick: () => alert('Abriendo informe detallado...') },
]

export function StressMonitor() {
  const [riskLevel, setRiskLevel] = useState(52)
  const [period, setPeriod] = useState<'day' | 'week' | 'month'>('week')
  const gaugeRef = useRef<SVGCircleElement>(null)

  useEffect(() => {
    const circumference = 2 * Math.PI * 120
    const offset = circumference - (riskLevel / 100) * circumference
    if (gaugeRef.current) {
      gaugeRef.current.style.strokeDashoffset = offset.toString()
    }
  }, [riskLevel])

  const getRiskClass = () => {
    if (riskLevel < 30) return 'risk-low'
    if (riskLevel < 70) return 'risk-medium'
    return 'risk-high'
  }

  const getRiskLabel = () => {
    if (riskLevel < 30) return 'Riesgo Bajo'
    if (riskLevel < 70) return 'Riesgo Moderado'
    return 'Riesgo Alto'
  }

  return (
    <div className="page">
      <aside className="sidebar" role="navigation" aria-label="Navegación principal">
        <div className="sidebar-header">Gentle Health Care</div>
        <nav className="nav" aria-label="Navegación principal">
          <NavItem view="dashboard" icon={<HomeIcon />} label="Inicio" active={false} onClick={() => {}} />
          <NavItem view="tracking" icon={<ChartIcon />} label="Seguimiento" active={true} onClick={() => {}} />
          <NavItem view="breaks" icon={<ClockIcon />} label="Pausas" active={false} onClick={() => {}} />
          <NavItem view="companion" icon={<MessageIcon />} label="Acompañamiento" active={false} onClick={() => {}} />
          <NavItem view="burnout" icon={<ShieldIcon />} label="Burnout" active={false} onClick={() => {}} />
          <NavItem view="voice" icon={<MicIcon />} label="Voz" active={false} onClick={() => {}} />
          <NavItem view="settings" icon={<SettingsIcon />} label="Configuración" active={false} onClick={() => {}} />
        </nav>
      </aside>

      <main className="main" role="main">
        <header className="topbar">
          <h1 className="page-title">Monitor de Estrés</h1>
          <div className="topbar-actions">
            <button className="btn btn-ghost btn-sm" aria-label="Tema"><ThemeIcon /></button>
            <button className="btn btn-ghost btn-sm" aria-label="Notificaciones"><BellIcon /></button>
            <div style={{width:36, height:36, borderRadius:'50%', background:'var(--accent-calm-light)', display:'flex', alignItems:'center', justifyContent:'center', color:'var(--accent-calm)'}}>AL</div>
          </div>
        </header>

        <div className="tabs" style={{display: 'flex', gap: '8px', marginBottom: '24px', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '8px'}}>
          <button className={`tab-btn ${period === 'day' ? 'active' : ''}`} onClick={() => setPeriod('day')} style={{padding: '8px 16px', border: 'none', background: 'transparent', color: period === 'day' ? 'var(--accent-calm)' : 'var(--text-secondary)', fontSize: '0.875rem', fontWeight: 500, borderRadius: '8px', cursor: 'pointer', transition: 'all 150ms', borderBottom: period === 'day' ? '2px solid var(--accent-calm)' : 'none'}}>Hoy</button>
          <button className={`tab-btn ${period === 'week' ? 'active' : ''}`} onClick={() => setPeriod('week')} style={{padding: '8px 16px', border: 'none', background: 'transparent', color: period === 'week' ? 'var(--accent-calm)' : 'var(--text-secondary)', fontSize: '0.875rem', fontWeight: 500, borderRadius: '8px', cursor: 'pointer', transition: 'all 150ms', borderBottom: period === 'week' ? '2px solid var(--accent-calm)' : 'none'}}>Semana</button>
          <button className={`tab-btn ${period === 'month' ? 'active' : ''}`} onClick={() => setPeriod('month')} style={{padding: '8px 16px', border: 'none', background: 'transparent', color: period === 'month' ? 'var(--accent-calm)' : 'var(--text-secondary)', fontSize: '0.875rem', fontWeight: 500, borderRadius: '8px', cursor: 'pointer', transition: 'all 150ms', borderBottom: period === 'month' ? '2px solid var(--accent-calm)' : 'none'}}>Mes</button>
        </div>

        <div className="metric-row" style={{display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px'}}>
          <StatCard label="Estrés actual" value="4.2/10" trend="▼ 12% vs ant." trendColor="var(--accent-green)" />
          <StatCard label="Pico semanal" value="7.8/10" trend="▲ 5% vs ant." trendColor="var(--accent-rose)" />
          <StatCard label="Recuperación" value="72%" trend="▲ 8% vs ant." trendColor="var(--accent-green)" />
          <StatCard label="Satisfacción" value="65%" trend="▲ 3% vs ant." trendColor="var(--accent-green)" />
        </div>

        <article className="chart-card" style={{background: 'var(--bg-secondary)', border: '1px solid var(--border-subtle)', borderRadius: '16px', padding: '24px', marginBottom: '24px'}}>
          <div className="chart-header" style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px'}}>
            <h2 className="chart-title" style={{ fontSize: '1.125rem', fontWeight: 600 }}>Nivel de Riesgo de Burnout</h2>
            <select className="period-select" value={period} onChange={e => setPeriod(e.target.value as 'day' | 'week' | 'month')} style={{padding: '8px 12px', border: '1px solid var(--border-subtle)', borderRadius: '8px', background: 'var(--bg-primary)', color: 'var(--text-primary)', fontSize: '0.875rem'}}>
              <option value="day">Hoy</option>
              <option value="week">Semana</option>
              <option value="month">Mes</option>
            </select>
          </div>
          <div className={`gauge ${getRiskClass()}`} role="img" aria-label={`Nivel de riesgo de burnout: ${riskLevel}%, ${getRiskLabel()}`} style={{position: 'relative', width: 280, height: 280, margin: '0 auto'}}>
            <svg viewBox="0 0 280 280" style={{transform: 'rotate(-90deg)', width: 280, height: 280}}>
              <circle className="gauge-bg" cx="140" cy="140" r="120" fill="none" stroke="var(--bg-tertiary)" strokeWidth="16"/>
              <circle ref={gaugeRef} className="gauge-progress" cx="140" cy="140" r="120" fill="none" strokeWidth="16" strokeLinecap="round" strokeDasharray="754" strokeDashoffset="362" style={{transition: 'stroke-dashoffset 500ms ease'}}/>
            </svg>
            <div className="gauge-center" style={{position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', textAlign: 'center'}}>
              <div className="gauge-value" style={{fontSize: '3rem', fontWeight: 700, lineHeight: 1}}>{riskLevel}%</div>
              <div className="gauge-label" style={{fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', marginTop: 'var(--space-1)'}}>Puntuación de riesgo</div>
              <div className="gauge-level" style={{fontSize: 'var(--text-lg)', fontWeight: 600, marginTop: 'var(--space-2)'}}>{getRiskLabel()}</div>
            </div>
          </div>
        </article>

        <div className="indicators-grid" role="region" aria-label="Indicadores de riesgo" style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 'var(--space-4)', marginBottom: 'var(--space-8)', maxWidth: 1000}}>
          {INDICATORS.map(indicator => (
            <IndicatorCard key={indicator.name} {...indicator} />
          ))}
        </div>

        <div className="stat-grid" style={{display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginTop: '24px'}}>
          {TRENDS.map(trend => (
            <TrendCard key={trend.label} {...trend} />
          ))}
        </div>

        <div className="actions-section" style={{maxWidth: 800, margin: '0 auto'}}>
          <h2 className="actions-title" style={{fontSize: 'var(--text-xl)', fontWeight: 600, marginBottom: 'var(--space-4)', textAlign: 'center'}}>Acciones Recomendadas</h2>
          <div className="actions-grid" style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 'var(--space-4)'}}>
            {ACTIONS.map(action => (
              <ActionCard key={action.name} {...action} />
            ))}
          </div>
        </div>
      </main>
    </div>
  )
}

function NavItem({ view, icon, label, active, onClick }: { view: string; icon: React.ReactNode; label: string; active: boolean; onClick: () => void }) {
  return (
    <button className={`nav-item ${active ? 'active' : ''}`} onClick={onClick} aria-current={active ? 'page' : undefined} style={{display: 'flex', alignItems: 'center', gap: 'var(--space-3)', padding: 'var(--space-3) var(--space-2)', borderRadius: 'var(--radius-md)', color: active ? 'var(--accent-calm)' : 'var(--text-secondary)', textDecoration: 'none', transition: 'background 150ms ease, color 150ms ease', minHeight: 44, background: active ? 'var(--accent-calm-light)' : 'transparent', border: 'none', width: '100%', textAlign: 'left'}}>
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
function SettingsIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 1-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 1 1.82-.33H21a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-.09a1.65 1.65 0 0 1-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 1 1.82.33H5a2 2 0 0 0-2 2v.09a1.65 1.65 0 0 1-.33 1.82l-.06.06a2 2 0 0 1 0-2.83 2 2 0 0 1-2.83 0l-.06.06a1.65 1.65 0 0 1-1.82-.33H3a2 2 0 0 0-2 2v.09a1.65 1.65 0 0 1-.33 1.82l-.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06.06a1.65 1.65 0 0 1-1.82-.33H3a2 2 0 0 0-2-2V7a2 2 0 0 0 2-2h.09a1.65 1.65 0 0 1 .33-1.82l-.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 1 1.82-.33H17a2 2 0 0 0 2-2v-.09a1.65 1.65 0 0 1-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 1-1.82.33H5a2 2 0 0 0-2 2v.09a1.65 1.65 0 0 1-.33 1.82l-.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06.06a1.65 1.65 0 0 1-1.82.33H3a2 2 0 0 0-2 2v.09a1.65 1.65 0 0 1-.33 1.82l-.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06.06a1.65 1.65 0 0 1-1.82-.33H3a2 2 0 0 0-2-2V7a2 2 0 0 0 2-2h.09a1.65 1.65 0 0 1 .33-1.82l-.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 1 1.82-.33H5a2 2 0 0 0-2 2v.09a1.65 1.65 0 0 1-.33 1.82l-.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06.06a1.65 1.65 0 0 1-1.82-.33H3a2 2 0 0 0-2-2V7a2 2 0 0 0 2-2h.09a1.65 1.65 0 0 1 .33-1.82l-.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 1 1.82-.33H7"/></svg> }
function ThemeIcon() { return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="5"/><path d="M12 1v2"/><path d="M12 21v2"/><path d="M4.22 4.22l1.42 1.42"/><path d="M18.36 18.36l1.42 1.42"/><path d="M1 12h2"/><path d="M21 12h2"/><path d="M4.22 19.78l1.42-1.42"/><path d="M18.36 5.64l1.42-1.42"/></svg> }
function BellIcon() { return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg> }