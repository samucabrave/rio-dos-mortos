import React, { useState } from 'react';
import { STAGE_LOCALE, UI_STRINGS } from '../game/i18n';
import type { Language } from '../game/settings';
import { getNextStageId, getStageMeta } from '../game/stages';
import type { GamePhase, RunSummary, StageId } from '../game/types';

interface StatusModalProps {
  phase: Extract<GamePhase, 'paused' | 'victory' | 'gameover'>;
  summary: RunSummary | null;
  currentScore: number;
  currentStageId: StageId;
  currentStageName: string;
  currentSectorName: string;
  activeSlotName: string;
  hasCheckpoint: boolean;
  language: Language;
  onResume: () => void;
  onManualSave: () => boolean;
  onOpenTrophies: () => void;
  onOpenSettings: () => void;
  onRestart: (fromCheckpoint: boolean) => void;
  onNextStage: (nextStageId: StageId) => void;
  onOpenMap: () => void;
  onReturnTitle: () => void;
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export const StatusModal: React.FC<StatusModalProps> = ({
  phase,
  summary,
  currentScore,
  currentStageId,
  currentStageName,
  currentSectorName,
  activeSlotName,
  hasCheckpoint,
  language,
  onResume,
  onManualSave,
  onOpenTrophies,
  onOpenSettings,
  onRestart,
  onNextStage,
  onOpenMap,
  onReturnTitle,
}) => {
  const [savedNotice, setSavedNotice] = useState(false);

  const t = UI_STRINGS[language];
  const isPaused = phase === 'paused';
  const isVictory = phase === 'victory';
  const activeStageId = summary?.stageId ?? currentStageId;
  const stageLocale = STAGE_LOCALE[language][activeStageId];
  const nextStageId = getNextStageId(activeStageId);
  const nextStageMeta = nextStageId ? getStageMeta(nextStageId) : null;
  const nextStageLocale = nextStageId ? STAGE_LOCALE[language][nextStageId] : null;

  const heading = isPaused
    ? t.pausedTitle
    : isVictory
      ? summary?.stageId === 'df'
        ? t.bossDefeatedTitle
        : `${stageLocale?.name ?? currentStageName} ${t.stageLiberatedSuffix}`
      : t.gameOverTitle;

  const accentColor = isVictory
    ? 'text-[#4ADE80]'
    : isPaused
      ? 'text-[#FACC15]'
      : 'text-[#F87171]';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="status-modal-title"
      className="fixed inset-0 z-30 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(12, 10, 18, 0.74)' }}
    >
      <div className="animate-modal-pop w-full max-w-md rounded-xl border-[3px] border-[#141118] bg-[#1A1A26] p-6 text-[#FFF8E7] shadow-[0_8px_0_#141118]">
        <div className="mb-4 flex h-1.5 w-full overflow-hidden rounded-xs border border-[#141118]">
          <div className="w-1/3 bg-[#15803D]" />
          <div className="w-1/3 bg-[#FACC15]" />
          <div className="w-1/3 bg-[#1D4ED8]" />
        </div>

        <h2
          id="status-modal-title"
          className={`font-display text-4xl md:text-5xl font-black tracking-wide uppercase leading-none ${accentColor}`}
        >
          {heading}
        </h2>

        {isPaused ? (
          <div className="mt-4 space-y-2 text-sm text-[#D6D3CE]">
            <p>
              {t.stateLabel}: <strong className="text-[#FACC15]">{stageLocale?.name ?? currentStageName}</strong> ·{' '}
              <span className="text-[#FFF8E7]">{currentSectorName}</span>
            </p>
            <p>
              {t.currentScoreLabel}:{' '}
              <strong className="font-mono-num text-[#FACC15]">{currentScore}</strong> ·{' '}
              <span className="text-[#94A3B8]">{activeSlotName}</span>
            </p>
            {savedNotice && (
              <p className="rounded-md border border-[#15803D] bg-[#15803D]/20 px-3 py-1.5 text-xs font-bold text-[#4ADE80]">
                ✓ {t.checkpointSavedMsg}
              </p>
            )}
          </div>
        ) : (
          summary && (
            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-lg border-2 border-[#141118] bg-[#13131D] p-3">
                <div className="text-xs font-semibold text-[#A8A4B4]">{t.scoreLabel}</div>
                <div className="mt-0.5 font-mono-num text-2xl font-bold text-[#FACC15]">
                  {summary.score}
                </div>
                <div className="mt-0.5 font-mono-num text-xs text-[#94A3B8]">
                  {t.bestShort} {summary.bestScore}
                </div>
              </div>

              <div className="rounded-lg border-2 border-[#141118] bg-[#13131D] p-3">
                <div className="text-xs font-semibold text-[#A8A4B4]">{t.doorsAndRelic}</div>
                <div className="mt-0.5 flex items-baseline gap-2.5">
                  <span className="font-mono-num text-2xl font-bold text-[#38BDF8]">
                    {summary.doorsOpened}/{summary.totalDoors}
                  </span>
                  <span className="font-mono-num text-sm font-bold text-[#34D399]">
                    ◆ {summary.collectiblesFound}/{summary.totalCollectibles}
                  </span>
                </div>
                <div className="mt-0.5 truncate text-xs text-[#FACC15]">
                  {summary.relicCollected
                    ? `★ ${stageLocale?.relicName ?? summary.relicName}`
                    : t.relicNotCollected}
                </div>
              </div>

              <div className="rounded-lg border-2 border-[#141118] bg-[#13131D] p-3">
                <div className="text-xs font-semibold text-[#A8A4B4]">{t.zombiesDefeated}</div>
                <div className="mt-0.5 font-mono-num text-lg font-bold text-[#4ADE80]">
                  {summary.kills}
                </div>
                <div className="text-xs text-[#94A3B8]">
                  {t.maxCombo} {summary.maxCombo}x
                </div>
              </div>

              <div className="rounded-lg border-2 border-[#141118] bg-[#13131D] p-3">
                <div className="text-xs font-semibold text-[#A8A4B4]">
                  {isVictory ? t.timeLabel : `${t.zoneWord} ${summary.sectorReached}/${summary.totalSectors}`}
                </div>
                <div className="mt-0.5 font-mono-num text-lg font-bold text-[#FFF8E7]">
                  {formatDuration(summary.elapsedSeconds)}
                </div>
                <div className="truncate text-xs text-[#94A3B8]">
                  {isVictory ? `${t.savedInSlot} ${activeSlotName}` : summary.sectorName}
                </div>
              </div>
            </div>
          )
        )}

        <div className="mt-6 flex flex-col gap-2.5">
          {isPaused ? (
            <>
              <button
                type="button"
                onClick={onResume}
                className="w-full rounded-lg border-2 border-[#141118] bg-[#15803D] px-5 py-3 font-display text-2xl font-black tracking-wider text-[#FFF8E7] uppercase shadow-[0_4px_0_#141118] transition-transform duration-150 hover:-translate-y-0.5 hover:bg-[#16A34A] cursor-pointer"
              >
                {t.resumeBtn}
              </button>
              <button
                type="button"
                onClick={() => {
                  if (onManualSave()) setSavedNotice(true);
                }}
                className="w-full rounded-lg border-2 border-[#141118] bg-[#EAB308] px-5 py-2.5 font-display text-xl font-black tracking-wider text-[#141118] uppercase shadow-[0_3px_0_#141118] transition-transform duration-150 hover:-translate-y-0.5 cursor-pointer"
              >
                {t.saveGameBtn} ({activeSlotName})
              </button>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={onOpenTrophies}
                  className="rounded-lg border-2 border-[#141118] bg-[#24283A] px-3 py-2.5 text-sm font-extrabold text-[#FACC15] uppercase shadow-[0_3px_0_#141118] hover:bg-[#31364F] cursor-pointer"
                >
                  🏆 {t.trophiesBtn}
                </button>
                <button
                  type="button"
                  onClick={onOpenSettings}
                  className="rounded-lg border-2 border-[#141118] bg-[#24283A] px-3 py-2.5 text-sm font-extrabold text-[#FEF08A] uppercase shadow-[0_3px_0_#141118] hover:bg-[#31364F] cursor-pointer"
                >
                  ⚙ {t.settings}
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={onOpenMap}
                  className="rounded-lg border-2 border-[#141118] bg-[#292838] px-4 py-2.5 text-sm font-bold text-[#FEF08A] shadow-[0_3px_0_#141118] hover:bg-[#35344A] cursor-pointer"
                >
                  {t.brazilMapBtn}
                </button>
                <button
                  type="button"
                  onClick={() => onRestart(false)}
                  className="rounded-lg border-2 border-[#141118] bg-[#292838] px-4 py-2.5 text-sm font-bold text-[#FFF8E7] shadow-[0_3px_0_#141118] hover:bg-[#35344A] cursor-pointer"
                >
                  {t.restartStageBtn}
                </button>
              </div>
              <button
                type="button"
                onClick={onReturnTitle}
                className="w-full rounded-lg border-2 border-[#141118] bg-[#1E1E2B] px-4 py-2 text-xs font-bold text-[#94A3B8] hover:text-[#FFF8E7] cursor-pointer"
              >
                {t.mainMenuBtn}
              </button>
            </>
          ) : isVictory ? (
            <>
              {nextStageMeta && (
                <>
                  <p className="text-center text-xs font-bold text-[#4ADE80]">
                    {t.newDestinationUnlocked} {nextStageLocale?.name ?? nextStageMeta.name} ({nextStageMeta.code})!
                  </p>
                  <button
                    type="button"
                    onClick={() => onNextStage(nextStageMeta.id)}
                    className="w-full rounded-lg border-2 border-[#141118] bg-[#15803D] px-5 py-3 font-display text-2xl font-black tracking-wider text-[#FFF8E7] uppercase shadow-[0_4px_0_#141118] hover:bg-[#16A34A] cursor-pointer"
                  >
                    {t.advanceTo} {nextStageLocale?.name ?? nextStageMeta.name} →
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={onOpenMap}
                className="w-full rounded-lg border-2 border-[#141118] bg-[#EAB308] px-5 py-2.5 font-display text-2xl font-black tracking-wider text-[#141118] uppercase shadow-[0_4px_0_#141118] cursor-pointer"
              >
                {t.brazilMapBtn}
              </button>
              <button
                type="button"
                onClick={() => onRestart(false)}
                className="w-full rounded-lg border-2 border-[#141118] bg-[#292838] px-4 py-2.5 text-sm font-bold text-[#FFF8E7] shadow-[0_3px_0_#141118] hover:bg-[#35344A] cursor-pointer"
              >
                {t.playAgainBtn}
              </button>
            </>
          ) : (
            <>
              {(summary?.hasCheckpoint || hasCheckpoint) && (
                <button
                  type="button"
                  onClick={() => onRestart(true)}
                  className="w-full rounded-lg border-2 border-[#141118] bg-[#EAB308] px-5 py-3 font-display text-2xl font-black tracking-wider text-[#141118] uppercase shadow-[0_4px_0_#141118] cursor-pointer"
                >
                  {t.loadCheckpointBtn}
                </button>
              )}
              <button
                type="button"
                data-start="true"
                onClick={() => onRestart(false)}
                className="w-full rounded-lg border-2 border-[#141118] bg-[#15803D] px-5 py-3 font-display text-2xl font-black tracking-wider text-[#FFF8E7] uppercase shadow-[0_4px_0_#141118] hover:bg-[#16A34A] cursor-pointer"
              >
                {t.restartStageBtn}
              </button>
              <button
                type="button"
                onClick={onOpenMap}
                className="w-full rounded-lg border-2 border-[#141118] bg-[#292838] px-4 py-2.5 text-sm font-bold text-[#FEF08A] shadow-[0_3px_0_#141118] hover:bg-[#35344A] cursor-pointer"
              >
                {t.brazilMapBtn}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
