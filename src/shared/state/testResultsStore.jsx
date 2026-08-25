import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  VALID_TASK_IDS,
  createDefaultTestResult,
  validateTestResult
} from '../schema/testResult.schema.js';

const STORAGE_KEY = 'kinematrace_test_results_v1';

/**
 * Initializes default state dictionary for all 7 tasks.
 * @returns {Record<string, import('../schema/testResult.schema.js').TestResult>}
 */
const createInitialState = () => {
  const initial = {};
  VALID_TASK_IDS.forEach((id) => {
    initial[id] = createDefaultTestResult(id);
  });
  return initial;
};

const TestResultsContext = createContext(null);

export const TestResultsProvider = ({ children }) => {
  const [results, setResults] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        // Ensure all 7 task keys exist
        const state = createInitialState();
        VALID_TASK_IDS.forEach((id) => {
          if (parsed[id]) {
            state[id] = { ...createDefaultTestResult(id), ...parsed[id] };
          }
        });
        return state;
      }
    } catch (e) {
      console.warn('Failed to load test results from storage:', e);
    }
    return createInitialState();
  });

  // Sync to localStorage on change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(results));
    } catch (e) {
      console.warn('Failed to persist test results:', e);
    }
  }, [results]);

  /**
   * Validates resultObject against schema, then saves it to state.
   * NOTE: videoRef MUST be a lightweight string reference (e.g. filename or ObjectURL).
   * DO NOT store raw video File/Blob/Base64 in resultObject, as it will exceed localStorage limits (~5MB).
   * @param {string} taskId
   * @param {object} resultObject
   * @returns {{ success: boolean, errors?: string[] }}
   */
  const saveTestResult = (taskId, resultObject) => {
    const payload = {
      ...resultObject,
      taskId: taskId || resultObject?.taskId
    };

    const validation = validateTestResult(payload);
    if (!validation.valid) {
      console.error(`Invalid test result format for ${taskId}:`, validation.errors);
      return { success: false, errors: validation.errors };
    }

    setResults((prev) => ({
      ...prev,
      [taskId]: payload
    }));

    return { success: true };
  };

  /**
   * Retrieves result object for given taskId, or returns default "not-started" object.
   * @param {string} taskId
   * @returns {import('../schema/testResult.schema.js').TestResult}
   */
  const getTestResult = (taskId) => {
    if (!taskId || !results[taskId]) {
      return createDefaultTestResult(taskId);
    }
    return results[taskId];
  };

  /**
   * Returns all 7 results as an object keyed by taskId.
   * @returns {Record<string, import('../schema/testResult.schema.js').TestResult>}
   */
  const getAllResults = () => {
    return { ...results };
  };

  /**
   * Returns true only when all 7 tasks have status === "complete".
   * @returns {boolean}
   */
  const isAllComplete = () => {
    return VALID_TASK_IDS.every((id) => results[id]?.status === 'complete');
  };

  /**
   * Resets all task results back to "not-started".
   */
  const resetAllResults = () => {
    const fresh = createInitialState();
    setResults(fresh);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) {
      // ignore
    }
  };

  /**
   * Fills realistic simulated scores across all 7 tasks for demonstration/testing.
   */
  const fillDemoData = () => {
    const demo = {
      'finger-tapping': {
        taskId: 'finger-tapping',
        status: 'complete',
        score: 84,
        features: { tapFrequencyHz: 4.2, amplitudeDecayPct: 12.5, rhythmicityCV: 0.08 },
        videoRef: 'demo_finger_tap_v1.mp4',
        completedAt: Date.now() - 3600000
      },
      'hand-open-close': {
        taskId: 'hand-open-close',
        status: 'complete',
        score: 78,
        features: { cycleRateHz: 3.1, hesitationEvents: 1, maxOpeningCm: 9.4 },
        videoRef: 'demo_hand_open_v1.mp4',
        completedAt: Date.now() - 3000000
      },
      'gait-turning': {
        taskId: 'gait-turning',
        status: 'complete',
        score: 92,
        features: { strideCadenceBpm: 112, turnDurationSec: 2.1, balanceIndex: 0.94 },
        videoRef: 'demo_gait_v1.mp4',
        completedAt: Date.now() - 2400000
      },
      'resting-tremor': {
        taskId: 'resting-tremor',
        status: 'complete',
        score: 70,
        features: { peakFrequencyHz: 4.8, tremorPowerSpectrum: 0.42, burstDurationMs: 340 },
        videoRef: 'demo_tremor_v1.mp4',
        completedAt: Date.now() - 1800000
      },
      'spiral-drawing': {
        taskId: 'spiral-drawing',
        status: 'complete',
        score: 88,
        features: { radialDeviationPx: 4.2, speedVariability: 0.11, pressureConsistency: 0.89 },
        videoRef: 'demo_spiral_v1.mp4',
        completedAt: Date.now() - 1200000
      },
      'pronation-supination': {
        taskId: 'pronation-supination',
        status: 'complete',
        score: 82,
        features: { angularVelocityDegSec: 320, flipAsymmetryPct: 6.2, rhythmicityCV: 0.09 },
        videoRef: 'demo_pronation_v1.mp4',
        completedAt: Date.now() - 600000
      },
      'foot-tapping': {
        taskId: 'foot-tapping',
        status: 'complete',
        score: 76,
        features: { heelTapRateHz: 2.8, amplitudeFatigueRate: 0.14, freezeEpisodeCount: 0 },
        videoRef: 'demo_foot_tap_v1.mp4',
        completedAt: Date.now()
      }
    };
    setResults(demo);
  };

  const contextValue = {
    results,
    saveTestResult,
    getTestResult,
    getAllResults,
    isAllComplete,
    resetAllResults,
    fillDemoData
  };

  return (
    <TestResultsContext.Provider value={contextValue}>
      {children}
    </TestResultsContext.Provider>
  );
};

export const useTestResults = () => {
  const context = useContext(TestResultsContext);
  if (!context) {
    throw new Error('useTestResults must be used within a TestResultsProvider');
  }
  return context;
};
