export type LiftId = "deadlift" | "squat" | "bench";

export interface LiftSpec {
  id: LiftId;
  pill: string;
  label: string;
  weightKg: number;
  platesPerSide: number[];
  meanVel: number;
  peakForceN: number;
}

export const LIFTS: LiftSpec[] = [
  {
    id: "deadlift",
    pill: "155kg DL",
    label: "Deadlift",
    weightKg: 155,
    platesPerSide: [20, 20, 20, 5, 2.5],
    meanVel: 0.38,
    peakForceN: 1860,
  },
  {
    id: "squat",
    pill: "120kg SQ",
    label: "Back Squat",
    weightKg: 120,
    platesPerSide: [20, 20, 10],
    meanVel: 0.46,
    peakForceN: 1480,
  },
  {
    id: "bench",
    pill: "70kg BP",
    label: "Bench Press",
    weightKg: 70,
    platesPerSide: [20, 5],
    meanVel: 0.41,
    peakForceN: 890,
  },
];

const MONO = "'JetBrains Mono', monospace";

function plateVisualSpec(kg: number, narrow: boolean): {
  height: number;
  width: number;
  rim: string;
  body: string;
} {
  const s = narrow ? 0.76 : 1;
  if (kg >= 20) return { height: 112, width: 17 * s, rim: "#F59E0B", body: "#151A26" };
  if (kg >= 10) return { height: 88, width: 14 * s, rim: "#10B981", body: "#171E2C" };
  if (kg >= 5) return { height: 66, width: 11 * s, rim: "#38BDF8", body: "#1A2232" };
  return { height: 50, width: 9 * s, rim: "#E2E8F0", body: "#1E2738" };
}

function sampleBarPath(lift: LiftId, u: number, descending: boolean): { x: number; y: number } {
  if (lift === "deadlift") {
    return { x: descending ? -0.04 * (1 - u) : -0.08 * Math.sin(u * Math.PI), y: u };
  }
  if (lift === "squat") {
    const x = descending ? 0.14 * (1 - u) : 0.14 * (1 - u) - 0.09 * Math.sin(u * Math.PI);
    return { x, y: u };
  }
  return { x: 0.44 * Math.pow(1 - u, descending ? 0.85 : 1.65), y: u };
}

export function sizeCanvasToDpr(canvas: HTMLCanvasElement): {
  w: number;
  h: number;
  dpr: number;
  pw: number;
  ph: number;
} {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const rect = canvas.getBoundingClientRect();
  const w = rect.width || 480;
  const h = rect.height || 210;
  const pw = Math.max(1, Math.round(w * dpr));
  const ph = Math.max(1, Math.round(h * dpr));
  if (canvas.width !== pw || canvas.height !== ph) {
    canvas.width = pw;
    canvas.height = ph;
  }
  return { w, h, dpr, pw, ph };
}

export function drawVbtFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  now: number,
  mountTime: number,
  prefersReduced: boolean,
  lift: LiftSpec
): void {
  const narrow = w < 380;
  const splitX = Math.round(w * 0.53);
  const cy = Math.round(h * 0.54);

  // Subtle background instrument grid
  ctx.strokeStyle = "rgba(255,255,255,0.035)";
  ctx.lineWidth = 1;
  for (let gx = 24; gx < w; gx += 28) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, h);
    ctx.stroke();
  }
  for (let gy = 24; gy < h; gy += 28) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(w, gy);
    ctx.stroke();
  }

  ctx.strokeStyle = "rgba(255,255,255,0.08)";
  ctx.beginPath();
  ctx.moveTo(splitX, 14);
  ctx.lineTo(splitX, h - 14);
  ctx.stroke();

  ctx.font = `600 ${narrow ? 9.5 : 10}px ${MONO}`;
  ctx.fillStyle = "#647087";
  ctx.fillText(narrow ? "OLYMPIC SLEEVE" : "20KG OLYMPIC SLEEVE (PER SIDE)", 12, 18);
  ctx.fillText(narrow ? "VBT PATH" : "SAGITTAL VBT BAR-PATH", splitX + 12, 18);

  const slideIn = prefersReduced ? 1 : Math.min(1, Math.max(0, now - mountTime) / 420);
  const easeOut = 1 - Math.pow(1 - slideIn, 3);

  // Machined 28.5mm shaft + collar flange + 50mm loading sleeve
  const flangeX = narrow ? 24 : 44;
  const flangeW = narrow ? 7 : 9;
  const shaftGrad = ctx.createLinearGradient(0, cy - 8, 0, cy + 8);
  shaftGrad.addColorStop(0, "#475569");
  shaftGrad.addColorStop(0.35, "#E2E8F0");
  shaftGrad.addColorStop(0.7, "#64748B");
  shaftGrad.addColorStop(1, "#1E293B");

  ctx.fillStyle = shaftGrad;
  ctx.beginPath();
  ctx.roundRect(10, cy - 5, flangeX - 8, 10, 2);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(flangeX, cy - 17, flangeW, 34, 2);
  ctx.fill();

  const sleeveLen = Math.max(76, splitX - flangeX - 20);
  const sleeveGrad = ctx.createLinearGradient(0, cy - 9, 0, cy + 9);
  sleeveGrad.addColorStop(0, "#64748B");
  sleeveGrad.addColorStop(0.3, "#F8FAFC");
  sleeveGrad.addColorStop(0.65, "#64748B");
  sleeveGrad.addColorStop(1, "#0F172A");
  ctx.fillStyle = sleeveGrad;
  ctx.beginPath();
  ctx.roundRect(flangeX + flangeW, cy - 8, sleeveLen, 16, 3);
  ctx.fill();

  let cursorX = flangeX + flangeW + 1;
  lift.platesPerSide.forEach((kg, idx) => {
    const spec = plateVisualSpec(kg, narrow);
    const px = cursorX + (1 - easeOut) * (20 + idx * 12);
    const py = cy - spec.height / 2;

    ctx.fillStyle = "rgba(0,0,0,0.45)";
    ctx.beginPath();
    ctx.roundRect(px + 2, py + 3, spec.width, spec.height, 3);
    ctx.fill();

    const pGrad = ctx.createLinearGradient(px, py, px + spec.width, py);
    pGrad.addColorStop(0, "#242D40");
    pGrad.addColorStop(0.5, spec.body);
    pGrad.addColorStop(1, "#0B0E15");
    ctx.fillStyle = pGrad;
    ctx.strokeStyle = spec.rim;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.roundRect(px, py, spec.width, spec.height, 3);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "rgba(255,255,255,0.14)";
    ctx.fillRect(px + 1.5, cy - 9, Math.max(2, spec.width - 3), 18);

    if (spec.width >= 10) {
      ctx.fillStyle = "#ECF0F8";
      ctx.font = `700 ${narrow ? 7.5 : 8.5}px ${MONO}`;
      ctx.textAlign = "center";
      ctx.fillText(String(kg), px + spec.width / 2, py + 11);
      ctx.textAlign = "left";
    }
    cursorX += spec.width + (narrow ? 1.5 : 2);
  });

  const lockX = cursorX + (1 - easeOut) * 28;
  ctx.fillStyle = "#334155";
  ctx.strokeStyle = "#94A3B8";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(lockX, cy - 13, flangeW, 26, 2);
  ctx.fill();
  ctx.stroke();

  const perSideKg = (lift.weightKg - 20) / 2;
  ctx.fillStyle = "#9BA4B8";
  ctx.font = `500 ${narrow ? 9.5 : 10}px ${MONO}`;
  ctx.fillText(
    narrow ? `${lift.weightKg}kg · 2×${perSideKg}kg` : `20kg + 2×${perSideKg}kg = ${lift.weightKg}kg`,
    12,
    h - 10
  );

  // Right: sagittal VBT bar-path
  const plotCx = splitX + (w - splitX) * 0.48;
  const plotTop = 34;
  const plotBot = h - 30;
  const plotH = plotBot - plotTop;
  const xScale = Math.min(44, (w - splitX) * 0.28);

  ctx.strokeStyle = "rgba(148, 163, 184, 0.22)";
  ctx.setLineDash([3, 3]);
  ctx.beginPath();
  ctx.moveTo(plotCx, plotTop - 4);
  ctx.lineTo(plotCx, plotBot + 6);
  ctx.stroke();

  ctx.strokeStyle = "rgba(16, 185, 129, 0.25)";
  ctx.beginPath();
  ctx.moveTo(plotCx - xScale, plotBot);
  ctx.lineTo(plotCx + xScale, plotBot);
  ctx.stroke();
  ctx.setLineDash([]);

  for (const [desc, stroke, lw] of [
    [true, "rgba(56, 189, 248, 0.35)", 1.5],
    [false, "rgba(16, 185, 129, 0.85)", 2.2],
  ] as const) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const pt = sampleBarPath(lift.id, i / 40, desc);
      const sx = plotCx + pt.x * xScale;
      const sy = plotBot - pt.y * plotH;
      if (i === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.stroke();
  }

  const cycle = prefersReduced ? 0.72 : (now / 2600) % 1;
  const descending = lift.id === "deadlift" ? cycle > 0.55 : cycle < 0.48;
  const u =
    lift.id === "deadlift"
      ? cycle <= 0.55
        ? 0.5 - 0.5 * Math.cos((cycle / 0.55) * Math.PI)
        : 0.5 + 0.5 * Math.cos(((cycle - 0.55) / 0.45) * Math.PI)
      : cycle < 0.48
        ? 0.5 + 0.5 * Math.cos((cycle / 0.48) * Math.PI)
        : 0.5 - 0.5 * Math.cos(((cycle - 0.48) / 0.52) * Math.PI);

  const pt = sampleBarPath(lift.id, u, descending);
  const tx = plotCx + pt.x * xScale;
  const ty = plotBot - pt.y * plotH;

  const glow = ctx.createRadialGradient(tx, ty, 1, tx, ty, 13);
  glow.addColorStop(0, "rgba(245, 158, 11, 0.9)");
  glow.addColorStop(1, "rgba(245, 158, 11, 0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(tx, ty, 13, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#F59E0B";
  ctx.beginPath();
  ctx.arc(tx, ty, 4, 0, Math.PI * 2);
  ctx.fill();

  const vel = descending
    ? -(lift.meanVel * 0.85 * Math.sin(u * Math.PI))
    : lift.meanVel * (0.45 + 0.85 * Math.sin(u * Math.PI));

  ctx.fillStyle = "#10B981";
  ctx.font = `700 ${narrow ? 9.5 : 10.5}px ${MONO}`;
  ctx.fillText(
    narrow
      ? `${vel >= 0 ? "+" : ""}${vel.toFixed(2)} m/s`
      : `${vel >= 0 ? "+" : ""}${vel.toFixed(2)} m/s · ${lift.peakForceN} N`,
    splitX + 12,
    h - 10
  );
}

export function drawSantroFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  now: number,
  patched: boolean
): void {
  const narrow = w < 380;
  const t = now / 1000;

  ctx.font = `600 ${narrow ? 9.5 : 10}px ${MONO}`;
  ctx.fillStyle = patched ? "#10B981" : "#F59E0B";
  ctx.fillText(
    patched
      ? narrow
        ? "I2C 0x44 · -72 dBFS CLEAN"
        : "I2C 0x44 · cd3313_ctl ATTEN=-6dB · FLOOR -72 dBFS"
      : narrow
        ? "STOCK PREAMP · -54 dBFS"
        : "STOCK HEADUNIT PREAMP · +14dB GAIN HISS · -54 dBFS",
    14,
    18
  );

  const pad = 16;
  const topY = 32;
  const botY = h - 24;
  const plotH = botY - topY;
  const bands = 24;
  const step = (w - pad * 2) / bands;
  const floorRatio = patched ? 0.14 : 0.44;
  const floorY = botY - floorRatio * plotH;

  ctx.strokeStyle = patched ? "rgba(16, 185, 129, 0.35)" : "rgba(244, 63, 94, 0.5)";
  ctx.setLineDash([4, 3]);
  ctx.beginPath();
  ctx.moveTo(pad, floorY);
  ctx.lineTo(w - pad, floorY);
  ctx.stroke();
  ctx.setLineDash([]);

  for (let i = 0; i < bands; i++) {
    const sig =
      0.38 * Math.max(0, Math.sin(t * 2.7 + i * 0.44)) * Math.exp(-i * 0.035) +
      0.22 * Math.max(0, Math.cos(t * 4.1 - i * 0.32));
    const hiss = patched
      ? 0.03 * Math.abs(Math.sin(t * 5 + i * 1.7))
      : 0.14 * Math.abs(Math.sin(t * 13 + i * 2.3));
    const barH = Math.min(0.95, floorRatio + sig + hiss) * plotH;

    const grad = ctx.createLinearGradient(0, botY - barH, 0, botY);
    if (patched) {
      grad.addColorStop(0, "#38BDF8");
      grad.addColorStop(1, "rgba(16, 185, 129, 0.35)");
    } else {
      grad.addColorStop(0, "#FB7185");
      grad.addColorStop(1, "rgba(245, 158, 11, 0.4)");
    }
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(pad + i * step + 2, botY - barH, Math.max(4, step - 4), barH, 2);
    ctx.fill();
  }

  ctx.fillStyle = "#647087";
  ctx.font = `500 9.5px ${MONO}`;
  ctx.fillText("20 Hz", pad, h - 7);
  ctx.fillText("1 kHz", w * 0.47, h - 7);
  ctx.fillText("20 kHz", w - 48, h - 7);
}

const VERT_SRC = `
attribute vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAG_SRC = `
precision mediump float;
uniform vec2 u_res;
uniform float u_elev;
uniform float u_time;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  float aspect = u_res.x / max(u_res.y, 1.0);
  float e = clamp((u_elev + 18.0) / 83.0, 0.0, 1.0);
  float horizonY = 0.24;

  vec3 nightTop = vec3(0.025, 0.038, 0.082);
  vec3 nightHor = vec3(0.055, 0.082, 0.165);
  vec3 dawnTop  = vec3(0.11, 0.18, 0.36);
  vec3 dawnHor  = vec3(0.92, 0.46, 0.16);
  vec3 dayTop   = vec3(0.07, 0.29, 0.58);
  vec3 dayHor   = vec3(0.38, 0.73, 0.94);

  float dawnWeight = smoothstep(0.05, 0.28, e) * (1.0 - smoothstep(0.30, 0.62, e));
  float dayWeight  = smoothstep(0.28, 0.68, e);

  vec3 topCol = mix(nightTop, dayTop, dayWeight) + dawnTop * dawnWeight * 0.55;
  vec3 horCol = mix(mix(nightHor, dayHor, dayWeight), dawnHor, dawnWeight);
  float skyGrad = pow(clamp((uv.y - horizonY) / (1.0 - horizonY), 0.0, 1.0), 0.68);
  vec3 col = mix(horCol, topCol, skyGrad);

  float sunY = horizonY + mix(-0.08, 0.62, e);
  vec2 sunPos = vec2(0.66 + 0.06 * sin(u_time * 0.25), sunY);
  float dist = length(vec2((uv.x - sunPos.x) * aspect, uv.y - sunPos.y));
  vec3 sunColor = mix(vec3(1.0, 0.48, 0.16), vec3(1.0, 0.96, 0.86), dayWeight);
  float glow = exp(-dist * 5.2) * (0.35 + 0.55 * smoothstep(0.06, 0.35, e));
  float disc = smoothstep(0.048, 0.036, dist) * smoothstep(0.08, 0.22, e);
  col += sunColor * (glow + disc * 1.15);

  float nightVis = 1.0 - smoothstep(0.08, 0.30, e);
  if (nightVis > 0.01 && uv.y > horizonY + 0.04) {
    float h = hash(floor(uv * vec2(74.0, 38.0)));
    if (h > 0.965) {
      float twinkle = 0.55 + 0.45 * sin(u_time * 2.2 + h * 40.0);
      col += vec3(0.78, 0.88, 1.0) * nightVis * twinkle * smoothstep(horizonY, 0.6, uv.y);
    }
  }

  float ridge = horizonY + 0.032 * sin(uv.x * 8.5 + 0.6) + 0.016 * sin(uv.x * 21.0);
  if (uv.y < ridge && uv.y >= horizonY) {
    col = mix(vec3(0.03, 0.04, 0.07), vec3(0.07, 0.10, 0.16), dayWeight * 0.5);
  } else if (uv.y < horizonY) {
    float wy = (horizonY - uv.y) / horizonY;
    float ripple = 0.012 * sin(wy * 46.0 - u_time * 2.4);
    float reflDist = abs((uv.x + ripple - sunPos.x) * aspect);
    vec3 waterBase = mix(horCol * 0.42, topCol * 0.35, wy);
    float shimmer = exp(-reflDist * 9.0) * (1.0 - wy * 0.6) * smoothstep(0.06, 0.32, e);
    col = waterBase + sunColor * shimmer * 0.65;
  }

  gl_FragColor = vec4(col, 1.0);
}
`;

export function mountSolarWebgl(
  canvas: HTMLCanvasElement,
  getElevDeg: () => number
): { render: (now: number) => void; dispose: () => void } {
  const gl = canvas.getContext("webgl");
  if (!gl) {
    const ctx = canvas.getContext("2d");
    const render = () => {
      if (!ctx) return;
      const { w, h, dpr } = sizeCanvasToDpr(canvas);
      const e = Math.max(0, Math.min(1, (getElevDeg() + 18) / 83));
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, e > 0.4 ? "#124A94" : "#0A1024");
      g.addColorStop(0.75, e > 0.2 ? "#EA7529" : "#162447");
      g.addColorStop(1, "#090D16");
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    };
    return { render, dispose: () => {} };
  }

  const compile = (type: number, src: string) => {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    return sh;
  };
  const prog = gl.createProgram()!;
  const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
  const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
    gl.STATIC_DRAW
  );
  const posLoc = gl.getAttribLocation(prog, "a_pos");
  gl.enableVertexAttribArray(posLoc);
  gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

  const uRes = gl.getUniformLocation(prog, "u_res");
  const uElev = gl.getUniformLocation(prog, "u_elev");
  const uTime = gl.getUniformLocation(prog, "u_time");
  const t0 = performance.now();

  const render = (now: number) => {
    const { pw, ph } = sizeCanvasToDpr(canvas);
    gl.viewport(0, 0, pw, ph);
    gl.uniform2f(uRes, pw, ph);
    gl.uniform1f(uElev, getElevDeg());
    gl.uniform1f(uTime, (now - t0) / 1000);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  };

  return {
    render,
    dispose: () => {
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    },
  };
}
