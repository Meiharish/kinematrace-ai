import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTestResults } from '../shared/state/testResultsStore.jsx';
import { TASK_METADATA, VALID_TASK_IDS } from '../shared/schema/testResult.schema.js';
import {
  Activity,
  Lock,
  Unlock,
  ArrowRight,
  Sparkles,
  RotateCcw,
  Zap,
  Hand,
  Footprints,
  Waves,
  Edit3,
  RefreshCw
} from 'lucide-react';

const TASK_ICONS = {
  'finger-tapping': Hand,
  'hand-open-close': Zap,
  'gait-turning': Footprints,
  'resting-tremor': Waves,
  'spiral-drawing': Edit3,
  'pronation-supination': RefreshCw,
  'foot-tapping': Activity
};

export function InterfaceHub() {
  const navigate = useNavigate();
  const { results, isAllComplete, fillDemoData, resetAllResults } = useTestResults();

  const completedCount = VALID_TASK_IDS.filter((id) => results[id]?.status === 'complete').length;
  const totalCount = VALID_TASK_IDS.length;
  const progressPct = Math.round((completedCount / totalCount) * 100);
  const unlocked = isAllComplete();

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem 1rem 4rem 1rem' }}>
      
      {/* Header Banner */}
      <header className="glass-panel" style={{ padding: '2rem', marginBottom: '2.5rem', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: '-50px', right: '-50px', width: '200px', height: '200px', background: 'radial-gradient(circle, var(--accent-cyan) 0%, transparent 70%)', opacity: 0.15, pointerEvents: 'none' }} />

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-cyan)', fontSize: '0.85rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
              <Activity size={18} /> KinemaTrace AI Infrastructure
            </div>
            <h1 style={{ fontSize: '2.2rem', fontWeight: 800, marginTop: '0.4rem', color: 'var(--text-primary)' }}>
              Parkinson's Motor-Screening Hub
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', maxWidth: '650px', marginTop: '0.4rem' }}>
              Standardized contract framework for smartphone kinematic assessment. Complete all 7 sub-tests to generate the fused screening report.
            </p>
          </div>

          {/* Quick Demo Controls */}
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <button
              onClick={fillDemoData}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '0.5rem 0.9rem',
                background: 'rgba(6, 182, 212, 0.15)',
                color: 'var(--accent-cyan)',
                border: '1px solid rgba(6, 182, 212, 0.4)',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.8rem',
                fontWeight: 600
              }}
              title="Pre-fill realistic results for all 7 tests for testing"
            >
              <Sparkles size={14} /> Quick Demo Fill
            </button>

            <button
              onClick={resetAllResults}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '0.5rem 0.9rem',
                background: 'var(--bg-input)',
                color: 'var(--text-muted)',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.8rem'
              }}
              title="Reset all tests to not-started"
            >
              <RotateCcw size={14} /> Reset
            </button>
          </div>
        </div>

        {/* Global Progress Bar */}
        <div style={{ marginTop: '1.75rem', background: 'var(--bg-input)', padding: '1rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.5rem' }}>
            <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
              Screening Completion Status
            </span>
            <span style={{ fontWeight: 700, color: 'var(--accent-cyan)' }}>
              {completedCount} / {totalCount} Modules Completed ({progressPct}%)
            </span>
          </div>
          <div style={{ height: '8px', background: 'var(--bg-card)', borderRadius: '4px', overflow: 'hidden' }}>
            <div
              style={{
                width: `${progressPct}%`,
                height: '100%',
                background: 'linear-gradient(90deg, var(--accent-blue), var(--accent-cyan))',
                transition: 'width 0.4s ease'
              }}
            />
          </div>
        </div>
      </header>

      {/* 7 Task Tiles Grid */}
      <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.25rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
        Assessment Modules ({totalCount})
      </h2>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.25rem', marginBottom: '3rem' }}>
        {VALID_TASK_IDS.map((taskId) => {
          const res = results[taskId] || {};
          const meta = TASK_METADATA[taskId] || {};
          const IconComp = TASK_ICONS[taskId] || Activity;
          const isDone = res.status === 'complete';
          const score = res.score ?? 0;

          return (
            <div
              key={taskId}
              onClick={() => navigate(`/test/${taskId}`)}
              className="glass-panel"
              style={{
                padding: '1.25rem',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                display: 'flex',
                flexDirection: 'column',
                justify: 'space-between',
                border: isDone ? '1px solid var(--band-green-border)' : '1px solid var(--border-color)',
                position: 'relative'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = isDone ? 'var(--band-green)' : 'var(--accent-cyan)';
                e.currentTarget.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = isDone ? 'var(--band-green-border)' : 'var(--border-color)';
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                  <div style={{ background: isDone ? 'var(--band-green-bg)' : 'rgba(59, 130, 246, 0.12)', padding: '0.6rem', borderRadius: 'var(--radius-sm)' }}>
                    <IconComp size={22} color={isDone ? 'var(--band-green)' : 'var(--accent-cyan)'} />
                  </div>
                  
                  {/* Status Badge */}
                  <span className={`badge-tag ${isDone ? 'badge-complete' : 'badge-not-started'}`}>
                    {isDone ? 'Complete' : 'Not Started'}
                  </span>
                </div>

                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                  {meta.name}
                </h3>
                <div style={{ fontSize: '0.75rem', color: 'var(--accent-cyan)', margin: '2px 0 6px 0' }}>
                  Lead: {meta.teammate}
                </div>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                  {meta.description}
                </p>
              </div>

              {/* Bottom Card Footer with Score or Action Call */}
              <div style={{ marginTop: '1.25rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                {isDone ? (
                  <div>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block' }}>SUB-SCORE</span>
                    <span style={{ fontSize: '1.2rem', fontWeight: 800, color: score >= 80 ? 'var(--band-green)' : score >= 50 ? 'var(--band-amber)' : 'var(--band-red)' }}>
                      {score} <span style={{ fontSize: '0.75rem', fontWeight: 400, color: 'var(--text-muted)' }}>/ 100</span>
                    </span>
                  </div>
                ) : (
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    Pending execution
                  </span>
                )}

                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.85rem', fontWeight: 600, color: 'var(--accent-cyan)' }}>
                  {isDone ? 'Review' : 'Start Test'} <ArrowRight size={14} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Section 6 requirement: Final Screening Result section */}
      <div
        className="glass-panel"
        style={{
          padding: '2rem',
          borderRadius: 'var(--radius-lg)',
          border: unlocked ? '2px solid var(--accent-cyan)' : '1px solid var(--border-color)',
          background: unlocked ? 'linear-gradient(135deg, var(--bg-card) 0%, rgba(6, 182, 212, 0.08) 100%)' : 'var(--bg-card-subtle)',
          boxShadow: unlocked ? 'var(--shadow-glow)' : 'none',
          opacity: unlocked ? 1 : 0.75,
          transition: 'all 0.3s ease'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1.5rem' }}>
          <div style={{ flex: 1, minWidth: '280px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '0.5rem' }}>
              {unlocked ? (
                <div style={{ background: 'rgba(6, 182, 212, 0.2)', padding: '0.5rem', borderRadius: '50%' }}>
                  <Unlock size={24} color="var(--accent-cyan)" />
                </div>
              ) : (
                <div style={{ background: 'rgba(100, 116, 139, 0.2)', padding: '0.5rem', borderRadius: '50%' }}>
                  <Lock size={24} color="var(--text-muted)" />
                </div>
              )}
              <h2 style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                Final Screening Result
              </h2>
            </div>

            <p style={{ color: unlocked ? 'var(--text-secondary)' : 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.5, maxWidth: '650px' }}>
              {unlocked
                ? 'All 7 motor assessment modules have been completed! The fused kinematic synthesis report is ready for clinical review.'
                : `Complete all 7 assessment modules to generate the fused kinematic report. Currently ${completedCount} of 7 tasks are marked complete.`}
            </p>
          </div>

          <div>
            {unlocked ? (
              <Link
                to="/report"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '0.9rem 1.8rem',
                  background: 'linear-gradient(90deg, var(--accent-blue), var(--accent-cyan))',
                  color: '#ffffff',
                  fontWeight: 700,
                  fontSize: '1rem',
                  borderRadius: 'var(--radius-md)',
                  boxShadow: '0 4px 20px rgba(6, 182, 212, 0.4)',
                  transition: 'transform 0.2s ease'
                }}
              >
                View Fusion Report <ArrowRight size={18} />
              </Link>
            ) : (
              <button
                disabled
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '0.9rem 1.8rem',
                  background: 'var(--bg-input)',
                  color: 'var(--text-muted)',
                  fontWeight: 600,
                  fontSize: '0.95rem',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-color)',
                  cursor: 'not-allowed'
                }}
              >
                <Lock size={16} /> Locked (Requires 7/7 Complete)
              </button>
            )}
          </div>
        </div>
      </div>

    </div>
  );
}
