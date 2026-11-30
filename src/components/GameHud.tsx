import React, { useEffect, useState } from 'react';
import { getControlBadges, STAGE_LOCALE, UI_STRINGS } from '../game/i18n';
import type { ControlMode, Language } from '../game/settings';
import type { HudSnapshot } from '../game/types';

interface GameHudProps {
  hud: HudSnapshot;
  activeSlotName: string;
  language: Language;
  controlMode: ControlMode;
  onToggleMute: () => void;
  onPause: () => void;
  onOpenMap: () => void;
  onOpenSettings: () => void;
  onRestart: () => void;
  onVirtualAction: (action: string, active: boolean) => void;
}

export const GameHud: React.FC<GameHudProps> = ({
  hud,
  activeSlotName,
  language,
  controlMode,
  onToggleMute,
  onPause,
  onOpenMap,
  onOpenSettings,
  onRestart,
  onVirtualAction,
}) => {
  const [ghostHp, setGhostHp] = useState(hud.hp);
  const t = UI_STRINGS[language];
  const badges = getControlBadges(language, controlMode);
  const stageLocale = STAGE_LOCALE[language][hud.stageId];
  const localizedSectorName =
    stageLocale?.sectors[Math.max(0, Math.min(3, hud.sectorIndex - 1))] ?? hud.sectorName;

  useEffect(() => {
    if (hud.hp >= ghostHp) {
      setGhostHp(hud.hp);
      return;
    }
    const timer = window.setTimeout(() => {
      setGhostHp(hud.hp);
    }, 340);
    return () => window.clearTimeout(timer);
  }, [hud.hp, ghostHp]);

  const hpPct = Math.max(0, Math.min(100, (hud.hp / Math.max(1, hud.maxHp)) * 100));
  const ghostPct = Math.max(hpPct, Math.min(100, (ghostHp / Math.max(1, hud.maxHp)) * 100));
  const isLowHp = hud.hp <= 30;
  const bossPct =
    hud.bossMaxHp > 0 ? Math.max(0, Math.min(100, (hud.bossHp / hud.bossMaxHp) * 100)) : 0;

  return (
    <div className="fixed inset-0 z-10 pointer-events-none flex flex-col justify-between p-3 md:p-5">
      {/* Top Perimeter Row */}
      <div className="flex items-start justify-between gap-4">
        {/* Top-Left Cluster: Marquin HP + Equipment + Puzzle Inventory */}
        <div className="flex flex-col gap-1.5 max-w-[330px]">
          <div className="flex items-center gap-2.5 rounded-lg border-2 border-[#141118] bg-[#16151E]/88 px-3 py-2 shadow-[0_3px_0_#141118]">
            <svg viewBox="0 0 24 24" className="h-7 w-7 shrink-0" aria-hidden="true">
              <path
                d="M12 21s-7-4.5-9-9.5C1.5 7.8 4.2 4 7.8 4c2 0 3.4 1.1 4.2 2.4C12.8 5.1 14.2 4 16.2 4 19.8 4 22.5 7.8 21 11.5 19 16.5 12 21 12 21z"
                fill={isLowHp ? '#EF4444' : '#22C55E'}
                stroke="#141118"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              <path d="M7.5 8.5c0-1.1.9-2 2-2" stroke="#FEF9C3" strokeWidth="2" strokeLinecap="round" />
            </svg>

            <div className="flex-1 min-w-[160px]">
              <div className="flex items-baseline justify-between mb-1">
                <span className="text-[11px] font-bold tracking-wider text-[#E2DAC8] uppercase">
                  Marquin · {activeSlotName}
                </span>
                <span
                  data-testid="hud-hp"
                  className={`font-mono-num text-sm font-bold ${
                    isLowHp ? 'text-[#FCA5A5]' : 'text-[#FFF8E7]'
                  }`}
                >
                  {hud.hp}/{hud.maxHp}
                </span>
              </div>
              <div className="relative h-3.5 w-full overflow-hidden rounded-sm border-2 border-[#141118] bg-[#262330]">
                <div
                  className="absolute inset-y-0 left-0 bg-[#FACC15] transition-all duration-300"
                  style={{ width: `${ghostPct}%` }}
                />
                <div
                  className={`absolute inset-y-0 left-0 transition-all duration-100 ${
                    isLowHp ? 'bg-[#EF4444]' : 'bg-[#22C55E]'
                  }`}
                  style={{ width: `${hpPct}%` }}
                />
              </div>
            </div>
          </div>

          {/* Weapon, Grenade, Roll & Puzzle Progress Row */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold">
            <div className="flex items-center gap-1.5 rounded-md border-2 border-[#141118] bg-[#16151E]/88 px-2.5 py-1 shadow-[0_2px_0_#141118]">
              <span className="text-[#CBD5E1]">{badges.shoot}</span>
              <span className="text-[#FFF8E7] whitespace-nowrap">
                {hud.weapon === 'heavy' ? t.weaponHeavy : t.weaponPistol}
              </span>
              <span className="font-mono-num text-[#FACC15]">
                {hud.weapon === 'heavy' ? hud.heavyAmmo : '∞'}
              </span>
            </div>

            <div className="flex items-center gap-1.5 rounded-md border-2 border-[#141118] bg-[#16151E]/88 px-2 py-1 shadow-[0_2px_0_#141118]">
              <span className="text-[#CBD5E1]">{badges.grenade}</span>
              <span className="font-mono-num text-[#FFF8E7]">{hud.grenades}</span>
            </div>

            <div className="flex items-center gap-1.5 rounded-md border-2 border-[#141118] bg-[#16151E]/88 px-2 py-1 shadow-[0_2px_0_#141118]">
              <span className="text-[#38BDF8]">{t.doorsWord}</span>
              <span className="font-mono-num text-[#FFF8E7]">
                {hud.doorsOpened}/{hud.totalDoors}
              </span>
            </div>

            <div
              className={`flex items-center gap-1 rounded-md border-2 border-[#141118] bg-[#16151E]/88 px-2 py-1 shadow-[0_2px_0_#141118] ${
                hud.collectiblesFound > 0 ? 'text-[#34D399]' : 'text-[#94A3B8]'
              }`}
              data-testid="hud-collectibles"
              title={t.collectiblesWord}
            >
              <span>◆</span>
              <span className="font-mono-num">
                {hud.collectiblesFound}/{hud.totalCollectibles}
              </span>
            </div>

            <div
              className={`flex items-center gap-1 rounded-md border-2 border-[#141118] bg-[#16151E]/88 px-2 py-1 shadow-[0_2px_0_#141118] ${
                hud.relicCollected ? 'text-[#FACC15]' : 'text-[#64748B]'
              }`}
              title={stageLocale?.relicName ?? hud.relicName}
            >
              <span>★</span>
              <span className="font-mono-num">{hud.relicCollected ? '1/1' : '0/1'}</span>
            </div>
          </div>
        </div>

        {/* Center Banner + Concise Active Puzzle Objective Cue */}
        <div className="hidden md:flex flex-col items-center gap-1 pt-0.5 max-w-md text-center">
          {hud.bannerText ? (
            <div className="font-display text-3xl font-black tracking-wider text-[#FACC15] uppercase hud-stroke">
              {hud.bannerText}
            </div>
          ) : (
            <div
              data-testid="hud-objective"
              className="rounded-md border-2 border-[#141118] bg-[#16151E]/80 px-3 py-1 text-xs font-bold tracking-wide text-[#FEF08A] shadow-[0_2px_0_#141118]"
            >
              {hud.objectiveHint}
            </div>
          )}
        </div>

        {/* Top-Right Cluster: State, Zone, Score & Utility Buttons */}
        <div className="flex items-start gap-2">
          <div className="flex flex-col items-end rounded-lg border-2 border-[#141118] bg-[#16151E]/88 px-3.5 py-2 shadow-[0_3px_0_#141118]">
            <div className="flex items-baseline gap-3">
              {hud.combo >= 2 && (
                <span className="font-display text-2xl font-black text-[#4ADE80] leading-none">
                  {hud.combo}x
                </span>
              )}
              <span
                data-testid="hud-score"
                className="font-mono-num text-2xl font-bold leading-none text-[#FACC15]"
              >
                {hud.score}
              </span>
            </div>
            <div className="mt-1 flex items-center gap-1.5 text-[11px] font-semibold text-[#E2DAC8] whitespace-nowrap">
              <span className="font-extrabold text-[#FACC15]">{hud.stageCode}</span>
              <span aria-hidden="true">·</span>
              <span>
                {t.zoneWord} {hud.sectorIndex}/{hud.totalSectors}: {localizedSectorName}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num text-[#FCA5A5]">
                {hud.sectorEnemiesLeft}{' '}
                {hud.sectorEnemiesLeft === 1 ? t.zombieSingle : t.zombiePlural}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenMap();
              }}
              aria-label={t.openMapAria}
              title={t.brazilMapBtn}
              className="pointer-events-auto flex h-10 px-2.5 items-center justify-center rounded-lg border-2 border-[#141118] bg-[#16151E]/90 text-xs font-extrabold text-[#FEF08A] uppercase shadow-[0_3px_0_#141118] transition-transform duration-150 hover:-translate-y-0.5 cursor-pointer"
            >
              {t.mapShort}
            </button>

            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenSettings();
              }}
              aria-label={t.settingsAria}
              title={t.settings}
              className="pointer-events-auto flex h-10 w-10 items-center justify-center rounded-lg border-2 border-[#141118] bg-[#16151E]/90 text-[#FEF08A] shadow-[0_3px_0_#141118] transition-transform duration-150 hover:-translate-y-0.5 cursor-pointer"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.01a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
              </svg>
            </button>

            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleMute();
              }}
              aria-label={hud.muted ? t.unmuteLabel : t.muteLabel}
              title="M"
              className="pointer-events-auto flex h-10 w-10 items-center justify-center rounded-lg border-2 border-[#141118] bg-[#16151E]/90 text-[#FFF8E7] shadow-[0_3px_0_#141118] transition-transform duration-150 hover:-translate-y-0.5 cursor-pointer"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M11 5L6 9H2v6h4l5 4V5z" />
                {hud.muted ? (
                  <>
                    <line x1="22" y1="9" x2="16" y2="15" />
                    <line x1="16" y1="9" x2="22" y2="15" />
                  </>
                ) : (
                  <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                )}
              </svg>
            </button>

            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onRestart();
              }}
              aria-label={t.restartAria}
              title="R"
              className="pointer-events-auto flex h-10 w-10 items-center justify-center rounded-lg border-2 border-[#141118] bg-[#16151E]/90 text-[#FFF8E7] shadow-[0_3px_0_#141118] transition-transform duration-150 hover:-translate-y-0.5 cursor-pointer"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                <path d="M3 3v5h5" />
              </svg>
            </button>

            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onPause();
              }}
              aria-label={t.pauseAria}
              title="Esc / Start"
              className="pointer-events-auto flex h-10 w-10 items-center justify-center rounded-lg border-2 border-[#141118] bg-[#16151E]/90 text-[#FFF8E7] shadow-[0_3px_0_#141118] transition-transform duration-150 hover:-translate-y-0.5 cursor-pointer"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
                <rect x="6" y="4" width="4" height="16" rx="1" />
                <rect x="14" y="4" width="4" height="16" rx="1" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Area: Boss HP Bar + Mobile Controls */}
      <div className="flex flex-col items-center gap-3">
        {hud.bossName && (
          <div className="w-full max-w-md rounded-lg border-2 border-[#141118] bg-[#16151E]/90 px-4 py-2 shadow-[0_3px_0_#141118]">
            <div className="flex items-baseline justify-between gap-2 mb-1">
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-display text-lg font-black tracking-wider text-[#FACC15] uppercase truncate">
                  {hud.bossName}
                </span>
                {hud.bossDancing && (
                  <span className="font-mono-num text-[11px] font-extrabold tracking-wide text-[#F472B6] uppercase whitespace-nowrap">
                    {t.bossRecTag}
                  </span>
                )}
              </div>
              <span className="font-mono-num text-xs font-bold text-[#FFF8E7] shrink-0">
                {hud.bossHp}/{hud.bossMaxHp}
              </span>
            </div>
            <div className="h-3.5 w-full overflow-hidden rounded-xs border-2 border-[#141118] bg-[#262330]">
              <div
                className={`h-full transition-all duration-100 ${
                  hud.bossDancing ? 'bg-[#EC4899]' : 'bg-[#EF4444]'
                }`}
                style={{ width: `${bossPct}%` }}
              />
            </div>
          </div>
        )}

        <div className="flex md:hidden w-full items-end justify-between px-1 pb-1">
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Mover para esquerda"
              onPointerDown={() => onVirtualAction('left', true)}
              onPointerUp={() => onVirtualAction('left', false)}
              onPointerLeave={() => onVirtualAction('left', false)}
              className="pointer-events-auto flex h-12 w-12 items-center justify-center rounded-lg border-2 border-[#141118] bg-[#16151E]/85 text-lg font-black text-[#FFF8E7]"
            >
              ◀
            </button>
            <button
              type="button"
              aria-label="Mover para direita"
              onPointerDown={() => onVirtualAction('right', true)}
              onPointerUp={() => onVirtualAction('right', false)}
              onPointerLeave={() => onVirtualAction('right', false)}
              className="pointer-events-auto flex h-12 w-12 items-center justify-center rounded-lg border-2 border-[#141118] bg-[#16151E]/85 text-lg font-black text-[#FFF8E7]"
            >
              ▶
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Rolar"
              onPointerDown={() => onVirtualAction('roll', true)}
              onPointerUp={() => onVirtualAction('roll', false)}
              className="pointer-events-auto flex h-11 px-3 items-center justify-center rounded-lg border-2 border-[#141118] bg-[#1D4ED8]/90 text-xs font-extrabold text-[#FFF8E7]"
            >
              {t.touchRoll}
            </button>
            <button
              type="button"
              aria-label={t.touchMelee}
              onPointerDown={() => onVirtualAction('melee', true)}
              onPointerUp={() => onVirtualAction('melee', false)}
              className="pointer-events-auto flex h-11 px-3 items-center justify-center rounded-lg border-2 border-[#141118] bg-[#15803D]/90 text-xs font-extrabold text-[#FFF8E7]"
            >
              {t.touchMelee}
            </button>
            <button
              type="button"
              aria-label={t.touchShoot}
              onPointerDown={() => onVirtualAction('shoot', true)}
              onPointerUp={() => onVirtualAction('shoot', false)}
              className="pointer-events-auto flex h-11 px-3 items-center justify-center rounded-lg border-2 border-[#141118] bg-[#EAB308]/95 text-xs font-extrabold text-[#141118]"
            >
              {t.touchShoot}
            </button>
            <button
              type="button"
              aria-label="Pular"
              onPointerDown={() => onVirtualAction('jump', true)}
              onPointerUp={() => onVirtualAction('jump', false)}
              className="pointer-events-auto flex h-12 w-12 items-center justify-center rounded-lg border-2 border-[#141118] bg-[#16151E]/85 text-base font-black text-[#FFF8E7]"
            >
              ▲
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
