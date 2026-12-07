'use client';

import React from 'react';
import type { SceneState } from '@/types/auditorium';
import { Armchair, LogOut, ScanEye } from 'lucide-react';

interface AuditoriumHUDProps {
  sceneState: SceneState;
  onExit: () => void;
  onToggleOverview: () => void;
}

export const AuditoriumHUD: React.FC<AuditoriumHUDProps> = ({ sceneState, onExit, onToggleOverview }) => {
  const isOverview = sceneState === 'OVERVIEW' || sceneState === 'TO_OVERVIEW';
  const isMoving = sceneState === 'TO_OVERVIEW' || sceneState === 'TO_SEAT';
  const isInHall = sceneState === 'SEATED' || sceneState === 'OVERVIEW' || isMoving;

  return (
    <div className="pointer-events-none absolute inset-0 z-30 select-none">

      {/* -------------------------------------------------------------
        EXIT TO LOBBY — TOP LEFT CORNER
    ------------------------------------------------------------- */}
      {(sceneState === 'SEATED' || sceneState === 'OVERVIEW') && (
          <div className="pointer-events-auto absolute top-2 left-2">
            <button
              onClick={onExit}
              className="px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl
                     bg-slate-900/85 hover:bg-rose-950/70
                     backdrop-blur-md
                     border border-slate-700/70 hover:border-rose-700/60
                     text-slate-300 hover:text-rose-300
                     text-xs sm:text-sm font-medium
                     flex items-center gap-2
                     shadow-xl transition-all"
            >
              <LogOut className="w-4 h-4" />
              <span>Exit to Lobby</span>
            </button>
          </div>
        )}




      {isInHall && (
        <button
          type="button"
          onClick={onToggleOverview}
          disabled={isMoving}
          aria-pressed={isOverview}
          className="pointer-events-auto absolute left-1/2 -translate-x-1/2
                     bottom-[calc(1rem+env(safe-area-inset-bottom))]
                     flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full px-5 py-3
                     border border-slate-600/70 bg-slate-900/85 backdrop-blur-md
                     text-sm font-medium text-slate-100 shadow-xl
                     hover:border-sky-400/70 hover:bg-slate-800/95
                     focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400
                     disabled:cursor-wait disabled:opacity-60 transition-colors"
        >
          {isOverview ? <Armchair className="h-4 w-4" aria-hidden="true" /> : <ScanEye className="h-4 w-4" aria-hidden="true" />}
          <span>{isOverview ? 'Back to seat' : 'Hall overview'}</span>
        </button>
      )}

      {/* -------------------------------------------------------------
          ENTERING CINEMATIC TRANSITION BANNER
      ------------------------------------------------------------- */}
      {sceneState === 'ENTERING' && (
        <div className="my-auto mx-auto bg-slate-950/85 backdrop-blur-xl border border-sky-500/40 rounded-2xl px-6 py-4 shadow-2xl flex items-center gap-4 animate-in fade-in duration-300">
          <div className="w-5 h-5 border-2 border-sky-400 border-t-transparent rounded-full animate-spin" />
          <div>
            <div className="text-sm font-bold text-white">Opening Gates & Taking Your Seat...</div>
            <div className="text-xs text-sky-400">Moving through center aisle</div>
          </div>
        </div>
      )}

    </div>
  );
};
