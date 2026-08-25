/**
 * @typedef {'finger-tapping' | 'hand-open-close' | 'gait-turning' | 'resting-tremor' | 'spiral-drawing' | 'pronation-supination' | 'foot-tapping'} TaskId
 */

/**
 * @typedef {'not-started' | 'in-progress' | 'complete'} TestStatus
 */

/**
 * @typedef {Object} TestResult
 * @property {TaskId} taskId - Must match route slug, e.g. "finger-tapping"
 * @property {TestStatus} status - "not-started" | "in-progress" | "complete"
 * @property {number} score - 0-100 normalized sub-score, where HIGHER = more normal / healthier motor function. A LOW score indicates features suggestive of Parkinsonism. Green (80-100) = Normal, Amber (50-79) = Mild concern, Red (0-49) = Features suggestive of Parkinsonism.
 * @property {Record<string, any>} features - Task-specific raw metrics, free-form object
 * @property {string | null} videoRef - Reference string/URL or file name of uploaded video (Lightweight string only — DO NOT store raw video File/Blob/Base64)
 * @property {number | null} completedAt - Unix timestamp (ms) when test was completed
 */

export const VALID_TASK_IDS = [
  'finger-tapping',
  'hand-open-close',
  'gait-turning',
  'resting-tremor',
  'spiral-drawing',
  'pronation-supination',
  'foot-tapping',
];

export const TASK_METADATA = {
  'finger-tapping': {
    name: 'Finger Tapping',
    teammate: 'Upper Limb Motor Team',
    description: 'Measures speed, amplitude decay, and rhythmicity of index finger-to-thumb taps.',
    unit: 'taps/sec'
  },
  'hand-open-close': {
    name: 'Hand Open-Close',
    teammate: 'Bradykinesia Specialist',
    description: 'Evaluates rapid opening and closing of the hand for movement hesitation and amplitude reduction.',
    unit: 'cycles/sec'
  },
  'gait-turning': {
    name: 'Gait & Turning',
    teammate: 'Gait & Mobility Lab',
    description: 'Analyzes stride fluidity, stride cadence, turn speed, and balance during walking.',
    unit: 'steps/min'
  },
  'resting-tremor': {
    name: 'Resting Tremor',
    teammate: 'Tremor Analysis Team',
    description: 'Quantifies rest tremor power spectrum and involuntary oscillation frequency.',
    unit: 'Hz'
  },
  'spiral-drawing': {
    name: 'Spiral Drawing',
    teammate: 'Fine Motor Control Team',
    description: 'Assesses digital pen/finger tremor, spatial variance, and smooth pursuit accuracy on Archimedean spiral.',
    unit: 'pixels variance'
  },
  'pronation-supination': {
    name: 'Pronation-Supination',
    teammate: 'Dysdiadochokinesia Lab',
    description: 'Measures rapid alternating forelimb pronation/supination movements for arrhythmicity.',
    unit: 'flips/sec'
  },
  'foot-tapping': {
    name: 'Foot Tapping',
    teammate: 'Lower Limb Motor Specialist',
    description: 'Evaluates heel-to-ground repetitive tapping amplitude, freeze episodes, and rhythm.',
    unit: 'taps/sec'
  }
};

export const VALID_STATUSES = ['not-started', 'in-progress', 'complete'];

/**
 * Creates a standard default test result object.
 * @param {string} taskId
 * @returns {TestResult}
 */
export function createDefaultTestResult(taskId) {
  return {
    taskId: taskId || '',
    status: 'not-started',
    score: 0,
    features: {},
    videoRef: null,
    completedAt: null
  };
}

/**
 * Validates a test result object against the strict KinemaTrace AI schema.
 * @param {any} result
 * @returns {{ valid: boolean, errors: string[] }}
 */
export function validateTestResult(result) {
  const errors = [];

  if (!result || typeof result !== 'object') {
    return { valid: false, errors: ['Test result must be a non-null object'] };
  }

  // 1. taskId validation
  if (typeof result.taskId !== 'string' || result.taskId.trim() === '') {
    errors.push('taskId must be a non-empty string');
  } else if (!VALID_TASK_IDS.includes(result.taskId)) {
    errors.push(`taskId "${result.taskId}" is invalid. Must be one of: ${VALID_TASK_IDS.join(', ')}`);
  }

  // 2. status validation
  if (!VALID_STATUSES.includes(result.status)) {
    errors.push(`status "${result.status}" is invalid. Must be one of: ${VALID_STATUSES.join(', ')}`);
  }

  // 3. score validation
  if (typeof result.score !== 'number' || isNaN(result.score)) {
    errors.push('score must be a valid number');
  } else if (result.score < 0 || result.score > 100) {
    errors.push(`score must be between 0 and 100 inclusive (received ${result.score})`);
  }

  // 4. features validation
  if (!result.features || typeof result.features !== 'object' || Array.isArray(result.features)) {
    errors.push('features must be a free-form object');
  }

  // 5. videoRef validation
  if (result.videoRef !== null && typeof result.videoRef !== 'string') {
    errors.push('videoRef must be a string or null');
  }

  // 6. completedAt validation
  if (result.completedAt !== null && (typeof result.completedAt !== 'number' || isNaN(result.completedAt))) {
    errors.push('completedAt must be a numeric timestamp or null');
  }

  return {
    valid: errors.length === 0,
    errors
  };
}
