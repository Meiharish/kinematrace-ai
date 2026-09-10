import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTestResults } from '../shared/state/testResultsStore.jsx';
import { TASK_METADATA, VALID_TASK_IDS } from '../shared/schema/testResult.schema.js';
import { TestPageLayout } from '../shared/components/TestPageLayout.jsx';
import { VideoUploadBox } from '../shared/components/VideoUploadBox.jsx';
import { ResultCard } from '../shared/components/ResultCard.jsx';
import {
  LandmarkOverlayPlayer,
  HAND_CONNECTIONS,
  POSE_CONNECTIONS,
  generateSampleLandmarkFrames
} from '../shared/components/LandmarkOverlayPlayer.jsx';
import { AlertCircle, UserCheck, Play, CheckCircle, Video } from 'lucide-react';

export function TestStubPage() {
  const { taskId } = useParams();
  const navigate = useNavigate();
  const { getTestResult, saveTestResult } = useTestResults();

  // Ensure valid taskId or fallback
  const isValidTask = VALID_TASK_IDS.includes(taskId);
  const meta = TASK_METADATA[taskId] || {
    name: taskId || 'Unknown Task',
    teammate: 'Unassigned',
    description: 'Motor screening protocol module.',
    unit: 'units'
  };

  const currentResult = getTestResult(taskId);
  const [simulatedScore, setSimulatedScore] = useState(currentResult?.score || 85);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState('');
  const [uploadedVideoUrl, setUploadedVideoUrl] = useState(null);
  const [landmarkData, setLandmarkData] = useState([]);

  if (!isValidTask) {
    return (
      <div style={{ maxWidth: '600px', margin: '4rem auto', textAlign: 'center', padding: '2rem' }} className="glass-panel">
        <AlertCircle size={48} color="var(--band-red)" style={{ margin: '0 auto 1rem auto' }} />
        <h2 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Invalid Motor Screening Route</h2>
        <p style={{ color: 'var(--text-secondary)', margin: '0.5rem 0 1.5rem 0' }}>
          The requested task ID <code style={{ color: 'var(--accent-cyan)' }}>"{taskId}"</code> is not recognized in the KinemaTrace AI schema.
        </p>
        <button
          onClick={() => navigate('/')}
          style={{ padding: '0.6rem 1.2rem', background: 'var(--accent-blue)', color: '#fff', borderRadius: 'var(--radius-sm)' }}
        >
          Return to Screening Hub
        </button>
      </div>
    );
  }

  // Handle uploaded video completion
  const handleUploadComplete = (fileInfo) => {
    // Generate synthetic landmark overlay frames for player preview
    const sampleFrames = generateSampleLandmarkFrames(12, 30);
    setLandmarkData(sampleFrames);

    if (fileInfo?.simulatedUrl) {
      setUploadedVideoUrl(fileInfo.simulatedUrl);
    }

    // Generate simulated result object matching exact schema contract
    const resultObject = {
      taskId: taskId,
      status: 'complete',
      score: Number(simulatedScore),
      features: {
        rawFrequencyHz: (2.5 + Math.random() * 2.5).toFixed(2),
        amplitudeVariance: (0.05 + Math.random() * 0.1).toFixed(3),
        kinematicFatigueIndex: (Math.random() * 15).toFixed(1),
        fileName: fileInfo.name
      },
      videoRef: fileInfo.name, // Lightweight string reference ONLY
      completedAt: Date.now()
    };

    const res = saveTestResult(taskId, resultObject);
    if (res.success) {
      setSaveSuccessMsg('Video analysis & kinematic landmarks saved to testResultsStore!');
      setTimeout(() => setSaveSuccessMsg(''), 4000);
    }
  };

  // Handle manual score save (for developer testing)
  const handleManualSave = () => {
    const sampleFrames = generateSampleLandmarkFrames(10, 30);
    setLandmarkData(sampleFrames);

    const resultObject = {
      taskId: taskId,
      status: 'complete',
      score: Number(simulatedScore),
      features: {
        manualOverride: true,
        testFrequency: '3.4 Hz',
        rhythmicityScore: (simulatedScore * 0.95).toFixed(1)
      },
      videoRef: currentResult?.videoRef || `simulated_${taskId}_rec.mp4`,
      completedAt: Date.now()
    };

    const res = saveTestResult(taskId, resultObject);
    if (res.success) {
      setSaveSuccessMsg('Custom sub-score successfully saved!');
      setTimeout(() => setSaveSuccessMsg(''), 4000);
    }
  };

  /* ---------------- SECTION 1: TUTORIAL ---------------- */
  const tutorialSection = (
    <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>
      <p style={{ marginBottom: '1rem', color: 'var(--text-primary)', fontWeight: 500 }}>
        {meta.description}
      </p>

      <div style={{ background: 'var(--bg-card-subtle)', padding: '1rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
        <h4 style={{ color: 'var(--text-primary)', fontSize: '0.85rem', fontWeight: 700, textTransform: 'uppercase', marginBottom: '0.5rem' }}>
          Recording Protocol
        </h4>
        <ol style={{ paddingLeft: '1.2rem', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
          <li>Position smartphone camera 1.5 meters away with clear lighting.</li>
          <li>Ensure the target limb or body region is fully visible within the video frame.</li>
          <li>Perform the standard 15-second movement exercise as indicated by the module lead.</li>
          <li>Stop recording and upload the video file into Section 2 below.</li>
        </ol>
      </div>
    </div>
  );

  /* ---------------- SECTION 2: UPLOAD AREA ---------------- */
  const uploadAreaSection = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <VideoUploadBox onUploadComplete={handleUploadComplete} />

      {/* Render LandmarkOverlayPlayer when a video URL is active */}
      {uploadedVideoUrl && (
        <div style={{ marginTop: '1rem' }}>
          <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--accent-cyan)', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Video size={16} /> Kinematic Landmark Overlay Player Preview
          </div>
          <LandmarkOverlayPlayer
            videoUrl={uploadedVideoUrl}
            landmarkFrames={landmarkData}
            connections={taskId === 'gait-turning' ? POSE_CONNECTIONS : HAND_CONNECTIONS}
          />
        </div>
      )}
    </div>
  );

  /* ---------------- SECTION 3: RESULT AREA ---------------- */
  const resultAreaSection = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      {/* Teammate Stub Notice */}
      <div
        style={{
          background: 'rgba(59, 130, 246, 0.1)',
          border: '1px solid rgba(59, 130, 246, 0.3)',
          padding: '1rem 1.25rem',
          borderRadius: 'var(--radius-sm)',
          display: 'flex',
          alignItems: 'center',
          gap: '12px'
        }}
      >
        <UserCheck size={24} color="var(--accent-cyan)" />
        <div>
          <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.95rem' }}>
            Module coming soon — built by [{meta.teammate}]
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
            This contract stub is active and saving real state. [{meta.teammate}] can pass per-frame landmark arrays into <code>&lt;LandmarkOverlayPlayer /&gt;</code> to display real-time skeleton playback.
          </div>
        </div>
      </div>

      {/* Render standard ResultCard matching schema */}
      <ResultCard result={currentResult} />

      {/* Save Toast Notification */}
      {saveSuccessMsg && (
        <div style={{ background: 'var(--band-green-bg)', border: '1px solid var(--band-green-border)', color: 'var(--band-green)', padding: '0.6rem 1rem', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <CheckCircle size={16} /> {saveSuccessMsg}
        </div>
      )}

      {/* Developer Contract Sandbox Bar */}
      <div style={{ background: 'var(--bg-card-subtle)', padding: '1rem', borderRadius: 'var(--radius-sm)', border: '1px dotted var(--accent-cyan)' }}>
        <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--accent-cyan)', textTransform: 'uppercase', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Play size={14} /> Developer Contract Testing Sandbox
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            Simulate Sub-Score (0-100):
            <input
              type="number"
              min="0"
              max="100"
              value={simulatedScore}
              onChange={(e) => setSimulatedScore(Number(e.target.value))}
              style={{
                marginLeft: '0.5rem',
                width: '70px',
                padding: '0.3rem 0.5rem',
                background: 'var(--bg-input)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-color)',
                borderRadius: '4px'
              }}
            />
          </label>

          <button
            onClick={handleManualSave}
            style={{
              padding: '0.4rem 0.9rem',
              background: 'var(--accent-blue)',
              color: '#fff',
              borderRadius: 'var(--radius-sm)',
              fontSize: '0.8rem',
              fontWeight: 600
            }}
          >
            Save Result to Store
          </button>
        </div>
      </div>

    </div>
  );

  return (
    <TestPageLayout
      taskId={taskId}
      title={meta.name}
      teammate={meta.teammate}
      status={currentResult?.status || 'not-started'}
      tutorial={tutorialSection}
      uploadArea={uploadAreaSection}
      resultArea={resultAreaSection}
    />
  );
}
