import React from 'react';
import { Database, AlertCircle, RefreshCw, Layers, ArrowLeft } from 'lucide-react';

export function Header({ health, onRefreshHealth, currentRole, onSwitchRole }) {
  const isHealthy = health?.status === 'ok' && health?.database?.connected;
  const isChecking = !health;

  return (
    <header className="header-nav">
      <div className="header-container">
        <div className="logo-group">
          {currentRole && (
            <button
              onClick={onSwitchRole}
              title="Return to Role Selection"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                background: '#f1f5f9',
                border: '1px solid var(--border-color)',
                color: 'var(--text-secondary)',
                padding: '0.4rem 0.75rem',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.8rem',
                fontWeight: 600,
                cursor: 'pointer',
                marginRight: '0.5rem',
                transition: 'all 0.15s ease',
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.background = '#e2e8f0';
                e.currentTarget.style.color = 'var(--text-primary)';
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.background = '#f1f5f9';
                e.currentTarget.style.color = 'var(--text-secondary)';
              }}
            >
              <ArrowLeft size={14} /> Switch Role
            </button>
          )}

          <div className="logo-icon-bg">
            <Layers className="w-5 h-5 text-white" size={20} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span className="logo-text">Skill-Match</span>
              <span className="logo-tag">CognoDB Graph</span>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div className="health-status-badge">
            <div
              className={`status-dot ${
                isChecking ? 'checking' : isHealthy ? 'healthy' : 'unhealthy'
              }`}
            />
            <span>
              {isChecking
                ? 'Checking DB...'
                : isHealthy
                ? 'CognoDB Active'
                : 'CognoDB Disconnected'}
            </span>
          </div>

          <button
            onClick={onRefreshHealth}
            title="Refresh database connectivity health check"
            style={{
              background: '#ffffff',
              border: '1px solid var(--border-color)',
              color: 'var(--text-secondary)',
              padding: '0.45rem',
              borderRadius: 'var(--radius-md)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <RefreshCw size={15} />
          </button>
        </div>
      </div>
    </header>
  );
}

export function SkillBadge({ name, proficiency, years, matched = false }) {
  let proficiencyClass = '';
  if (proficiency) {
    const lower = proficiency.toLowerCase();
    if (lower === 'beginner') proficiencyClass = 'proficiency-beginner';
    else if (lower === 'intermediate') proficiencyClass = 'proficiency-intermediate';
    else if (lower === 'advanced') proficiencyClass = 'proficiency-advanced';
  }

  return (
    <span className={`skill-pill ${matched ? 'matched' : proficiencyClass}`}>
      <span>{name}</span>
      {proficiency && (
        <span
          style={{
            fontSize: '0.68rem',
            opacity: 0.85,
            textTransform: 'capitalize',
            paddingLeft: '0.2rem',
            borderLeft: '1px solid rgba(0, 0, 0, 0.1)',
          }}
        >
          {proficiency}
        </span>
      )}
      {years && (
        <span style={{ fontSize: '0.68rem', opacity: 0.75 }}>
          ({years}y)
        </span>
      )}
    </span>
  );
}

export function LoadingSkeleton({ count = 3, type = 'card' }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="skeleton"
          style={{
            height: type === 'card' ? '110px' : '44px',
            width: '100%',
          }}
        />
      ))}
    </div>
  );
}

export function EmptyState({ title = 'No results found', message = 'Try searching or picking a different item.' }) {
  return (
    <div className="empty-state">
      <div className="empty-icon">
        <Database size={24} />
      </div>
      <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.3rem', color: 'var(--text-primary)' }}>{title}</h3>
      <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', maxWidth: '380px' }}>
        {message}
      </p>
    </div>
  );
}

export function ErrorBanner({ message, onRetry }) {
  return (
    <div className="error-banner">
      <AlertCircle size={20} style={{ flexShrink: 0, marginTop: '2px' }} />
      <div style={{ flex: 1 }}>
        <h4 style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '0.15rem' }}>
          Database / Backend Error
        </h4>
        <p style={{ fontSize: '0.82rem', opacity: 0.95 }}>{message}</p>
      </div>
      {onRetry && (
        <button
          onClick={onRetry}
          style={{
            background: '#ffffff',
            border: '1px solid #fca5a5',
            color: '#991b1b',
            padding: '0.35rem 0.75rem',
            borderRadius: 'var(--radius-sm)',
            fontSize: '0.78rem',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          Retry
        </button>
      )}
    </div>
  );
}
