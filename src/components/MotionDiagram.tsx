import {useEffect, useState} from 'react';
import {CameraMovement} from '../types/camera';

interface MotionDiagramProps {
  movement: CameraMovement;
  active?: boolean;
  compact?: boolean;
  progressOverride?: number;
}

export function MotionDiagram({
  movement,
  active = false,
  compact = false,
  progressOverride,
}: MotionDiagramProps) {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    if (typeof progressOverride === 'number' || !active) return;

    let rafId = 0;
    const start = performance.now();
    const cycleMs = Math.max(2200, movement.durationSec * 450);

    const tick = (now: number) => {
      const t = ((now - start) % cycleMs) / cycleMs;
      // Smooth ease-in-out
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      setPhase(eased);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [active, movement.durationSec, progressOverride]);

  const t = typeof progressOverride === 'number' ? progressOverride : active ? phase : 0.65;

  // Approximate reticle coordinates along each movement geometry
  const {startPoint, endPoint, pathKind} = movement;
  let cx = startPoint.x + (endPoint.x - startPoint.x) * t;
  let cy = startPoint.y + (endPoint.y - startPoint.y) * t;

  if (pathKind === 'arc-orbit') {
    const p0x = 18, p0y = 70, p1x = 50, p1y = 18, p2x = 82, p2y = 70;
    const u = 1 - t;
    cx = u * u * p0x + 2 * u * t * p1x + t * t * p2x;
    cy = u * u * p0y + 2 * u * t * p1y + t * t * p2y;
  } else if (pathKind === 'locked-hyperlapse') {
    const p0x = 22, p0y = 68, p1x = 50, p1y = 32, p2x = 78, p2y = 68;
    const u = 1 - t;
    cx = u * u * p0x + 2 * u * t * p1x + t * t * p2x;
    cy = u * u * p0y + 2 * u * t * p1y + t * t * p2y;
  } else if (pathKind === 'tilt-up') {
    const p0x = 50, p0y = 80, p1x = 48, p1y = 48, p2x = 64, p2y = 20;
    const u = 1 - t;
    cx = u * u * p0x + 2 * u * t * p1x + t * t * p2x;
    cy = u * u * p0y + 2 * u * t * p1y + t * t * p2y;
  } else if (pathKind === 'breathing-handheld') {
    cx = 50 + Math.sin(t * Math.PI * 2) * 5;
    cy = 50 + Math.cos(t * Math.PI * 4) * 2.5;
  }

  return (
    <svg
      viewBox="0 0 100 100"
      className={compact ? 'h-16 w-16 shrink-0' : 'h-32 w-full'}
      role="img"
      aria-label={`${movement.name} camera path`}
    >
      {/* Subtle viewfinder frame corner guides */}
      <rect
        x="4"
        y="4"
        width="92"
        height="92"
        rx="10"
        fill="#101013"
        stroke="#26262B"
        strokeWidth="1"
      />
      <line x1="34" y1="6" x2="34" y2="94" stroke="#222227" strokeWidth="0.6" strokeDasharray="2 3" />
      <line x1="66" y1="6" x2="66" y2="94" stroke="#222227" strokeWidth="0.6" strokeDasharray="2 3" />
      <line x1="6" y1="34" x2="94" y2="34" stroke="#222227" strokeWidth="0.6" strokeDasharray="2 3" />
      <line x1="6" y1="66" x2="94" y2="66" stroke="#222227" strokeWidth="0.6" strokeDasharray="2 3" />

      {/* Trajectory path */}
      <path
        d={movement.svgPath}
        fill="none"
        stroke="#F5B700"
        strokeOpacity="0.32"
        strokeWidth={compact ? 2.5 : 1.9}
        strokeDasharray="3.5 3"
        strokeLinecap="round"
      />

      {/* Start anchor */}
      <circle
        cx={startPoint.x}
        cy={startPoint.y}
        r={compact ? 3 : 2.6}
        fill="#0A0A0B"
        stroke="#9A9AA3"
        strokeWidth="1.5"
      />

      {/* End target */}
      <circle
        cx={endPoint.x}
        cy={endPoint.y}
        r={compact ? 3.5 : 3}
        fill="none"
        stroke="#F5B700"
        strokeOpacity="0.7"
        strokeWidth="1.4"
      />

      {/* Moving camera reticle */}
      <g transform={`translate(${cx}, ${cy})`}>
        <circle r={compact ? 6.5 : 6} fill="#F5B700" fillOpacity="0.2" />
        <circle r={compact ? 3.6 : 3.2} fill="#F5B700" />
      </g>
    </svg>
  );
}
