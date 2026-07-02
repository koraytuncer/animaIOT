export const SCENARIOS = [
  'normal',
  'fever',
  'low-battery',
  'cover-open',
  'offline',
  'ota-fail',
  'flappy',
] as const;

export type Scenario = (typeof SCENARIOS)[number];
