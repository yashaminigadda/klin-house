export interface CanPose {
  x: number;
  y: number;
  s: number;
  rx: number;
  ry: number;
  rz: number;
}

export interface RigState {
  pose: CanPose;
  progress: {
    intro: number;
    story: number;
    range: number;
    bubbles: number;
    dive: number;
    deep: number;
    spot: number;
    read: number;
    burst: number;
    pop: number;
    orbit: number;
    frost: number;
    fizz: number;
    glass: number;
    lock: number;
    pour: number;
  };
  pour: {
    gx: number;
    gy: number;
    gs: number;
  };
  readY: number;
  vel: number;
  rangeTop: number;
  rangeEnd: number;
  pointerX: number;
  pointerY: number;
  litRow: number;
}

export const VIEW = {
  y: 0,
  height: 900,
  width: 1440,
};

export const RIG: RigState = {
  pose: { x: 0, y: -0.02, s: 0.56, rx: 0.08, ry: -0.25, rz: -0.14 },
  progress: {
    intro: 0,
    story: 0,
    range: 0,
    bubbles: 0,
    dive: 0,
    deep: 0,
    spot: 0,
    read: 0,
    burst: 0,
    pop: 0,
    orbit: 0,
    frost: 0,
    fizz: 0,
    glass: 0,
    lock: 0,
    pour: 0,
  },
  pour: {
    gx: -0.1,
    gy: -0.18,
    gs: 0.44,
  },
  readY: 0.02,
  vel: 0,
  rangeTop: 5000,
  rangeEnd: 6200,
  pointerX: 0,
  pointerY: 0,
  litRow: 0.5,
};

export interface PoseSet {
  hero: CanPose;
  dive: { from: CanPose; to: CanPose };
  read: { from: CanPose; to: CanPose };
  tasting: { from: CanPose; to: CanPose };
  chill: { from: CanPose; to: CanPose };
  pour: { from: CanPose; to: CanPose };
}

export const POSE_DESKTOP: PoseSet = {
  hero: { x: 0, y: -0.02, s: 0.58, rx: 0.08, ry: -0.22, rz: -0.14 },
  dive: {
    from: { x: 0, y: -0.02, s: 0.58, rx: 0.08, ry: -0.22, rz: -0.14 },
    to: { x: 0.22, y: -0.08, s: 0.52, rx: 0.16, ry: Math.PI * 0.85, rz: 0.12 },
  },
  read: {
    from: { x: 0.22, y: -0.04, s: 0.68, rx: 0.04, ry: Math.PI, rz: 0.02 },
    to: { x: 0.22, y: 0.05, s: 0.68, rx: 0.04, ry: Math.PI, rz: -0.02 },
  },
  tasting: {
    from: { x: 0.04, y: 0.0, s: 0.54, rx: 0.12, ry: Math.PI * 1.9, rz: -0.12 },
    to: { x: 0.02, y: -0.02, s: 0.54, rx: 0.08, ry: Math.PI * 2.15, rz: 0.1 },
  },
  chill: {
    from: { x: 0.0, y: -0.02, s: 0.58, rx: 0.06, ry: Math.PI * 2, rz: -0.08 },
    to: { x: -0.04, y: -0.01, s: 0.6, rx: 0.04, ry: Math.PI * 2.25, rz: 0.06 },
  },
  pour: {
    from: { x: 0.12, y: 0.18, s: 0.46, rx: 0.05, ry: Math.PI * 2, rz: 0.2 },
    to: { x: 0.12, y: 0.18, s: 0.46, rx: 0.05, ry: Math.PI * 2, rz: 1.95 },
  },
};

export const POSE_MOBILE: PoseSet = {
  hero: { x: 0, y: -0.05, s: 0.44, rx: 0.08, ry: -0.22, rz: -0.12 },
  dive: {
    from: { x: 0, y: -0.05, s: 0.44, rx: 0.08, ry: -0.22, rz: -0.12 },
    to: { x: 0.12, y: -0.12, s: 0.4, rx: 0.14, ry: Math.PI * 0.85, rz: 0.1 },
  },
  read: {
    from: { x: 0.16, y: 0.1, s: 0.48, rx: 0.04, ry: Math.PI, rz: 0.02 },
    to: { x: 0.16, y: 0.14, s: 0.48, rx: 0.04, ry: Math.PI, rz: -0.02 },
  },
  tasting: {
    from: { x: 0, y: 0.04, s: 0.42, rx: 0.12, ry: Math.PI * 1.9, rz: -0.1 },
    to: { x: 0, y: 0.02, s: 0.42, rx: 0.08, ry: Math.PI * 2.15, rz: 0.08 },
  },
  chill: {
    from: { x: 0, y: 0.02, s: 0.44, rx: 0.06, ry: Math.PI * 2, rz: -0.06 },
    to: { x: 0, y: 0.02, s: 0.46, rx: 0.04, ry: Math.PI * 2.2, rz: 0.05 },
  },
  pour: {
    from: { x: 0.1, y: 0.2, s: 0.36, rx: 0.05, ry: Math.PI * 2, rz: 0.2 },
    to: { x: 0.1, y: 0.2, s: 0.36, rx: 0.05, ry: Math.PI * 2, rz: 1.95 },
  },
};

export const POSE_MOBILE_SHORT: PoseSet = {
  ...POSE_MOBILE,
  hero: { x: 0, y: -0.04, s: 0.4, rx: 0.08, ry: -0.22, rz: -0.12 },
  read: {
    from: { x: 0.18, y: 0.12, s: 0.44, rx: 0.04, ry: Math.PI, rz: 0.02 },
    to: { x: 0.18, y: 0.16, s: 0.44, rx: 0.04, ry: Math.PI, rz: -0.02 },
  },
};

export function isMobileViewport(w = VIEW.width, h = VIEW.height): boolean {
  return w < 768 || w / Math.max(1, h) < 0.8;
}

export function choosePoseSet(w = VIEW.width, h = VIEW.height): PoseSet {
  if (!isMobileViewport(w, h)) return POSE_DESKTOP;
  if (h / Math.max(1, w) < 1.95) return POSE_MOBILE_SHORT;
  return POSE_MOBILE;
}

export function formatPriceINR(amount: number): string {
  return "₹" + amount.toLocaleString("en-IN");
}
