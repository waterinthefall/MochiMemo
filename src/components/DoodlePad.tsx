import React, { useEffect, useRef, useState } from 'react';
import { Check, Eraser, Highlighter, PenTool, RotateCcw, Trash2, X } from 'lucide-react';

interface DoodlePadProps {
  initialDataUrl?: string;
  onSave: (dataUrl: string) => void;
  onClose: () => void;
}

const PEN_COLORS = [
  { name: '可可棕', hex: '#5C433B' },
  { name: '草莓粉', hex: '#FF7A9A' },
  { name: '蜜桃橘', hex: '#FF9E64' },
  { name: '奶油黄', hex: '#F2BF42' },
  { name: '抹茶绿', hex: '#5EB876' },
  { name: '晴空蓝', hex: '#639BFF' },
  { name: '香芋紫', hex: '#A784FF' },
  { name: '樱桃红', hex: '#F25C78' },
];

const BRUSH_SIZES = [
  { label: '细', size: 3 },
  { label: '中', size: 6 },
  { label: '粗', size: 11 },
];

export const DoodlePad: React.FC<DoodlePadProps> = ({
  initialDataUrl,
  onSave,
  onClose,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [color, setColor] = useState(PEN_COLORS[0].hex);
  const [brushSize, setBrushSize] = useState(6);
  const [tool, setTool] = useState<'pen' | 'highlighter' | 'eraser'>('pen');
  const [history, setHistory] = useState<string[]>([]);
  const drawingRef = useRef(false);
  const lastPosRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = 360;
    const height = 280;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    // Cream notebook background
    ctx.fillStyle = '#FFFDF9';
    ctx.fillRect(0, 0, width, height);

    if (initialDataUrl) {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0, width, height);
        setHistory([canvas.toDataURL('image/png')]);
      };
      img.src = initialDataUrl;
    } else {
      setHistory([canvas.toDataURL('image/png')]);
    }
  }, [initialDataUrl]);

  const getPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * 360,
      y: ((e.clientY - rect.top) / rect.height) * 280,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    const pt = getPoint(e);
    lastPosRef.current = pt;

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx) return;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (tool === 'eraser') {
      ctx.strokeStyle = '#FFFDF9';
      ctx.lineWidth = brushSize * 2.5;
      ctx.globalAlpha = 1;
    } else if (tool === 'highlighter') {
      ctx.strokeStyle = color;
      ctx.lineWidth = brushSize * 2.6;
      ctx.globalAlpha = 0.28;
    } else {
      ctx.strokeStyle = color;
      ctx.lineWidth = brushSize;
      ctx.globalAlpha = 1;
    }
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
    ctx.lineTo(pt.x + 0.1, pt.y + 0.1);
    ctx.stroke();
    ctx.restore();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || !lastPosRef.current) return;
    const pt = getPoint(e);
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx) return;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (tool === 'eraser') {
      ctx.strokeStyle = '#FFFDF9';
      ctx.lineWidth = brushSize * 2.5;
      ctx.globalAlpha = 1;
    } else if (tool === 'highlighter') {
      ctx.strokeStyle = color;
      ctx.lineWidth = brushSize * 2.6;
      ctx.globalAlpha = 0.28;
    } else {
      ctx.strokeStyle = color;
      ctx.lineWidth = brushSize;
      ctx.globalAlpha = 1;
    }
    ctx.beginPath();
    ctx.moveTo(lastPosRef.current.x, lastPosRef.current.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
    ctx.restore();

    lastPosRef.current = pt;
  };

  const handlePointerUp = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    lastPosRef.current = null;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const snap = canvas.toDataURL('image/png');
    setHistory((prev) => [...prev.slice(-19), snap]);
  };

  const handleUndo = () => {
    if (history.length <= 1) return;
    const nextHistory = history.slice(0, -1);
    const previousSnap = nextHistory[nextHistory.length - 1];
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const img = new Image();
    img.onload = () => {
      ctx.fillStyle = '#FFFDF9';
      ctx.fillRect(0, 0, 360, 280);
      ctx.drawImage(img, 0, 0, 360, 280);
      setHistory(nextHistory);
    };
    img.src = previousSnap;
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    ctx.fillStyle = '#FFFDF9';
    ctx.fillRect(0, 0, 360, 280);
    setHistory((prev) => [...prev.slice(-19), canvas.toDataURL('image/png')]);
  };

  const handleSave = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    onSave(canvas.toDataURL('image/png'));
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="手绘涂鸦板"
    >
      <div
        className="animate-pop-in w-full max-w-[392px] rounded-[28px] border-2 p-4 shadow-2xl"
        style={{
          backgroundColor: 'var(--mm-surface)',
          borderColor: 'var(--mm-border)',
        }}
      >
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h3 className="text-base font-extrabold text-[var(--mm-ink)]">
              🎨 团子手绘涂鸦板
            </h3>
            <p className="text-xs text-[var(--mm-ink-muted)]">
              随手画只小猫咪或可爱的简笔画贴进备忘录
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭涂鸦板"
            className="mochi-btn flex h-8 w-8 items-center justify-center rounded-full bg-[var(--mm-surface-soft)] text-[var(--mm-ink)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Canvas area */}
        <div className="mb-3 overflow-hidden rounded-2xl border-2 border-dashed border-[var(--mm-border)] bg-[#FFFDF9] shadow-inner">
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="block h-[240px] w-full cursor-crosshair touch-none"
          />
        </div>

        {/* Tool buttons */}
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setTool('pen')}
              className={`mochi-btn flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-bold ${
                tool === 'pen'
                  ? 'bg-[var(--mm-accent)] text-[var(--mm-accent-text)]'
                  : 'bg-[var(--mm-surface-soft)] text-[var(--mm-ink)]'
              }`}
            >
              <PenTool className="h-3.5 w-3.5" />
              画笔
            </button>
            <button
              type="button"
              onClick={() => setTool('highlighter')}
              className={`mochi-btn flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-bold ${
                tool === 'highlighter'
                  ? 'bg-[var(--mm-accent)] text-[var(--mm-accent-text)]'
                  : 'bg-[var(--mm-surface-soft)] text-[var(--mm-ink)]'
              }`}
            >
              <Highlighter className="h-3.5 w-3.5" />
              荧光
            </button>
            <button
              type="button"
              onClick={() => setTool('eraser')}
              className={`mochi-btn flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-bold ${
                tool === 'eraser'
                  ? 'bg-[var(--mm-accent)] text-[var(--mm-accent-text)]'
                  : 'bg-[var(--mm-surface-soft)] text-[var(--mm-ink)]'
              }`}
            >
              <Eraser className="h-3.5 w-3.5" />
              橡皮
            </button>
          </div>

          <div className="flex items-center gap-1">
            {BRUSH_SIZES.map((b) => (
              <button
                key={b.label}
                type="button"
                onClick={() => setBrushSize(b.size)}
                className={`mochi-btn h-7 w-7 rounded-full text-[11px] font-bold ${
                  brushSize === b.size
                    ? 'bg-[var(--mm-accent-soft)] text-[var(--mm-accent-dark)] ring-2 ring-[var(--mm-accent)]'
                    : 'bg-[var(--mm-surface-soft)] text-[var(--mm-ink-muted)]'
                }`}
              >
                {b.label}
              </button>
            ))}
          </div>
        </div>

        {/* Color Swatches */}
        <div className="mb-4 flex items-center justify-between gap-1.5">
          {PEN_COLORS.map((c) => (
            <button
              key={c.hex}
              type="button"
              onClick={() => {
                setColor(c.hex);
                if (tool === 'eraser') setTool('pen');
              }}
              title={c.name}
              aria-label={c.name}
              className={`mochi-btn h-7 w-7 rounded-full border-2 transition-transform ${
                color === c.hex && tool !== 'eraser'
                  ? 'scale-115 border-[var(--mm-ink)] shadow-sm'
                  : 'border-white'
              }`}
              style={{ backgroundColor: c.hex }}
            />
          ))}
        </div>

        {/* Footer actions */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={handleUndo}
              disabled={history.length <= 1}
              className="mochi-btn flex items-center gap-1 rounded-full bg-[var(--mm-surface-soft)] px-3 py-2 text-xs font-bold text-[var(--mm-ink)] disabled:opacity-40"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              撤销
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="mochi-btn flex items-center gap-1 rounded-full bg-[var(--mm-surface-soft)] px-3 py-2 text-xs font-bold text-[var(--mm-ink)]"
            >
              <Trash2 className="h-3.5 w-3.5" />
              清空
            </button>
          </div>
          <button
            type="button"
            onClick={handleSave}
            className="mochi-btn flex items-center gap-1.5 rounded-full bg-[var(--mm-accent)] px-5 py-2 text-sm font-extrabold text-[var(--mm-accent-text)] shadow-sm"
          >
            <Check className="h-4 w-4" />
            贴到备忘录
          </button>
        </div>
      </div>
    </div>
  );
};
