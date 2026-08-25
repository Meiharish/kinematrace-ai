import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, BookOpen, Upload, Award } from 'lucide-react';

export function TestPageLayout({
  taskId,
  title,
  teammate,
  status = 'not-started',
  tutorial,
  uploadArea,
  resultArea
}) {
  const navigate = useNavigate();

  const getStatusBadgeClass = (st) => {
    if (st === 'complete') return 'badge-complete';
    if (st === 'in-progress') return 'badge-in-progress';
    return 'badge-not-started';
  };

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '1.5rem 1rem 3rem 1rem' }}>
      {/* Navigation Header */}
      <header
        style={{
          display: 'flex',
          justify: 'space-between',
          alignItems: 'center',
          marginBottom: '2rem',
          paddingBottom: '1rem',
          borderBottom: '1px solid var(--border-color)'
        }}
      >
        <button
          onClick={() => navigate('/')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            background: 'var(--bg-card)',
            color: 'var(--text-primary)',
            padding: '0.6rem 1.1rem',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--border-color)',
            fontWeight: 600,
            fontSize: '0.9rem',
            transition: 'var(--transition-fast)'
          }}
        >
          <ArrowLeft size={18} color="var(--accent-cyan)" />
          Back to Hub
        </button>

        <div style={{ textAlign: 'right' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'flex-end' }}>
            <span className={`badge-tag ${getStatusBadgeClass(status)}`}>
              {status.replace('-', ' ')}
            </span>
          </div>
          {teammate && (
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
              Assigned Module Lead: <span style={{ color: 'var(--text-secondary)' }}>{teammate}</span>
            </div>
          )}
        </div>
      </header>

      {/* Page Title & Subtitle */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '10px' }}>
          {title || taskId}
        </h1>
        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '4px' }}>
          KinemaTrace AI Motor Assessment Route: <code style={{ color: 'var(--accent-cyan)' }}>/test/{taskId}</code>
        </div>
      </div>

      {/* 3 Separated Sections Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem' }}>
        
        {/* Section 1: Tutorial & Instructions */}
        <section className="glass-panel" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1rem', color: 'var(--accent-cyan)' }}>
            <BookOpen size={20} />
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)' }}>
              1. Test Protocol & Tutorial
            </h2>
          </div>
          <div>{tutorial}</div>
        </section>

        {/* Section 2: Video Recording / Upload Area */}
        <section className="glass-panel" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1rem', color: 'var(--accent-blue)' }}>
            <Upload size={20} />
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)' }}>
              2. Video Acquisition & Upload
            </h2>
          </div>
          <div>{uploadArea}</div>
        </section>

        {/* Section 3: Kinematic Result Summary Area */}
        <section className="glass-panel" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1rem', color: 'var(--band-green)' }}>
            <Award size={20} />
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)' }}>
              3. Screening Result & Metrics
            </h2>
          </div>
          <div>{resultArea}</div>
        </section>

      </div>
    </div>
  );
}
