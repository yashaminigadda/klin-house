import * as THREE from "three";

export interface CondensationMaps {
  normalMap: THREE.DataTexture;
  dataMap: THREE.DataTexture;
  mistMap: THREE.DataTexture;
}

function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generateCondensationMaps(isMobile: boolean): CondensationMaps {
  const w = isMobile ? 256 : 512;
  const h = isMobile ? 164 : 328;
  const rng = mulberry32(4219);

  const height = new Float32Array(w * h);
  const coverage = new Float32Array(w * h);
  const mist = new Float32Array(w * h);

  // Base wrapping mist
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const n =
        0.5 +
        0.3 * Math.sin((x / w) * Math.PI * 14 + Math.cos((y / h) * Math.PI * 9)) +
        0.2 * (rng() - 0.5);
      mist[y * w + x] = Math.max(0.15, Math.min(0.9, n));
    }
  }

  const stampBead = (cx: number, cy: number, rad: number, sag: number, haloFactor: number) => {
    const haloR = Math.ceil(rad * haloFactor);
    for (let dy = -haloR; dy <= haloR; dy++) {
      const py = cy + dy;
      if (py < 0 || py >= h) continue;
      for (let dx = -haloR; dx <= haloR; dx++) {
        const px = ((cx + dx) % w + w) % w;
        const idx = py * w + px;
        const dist = Math.sqrt(dx * dx + (dy / (1 + sag * 0.45)) ** 2);
        if (dist <= rad) {
          const dome = Math.sqrt(Math.max(0, 1 - (dist / rad) ** 2));
          if (dome > height[idx]) {
            height[idx] = dome;
          }
          coverage[idx] = 1;
          mist[idx] *= 0.1;
        } else if (dist <= rad * haloFactor) {
          mist[idx] *= 0.25;
        }
      }
    }
  };

  const passes: [number, number, number, number][] = [
    [isMobile ? 28 : 55, isMobile ? 6 : 11, 0.4, 1.5],
    [isMobile ? 160 : 340, isMobile ? 3 : 5.5, 0.15, 1.4],
    [isMobile ? 450 : 950, isMobile ? 1.5 : 2.6, 0, 1.25],
  ];

  for (const [count, maxR, sag, halo] of passes) {
    for (let i = 0; i < count; i++) {
      const cx = Math.floor(rng() * w);
      const cy = Math.floor(rng() * h);
      const r = maxR * (0.55 + 0.45 * rng());
      if (coverage[cy * w + cx] < 0.5) {
        stampBead(cx, cy, r, sag, halo);
      }
    }
  }

  // 9 runners
  for (let r = 0; r < 9; r++) {
    let rx = Math.floor(rng() * w);
    const startY = Math.floor(rng() * h * 0.4);
    const len = Math.floor(h * (0.25 + rng() * 0.4));
    for (let y = startY; y < Math.min(h - 4, startY + len); y += 5) {
      rx = (rx + Math.round((rng() - 0.5) * 2) + w) % w;
      stampBead(rx, y, isMobile ? 2.5 : 4.2, 0.35, 1.6);
    }
  }

  const normalBytes = new Uint8Array(w * h * 4);
  const dataBytes = new Uint8Array(w * h * 4);
  const mistBytes = new Uint8Array(w * h * 4);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      const xl = (x - 1 + w) % w;
      const xr = (x + 1) % w;
      const yu = Math.max(0, y - 1);
      const yd = Math.min(h - 1, y + 1);
      const dx = (height[y * w + xr] - height[y * w + xl]) * 2.2;
      const dy = (height[yd * w + x] - height[yu * w + x]) * 2.2;

      const nx = Math.max(0, Math.min(255, Math.round((-dx * 0.5 + 0.5) * 255)));
      const ny = Math.max(0, Math.min(255, Math.round((-dy * 0.5 + 0.5) * 255)));
      normalBytes[idx * 4] = nx;
      normalBytes[idx * 4 + 1] = ny;
      normalBytes[idx * 4 + 2] = 255;
      normalBytes[idx * 4 + 3] = 255;

      dataBytes[idx * 4] = nx;
      dataBytes[idx * 4 + 1] = ny;
      dataBytes[idx * 4 + 2] = Math.round(coverage[idx] * 255);
      dataBytes[idx * 4 + 3] = 255;

      const mv = Math.round(mist[idx] * 255);
      mistBytes[idx * 4] = mv;
      mistBytes[idx * 4 + 1] = mv;
      mistBytes[idx * 4 + 2] = mv;
      mistBytes[idx * 4 + 3] = 255;
    }
  }

  const makeTex = (bytes: Uint8Array) => {
    const tex = new THREE.DataTexture(bytes, w, h, THREE.RGBAFormat);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.magFilter = THREE.LinearFilter;
    tex.minFilter = THREE.LinearFilter;
    tex.needsUpdate = true;
    return tex;
  };

  return {
    normalMap: makeTex(normalBytes),
    dataMap: makeTex(dataBytes),
    mistMap: makeTex(mistBytes),
  };
}
