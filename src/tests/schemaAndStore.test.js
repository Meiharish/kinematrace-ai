import {
  VALID_TASK_IDS,
  createDefaultTestResult,
  validateTestResult
} from '../shared/schema/testResult.schema.js';

let passed = 0;
let failed = 0;

function assert(condition, testName) {
  if (condition) {
    console.log(`✅ PASS: ${testName}`);
    passed++;
  } else {
    console.error(`❌ FAIL: ${testName}`);
    failed++;
  }
}

console.log('--- KinemaTrace AI Infrastructure Unit Tests ---\n');

// Test 1: Verify exact 7 task IDs
assert(VALID_TASK_IDS.length === 7, 'VALID_TASK_IDS must contain exactly 7 tasks');
const expectedTasks = [
  'finger-tapping',
  'hand-open-close',
  'gait-turning',
  'resting-tremor',
  'spiral-drawing',
  'pronation-supination',
  'foot-tapping'
];
assert(
  expectedTasks.every((id) => VALID_TASK_IDS.includes(id)),
  'VALID_TASK_IDS must match required 7 motor task slugs'
);

// Test 2: createDefaultTestResult shape
const defaultResult = createDefaultTestResult('finger-tapping');
assert(defaultResult.taskId === 'finger-tapping', 'Default result taskId matches argument');
assert(defaultResult.status === 'not-started', 'Default result status is not-started');
assert(defaultResult.score === 0, 'Default result score is 0');
assert(typeof defaultResult.features === 'object', 'Default result features is an object');
assert(defaultResult.videoRef === null, 'Default result videoRef is null');
assert(defaultResult.completedAt === null, 'Default result completedAt is null');

// Test 3: validateTestResult on valid object
const validObj = {
  taskId: 'gait-turning',
  status: 'complete',
  score: 88,
  features: { strideCadence: 110, balanceScore: 0.95 },
  videoRef: 'gait_test_v1.mp4',
  completedAt: Date.now()
};
const validCheck = validateTestResult(validObj);
assert(validCheck.valid === true, 'Valid test result object passes validation');

// Test 4: validateTestResult on invalid objects
const invalidTaskCheck = validateTestResult({ ...validObj, taskId: 'invalid-slug' });
assert(invalidTaskCheck.valid === false, 'Invalid taskId correctly fails validation');

const invalidScoreCheck = validateTestResult({ ...validObj, score: 150 });
assert(invalidScoreCheck.valid === false, 'Out-of-bound score (>100) correctly fails validation');

const invalidStatusCheck = validateTestResult({ ...validObj, status: 'finished' });
assert(invalidStatusCheck.valid === false, 'Invalid status correctly fails validation');

console.log(`\nTest Summary: ${passed} Passed, ${failed} Failed.`);
if (failed > 0) {
  process.exit(1);
} else {
  console.log('🎉 All schema contract tests passed successfully!');
}
