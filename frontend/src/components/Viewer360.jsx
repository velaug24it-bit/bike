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
  const [autoSpin, setAutoSpin] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [dragging, setDragging] = useState(false);

  const dragStartRef = useRef({ x: 0, startAngle: 0 });
  const rafRef = useRef(null);

  // Reset angle when switching to a different scooter
  useEffect(() => {
    setAngle(0);
    setAutoSpin(false);
    setZoomed(false);
  }, [alt, frames.length]);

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
  const activeFrameIdx = multiFrame ? Math.floor(angle / sectorSize) % frames.length : 0;

  // Subtle parallax yaw inside each sector for multi-frame smoothness, or full 360° turntable for 1 frame
  const sectorProgress = multiFrame ? (angle % sectorSize) / sectorSize - 0.5 : 0;
  const transformCss = multiFrame
    ? `perspective(1200px) rotateY(${(sectorProgress * 16).toFixed(2)}deg) scale(${zoomed ? 1.22 : 1})`
    : `perspective(1200px) rotateY(${angle.toFixed(1)}deg) scale(${zoomed ? 1.22 : 1})`;

  const presets = multiFrame
    ? [
        { label: '0° Front', deg: 0 },
        { label: '90° Side', deg: 90 },
        { label: '180° Rear', deg: 180 },
        { label: '270° Opp.', deg: 270 },
      ]
    : [
        { label: '0°', deg: 0 },
        { label: '90°', deg: 90 },
        { label: '180°', deg: 180 },
        { label: '270°', deg: 270 },
      ];

  return (
    <div className={`space-y-3 ${className}`}>
      {/* Interactive 360 Stage */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        style={{ touchAction: 'pan-y' }}
        className={`relative rounded-3xl bg-gradient-to-b from-slate-100 via-slate-50 to-slate-200/70 border border-slate-200 overflow-hidden shadow-soft aspect-[4/3] select-none ${
          frames.length > 0 ? (dragging ? 'cursor-grabbing' : 'cursor-grab') : ''
        }`}
      >
        {/* Top Badges */}
        <div className="absolute top-3.5 left-3.5 right-3.5 z-20 flex items-center justify-between gap-2 pointer-events-none">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-navy-900/90 backdrop-blur-sm text-white text-xs font-bold px-3 py-1.5 shadow">
            <RotateCw className={`w-3.5 h-3.5 text-eco-400 ${autoSpin ? 'animate-spin' : ''}`} />
            <span>360° View</span>
            <span className="text-electric-400 ml-0.5">{Math.round(angle)}°</span>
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

        {/* Turntable Floor Ring */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-5 left-1/2 -translate-x-1/2 w-[78%] h-10 rounded-[100%] border-2 border-electric-500/25 bg-gradient-to-r from-transparent via-navy-900/10 to-transparent shadow-inner"
        />

        {/* Vehicle Frame */}
        {frames.length > 0 ? (
          <div className="w-full h-full flex items-center justify-center">
            <SmartVehicleImage
              src={frames[activeFrameIdx]}
              alt={`${alt} - ${Math.round(angle)}° view`}
              draggable={false}
              style={{ transform: transformCss }}
              className="transition-transform duration-75 will-change-transform drop-shadow-xl"
            />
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
            <span className="text-xs font-bold text-navy-900 w-10 text-right tabular-nums">
              {Math.round(angle)}°
            </span>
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
                    Math.abs(angle - preset.deg) < 18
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
