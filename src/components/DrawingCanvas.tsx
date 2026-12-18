import React, {useCallback, useEffect, useRef} from 'react';
import {DrawingStroke, StrokePoint} from '../types/game';

interface DrawingCanvasProps {
  strokes: DrawingStroke[];
  pendingStroke: DrawingStroke | null;
  canDraw: boolean;
  activeColorHex: string;
  title?: string;
  /** Optional normalized stroke length cap (e.g. 1.15 = ~115% of canvas width) */
  maxInkLength?: number | null;
  onInkChange?: (remainingRatio: number) => void;
  onStrokeComplete?: (points: StrokePoint[]) => void;
  className?: string;
}

function drawSmoothStroke(
  ctx: CanvasRenderingContext2D,
  points: StrokePoint[],
  width: number,
  height: number,
  colorHex: string,
  lineWidth: number
) {
  if (points.length === 0) return;

  ctx.save();
  ctx.strokeStyle = colorHex;
  ctx.fillStyle = colorHex;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (points.length === 1) {
    ctx.beginPath();
    ctx.arc(points[0].x * width, points[0].y * height, lineWidth / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  ctx.beginPath();
  ctx.moveTo(points[0].x * width, points[0].y * height);

  for (let i = 1; i < points.length - 1; i++) {
    const midX = ((points[i].x + points[i + 1].x) / 2) * width;
    const midY = ((points[i].y + points[i + 1].y) / 2) * height;
    ctx.quadraticCurveTo(points[i].x * width, points[i].y * height, midX, midY);
  }
  const last = points[points.length - 1];
  ctx.lineTo(last.x * width, last.y * height);
  ctx.stroke();
  ctx.restore();
}

/**
 * Iconic Oink Games magenta-framed drawing pad (Page 2 & Page 8 of rules).
 * Enforces authentic 1 continuous stroke per turn (with optional ink-length cap).
 */
export const DrawingCanvas: React.FC<DrawingCanvasProps> = ({
  strokes,
  pendingStroke,
  canDraw,
  activeColorHex,
  title,
  maxInkLength = null,
  onInkChange,
  onStrokeComplete,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingPointsRef = useRef<StrokePoint[]>([]);
  const isDrawingRef = useRef<boolean>(false);
  const strokeLengthRef = useRef<number>(0);

  const renderAll = useCallback(
    (livePoints?: StrokePoint[]) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      const cssW = canvas.clientWidth;
      const cssH = canvas.clientHeight;
      if (cssW === 0 || cssH === 0) return;

      if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
        canvas.width = Math.round(cssW * dpr);
        canvas.height = Math.round(cssH * dpr);
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssW, cssH);

      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, cssW, cssH);

      const lineW = Math.max(4.5, Math.min(cssW, cssH) * 0.018);

      for (const stroke of strokes) {
        drawSmoothStroke(ctx, stroke.points, cssW, cssH, stroke.colorHex, lineW);
      }

      if (pendingStroke) {
        drawSmoothStroke(ctx, pendingStroke.points, cssW, cssH, pendingStroke.colorHex, lineW);
      }

      if (livePoints && livePoints.length > 0) {
        drawSmoothStroke(ctx, livePoints, cssW, cssH, activeColorHex, lineW);
      }
    },
    [strokes, pendingStroke, activeColorHex]
  );

  useEffect(() => {
    renderAll();
    const onResize = () => renderAll();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [renderAll]);

  const getPoint = (e: React.PointerEvent<HTMLCanvasElement>): StrokePoint => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0.01, Math.min(0.99, (e.clientX - rect.left) / rect.width));
    const y = Math.max(0.01, Math.min(0.99, (e.clientY - rect.top) / rect.height));
    return {x, y};
  };

  const finishStroke = useCallback(() => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    const pts = drawingPointsRef.current;
    drawingPointsRef.current = [];
    strokeLengthRef.current = 0;
    if (pts.length > 0 && onStrokeComplete) {
      onStrokeComplete(pts);
    }
  }, [onStrokeComplete]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!canDraw || pendingStroke) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    isDrawingRef.current = true;
    strokeLengthRef.current = 0;
    onInkChange?.(1);
    const pt = getPoint(e);
    drawingPointsRef.current = [pt];
    renderAll(drawingPointsRef.current);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    e.preventDefault();
    const pt = getPoint(e);
    const pts = drawingPointsRef.current;
    const prev = pts[pts.length - 1];
    if (!prev) return;

    const segDist = Math.hypot(pt.x - prev.x, pt.y - prev.y);
    if (segDist < 0.004) return;

    if (maxInkLength && maxInkLength > 0) {
      const nextLen = strokeLengthRef.current + segDist;
      if (nextLen >= maxInkLength) {
        // Clamp final point right at the ink limit and cleanly end the single mark
        const remain = Math.max(0, maxInkLength - strokeLengthRef.current);
        const ratio = remain / segDist;
        pts.push({
          x: prev.x + (pt.x - prev.x) * ratio,
          y: prev.y + (pt.y - prev.y) * ratio,
        });
        strokeLengthRef.current = maxInkLength;
        onInkChange?.(0);
        renderAll(pts);
        finishStroke();
        return;
      }
      strokeLengthRef.current = nextLen;
      onInkChange?.(Math.max(0, 1 - nextLen / maxInkLength));
    }

    pts.push(pt);
    renderAll(pts);
  };

  return (
    <div
      ref={containerRef}
      className={`oink-card flex flex-col overflow-hidden rounded-2xl border-2 border-[#141418] bg-[#E6007E] p-2.5 shadow-sm dark:border-white/25 ${className}`}
    >
      {/* Crisp white Oink drawing sheet */}
      <div className="relative flex-1 overflow-hidden rounded-xl border-2 border-[#141418] bg-white">
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishStroke}
          onPointerCancel={finishStroke}
          className={`h-full w-full touch-none select-none ${
            canDraw && !pendingStroke ? 'cursor-crosshair' : 'cursor-default'
          }`}
        />
      </div>

      {/* Authentic magenta bottom "title" frame strip from Page 2 & 8 */}
      <div className="mt-1.5 flex items-center justify-between gap-2 px-1 text-[11px] font-bold text-white/95">
        <span className="font-mono-num tracking-wider opacity-85 shrink-0">title</span>
        <span className="truncate font-display text-xs font-bold">
          {title ? title : 'NEW YORK GALLERY'}
        </span>
      </div>
    </div>
  );
};

/**
 * Exports the collaborative Oink-framed masterpiece directly as a crisp PNG file.
 */
export function exportMasterpieceToPng(
  strokes: DrawingStroke[],
  title: string,
  category: string
): void {
  const width = 960;
  const height = 820;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.fillStyle = '#E6007E';
  ctx.fillRect(0, 0, width, height);

  const pad = 34;
  const bottomBar = 72;
  const paperW = width - pad * 2;
  const paperH = height - pad - bottomBar;

  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#141418';
  ctx.lineWidth = 6;
  ctx.fillRect(pad, pad, paperW, paperH);
  ctx.strokeRect(pad, pad, paperW, paperH);

  ctx.save();
  ctx.translate(pad, pad);
  const lineW = 14;
  for (const stroke of strokes) {
    drawSmoothStroke(ctx, stroke.points, paperW, paperH, stroke.colorHex, lineW);
  }
  ctx.restore();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText(`title: ${title || category || 'Fake Artist NY'}`, pad, height - 24);

  const link = document.createElement('a');
  link.download = `fake-artist-${(title || 'masterpiece').toLowerCase().replace(/\s+/g, '-')}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
