/** Standard MediaPipe Hand 21-landmark connection pairs */
export const HAND_CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 4],       // Thumb
  [0, 5], [5, 6], [6, 7], [7, 8],       // Index finger
  [5, 9], [9, 10], [10, 11], [11, 12],   // Middle finger
  [9, 13], [13, 14], [14, 15], [15, 16], // Ring finger
  [13, 17], [17, 18], [18, 19], [19, 20],// Pinky
  [0, 17]                               // Palm base
];

/** Standard MediaPipe Pose connection pairs */
export const POSE_CONNECTIONS = [
  [11, 12], [11, 13], [13, 15], // Left arm
  [12, 14], [14, 16],          // Right arm
  [11, 23], [12, 24], [23, 24], // Torso
  [23, 25], [25, 27],          // Left leg
  [24, 26], [26, 28]           // Right leg
];

/**
 * Generates synthetic landmark frames for demo videos.
 * @param {number} durationSec
 * @param {number} fps
 * @returns {Array<{ timestamp: number, points: Array<{x: number, y: number}> }>}
 */
export function generateSampleLandmarkFrames(durationSec = 10, fps = 30) {
  const totalFrames = Math.ceil(durationSec * fps);
  const frames = [];

  for (let i = 0; i < totalFrames; i++) {
    const timestamp = i / fps;
    const t = timestamp * 2 * Math.PI * 0.8; // oscillation phase

    // 21 hand landmarks simulating finger tapping movement
    const baseHandX = 0.5 + Math.sin(t * 0.5) * 0.05;
    const baseHandY = 0.5 + Math.cos(t * 0.5) * 0.05;
    const tapDistance = Math.abs(Math.sin(t * 3.5)) * 0.12;

    const points = [
      { x: baseHandX, y: baseHandY + 0.2 },                  // 0: Wrist
      { x: baseHandX - 0.08, y: baseHandY + 0.12 },          // 1: Thumb CMC
      { x: baseHandX - 0.12, y: baseHandY + 0.06 },          // 2: Thumb MCP
      { x: baseHandX - 0.14, y: baseHandY },                 // 3: Thumb IP
      { x: baseHandX - 0.12 - tapDistance * 0.5, y: baseHandY - 0.06 + tapDistance * 0.5 }, // 4: Thumb Tip

      { x: baseHandX - 0.04, y: baseHandY + 0.02 },          // 5: Index MCP
      { x: baseHandX - 0.05, y: baseHandY - 0.06 },          // 6: Index PIP
      { x: baseHandX - 0.06, y: baseHandY - 0.12 },          // 7: Index DIP
      { x: baseHandX - 0.06 + tapDistance * 0.5, y: baseHandY - 0.16 + tapDistance * 0.5 }, // 8: Index Tip

      { x: baseHandX, y: baseHandY + 0.01 },                 // 9: Middle MCP
      { x: baseHandX, y: baseHandY - 0.08 },                 // 10: Middle PIP
      { x: baseHandX, y: baseHandY - 0.15 },                 // 11: Middle DIP
      { x: baseHandX, y: baseHandY - 0.20 },                 // 12: Middle Tip

      { x: baseHandX + 0.04, y: baseHandY + 0.02 },          // 13: Ring MCP
      { x: baseHandX + 0.05, y: baseHandY - 0.06 },          // 14: Ring PIP
      { x: baseHandX + 0.06, y: baseHandY - 0.13 },          // 15: Ring DIP
      { x: baseHandX + 0.07, y: baseHandY - 0.18 },          // 16: Ring Tip

      { x: baseHandX + 0.08, y: baseHandY + 0.05 },          // 17: Pinky MCP
      { x: baseHandX + 0.09, y: baseHandY - 0.02 },          // 18: Pinky PIP
      { x: baseHandX + 0.10, y: baseHandY - 0.08 },          // 19: Pinky DIP
      { x: baseHandX + 0.11, y: baseHandY - 0.13 }           // 20: Pinky Tip
    ];

    frames.push({ timestamp, points });
  }

  return frames;
}
