import React from 'react';
import { getControlHintLine, UI_STRINGS } from '../game/i18n';
import type { ControlMode, Language } from '../game/settings';
import { STAGES } from '../game/stages';
import type { CheckpointSnapshot } from '../game/types';

interface TitleScreenProps {
  bestScore: number;
  muted: boolean;
  activeSlotName: string;
  checkpoint: CheckpointSnapshot | null;
  trophiesUnlocked: number;
  totalTrophies: number;
  language: Language;
  controlMode: ControlMode;
  onOpenMap: () => void;
  onOpenTrophies: () => void;
  onOpenSettings: () => void;
  onContinueCheckpoint: () => void;
  onToggleMute: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  bestScore,
  muted,
  activeSlotName,
  checkpoint,
  trophiesUnlocked,
  totalTrophies,
  language,
  controlMode,
  onOpenMap,
  onOpenTrophies,
  onOpenSettings,
  onContinueCheckpoint,
  onToggleMute,
}) => {
  const t = UI_STRINGS[language];
  const cpStage = checkpoint ? STAGES.find((s) => s.id === checkpoint.stageId) : null;

  return (
    <div className="fixed inset-0 z-20 pointer-events-none flex flex-col justify-between p-6 md:p-10">
      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 62% 58% at 24% 26%, rgba(16, 20, 32, 0.66) 0%, rgba(16, 20, 32, 0.24) 60%, rgba(16, 20, 32, 0) 100%)',
        }}
      />

      {/* Top Row: Trophies + Settings + Mute toggle */}
      <div className="relative z-10 flex items-start justify-end gap-2">
        <button
          type="button"
          onClick={(e) => {
            e.currentTarget.blur();
            onOpenTrophies();
          }}
          aria-label={t.trophiesAria}
          className="pointer-events-auto inline-flex h-11 items-center gap-2 rounded-lg border-2 border-[#141118] bg-[#191A24]/92 px-3.5 text-xs font-extrabold tracking-wider text-[#FACC15] uppercase shadow-[0_3px_0_#141118] transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FACC15] cursor-pointer"
        >
          <span aria-hidden="true">🏆</span>
          <span>{t.trophiesBtn}</span>
          <span className="font-mono-num text-[11px] text-[#4ADE80]">
            {trophiesUnlocked}/{totalTrophies}
          </span>
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.currentTarget.blur();
            onOpenSettings();
          }}
          aria-label={t.settingsAria}
          className="pointer-events-auto inline-flex h-11 items-center gap-2 rounded-lg border-2 border-[#141118] bg-[#191A24]/92 px-3.5 text-xs font-extrabold tracking-wider text-[#FEF08A] uppercase shadow-[0_3px_0_#141118] transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FACC15] cursor-pointer"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.01a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
          </svg>
          <span>{t.settings}</span>
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.currentTarget.blur();
            onToggleMute();
          }}
          aria-label={muted ? t.unmuteLabel : t.muteLabel}
          title={muted ? `${t.unmuteLabel} (M)` : `${t.muteLabel} (M)`}
          className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-lg border-2 border-[#141118] bg-[#191A24]/90 text-[#FFF8E7] shadow-[0_3px_0_#141118] transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FACC15] cursor-pointer"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M11 5L6 9H2v6h4l5 4V5z" fill="currentColor" fillOpacity="0.2" />
            {muted ? (
              <>
                <line x1="22" y1="9" x2="16" y2="15" />
                <line x1="16" y1="9" x2="22" y2="15" />
              </>
            ) : (
              <>
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
              </>
            )}
          </svg>
        </button>
      </div>

      {/* Main Focal Lockup */}
      <div className="relative z-10 my-auto max-w-xl pl-1 md:pl-4 -mt-10 md:-mt-14">
        <svg
          viewBox="0 0 500 198"
          className="w-full max-w-[495px] h-auto overflow-visible"
          role="img"
          aria-label="Rio dos Mortos"
        >
          <polygon
            points="40,12 100,12 116,30 100,48 40,48 24,30"
            fill="#15803D"
            stroke="#141118"
            strokeWidth="4"
          />
          <polygon points="70,17 100,30 70,43 40,30" fill="#FACC15" stroke="#141118" strokeWidth="2.5" />
          <circle cx="70" cy="30" r="8" fill="#1D4ED8" stroke="#141118" strokeWidth="2" />
          <path d="M63,29 Q70,26 77,31" fill="none" stroke="#FFF8E7" strokeWidth="2" />

          <g transform="translate(128, 14)">
            <rect x="0" y="11" width="186" height="6" rx="2" fill="#FACC15" stroke="#141118" strokeWidth="2" />
            <rect x="0" y="21" width="126" height="5" rx="2" fill="#22C55E" stroke="#141118" strokeWidth="2" />
          </g>

          <text
            x="22"
            y="122"
            fontFamily="'Big Shoulders Display', Impact, sans-serif"
            fontWeight="900"
            fontSize="96"
            letterSpacing="2"
            fill="#141118"
            transform="translate(5, 6)"
          >
            RIO DOS
          </text>
          <text
            x="22"
            y="122"
            fontFamily="'Big Shoulders Display', Impact, sans-serif"
            fontWeight="900"
            fontSize="96"
            letterSpacing="2"
            fill="#FACC15"
            stroke="#141118"
            strokeWidth="7"
            paintOrder="stroke fill"
          >
            RIO DOS
          </text>

          <text
            x="24"
            y="188"
            fontFamily="'Big Shoulders Display', Impact, sans-serif"
            fontWeight="900"
            fontSize="88"
            letterSpacing="3"
            fill="#141118"
            transform="translate(5, 6)"
          >
            MORTOS
          </text>
          <text
            x="24"
            y="188"
            fontFamily="'Big Shoulders Display', Impact, sans-serif"
            fontWeight="900"
            fontSize="88"
            letterSpacing="3"
            fill="#FFF8E7"
            stroke="#141118"
            strokeWidth="7"
            paintOrder="stroke fill"
          >
            MORTOS
          </text>
        </svg>

        <p className="mt-1 pl-4 font-display text-lg md:text-xl font-bold tracking-widest text-[#FEF08A] uppercase hud-stroke-sm">
          {t.titleSubtitle}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-3 pl-3">
          <button
            type="button"
            data-start="true"
            onClick={(e) => {
              e.currentTarget.blur();
              onOpenMap();
            }}
            className="pointer-events-auto inline-flex items-center gap-3 rounded-lg border-[3px] border-[#141118] bg-[#15803D] px-7 py-3.5 font-display text-3xl font-black tracking-wider text-[#FFF8E7] uppercase shadow-[0_5px_0_#141118] transition-transform duration-150 hover:-translate-y-0.5 hover:bg-[#16A34A] active:translate-y-1 active:shadow-[0_2px_0_#141118] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FACC15] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <svg viewBox="0 0 24 24" className="h-6 w-6 fill-[#FACC15]" aria-hidden="true">
              <polygon points="6,4 20,12 6,20" stroke="#141118" strokeWidth="2" strokeLinejoin="round" />
            </svg>
            {t.mapAndSaves}
          </button>

          {cpStage && (
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onContinueCheckpoint();
              }}
              className="pointer-events-auto inline-flex items-center gap-2 rounded-lg border-[3px] border-[#141118] bg-[#EAB308] px-5 py-3.5 font-display text-2xl font-black tracking-wider text-[#141118] uppercase shadow-[0_5px_0_#141118] transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-1 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.continueBtn} ({cpStage.code})
            </button>
          )}

          {bestScore > 0 && (
            <div className="font-mono-num text-sm font-bold text-[#FEF08A] hud-stroke-sm">
              {activeSlotName} · {t.totalLabel}: {bestScore}
            </div>
          )}
        </div>
      </div>

      {/* Bottom single flat control-hint line */}
      <div className="relative z-10 flex justify-center pb-1">
        <p className="text-center text-xs md:text-sm font-semibold tracking-wider text-[#FFF8E7] hud-stroke-sm">
          {getControlHintLine(language, controlMode)}
        </p>
      </div>
    </div>
  );
};
