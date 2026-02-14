'use client';

interface SwipeButtonsProps {
  onSwipe: (direction: 'left' | 'right' | 'up') => void;
  onUndo: () => void;
  disabled?: boolean;
}

export function SwipeButtons({ onSwipe, onUndo, disabled }: SwipeButtonsProps) {
  return (
    <div className="flex items-center justify-center gap-4 py-4">
      <button
        onClick={onUndo}
        disabled={disabled}
        className="w-12 h-12 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-yellow-400 hover:bg-zinc-700 disabled:opacity-40 transition-all"
        aria-label="Undo"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a5 5 0 015 5v2M3 10l4-4M3 10l4 4" />
        </svg>
      </button>

      <button
        onClick={() => onSwipe('left')}
        disabled={disabled}
        className="w-16 h-16 rounded-full bg-zinc-800 border-2 border-red-500 flex items-center justify-center text-red-500 hover:bg-red-500/10 disabled:opacity-40 transition-all"
        aria-label="Skip"
      >
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>

      <button
        onClick={() => onSwipe('up')}
        disabled={disabled}
        className="w-14 h-14 rounded-full bg-zinc-800 border-2 border-blue-500 flex items-center justify-center text-blue-500 hover:bg-blue-500/10 disabled:opacity-40 transition-all"
        aria-label="Super Like"
      >
        <svg className="w-7 h-7" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
        </svg>
      </button>

      <button
        onClick={() => onSwipe('right')}
        disabled={disabled}
        className="w-16 h-16 rounded-full bg-zinc-800 border-2 border-green-500 flex items-center justify-center text-green-500 hover:bg-green-500/10 disabled:opacity-40 transition-all"
        aria-label="Like"
      >
        <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
        </svg>
      </button>
    </div>
  );
}
