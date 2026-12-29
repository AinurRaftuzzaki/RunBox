import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { clampSplitRatio } from '../utils/language';

interface SplitPaneProps {
  left: ReactNode;
  right: ReactNode;
  ratio: number;
  onRatioChange: (ratio: number) => void;
}

export function SplitPane({
  left,
  right,
  ratio,
  onRatioChange,
}: SplitPaneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const updateRatioFromClientX = useCallback(
    (clientX: number) => {
      const container = containerRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0) return;
      const nextRatio = ((clientX - rect.left) / rect.width) * 100;
      onRatioChange(clampSplitRatio(nextRatio));
    },
    [onRatioChange]
  );

  useEffect(() => {
    if (!isDragging) return;

    const handlePointerMove = (e: PointerEvent) => {
      updateRatioFromClientX(e.clientX);
    };

    const handlePointerUp = () => {
      setIsDragging(false);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [isDragging, updateRatioFromClientX]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      onRatioChange(clampSplitRatio(ratio - 2));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      onRatioChange(clampSplitRatio(ratio + 2));
    } else if (e.key === 'Home') {
      e.preventDefault();
      onRatioChange(50);
    }
  };

  return (
    <div
      ref={containerRef}
      className="flex min-h-0 flex-1 flex-col md:flex-row"
    >
      <div
        style={{ '--split-size': `${ratio}%` } as React.CSSProperties}
        className="flex h-1/2 min-h-0 w-full flex-col md:h-full md:w-[var(--split-size)]"
      >
        {left}
      </div>

      <div
        role="separator"
        aria-orientation="vertical"
        aria-label="Ubah ukuran panel editor dan output"
        aria-valuemin={20}
        aria-valuemax={80}
        aria-valuenow={Math.round(ratio)}
        tabIndex={0}
        onPointerDown={() => setIsDragging(true)}
        onKeyDown={handleKeyDown}
        className={`hidden w-1.5 shrink-0 cursor-col-resize items-center justify-center bg-slate-200 transition-colors hover:bg-indigo-500 focus-visible:bg-indigo-500 focus-visible:outline-none md:flex dark:bg-slate-800 dark:hover:bg-indigo-500 ${
          isDragging ? 'bg-indigo-500 dark:bg-indigo-500' : ''
        }`}
      >
        <div className="h-8 w-0.5 rounded-full bg-slate-400/70 dark:bg-slate-600" />
      </div>

      <div className="flex h-1/2 min-h-0 flex-1 flex-col border-t border-slate-200 md:h-full md:border-t-0 dark:border-slate-800">
        {right}
      </div>

      {/* Overlay during drag so Monaco/iframes don't swallow pointer events */}
      {isDragging && (
        <div className="fixed inset-0 z-50 cursor-col-resize select-none" />
      )}
    </div>
  );
}
