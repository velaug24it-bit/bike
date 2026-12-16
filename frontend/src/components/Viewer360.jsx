import { useEffect, useRef, useState } from 'react';
import {
  RotateCw,
  RotateCcw,
  Play,
  Pause,
  Maximize2,
  ZoomIn,
  ZoomOut,
  MoveHorizontal,
  Zap,
} from 'lucide-react';
import { resolveMediaUrl } from '../services/api';
import SmartVehicleImage from './SmartVehicleImage';

function normalizeAngle(deg) {
  const mod = deg % 360;
  return mod < 0 ? mod + 360 : mod;
}

function shortestSignedAngle(target, origin) {
  let diff = normalizeAngle(target) - normalizeAngle(origin);
  if (diff > 180) diff -= 360;
  if (diff < -180) diff += 360;
  return diff;
}

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function getPoseLabel(deg, multiFrame) {
  if (!multiFrame) return `${Math.round(deg)}°`;
  const a = normalizeAngle(deg);
  if (a < 22.5 || a >= 337.5) return 'Front';
  if (a < 67.5) return 'Front-Right';
  if (a < 112.5) return 'Right Side';
  if (a < 157.5) return 'Right-Rear';
  if (a < 202.5) return 'Rear';
  if (a < 247.5) return 'Left-Rear';
  if (a < 292.5) return 'Left Side';
  return 'Front-Left';
}

export default function Viewer360({
  images = [],
  images360 = [],
  alt = 'Electric Scooter',
  badge = '',
  onOpenFullscreen = null,
  className = '',
}) {
  const rawFrames = images360 && images360.length > 0 ? images360 : images;
  const frames = (rawFrames || []).map(resolveMediaUrl).filter(Boolean);

  const [angle, setAngle] = useState(0);
  const [angleInput, setAngleInput] = useState('0');
  const [autoSpin, setAutoSpin] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [dragging, setDragging] = useState(false);

  const dragStartRef = useRef({ x: 0, startAngle: 0 });
  const rafRef = useRef(null);

  // Reset angle when switching to a different scooter
  useEffect(() => {
    setAngle(0);
    setAngleInput('0');
    setAutoSpin(false);
    setZoomed(false);
  }, [alt, frames.length]);

  useEffect(() => {
    setAngleInput(String(Math.round(angle)));
  }, [angle]);

  // Smooth auto-spin loop
  useEffect(() => {
    if (!autoSpin) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      return;
    }

    let lastTime = performance.now();
    const tick = (now) => {
      const dt = now - lastTime;
      lastTime = now;
      // ~36 deg/sec => full 360° in 10 seconds
      setAngle((prev) => normalizeAngle(prev + dt * 0.036));
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [autoSpin]);

  const handlePointerDown = (e) => {
    if (frames.length === 0) return;
    setAutoSpin(false);
    setDragging(true);
    dragStartRef.current = { x: e.clientX, startAngle: angle };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture is unsupported
    }
  };

  const handlePointerMove = (e) => {
    if (!dragging) return;
    const dx = e.clientX - dragStartRef.current.x;
    setAngle(normalizeAngle(dragStartRef.current.startAngle + dx * 0.75));
  };

  const handlePointerUp = (e) => {
    if (!dragging) return;
    setDragging(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore
    }
  };

  const multiFrame = frames.length > 1;
  const sectorSize = multiFrame ? 360 / frames.length : 360;
  const halfSector = sectorSize / 2;

  // Center each keyframe on its canonical angle (0°, 90°, 180°, 270° for 4 frames)
  const shiftedAngle = normalizeAngle(angle + halfSector);
  const primaryIdx = multiFrame ? Math.floor(shiftedAngle / sectorSize) % frames.length : 0;
  const primaryCenter = primaryIdx * sectorSize;
  const deltaDeg = multiFrame ? shortestSignedAngle(angle, primaryCenter) : 0;

  // Adjacent keyframe for smooth crossfade near sector boundaries
  const neighborStep = deltaDeg >= 0 ? 1 : -1;
  const neighborIdx = multiFrame
    ? (primaryIdx + neighborStep + frames.length) % frames.length
    : 0;
  const neighborDelta = multiFrame ? deltaDeg - neighborStep * sectorSize : 0;

  // Continuous 3D perspective yaw + smooth crossover around sector boundaries
  const yawGain = multiFrame ? Math.min(0.85, 36 / halfSector) : 1;
  const blendWidth = Math.min(18, halfSector * 0.42);
  const blendStart = Math.max(0, halfSector - blendWidth);
  const mixAlpha =
    multiFrame && Math.abs(deltaDeg) > blendStart
      ? smoothstep(blendStart, halfSector, Math.abs(deltaDeg)) * 0.5
      : 0;

  const zoomScale = zoomed ? 1.22 : 1;
  const makeTransform = (degOffset) =>
    multiFrame
      ? `perspective(950px) rotateY(${(degOffset * yawGain).toFixed(2)}deg) scale(${zoomScale})`
      : `perspective(1200px) rotateY(${angle.toFixed(1)}deg) scale(${zoomScale})`;

  const primaryTransform = makeTransform(deltaDeg);
  const neighborTransform = makeTransform(neighborDelta);

  // Orbiting marker position on the turntable ellipse (0° at front/bottom, 90° right, 180° rear/top, 270° left)
  const rad = (angle * Math.PI) / 180;
  const markerLeftPct = 50 + Math.sin(rad) * 38;
  const markerTopPct = 50 + Math.cos(rad) * 44;

  const presets = multiFrame
    ? [
        { label: '0° Front', deg: 0 },
        { label: '90° Right', deg: 90 },
        { label: '180° Rear', deg: 180 },
        { label: '270° Left', deg: 270 },
      ]
    : [
        { label: '0°', deg: 0 },
        { label: '90°', deg: 90 },
        { label: '180°', deg: 180 },
        { label: '270°', deg: 270 },
      ];

  const handleExactAngleChange = (raw) => {
    setAngleInput(raw);
    if (raw.trim() === '') return;
    const parsed = Number(raw);
    if (!Number.isNaN(parsed)) {
      setAutoSpin(false);
      setAngle(normalizeAngle(parsed));
    }
  };

  const commitExactAngleBlur = () => {
    const parsed = Number(angleInput);
    if (angleInput.trim() === '' || Number.isNaN(parsed)) {
      setAngleInput(String(Math.round(angle)));
    } else {
      const normalized = normalizeAngle(parsed);
      setAngle(normalized);
      setAngleInput(String(Math.round(normalized)));
    }
  };

  return (
    <div className={`space-y-3 ${className}`}>
      {/* Interactive 360 Stage */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        style={{ touchAction: 'pan-y' }}
        className={`relative rounded-3xl bg-white border border-slate-200 overflow-hidden shadow-soft aspect-[4/3] select-none ${
          frames.length > 0 ? (dragging ? 'cursor-grabbing' : 'cursor-grab') : ''
        }`}
      >
        {/* Top Badges */}
        <div className="absolute top-3.5 left-3.5 right-3.5 z-20 flex items-center justify-between gap-2 pointer-events-none">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-navy-900/90 backdrop-blur-sm text-white text-xs font-bold px-3 py-1.5 shadow">
            <RotateCw className={`w-3.5 h-3.5 text-eco-400 ${autoSpin ? 'animate-spin' : ''}`} />
            <span>360° View</span>
            <span className="text-electric-400 ml-0.5 tabular-nums">{Math.round(angle)}°</span>
            {multiFrame && (
              <span className="text-slate-300 font-medium hidden sm:inline">
                • {getPoseLabel(angle, multiFrame)}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 pointer-events-auto">
            {badge && (
              <span className="rounded-full bg-navy-900/90 text-white text-[11px] font-bold px-3 py-1 shadow">
                {badge}
              </span>
            )}
            {onOpenFullscreen && frames.length > 0 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenFullscreen();
                }}
                aria-label="Open fullscreen 360 view"
                className="p-2 rounded-full bg-white/95 hover:bg-white text-navy-900 border border-slate-200 shadow-sm transition-colors"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Turntable Floor Ring with live angle indicator */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 w-[78%] h-10 rounded-[100%] border-2 border-electric-500/25 bg-gradient-to-r from-transparent via-navy-900/5 to-transparent shadow-inner z-10"
        >
          {frames.length > 0 && (
            <span
              style={{ left: `${markerLeftPct.toFixed(1)}%`, top: `${markerTopPct.toFixed(1)}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-electric-500 ring-2 ring-white shadow"
            />
          )}
        </div>

        {/* Pre-mounted Multi-Angle Frames for flicker-free continuous 360° rotation */}
        {frames.length > 0 ? (
          <div className="relative w-full h-full">
            {frames.map((frameSrc, idx) => {
              const isPrimary = idx === primaryIdx;
              const isNeighbor = multiFrame && idx === neighborIdx && mixAlpha > 0.001;
              const opacity = isPrimary ? 1 : isNeighbor ? mixAlpha : 0;
              const zIndex = isNeighbor ? 5 : isPrimary ? 3 : 0;
              const transform = isNeighbor
                ? neighborTransform
                : isPrimary
                ? primaryTransform
                : 'scale(1)';

              return (
                <div
                  key={frameSrc + idx}
                  aria-hidden={!isPrimary}
                  style={{ opacity, zIndex }}
                  className="absolute inset-0 w-full h-full flex items-center justify-center pointer-events-none"
                >
                  <SmartVehicleImage
                    src={frameSrc}
                    alt={isPrimary ? `${alt} - ${Math.round(angle)}° view` : ''}
                    draggable={false}
                    style={{ transform }}
                    className="will-change-transform drop-shadow-md"
                  />
                </div>
              );
            })}
          </div>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-slate-400">
            <Zap className="w-16 h-16 mb-3 opacity-30" />
            <p className="text-sm">Image configurable via Admin Panel</p>
          </div>
        )}

        {/* Drag Hint */}
        {frames.length > 0 && (
          <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 z-20 inline-flex items-center gap-1.5 rounded-full bg-white/90 backdrop-blur-sm border border-slate-200 px-3 py-1 text-[10px] sm:text-[11px] font-semibold text-navy-900 shadow-sm whitespace-nowrap">
            <MoveHorizontal className="w-3.5 h-3.5 text-electric-600 shrink-0" />
            <span>Drag left or right to rotate 360°</span>
          </div>
        )}
      </div>

      {/* Controls Bar */}
      {frames.length > 0 && (
        <div className="rounded-2xl bg-white border border-slate-200 p-3.5 shadow-sm space-y-3">
          <div className="flex items-center gap-3">
            <input
              type="range"
              min={0}
              max={359}
              value={Math.round(angle)}
              onChange={(e) => {
                setAutoSpin(false);
                setAngle(Number(e.target.value));
              }}
              aria-label="Rotate vehicle 360 degrees"
              className="flex-1 accent-electric-600 cursor-pointer"
            />
            <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 focus-within:border-electric-600">
              <input
                type="number"
                min={0}
                max={359}
                value={angleInput}
                onChange={(e) => handleExactAngleChange(e.target.value)}
                onBlur={commitExactAngleBlur}
                aria-label="Exact rotation angle in degrees"
                className="w-10 bg-transparent text-xs font-bold text-navy-900 text-right tabular-nums focus:outline-none"
              />
              <span className="text-xs font-bold text-slate-500 ml-0.5">°</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setAutoSpin((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                  autoSpin
                    ? 'bg-eco-600 text-white'
                    : 'bg-navy-900 hover:bg-electric-600 text-white'
                }`}
              >
                {autoSpin ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {autoSpin ? 'Pause 360°' : 'Auto 360°'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setAutoSpin(false);
                  setAngle(0);
                  setZoomed(false);
                }}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 hover:border-navy-900 px-2.5 py-1.5 text-xs font-semibold text-navy-900"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>

              <button
                type="button"
                onClick={() => setZoomed((prev) => !prev)}
                className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-semibold ${
                  zoomed
                    ? 'bg-electric-50 border-electric-500 text-electric-700'
                    : 'border-slate-200 hover:border-navy-900 text-navy-900'
                }`}
              >
                {zoomed ? <ZoomOut className="w-3.5 h-3.5" /> : <ZoomIn className="w-3.5 h-3.5" />}
                {zoomed ? '1×' : 'Zoom'}
              </button>
            </div>

            <div className="w-full sm:w-auto grid grid-cols-4 sm:flex gap-1">
              {presets.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setAutoSpin(false);
                    setAngle(preset.deg);
                  }}
                  className={`px-2 py-1.5 sm:py-1 rounded-lg text-[10px] sm:text-[11px] font-semibold border transition-colors text-center ${
                    Math.abs(shortestSignedAngle(angle, preset.deg)) < 18
                      ? 'bg-electric-600 text-white border-electric-600'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-electric-400'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
