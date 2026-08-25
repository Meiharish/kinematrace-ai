import React from 'react';
import { CheckCircle2, AlertTriangle, AlertCircle, Clock, Video, Cpu } from 'lucide-react';

/**
 * Returns color band parameters based on 0-100 normalized score.
 * High score (80-100) -> Green (Low Motor Risk / Mild)
 * Moderate score (50-79) -> Amber (Moderate Motor Impairment)
 * Low score (0-49) -> Red (Significant Motor Impairment)
 */
function getScoreBand(score, status) {
  if (status !== 'complete') {
    return {
      label: 'Pending Screening',
      colorClass: 'band-pending',
      icon: Clock,
      bg: 'var(--bg-card-subtle)',
      border: 'var(--border-color)',
      textColor: 'var(--text-muted)'
    };
  }

  if (score >= 80) {
    return {
      label: 'Normal / Healthy Motor Function',
      colorClass: 'band-green',
      icon: CheckCircle2,
      bg: 'var(--band-green-bg)',
      border: 'var(--band-green-border)',
      textColor: 'var(--band-green)'
    };
  } else if (score >= 50) {
    return {
      label: 'Mild Concern / Moderate Impairment',
      colorClass: 'band-amber',
      icon: AlertTriangle,
      bg: 'var(--band-amber-bg)',
      border: 'var(--band-amber-border)',
      textColor: 'var(--band-amber)'
    };
  } else {
    return {
      label: 'Features Suggestive of Parkinsonism',
      colorClass: 'band-red',
      icon: AlertCircle,
      bg: 'var(--band-red-bg)',
      border: 'var(--band-red-border)',
      textColor: 'var(--band-red)'
    };
  }
}

export function ResultCard({ result, className = '' }) {
  if (!result) {
    return null;
  }

  const { taskId, status, score = 0, features = {}, videoRef, completedAt } = result;
  const band = getScoreBand(score, status);
  const StatusIcon = band.icon;

  const formattedDate = completedAt
    ? new Date(completedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', month: 'short', day: 'numeric' })
    : null;

  return (
    <div
      className={`glass-panel ${className}`}
      style={{
        padding: '1.25rem',
        borderLeft: `4px solid ${band.textColor}`,
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem'
      }}
    >
      {/* Header section with score & status badge */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Task ID: <code style={{ color: 'var(--accent-cyan)' }}>{taskId}</code>
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.25rem' }}>
            <StatusIcon size={18} color={band.textColor} />
            <span style={{ fontWeight: 600, color: band.textColor, fontSize: '0.95rem' }}>
              {band.label}
            </span>
          </div>
        </div>

        {/* Score Pill / Circle */}
        <div
          style={{
            background: band.bg,
            border: `1px solid ${band.border}`,
            padding: '0.5rem 1rem',
            borderRadius: 'var(--radius-md)',
            textAlign: 'center',
            minWidth: '90px'
          }}
        >
          <div style={{ fontSize: '1.6rem', fontWeight: 800, lineHeight: 1, color: band.textColor }}>
            {status === 'complete' ? score : '--'}
          </div>
          <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', marginTop: '2px' }}>
            Motor Function Score
          </div>
          <div style={{ fontSize: '0.6rem', color: band.textColor, fontWeight: 600, marginTop: '1px' }}>
            Higher = Healthier
          </div>
        </div>
      </div>

      {/* Progress band meter */}
      {status === 'complete' && (
        <div style={{ background: 'var(--bg-input)', height: '6px', borderRadius: '3px', overflow: 'hidden' }}>
          <div
            style={{
              width: `${Math.min(100, Math.max(0, score))}%`,
              height: '100%',
              background: band.textColor,
              transition: 'width 0.5s cubic-bezier(0.4, 0, 0.2, 1)'
            }}
          />
        </div>
      )}

      {/* Features breakdown */}
      {status === 'complete' && features && Object.keys(features).length > 0 && (
        <div style={{ background: 'var(--bg-card-subtle)', padding: '0.75rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
            <Cpu size={14} /> RAW METRICS & FEATURES
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: '0.5rem' }}>
            {Object.entries(features).map(([key, val]) => (
              <div key={key} style={{ background: 'var(--bg-card)', padding: '0.4rem 0.6rem', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.05)' }}>
                <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', wordBreak: 'break-all' }}>{key}</div>
                <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                  {typeof val === 'number' ? val.toFixed(2) : String(val)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* VideoRef & Timestamp footer */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem', color: 'var(--text-muted)', paddingTop: '0.25rem' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <Video size={14} />
          {videoRef ? (
            <span style={{ color: 'var(--accent-cyan)' }}>{videoRef}</span>
          ) : (
            'No video attached'
          )}
        </span>
        {formattedDate && (
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Clock size={14} /> {formattedDate}
          </span>
        )}
      </div>
    </div>
  );
}
