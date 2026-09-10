import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Play, Pause, Eye, EyeOff } from 'lucide-react';
import {
  HAND_CONNECTIONS,
  POSE_CONNECTIONS,
  generateSampleLandmarkFrames
} from './landmarkUtils.js';

export { HAND_CONNECTIONS, POSE_CONNECTIONS, generateSampleLandmarkFrames };

export function LandmarkOverlayPlayer({
  videoUrl,
  landmarkFrames = [],
  connections = HAND_CONNECTIONS,
  accentColor = '#06b6d4',
  lineColor = 'rgba(6, 182, 212, 0.5)',
  pointRadius = 4,
  lineWidth = 2,
  className = ''
}) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const containerRef = useRef(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [showOverlay, setShowOverlay] = useState(true);

  // Sync canvas size to displayed video dimensions
  const updateCanvasSize = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    const displayWidth = video.clientWidth || video.offsetWidth || 640;
    const displayHeight = video.clientHeight || video.offsetHeight || 360;

    if (canvas.width !== displayWidth || canvas.height !== displayHeight) {
      canvas.width = displayWidth;
      canvas.height = displayHeight;
    }
  }, []);

  // Find landmark frame closest to video playback timestamp
  const findClosestFrame = useCallback(
    (timeSec) => {
      if (!landmarkFrames || landmarkFrames.length === 0) return null;

      let closest = landmarkFrames[0];
      let minDiff = Math.abs(closest.timestamp - timeSec);

      for (let i = 1; i < landmarkFrames.length; i++) {
        const diff = Math.abs(landmarkFrames[i].timestamp - timeSec);
        if (diff < minDiff) {
          minDiff = diff;
          closest = landmarkFrames[i];
        }
      }
      return closest;
    },
    [landmarkFrames]
  );

  // Draw overlay points and lines on canvas
  const drawOverlay = useCallback(() => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!canvas || !video) return;

    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    // Clear previous frame
    ctx.clearRect(0, 0, width, height);

    if (!showOverlay || !landmarkFrames || landmarkFrames.length === 0) return;

    const currentFrame = findClosestFrame(video.currentTime);
    if (!currentFrame || !currentFrame.points) return;

    const points = currentFrame.points;

    // 1. Draw connection lines
    if (connections && Array.isArray(connections)) {
      ctx.strokeStyle = lineColor;
      ctx.lineWidth = lineWidth;
      ctx.beginPath();

      connections.forEach(([iA, iB]) => {
        const ptA = points[iA];
        const ptB = points[iB];

        if (ptA && ptB) {
          const pixelXA = ptA.x * width;
          const pixelYA = ptA.y * height;
          const pixelXB = ptB.x * width;
          const pixelYB = ptB.y * height;

          ctx.moveTo(pixelXA, pixelYA);
          ctx.lineTo(pixelXB, pixelYB);
        }
      });

      ctx.stroke();
    }

    // 2. Draw landmark points
    points.forEach((pt) => {
      if (pt && typeof pt.x === 'number' && typeof pt.y === 'number') {
        const pixelX = pt.x * width;
        const pixelY = pt.y * height;

        // Glow outer circle
        ctx.fillStyle = lineColor;
        ctx.beginPath();
        ctx.arc(pixelX, pixelY, pointRadius + 2, 0, 2 * Math.PI);
        ctx.fill();

        // Core accent circle
        ctx.fillStyle = accentColor;
        ctx.beginPath();
        ctx.arc(pixelX, pixelY, pointRadius, 0, 2 * Math.PI);
        ctx.fill();
      }
    });
  }, [showOverlay, landmarkFrames, connections, lineColor, accentColor, pointRadius, lineWidth, findClosestFrame]);

  // Handle video playback time updates
  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
      drawOverlay();
    }
  };

  // Animation frame loop when playing for smooth 60fps overlay
  useEffect(() => {
    let animId;
    const renderLoop = () => {
      if (videoRef.current && !videoRef.current.paused) {
        setCurrentTime(videoRef.current.currentTime);
        drawOverlay();
        animId = requestAnimationFrame(renderLoop);
      }
    };

    if (isPlaying) {
      animId = requestAnimationFrame(renderLoop);
    } else {
      drawOverlay();
    }

    return () => cancelAnimationFrame(animId);
  }, [isPlaying, drawOverlay]);

  // Window resize observer
  useEffect(() => {
    updateCanvasSize();
    window.addEventListener('resize', updateCanvasSize);
    return () => window.removeEventListener('resize', updateCanvasSize);
  }, [updateCanvasSize]);

  // Toggle play/pause
  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused) {
      video.play().then(() => setIsPlaying(true)).catch(() => {});
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  // Scrub bar change
  const handleSeek = (e) => {
    const time = parseFloat(e.target.value);
    if (videoRef.current) {
      videoRef.current.currentTime = time;
      setCurrentTime(time);
      drawOverlay();
    }
  };

  const formatTime = (sec) => {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div
      ref={containerRef}
      className={`glass-panel ${className}`}
      style={{
        position: 'relative',
        overflow: 'hidden',
        background: '#000',
        borderRadius: 'var(--radius-md)',
        boxShadow: 'var(--shadow-card)'
      }}
    >
      {/* Video & Canvas Overlay Container */}
      <div style={{ position: 'relative', width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <video
          ref={videoRef}
          src={videoUrl}
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={() => {
            if (videoRef.current) {
              setDuration(videoRef.current.duration);
              updateCanvasSize();
              drawOverlay();
            }
          }}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onEnded={() => setIsPlaying(false)}
          playsInline
          style={{
            width: '100%',
            height: 'auto',
            maxHeight: '480px',
            display: 'block',
            objectFit: 'contain'
          }}
        />

        {/* Canvas Overlay for MediaPipe Points & Skeleton Lines */}
        <canvas
          ref={canvasRef}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
            zIndex: 10
          }}
        />
      </div>

      {/* Video Controls Bar */}
      <div
        style={{
          background: 'rgba(11, 15, 25, 0.9)',
          backdropFilter: 'blur(8px)',
          padding: '0.75rem 1rem',
          display: 'flex',
          alignItems: 'center',
          gap: '1rem',
          borderTop: '1px solid var(--border-color)',
          zIndex: 20
        }}
      >
        {/* Play/Pause Button */}
        <button
          onClick={togglePlay}
          style={{
            background: 'var(--accent-cyan)',
            color: '#000',
            border: 'none',
            borderRadius: '50%',
            width: '36px',
            height: '36px',
            display: 'flex',
            alignItems: 'center',
            justify: 'center',
            cursor: 'pointer',
            flexShrink: 0
          }}
          title={isPlaying ? 'Pause' : 'Play'}
        >
          {isPlaying ? <Pause size={18} /> : <Play size={18} style={{ marginLeft: '2px' }} />}
        </button>

        {/* Scrub Timeline */}
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'monospace', minWidth: '35px' }}>
            {formatTime(currentTime)}
          </span>
          <input
            type="range"
            min="0"
            max={duration || 100}
            step="0.03"
            value={currentTime}
            onChange={handleSeek}
            style={{
              flex: 1,
              accentColor: 'var(--accent-cyan)',
              cursor: 'pointer'
            }}
          />
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'monospace', minWidth: '35px' }}>
            {formatTime(duration)}
          </span>
        </div>

        {/* Overlay Toggle Button */}
        <button
          onClick={() => {
            setShowOverlay((prev) => !prev);
            setTimeout(drawOverlay, 50);
          }}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            background: showOverlay ? 'rgba(6, 182, 212, 0.2)' : 'var(--bg-input)',
            color: showOverlay ? 'var(--accent-cyan)' : 'var(--text-muted)',
            border: `1px solid ${showOverlay ? 'rgba(6, 182, 212, 0.4)' : 'var(--border-color)'}`,
            padding: '0.35rem 0.75rem',
            borderRadius: 'var(--radius-sm)',
            fontSize: '0.75rem',
            fontWeight: 600,
            cursor: 'pointer'
          }}
          title="Toggle kinematic landmark overlay"
        >
          {showOverlay ? <Eye size={14} /> : <EyeOff size={14} />}
          {showOverlay ? 'Landmarks ON' : 'Landmarks OFF'}
        </button>
      </div>
    </div>
  );
}

export default LandmarkOverlayPlayer;
