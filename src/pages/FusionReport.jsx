import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTestResults } from '../shared/state/testResultsStore.jsx';
import { TASK_METADATA, VALID_TASK_IDS } from '../shared/schema/testResult.schema.js';
import {
  ShieldAlert,
  ArrowLeft,
  Printer,
  Award,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  FileCheck,
  Calendar,
  Activity
} from 'lucide-react';

export function FusionReport() {
  const navigate = useNavigate();
  const { getAllResults } = useTestResults();
  const allResults = getAllResults();

  // Calculate composite score (average of completed sub-scores or all 7)
  const completedTasks = VALID_TASK_IDS.filter((id) => allResults[id]?.status === 'complete');
  const totalCompleted = completedTasks.length;

  const sumScores = VALID_TASK_IDS.reduce((acc, id) => {
    return acc + (allResults[id]?.score || 0);
  }, 0);

  // Fused score formula: simple average across all 7 tasks
  const fusedScore = Math.round(sumScores / VALID_TASK_IDS.length);

  // Risk band determination for fused score (Higher = Healthier, Low = Parkinsonism features)
  const getFusedBand = (score) => {
    if (score >= 80) {
      return {
        title: 'Normal / Healthy Motor Function Band (Green)',
        color: 'var(--band-green)',
        bg: 'var(--band-green-bg)',
        border: 'var(--band-green-border)',
        icon: CheckCircle2,
        recommendation: 'Kinematic motor performance is within expected normal boundaries. Re-screen in 6 months.'
      };
    } else if (score >= 50) {
      return {
        title: 'Mild Concern Band (Amber)',
        color: 'var(--band-amber)',
        bg: 'var(--band-amber-bg)',
        border: 'var(--band-amber-border)',
        icon: AlertTriangle,
        recommendation: 'Mild kinematic hesitations detected in limb motor tasks. Clinical evaluation recommended.'
      };
    } else {
      return {
        title: 'Features Suggestive of Parkinsonism Band (Red)',
        color: 'var(--band-red)',
        bg: 'var(--band-red-bg)',
        border: 'var(--band-red-border)',
        icon: AlertCircle,
        recommendation: 'Motor sub-scores indicate features suggestive of Parkinsonism (e.g. significant tremor, bradykinesia, or dysmetria). Neurological consultation strongly recommended.'
      };
    }
  };

  const band = getFusedBand(fusedScore);
  const RiskIcon = band.icon;

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '2rem 1rem 4rem 1rem' }}>
      
      {/* Top Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <button
          onClick={() => navigate('/')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            background: 'var(--bg-card)',
            color: 'var(--text-primary)',
            padding: '0.6rem 1.2rem',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--border-color)',
            fontWeight: 600
          }}
        >
          <ArrowLeft size={18} color="var(--accent-cyan)" /> Back to Screening Hub
        </button>

        <button
          onClick={() => window.print()}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            background: 'var(--bg-input)',
            color: 'var(--text-secondary)',
            padding: '0.6rem 1.2rem',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--border-color)',
            fontWeight: 600
          }}
        >
          <Printer size={16} /> Print Screening Summary
        </button>
      </div>

      {/* Requirement 8 Mandatory Disclaimer Banner */}
      <div
        style={{
          background: 'rgba(239, 68, 68, 0.15)',
          border: '2px solid rgba(239, 68, 68, 0.4)',
          borderRadius: 'var(--radius-md)',
          padding: '1.25rem 1.5rem',
          marginBottom: '2rem',
          display: 'flex',
          alignItems: 'flex-start',
          gap: '14px'
        }}
      >
        <ShieldAlert size={28} color="var(--band-red)" style={{ flexShrink: 0, marginTop: '2px' }} />
        <div>
          <div style={{ fontWeight: 800, color: '#f8fafc', fontSize: '1.05rem', letterSpacing: '0.02em', textTransform: 'uppercase' }}>
            Clinical Notice & Disclaimer
          </div>
          <p style={{ color: '#fca5a5', fontSize: '0.95rem', fontWeight: 600, marginTop: '4px', lineHeight: 1.5 }}>
            Screening result only — not a medical diagnosis. Please consult a neurologist for clinical evaluation.
          </p>
        </div>
      </div>

      {/* Composite Fused Score Card */}
      <div
        className="glass-panel"
        style={{
          padding: '2rem',
          borderRadius: 'var(--radius-lg)',
          marginBottom: '2.5rem',
          borderLeft: `6px solid ${band.color}`,
          display: 'flex',
          justify: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '2rem'
        }}
      >
        <div style={{ flex: 1, minWidth: '280px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-cyan)', fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase' }}>
            <Activity size={16} /> KinemaTrace Composite Synthesis
          </div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 800, marginTop: '0.2rem', color: 'var(--text-primary)' }}>
            Fused Kinematic Motor Index
          </h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '0.5rem', color: band.color, fontWeight: 700 }}>
            <RiskIcon size={20} />
            <span>{band.title}</span>
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.5rem', lineHeight: 1.4, maxWidth: '600px' }}>
            {band.recommendation}
          </p>
        </div>

        {/* Big Score Display */}
        <div
          style={{
            background: band.bg,
            border: `2px solid ${band.border}`,
            padding: '1.25rem 2rem',
            borderRadius: 'var(--radius-md)',
            textAlign: 'center',
            minWidth: '180px'
          }}
        >
          <div style={{ fontSize: '3.2rem', fontWeight: 900, color: band.color, lineHeight: 1 }}>
            {fusedScore}
          </div>
          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginTop: '6px' }}>
            Composite Index (0-100)
          </div>
          <div style={{ fontSize: '0.7rem', color: band.color, fontWeight: 600, marginTop: '2px' }}>
            Higher = Healthier Motor Function
          </div>
          <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Average of 7 Motor Sub-tests
          </div>
        </div>
      </div>

      {/* Sub-scores Table Breakdown */}
      <h2 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: '1rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <FileCheck size={20} color="var(--accent-cyan)" /> Module Sub-Score Breakdown (7/7)
      </h2>

      <div className="glass-panel" style={{ overflowX: 'auto', padding: '1rem' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase' }}>
              <th style={{ padding: '0.75rem 1rem' }}>Task ID / Module Name</th>
              <th style={{ padding: '0.75rem 1rem' }}>Assigned Lead</th>
              <th style={{ padding: '0.75rem 1rem' }}>Status</th>
              <th style={{ padding: '0.75rem 1rem' }}>Sub-Score (0-100)</th>
              <th style={{ padding: '0.75rem 1rem' }}>Video Artifact</th>
            </tr>
          </thead>
          <tbody>
            {VALID_TASK_IDS.map((id) => {
              const res = allResults[id] || {};
              const meta = TASK_METADATA[id] || {};
              const isDone = res.status === 'complete';
              const score = res.score ?? 0;

              return (
                <tr key={id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                  <td style={{ padding: '0.85rem 1rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                    {meta.name || id}
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>{id}</div>
                  </td>
                  <td style={{ padding: '0.85rem 1rem', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                    {meta.teammate}
                  </td>
                  <td style={{ padding: '0.85rem 1rem' }}>
                    <span className={`badge-tag ${isDone ? 'badge-complete' : 'badge-not-started'}`}>
                      {isDone ? 'Complete' : 'Not Started'}
                    </span>
                  </td>
                  <td style={{ padding: '0.85rem 1rem', fontWeight: 700, fontSize: '1.05rem' }}>
                    {isDone ? (
                      <span style={{ color: score >= 80 ? 'var(--band-green)' : score >= 50 ? 'var(--band-amber)' : 'var(--band-red)' }}>
                        {score} <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 400 }}>/ 100</span>
                      </span>
                    ) : (
                      <span style={{ color: 'var(--text-muted)' }}>--</span>
                    )}
                  </td>
                  <td style={{ padding: '0.85rem 1rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {res.videoRef ? (
                      <code style={{ color: 'var(--accent-cyan)' }}>{res.videoRef}</code>
                    ) : (
                      'N/A'
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

    </div>
  );
}
