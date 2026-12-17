import * as THREE from "three";
import type { Beer, IngredientType } from "@/data/beers";

export interface PaintedLabelResult {
  texture: THREE.CanvasTexture;
  descTop: number;
  descBottom: number;
}

function drawIngredientArt(
  ctx: CanvasRenderingContext2D,
  type: IngredientType,
  cx: number,
  cy: number,
  r: number,
  ink: string,
  accent: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  switch (type) {
    case "hop": {
      for (let row = -2; row <= 2; row++) {
        const y = row * r * 0.22;
        const w = r * (0.48 - Math.abs(row) * 0.08);
        ctx.fillStyle = row % 2 === 0 ? "#5a8f3d" : "#74ad4e";
        ctx.strokeStyle = ink;
        ctx.lineWidth = r * 0.05;
        ctx.beginPath();
        ctx.ellipse(0, y, w, r * 0.26, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      break;
    }
    case "grapefruit":
    case "lime":
    case "lemon": {
      const rind =
        type === "grapefruit" ? "#f26b3a" : type === "lime" ? "#3fa34d" : "#f2c94c";
      const pulp =
        type === "grapefruit" ? "#ff5c4d" : type === "lime" ? "#a6e22e" : "#ffe066";
      ctx.fillStyle = rind;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.65, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff8ee";
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.56, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = pulp;
      for (let i = 0; i < 8; i++) {
        const a0 = (i / 8) * Math.PI * 2 + 0.07;
        const a1 = ((i + 1) / 8) * Math.PI * 2 - 0.07;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, r * 0.5, a0, a1);
        ctx.closePath();
        ctx.fill();
      }
      break;
    }
    case "mango": {
      ctx.fillStyle = "#ff9f1c";
      ctx.strokeStyle = ink;
      ctx.lineWidth = r * 0.05;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 0.45, r * 0.62, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ffbf69";
      ctx.beginPath();
      ctx.ellipse(-r * 0.1, -r * 0.15, r * 0.15, r * 0.28, -0.3, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case "bean":
    case "nib": {
      ctx.fillStyle = "#4a2c18";
      ctx.strokeStyle = "#d9a441";
      ctx.lineWidth = r * 0.04;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 0.38, r * 0.56, 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-r * 0.06, -r * 0.45);
      ctx.quadraticCurveTo(r * 0.12, 0, -r * 0.06, r * 0.45);
      ctx.stroke();
      break;
    }
    case "kokum":
    case "berry": {
      ctx.fillStyle = type === "kokum" ? "#6d1a52" : "#c92a76";
      ctx.strokeStyle = ink;
      ctx.lineWidth = r * 0.05;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.52, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#3f7d20";
      ctx.beginPath();
      ctx.ellipse(0, -r * 0.52, r * 0.18, r * 0.09, 0.2, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case "salt": {
      ctx.fillStyle = "#ffb8d1";
      ctx.strokeStyle = ink;
      ctx.lineWidth = r * 0.04;
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.55);
      ctx.lineTo(r * 0.46, -r * 0.1);
      ctx.lineTo(r * 0.3, r * 0.5);
      ctx.lineTo(-r * 0.34, r * 0.44);
      ctx.lineTo(-r * 0.48, -r * 0.12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }
    default: {
      // grain / oat
      ctx.fillStyle = accent === "#e9a800" ? "#fff3c4" : "#e3b764";
      ctx.strokeStyle = ink;
      ctx.lineWidth = r * 0.04;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.ellipse(-r * 0.14, i * r * 0.18, r * 0.14, r * 0.09, -0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(r * 0.14, i * r * 0.18 - r * 0.06, r * 0.14, r * 0.09, 0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      break;
    }
  }
  ctx.restore();
}

function drawMotif(ctx: CanvasRenderingContext2D, beer: Beer, w: number, h: number) {
  ctx.save();
  switch (beer.motif) {
    case "flames": {
      // Sunrays + dark flame strip
      ctx.fillStyle = "rgba(255, 175, 45, 0.28)";
      const cx = w * 0.5;
      const cy = h * 0.46;
      const rays = 24;
      for (let i = 0; i < rays; i++) {
        const a0 = (i / rays) * Math.PI * 2;
        const a1 = a0 + Math.PI / rays;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(a0) * w, cy + Math.sin(a0) * w);
        ctx.lineTo(cx + Math.cos(a1) * w, cy + Math.sin(a1) * w);
        ctx.closePath();
        ctx.fill();
      }
      // Wrapping flame tongues at bottom
      ctx.fillStyle = "#2a0c08";
      const repeats = 16;
      const step = w / repeats;
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let i = 0; i <= repeats; i++) {
        const x = i * step;
        ctx.quadraticCurveTo(x + step * 0.25, h * 0.78, x + step * 0.5, h * 0.87);
        ctx.quadraticCurveTo(x + step * 0.75, h * 0.94, x + step, h * 0.84);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case "waves": {
      ctx.strokeStyle = "rgba(255, 255, 255, 0.28)";
      ctx.lineWidth = h * 0.018;
      const repeats = 8;
      for (let row = 0; row < 5; row++) {
        const baseY = h * (0.2 + row * 0.16);
        ctx.beginPath();
        for (let x = 0; x <= w; x += 16) {
          const y = baseY + Math.sin((x / w) * Math.PI * 2 * repeats + row) * h * 0.032;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      break;
    }
    case "stars": {
      ctx.fillStyle = "rgba(244, 213, 141, 0.45)";
      const cols = 16;
      const rows = 8;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = ((c + (r % 2) * 0.5) / cols) * w;
          const y = ((r + 0.5) / rows) * h;
          const s = ((r * 7 + c * 13) % 5) * (w * 0.002) + w * 0.003;
          ctx.beginPath();
          ctx.arc(x, y, s, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      break;
    }
    case "rays": {
      ctx.fillStyle = "rgba(255, 118, 12, 0.22)";
      for (let y = h * 0.65; y < h; y += h * 0.055) {
        ctx.fillRect(0, y, w, h * 0.025);
      }
      break;
    }
    case "halftone": {
      ctx.fillStyle = "rgba(255, 79, 121, 0.32)";
      const cols = 28;
      const rows = 14;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = (c / cols) * w + (r % 2) * (w / cols / 2);
          const y = (r / rows) * h;
          const rad = (w / cols) * 0.22 * (0.4 + 0.6 * (r / rows));
          ctx.beginPath();
          ctx.arc(x, y, rad, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      break;
    }
    case "rings": {
      ctx.strokeStyle = "rgba(255, 195, 230, 0.25)";
      ctx.lineWidth = h * 0.012;
      const cx = w * 0.5;
      const cy = h * 0.45;
      for (let i = 1; i <= 7; i++) {
        ctx.beginPath();
        ctx.arc(cx, cy, h * 0.11 * i, 0, Math.PI * 2);
        ctx.stroke();
      }
      break;
    }
  }
  ctx.restore();
}

function drawBackPanel(
  ctx: CanvasRenderingContext2D,
  beer: Beer,
  centerX: number,
  w: number,
  h: number
): { descTop: number; descBottom: number } {
  const panelW = w * 0.28;
  const x0 = centerX - panelW / 2;
  const pad = panelW * 0.08;

  ctx.save();
  ctx.fillStyle = "rgba(18, 14, 10, 0.9)";
  ctx.fillRect(x0, h * 0.06, panelW, h * 0.88);
  ctx.strokeStyle = beer.colours.accent;
  ctx.lineWidth = Math.max(2, w * 0.002);
  ctx.strokeRect(x0 + 6, h * 0.06 + 6, panelW - 12, h * 0.88 - 12);

  ctx.fillStyle = "#f2ece1";
  ctx.textAlign = "left";
  ctx.font = `800 ${Math.round(h * 0.036)}px "Big Shoulders Display", sans-serif`;
  ctx.fillText("KILNHOUSE", x0 + pad, h * 0.13);

  ctx.fillStyle = beer.colours.accent;
  ctx.font = `700 ${Math.round(h * 0.016)}px "Inter Tight", sans-serif`;
  ctx.fillText("BREWED & CANNED IN BENGALURU", x0 + pad, h * 0.162);

  // Description lines
  ctx.fillStyle = "#f2ece1";
  const fontSize = Math.round(h * 0.029);
  ctx.font = `italic 400 ${fontSize}px "Instrument Serif", Georgia, serif`;
  const words = beer.description.split(" ");
  const maxLineW = panelW - pad * 2;
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxLineW && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);

  const startY = h * 0.24;
  const lineStep = h * 0.044;
  lines.forEach((ln, idx) => {
    ctx.fillText(ln, x0 + pad, startY + idx * lineStep);
  });

  const descTop = 1 - startY / h;
  const descBottom = 1 - (startY + (lines.length - 1) * lineStep) / h;

  // Spec table
  const tableY = h * 0.68;
  ctx.strokeStyle = "rgba(242,236,225,0.25)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x0 + pad, tableY);
  ctx.lineTo(x0 + panelW - pad, tableY);
  ctx.stroke();

  const specs = [
    ["ABV", beer.abv],
    ["IBU", String(beer.ibu)],
    ["SERVE", `${beer.serveTemp}°C`],
  ];
  specs.forEach(([k, v], i) => {
    const sx = x0 + pad + (i * (panelW - pad * 2)) / 3;
    ctx.fillStyle = "rgba(242,236,225,0.6)";
    ctx.font = `600 ${Math.round(h * 0.015)}px "Inter Tight", sans-serif`;
    ctx.fillText(k, sx, tableY + h * 0.032);
    ctx.fillStyle = "#f2ece1";
    ctx.font = `800 ${Math.round(h * 0.032)}px "Big Shoulders Display", sans-serif`;
    ctx.fillText(v, sx, tableY + h * 0.072);
  });

  // Barcode
  const bcY = h * 0.8;
  const bcH = h * 0.09;
  const bcW = panelW - pad * 2;
  ctx.fillStyle = "#f2ece1";
  ctx.fillRect(x0 + pad, bcY, bcW, bcH);
  ctx.fillStyle = "#16120e";
  for (let i = 0; i < 36; i++) {
    const bw = ((i * 7 + 3) % 4) + 1.5;
    const bx = x0 + pad + 10 + (i / 36) * (bcW - 20);
    ctx.fillRect(bx, bcY + 8, bw, bcH - 16);
  }

  ctx.restore();
  return { descTop, descBottom };
}

export function paintBeerLabel(beer: Beer, isMobile: boolean): PaintedLabelResult {
  const scale = isMobile ? 0.62 : 1;
  const w = Math.round(2048 * scale);
  const h = Math.round(1316 * scale);

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;

  // Base field
  ctx.fillStyle = beer.colours.can;
  ctx.fillRect(0, 0, w, h);

  // Wrapping motif
  drawMotif(ctx, beer, w, h);

  // Front centre (x = w/2)
  const fx = w * 0.5;
  ctx.textAlign = "center";

  // Top "KILNHOUSE" header with flanking rules
  ctx.fillStyle = beer.colours.labelInk;
  ctx.font = `800 ${Math.round(h * 0.044)}px "Big Shoulders Display", sans-serif`;
  ctx.fillText("KILNHOUSE", fx, h * 0.14);
  ctx.strokeStyle = beer.colours.labelInk;
  ctx.lineWidth = Math.max(2, h * 0.004);
  ctx.beginPath();
  ctx.moveTo(fx - w * 0.13, h * 0.125);
  ctx.lineTo(fx - w * 0.065, h * 0.125);
  ctx.moveTo(fx + w * 0.065, h * 0.125);
  ctx.lineTo(fx + w * 0.13, h * 0.125);
  ctx.stroke();

  // Circular badge (~520px on 2048x1316)
  const badgeR = w * 0.125;
  const badgeY = h * 0.43;
  ctx.fillStyle = "#f2ece1";
  ctx.beginPath();
  ctx.arc(fx, badgeY, badgeR, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#16120e";
  ctx.lineWidth = Math.max(3, w * 0.004);
  ctx.stroke();

  drawIngredientArt(
    ctx,
    beer.ingredients[0],
    fx,
    badgeY,
    badgeR * 0.78,
    "#16120e",
    beer.colours.accent
  );

  // Beer name fitted to ~560px with offset screen-print shadow
  const nameSize = Math.round(h * 0.19);
  ctx.font = `900 ${nameSize}px "Big Shoulders Display", sans-serif`;
  const maxNameW = w * 0.27;
  const measured = ctx.measureText(beer.shortWord).width;
  const fitScale = measured > maxNameW ? maxNameW / measured : 1;

  ctx.save();
  ctx.translate(fx, h * 0.81);
  ctx.scale(fitScale, 1);
  ctx.fillStyle = "#16120e";
  ctx.fillText(beer.shortWord, w * 0.005, h * 0.012);
  ctx.fillStyle = beer.colours.labelInk;
  ctx.fillText(beer.shortWord, 0, 0);
  ctx.restore();

  // Style subtitle
  ctx.fillStyle = beer.colours.labelInk;
  ctx.font = `italic 400 ${Math.round(h * 0.036)}px "Instrument Serif", Georgia, serif`;
  ctx.fillText(`${beer.style} · ${beer.abv}`, fx, h * 0.89);

  // Back panel drawn at both edges so it wraps cleanly across u=0 / u=1 seam
  const { descTop, descBottom } = drawBackPanel(ctx, beer, 0, w, h);
  drawBackPanel(ctx, beer, w, w, h);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.anisotropy = 8;
  texture.needsUpdate = true;

  return { texture, descTop, descBottom };
}
