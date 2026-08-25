import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { TestResultsProvider } from './shared/state/testResultsStore.jsx';
import { InterfaceHub } from './pages/InterfaceHub.jsx';
import { TestStubPage } from './pages/TestStubPage.jsx';
import { FusionReport } from './pages/FusionReport.jsx';

export default function App() {
  return (
    <TestResultsProvider>
      <BrowserRouter>
        <div style={{ minHeight: '100vh', background: 'var(--bg-dark)' }}>
          <Routes>
            <Route path="/" element={<InterfaceHub />} />
            <Route path="/test/:taskId" element={<TestStubPage />} />
            <Route path="/report" element={<FusionReport />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </BrowserRouter>
    </TestResultsProvider>
  );
}
