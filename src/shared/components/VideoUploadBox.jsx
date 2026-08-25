import React, { useState, useRef } from 'react';
import { UploadCloud, FileVideo, CheckCircle, Loader2, RefreshCw } from 'lucide-react';

export function VideoUploadBox({ onUploadComplete, disabled = false }) {
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [stageText, setStageText] = useState('');
  const [uploadedFile, setUploadedFile] = useState(null);
  const fileInputRef = useRef(null);

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled && !isProcessing) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (disabled || isProcessing) return;

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
  };

  const handleFileSelect = (e) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
  };

  const processFile = (file) => {
    if (!file) return;

    setIsProcessing(true);
    setProgress(10);
    setStageText('Reading video file streams...');

    // Simulate AI pipeline step processing
    const t1 = setTimeout(() => {
      setProgress(40);
      setStageText('Detecting anatomical keypoints & limb trajectory...');
    }, 600);

    const t2 = setTimeout(() => {
      setProgress(75);
      setStageText('Computing kinematic features & motor frequency...');
    }, 1200);

    const t3 = setTimeout(() => {
      setProgress(100);
      setStageText('Analysis complete!');
      setIsProcessing(false);

      const fileInfo = {
        name: file.name,
        size: file.size,
        type: file.type,
        lastModified: file.lastModified,
        simulatedUrl: URL.createObjectURL(file)
      };

      setUploadedFile(fileInfo);

      if (typeof onUploadComplete === 'function') {
        onUploadComplete(fileInfo);
      }
    }, 1800);
  };

  const handleReset = (e) => {
    e.stopPropagation();
    setUploadedFile(null);
    setProgress(0);
    setIsProcessing(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => !uploadedFile && !isProcessing && fileInputRef.current?.click()}
      style={{
        border: `2px dashed ${
          isDragging
            ? 'var(--accent-cyan)'
            : uploadedFile
            ? 'var(--band-green)'
            : 'var(--border-color)'
        }`,
        background: isDragging
          ? 'rgba(6, 182, 212, 0.08)'
          : uploadedFile
          ? 'rgba(16, 185, 129, 0.05)'
          : 'var(--bg-card-subtle)',
        borderRadius: 'var(--radius-md)',
        padding: '2rem 1.5rem',
        textAlign: 'center',
        cursor: uploadedFile || isProcessing ? 'default' : 'pointer',
        transition: 'all 0.2s ease',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileSelect}
        accept="video/*"
        style={{ display: 'none' }}
        disabled={disabled || isProcessing}
      />

      {/* State 1: Processing AI model analysis */}
      {isProcessing && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem' }}>
          <Loader2 size={36} color="var(--accent-cyan)" className="spin-animation" style={{ animation: 'spin 1s linear infinite' }} />
          <div>
            <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.95rem' }}>
              Processing Video Analysis
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
              {stageText}
            </div>
          </div>
          <div style={{ width: '80%', maxWidth: '280px', background: 'var(--bg-input)', height: '6px', borderRadius: '3px', marginTop: '0.5rem', overflow: 'hidden' }}>
            <div
              style={{
                width: `${progress}%`,
                height: '100%',
                background: 'linear-gradient(90deg, var(--accent-blue), var(--accent-cyan))',
                transition: 'width 0.4s ease'
              }}
            />
          </div>
        </div>
      )}

      {/* State 2: Uploaded video file ready */}
      {!isProcessing && uploadedFile && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ background: 'var(--band-green-bg)', padding: '0.75rem', borderRadius: '50%' }}>
            <CheckCircle size={32} color="var(--band-green)" />
          </div>
          <div>
            <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.95rem' }}>
              Video Uploaded & Processed
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
              <FileVideo size={14} color="var(--accent-cyan)" />
              <code>{uploadedFile.name}</code> ({(uploadedFile.size / (1024 * 1024)).toFixed(2)} MB)
            </div>
          </div>
          <button
            onClick={handleReset}
            style={{
              marginTop: '0.5rem',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '0.4rem 0.8rem',
              background: 'var(--bg-input)',
              color: 'var(--text-secondary)',
              borderRadius: 'var(--radius-sm)',
              fontSize: '0.8rem',
              border: '1px solid var(--border-color)'
            }}
          >
            <RefreshCw size={14} /> Upload Different Video
          </button>
        </div>
      )}

      {/* State 3: Idle / Drag-and-drop prompt */}
      {!isProcessing && !uploadedFile && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ background: 'rgba(59, 130, 246, 0.1)', padding: '0.75rem', borderRadius: '50%' }}>
            <UploadCloud size={32} color="var(--accent-cyan)" />
          </div>
          <div>
            <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.95rem' }}>
              Drag & Drop Test Video Here
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
              or click to browse video file from device (.mp4, .webm, .mov)
            </div>
          </div>
          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', background: 'var(--bg-input)', padding: '2px 8px', borderRadius: '4px' }}>
            Smartphone Motor Recording Target
          </span>
        </div>
      )}

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
