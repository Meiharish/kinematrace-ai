import {
  HAND_CONNECTIONS,
  POSE_CONNECTIONS,
  generateSampleLandmarkFrames
} from '../shared/components/landmarkUtils.js';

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

console.log('--- LandmarkOverlayPlayer Unit Tests ---\n');

// Test 1: Connections exports
assert(Array.isArray(HAND_CONNECTIONS) && HAND_CONNECTIONS.length > 0, 'HAND_CONNECTIONS is non-empty array');
assert(Array.isArray(POSE_CONNECTIONS) && POSE_CONNECTIONS.length > 0, 'POSE_CONNECTIONS is non-empty array');
assert(HAND_CONNECTIONS.every((pair) => pair.length === 2), 'HAND_CONNECTIONS items are pair tuples [indexA, indexB]');

// Test 2: generateSampleLandmarkFrames output shape
const sampleFrames = generateSampleLandmarkFrames(5, 30);
assert(sampleFrames.length === 150, 'Generated 5 seconds of 30fps frames (150 frames)');
assert(typeof sampleFrames[0].timestamp === 'number', 'Frame timestamp is numeric');
assert(Array.isArray(sampleFrames[0].points) && sampleFrames[0].points.length === 21, 'Frame points has 21 MediaPipe hand landmarks');

// Test 3: Coordinate bounds check (normalized 0-1)
const allNormalized = sampleFrames.every((frame) =>
  frame.points.every((pt) => pt.x >= 0 && pt.x <= 1 && pt.y >= 0 && pt.y <= 1)
);
assert(allNormalized, 'All generated landmark points are normalized between 0.0 and 1.0');

console.log(`\nTest Summary: ${passed} Passed, ${failed} Failed.`);
if (failed > 0) {
  process.exit(1);
} else {
  console.log('🎉 LandmarkOverlayPlayer tests passed successfully!');
}
