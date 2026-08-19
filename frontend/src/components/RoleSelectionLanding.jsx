import React from 'react';
import { UserCheck, Briefcase, Database, ArrowRight, Sparkles, Building2, Code2 } from 'lucide-react';

export function RoleSelectionLanding({ onSelectRole }) {
  return (
    <div
      style={{
        maxWidth: '960px',
        margin: '2rem auto 0',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}
    >
      {/* Header Banner */}
      <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.35rem 0.85rem',
            borderRadius: 'var(--radius-full)',
            background: '#eff6ff',
            color: '#1d4ed8',
            border: '1px solid #bfdbfe',
            fontSize: '0.82rem',
            fontWeight: 700,
            marginBottom: '1.25rem',
          }}
        >
          <Sparkles size={15} /> CognoDB Graph Matching Engine
        </div>

        <h1
          style={{
            fontSize: '2.5rem',
            fontWeight: 800,
            letterSpacing: '-0.03em',
            color: 'var(--text-primary)',
            marginBottom: '0.75rem',
          }}
        >
          Welcome to Skill-Match
        </h1>
        <p style={{ fontSize: '1.1rem', color: 'var(--text-secondary)', maxWidth: '540px', margin: '0 auto' }}>
          Are you a Candidate looking for job opportunities or a Recruiter searching for qualified talent?
        </p>
      </div>

      {/* Role Selection Cards Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
          gap: '1.75rem',
          width: '100%',
          marginBottom: '2.5rem',
        }}
      >
        {/* Candidate Option Card */}
        <div
          onClick={() => onSelectRole('candidate')}
          className="glass-card glass-card-interactive"
          style={{
            padding: '2.25rem 2rem',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            border: '1px solid var(--border-color)',
            background: '#ffffff',
            borderRadius: 'var(--radius-xl)',
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.04)',
            transition: 'all 0.2s ease',
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.borderColor = 'var(--accent-primary)';
            e.currentTarget.style.boxShadow = '0 10px 25px rgba(37, 99, 235, 0.1)';
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.borderColor = 'var(--border-color)';
            e.currentTarget.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.04)';
          }}
        >
          <div>
            <div
              style={{
                width: '52px',
                height: '52px',
                borderRadius: 'var(--radius-lg)',
                background: '#eff6ff',
                color: 'var(--accent-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1.5rem',
              }}
            >
              <UserCheck size={28} />
            </div>

            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '0.6rem' }}>
              I'm a Candidate
            </h2>
            <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', lineHeight: '1.5', marginBottom: '1.5rem' }}>
              Discover job openings ranked by skill overlap, perform multi-hop company discovery, and register your skill profile.
            </p>

            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.85rem', color: '#334155', marginBottom: '2rem' }}>
              <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ color: '#2563eb', fontWeight: 800 }}>✓</span> View AI-ranked job matches (Cypher Query 2)
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ color: '#2563eb', fontWeight: 800 }}>✓</span> Discover reachable companies via skill paths
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ color: '#2563eb', fontWeight: 800 }}>✓</span> Register candidate profile & skill node set
              </li>
            </ul>
          </div>

          <button
            style={{
              width: '100%',
              padding: '0.85rem 1.25rem',
              borderRadius: 'var(--radius-md)',
              background: 'var(--accent-primary)',
              color: '#ffffff',
              border: 'none',
              fontWeight: 700,
              fontSize: '0.95rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              transition: 'background-color 0.15s ease',
            }}
          >
            Continue as Candidate <ArrowRight size={18} />
          </button>
        </div>

        {/* Recruiter Option Card */}
        <div
          onClick={() => onSelectRole('recruiter')}
          className="glass-card glass-card-interactive"
          style={{
            padding: '2.25rem 2rem',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            border: '1px solid var(--border-color)',
            background: '#ffffff',
            borderRadius: 'var(--radius-xl)',
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.04)',
            transition: 'all 0.2s ease',
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.borderColor = 'var(--accent-primary)';
            e.currentTarget.style.boxShadow = '0 10px 25px rgba(37, 99, 235, 0.1)';
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.borderColor = 'var(--border-color)';
            e.currentTarget.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.04)';
          }}
        >
          <div>
            <div
              style={{
                width: '52px',
                height: '52px',
                borderRadius: 'var(--radius-lg)',
                background: '#f0fdf4',
                color: '#166534',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1.5rem',
              }}
            >
              <Briefcase size={28} />
            </div>

            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '0.6rem' }}>
              I'm a Recruiter
            </h2>
            <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', lineHeight: '1.5', marginBottom: '1.5rem' }}>
              Post job openings with skill thresholds, inspect talent pipelines, and match local candidate talent.
            </p>

            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.85rem', color: '#334155', marginBottom: '2rem' }}>
              <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ color: '#166534', fontWeight: 800 }}>✓</span> Filter candidates by location & proficiency (Query 3)
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ color: '#166534', fontWeight: 800 }}>✓</span> Post new job listings & required skill levels
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ color: '#166534', fontWeight: 800 }}>✓</span> Inspect candidate graph skill nodes
              </li>
            </ul>
          </div>

          <button
            style={{
              width: '100%',
              padding: '0.85rem 1.25rem',
              borderRadius: 'var(--radius-md)',
              background: '#0f172a',
              color: '#ffffff',
              border: 'none',
              fontWeight: 700,
              fontSize: '0.95rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              transition: 'background-color 0.15s ease',
            }}
          >
            Continue as Recruiter <ArrowRight size={18} />
          </button>
        </div>
      </div>

      {/* Discrete Link to Technical Graph Overview */}
      <button
        onClick={() => onSelectRole('explorer')}
        style={{
          background: 'transparent',
          border: 'none',
          color: 'var(--text-muted)',
          fontSize: '0.85rem',
          fontWeight: 600,
          cursor: 'pointer',
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.4rem',
          padding: '0.5rem 1rem',
          borderRadius: 'var(--radius-md)',
          transition: 'color 0.15s ease',
        }}
        onMouseOver={(e) => (e.currentTarget.style.color = 'var(--text-primary)')}
        onMouseOut={(e) => (e.currentTarget.style.color = 'var(--text-muted)')}
      >
        <Database size={15} /> View Graph Database Architecture & Cypher Queries
      </button>
    </div>
  );
}
