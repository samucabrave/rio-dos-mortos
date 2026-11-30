import React, { useEffect, useState } from 'react';
import { getControlHintLine, STAGE_LOCALE, UI_STRINGS } from '../game/i18n';
import {
  countSlotCompletion,
  exportSaveSlotJson,
  getActiveSlot,
  getHighestUnlockedStageId,
  getNextLockedStageIndex,
  isStageUnlocked,
} from '../game/saveSystem';
import type { ControlMode, Language } from '../game/settings';
import { STAGES } from '../game/stages';
import { TOTAL_CAMPAIGN_COLLECTIBLES, TOTAL_COLLECTIBLES_PER_STAGE, TROPHIES } from '../game/trophies';
import type { SaveStore, StageId } from '../game/types';

interface BrazilMapScreenProps {
  saveStore: SaveStore;
  initialStageId?: StageId;
  language: Language;
  controlMode: ControlMode;
  onSelectStage: (stageId: StageId, useCheckpoint: boolean) => void;
  onSelectSlot: (slotId: string) => void;
  onResetSlot: (slotId: string) => void;
  onImportSlot: (slotId: string, jsonText: string) => boolean;
  onOpenTrophies: () => void;
  onOpenSettings: () => void;
  onBackTitle: () => void;
}

export const BrazilMapScreen: React.FC<BrazilMapScreenProps> = ({
  saveStore,
  initialStageId = 'rj',
  language,
  controlMode,
  onSelectStage,
  onSelectSlot,
  onResetSlot,
  onImportSlot,
  onOpenTrophies,
  onOpenSettings,
  onBackTitle,
}) => {
  const t = UI_STRINGS[language];
  const activeSlot = getActiveSlot(saveStore);
  const highestUnlocked = getHighestUnlockedStageId(activeSlot);

  const [selectedId, setSelectedId] = useState<StageId>(() =>
    isStageUnlocked(activeSlot, initialStageId) ? initialStageId : highestUnlocked
  );
  const [showSaveTools, setShowSaveTools] = useState(false);
  const [importText, setImportText] = useState('');
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);

  // If user switches Save Slots or resets a slot and selectedId is no longer unlocked, snap safely to unlocked frontier!
  useEffect(() => {
    if (!isStageUnlocked(activeSlot, selectedId)) {
      setSelectedId(getHighestUnlockedStageId(activeSlot));
    }
  }, [activeSlot, selectedId]);

  const totalStages = STAGES.length;
  const completion = countSlotCompletion(activeSlot);
  const unlockedStages = STAGES.filter((s) => isStageUnlocked(activeSlot, s.id));
  const nextLockedIdx = getNextLockedStageIndex(activeSlot);
  const nextLockedStage = nextLockedIdx !== null ? STAGES[nextLockedIdx] : null;
  const hiddenRemainingCount = totalStages - unlockedStages.length;

  const selectedStage =
    unlockedStages.find((s) => s.id === selectedId) ?? unlockedStages[0] ?? STAGES[0];
  const selectedLocale = STAGE_LOCALE[language][selectedStage.id];
  const stageRec = activeSlot.stages[selectedStage.id];
  const hasStageCheckpoint = activeSlot.checkpoint?.stageId === selectedStage.id;

  const handleCopyExport = async () => {
    const json = exportSaveSlotJson(activeSlot);
    try {
      await navigator.clipboard.writeText(json);
      setSaveFeedback(`${activeSlot.name}: ${t.backupCopied}`);
    } catch {
      setImportText(json);
      setSaveFeedback(t.backupShownBelow);
    }
  };

  const handleImportSubmit = () => {
    if (!importText.trim()) return;
    const ok = onImportSlot(activeSlot.id, importText);
    if (ok) {
      setImportText('');
      setSaveFeedback(`${activeSlot.name}: ${t.saveImported}`);
    } else {
      setSaveFeedback(t.invalidSaveJson);
    }
  };

  return (
    <div
      className="fixed inset-0 z-20 flex flex-col justify-between overflow-y-auto p-4 md:p-6"
      style={{
        background:
          'linear-gradient(155deg, rgba(13, 18, 30, 0.94) 0%, rgba(20, 26, 42, 0.93) 55%, rgba(15, 22, 34, 0.96) 100%)',
      }}
    >
      {/* Top Bar: Back + Campaign Header + Save Slot Switcher */}
      <header className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackTitle}
            className="rounded-lg border-2 border-[#141118] bg-[#222638] px-3.5 py-2 text-xs font-extrabold tracking-wider text-[#FFF8E7] uppercase shadow-[0_3px_0_#141118] transition-transform duration-150 hover:-translate-y-0.5 cursor-pointer"
          >
            {t.backHome}
          </button>
          <div>
            <h1 className="font-display text-3xl md:text-4xl font-black tracking-wider text-[#FACC15] uppercase leading-none">
              {t.mapTitle}
            </h1>
            <p className="mt-0.5 text-xs font-semibold text-[#CBD5E1]">
              {completion.completedStages}/{totalStages} {t.statesLiberated} · ★{' '}
              {completion.relicsFound}/{totalStages} {t.relicsLabel} · ◆{' '}
              <span className="font-mono-num text-[#34D399]">
                {completion.collectiblesFound}/{TOTAL_CAMPAIGN_COLLECTIBLES}
              </span>{' '}
              · {t.pointsLabel}:{' '}
              <span className="font-mono-num text-[#FACC15]">{activeSlot.totalScore}</span>
            </p>
          </div>
        </div>

        {/* Multi-Slot Save Switcher + Settings */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-lg border-2 border-[#141118] bg-[#131724] p-1 shadow-[0_3px_0_#141118]">
            {saveStore.slots.map((slot) => {
              const isActive = slot.id === activeSlot.id;
              const stats = countSlotCompletion(slot);
              return (
                <button
                  key={slot.id}
                  type="button"
                  onClick={() => {
                    onSelectSlot(slot.id);
                    setSaveFeedback(null);
                  }}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-extrabold transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#15803D] text-[#FFF8E7]'
                      : 'text-[#94A3B8] hover:bg-[#1E2436] hover:text-[#FFF8E7]'
                  }`}
                >
                  {slot.name}
                  <span className="ml-1.5 font-mono-num text-[10px] opacity-85">
                    {stats.completedStages}/{totalStages}
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => {
              setShowSaveTools((v) => !v);
              setSaveFeedback(null);
            }}
            className="rounded-lg border-2 border-[#141118] bg-[#222638] px-3 py-2 text-xs font-extrabold text-[#FEF08A] uppercase shadow-[0_3px_0_#141118] transition-transform duration-150 hover:-translate-y-0.5 cursor-pointer"
          >
            {showSaveTools ? t.closeSaves : t.manageSave}
          </button>

          <button
            type="button"
            onClick={onOpenTrophies}
            aria-label={t.trophiesAria}
            className="rounded-lg border-2 border-[#141118] bg-[#222638] px-3 py-2 text-xs font-extrabold text-[#FACC15] uppercase shadow-[0_3px_0_#141118] transition-transform duration-150 hover:-translate-y-0.5 cursor-pointer"
          >
            🏆 {t.trophiesBtn}{' '}
            <span className="font-mono-num text-[#4ADE80]">
              {completion.trophiesUnlocked}/{TROPHIES.length}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label={t.settingsAria}
            className="rounded-lg border-2 border-[#141118] bg-[#222638] px-3 py-2 text-xs font-extrabold text-[#FFF8E7] uppercase shadow-[0_3px_0_#141118] transition-transform duration-150 hover:-translate-y-0.5 cursor-pointer"
          >
            ⚙ {t.settings}
          </button>
        </div>
      </header>

      {/* Collapsible Save Slot Tools (Export / Import / Reset) */}
      {showSaveTools && (
        <section className="mx-auto mt-3 w-full max-w-6xl rounded-xl border-2 border-[#141118] bg-[#151A28] p-4 shadow-[0_4px_0_#141118]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-[#CBD5E1]">
              <strong className="text-[#FACC15]">{activeSlot.name}</strong>
              {' · '}
              {activeSlot.checkpoint
                ? `${t.checkpointIn} ${STAGE_LOCALE[language][activeSlot.checkpoint.stageId]?.name ?? ''}`
                : t.noActiveCheckpoint}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyExport}
                className="rounded-md border-2 border-[#141118] bg-[#1D4ED8] px-3 py-1.5 text-xs font-bold text-[#FFF8E7] cursor-pointer"
              >
                {t.exportBackup}
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetSlot(activeSlot.id);
                  setSaveFeedback(`${activeSlot.name}: ${t.slotCleared}`);
                }}
                className="rounded-md border-2 border-[#141118] bg-[#991B1B] px-3 py-1.5 text-xs font-bold text-[#FFF8E7] cursor-pointer"
              >
                {t.eraseSlot} {activeSlot.name}
              </button>
            </div>
          </div>

          <div className="mt-3 flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              placeholder={t.importPlaceholder}
              aria-label={t.importSave}
              className="flex-1 rounded-md border-2 border-[#141118] bg-[#0F131E] px-3 py-1.5 text-xs text-[#FFF8E7] placeholder:text-[#64748B]"
            />
            <button
              type="button"
              onClick={handleImportSubmit}
              className="rounded-md border-2 border-[#141118] bg-[#15803D] px-4 py-1.5 text-xs font-extrabold text-[#FFF8E7] uppercase cursor-pointer"
            >
              {t.importSave}
            </button>
          </div>
          {saveFeedback && (
            <p className="mt-2 text-xs font-bold text-[#4ADE80]">{saveFeedback}</p>
          )}
        </section>
      )}

      {/* Main Content: Interactive Stylized Brazil Map + Selected State Dossier */}
      <div className="mx-auto my-auto grid w-full max-w-6xl grid-cols-1 gap-5 py-4 lg:grid-cols-12 items-center">
        {/* Left Column: Stylized Brazil Map with Fog-of-War Progressive Unlocking */}
        <div className="lg:col-span-7 relative rounded-2xl border-[3px] border-[#141118] bg-[#11192A] p-4 shadow-[0_6px_0_#141118]">
          <div className="mb-2 flex items-center justify-between gap-2 text-xs text-[#94A3B8]">
            <span className="font-bold text-[#E2E8F0]">
              {t.liberationRoute} · {unlockedStages.length}/{totalStages} {t.destinationsRevealed}
            </span>
            {hiddenRemainingCount > 0 && (
              <span className="font-semibold text-[#FACC15]">{t.beatCurrentToReveal}</span>
            )}
          </div>

          <div className="relative mx-auto aspect-[4/3] w-full max-w-[560px]">
            <svg
              viewBox="0 0 100 100"
              className="h-full w-full"
              role="img"
              aria-label="Mapa interativo do Brasil com desbloqueio progressivo de fases"
            >
              {/* Subtle retro radar grid */}
              <g stroke="rgba(56, 189, 248, 0.1)" strokeWidth="0.35">
                <line x1="0" y1="25" x2="100" y2="25" />
                <line x1="0" y1="50" x2="100" y2="50" />
                <line x1="0" y1="75" x2="100" y2="75" />
                <line x1="25" y1="0" x2="25" y2="100" />
                <line x1="50" y1="0" x2="50" y2="100" />
                <line x1="75" y1="0" x2="75" y2="100" />
              </g>

              {/* Stylized Brazil Silhouette */}
              <path
                d="M 28 11 L 43 8 L 56 15 L 69 20 L 82 26 L 87 35 L 83 47 L 78 59 L 74 71 L 65 78 L 59 86 L 54 94 L 47 89 L 48 80 L 42 71 L 39 58 L 28 52 L 16 46 L 14 38 L 21 31 L 19 21 Z"
                fill="#163233"
                stroke="#141118"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              {/* Inner highlight border */}
              <path
                d="M 29 13 L 43 10.5 L 55 17 L 68 22 L 80 27.5 L 84.5 35.5 L 81 46.5 L 76 58 L 72 70 L 64 76.5 L 58 84.5 L 54 91.5 L 49 87.5 L 50 79 L 44 70 L 41 57 L 29.5 50.5 L 18 45 L 16.5 38.5 L 23 31.5 L 21 22 Z"
                fill="none"
                stroke="#22C55E"
                strokeOpacity="0.35"
                strokeWidth="0.8"
                strokeLinejoin="round"
              />

              {/* Subtle biome zones only where revealed */}
              {unlockedStages.map((st) => (
                <circle
                  key={`glow-${st.id}`}
                  cx={st.mapX}
                  cy={st.mapY}
                  r="8.5"
                  fill={st.accentColor}
                  fillOpacity="0.18"
                />
              ))}

              {/* Dotted Campaign Route ONLY across already-unlocked states! */}
              {unlockedStages.length >= 2 && (
                <polyline
                  points={unlockedStages.map((s) => `${s.mapX},${s.mapY}`).join(' ')}
                  fill="none"
                  stroke="#FACC15"
                  strokeWidth="1.25"
                  strokeDasharray="2.2 2.2"
                  strokeLinecap="round"
                  strokeOpacity="0.85"
                />
              )}

              {/* Faint mysterious radar trail from frontier toward the next hidden "?" zone */}
              {nextLockedStage && unlockedStages.length > 0 && (
                <line
                  x1={unlockedStages[unlockedStages.length - 1].mapX}
                  y1={unlockedStages[unlockedStages.length - 1].mapY}
                  x2={nextLockedStage.mapX}
                  y2={nextLockedStage.mapY}
                  stroke="#64748B"
                  strokeWidth="0.9"
                  strokeDasharray="1.6 2.6"
                  strokeOpacity="0.55"
                />
              )}
            </svg>

            {/* Unlocked State Pin Buttons ONLY — future locations remain hidden! */}
            {unlockedStages.map((st) => {
              const rec = activeSlot.stages[st.id];
              const isSelected = st.id === selectedStage.id;
              const isCp = activeSlot.checkpoint?.stageId === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  aria-label={`Selecionar fase ${st.order}: ${st.name}`}
                  onClick={() => setSelectedId(st.id)}
                  style={{
                    left: `${st.mapX}%`,
                    top: `${st.mapY}%`,
                  }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 flex items-center gap-1 rounded-lg border-2 border-[#141118] px-2.5 py-1.5 text-xs font-black tracking-wide shadow-[0_3px_0_#141118] transition-transform duration-150 cursor-pointer ${
                    isSelected
                      ? 'z-20 scale-110 bg-[#FACC15] text-[#141118]'
                      : rec.completed
                        ? 'z-10 bg-[#15803D] text-[#FFF8E7] hover:scale-105'
                        : 'z-10 bg-[#1E293B] text-[#FFF8E7] hover:scale-105'
                  }`}
                >
                  <span className="font-mono-num text-[10px] opacity-75">{st.order}</span>
                  <span>{st.code}</span>
                  {rec.completed && <span aria-label="Concluída">✓</span>}
                  {rec.relicFound && (
                    <span className="text-[#FDE047]" aria-label="Relíquia coletada">
                      ★
                    </span>
                  )}
                  {st.hasBoss && !rec.completed && <span className="text-[#FB7185]">♛</span>}
                  {isCp && (
                    <span
                      className="ml-0.5 inline-block h-2 w-2 rounded-full bg-[#4ADE80]"
                      title="Checkpoint salvo"
                    />
                  )}
                </button>
              );
            })}

            {/* Mysterious Hidden "?" Marker for the immediate next locked destination (NO SPOILERS!) */}
            {nextLockedStage && (
              <button
                type="button"
                disabled
                aria-label={`${t.stageWord} ${nextLockedStage.order} ${t.hiddenLabel}`}
                title={t.beatCurrentToReveal}
                style={{
                  left: `${nextLockedStage.mapX}%`,
                  top: `${nextLockedStage.mapY}%`,
                }}
                className="absolute -translate-x-1/2 -translate-y-1/2 z-10 flex items-center gap-1 rounded-lg border-2 border-dashed border-[#475569] bg-[#0F172A]/90 px-2.5 py-1.5 text-xs font-black text-[#64748B] opacity-85 cursor-not-allowed"
              >
                <span>?</span>
                <span className="text-[10px] font-bold">{t.hiddenLabel}</span>
              </button>
            )}
          </div>

          {/* 7-Stage Campaign Progression Strip: Unlocked states clickable, future states hidden & disabled */}
          <div className="mt-3 grid grid-cols-7 gap-1.5">
            {STAGES.map((st) => {
              const unlocked = isStageUnlocked(activeSlot, st.id);
              const isSelected = unlocked && st.id === selectedStage.id;
              const rec = activeSlot.stages[st.id];
              const stLocale = STAGE_LOCALE[language][st.id];
              return (
                <button
                  key={st.id}
                  type="button"
                  disabled={!unlocked}
                  aria-label={
                    unlocked
                      ? `${t.stageWord} ${st.order}: ${stLocale.name}`
                      : `${t.stageWord} ${st.order} ${t.hiddenLabel}`
                  }
                  onClick={() => {
                    if (unlocked) setSelectedId(st.id);
                  }}
                  className={`rounded-lg border-2 border-[#141118] px-1.5 py-1.5 text-center transition-colors ${
                    !unlocked
                      ? 'bg-[#0F1422] text-[#475569] cursor-not-allowed opacity-70'
                      : isSelected
                        ? 'bg-[#FACC15] text-[#141118] cursor-pointer'
                        : rec.completed
                          ? 'bg-[#14532D] text-[#FFF8E7] hover:bg-[#166534] cursor-pointer'
                          : 'bg-[#192234] text-[#E2E8F0] hover:bg-[#24314B] cursor-pointer'
                  }`}
                >
                  <div className="text-xs font-black">
                    {unlocked ? st.code : '???'}
                  </div>
                  <div className="truncate text-[10px] font-semibold opacity-85">
                    {!unlocked
                      ? `${t.stageWord} ${st.order}`
                      : rec.completed
                        ? t.liberatedShort
                        : `${t.stageWord} ${st.order}`}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Column: Selected Unlocked State Dossier & Launch Actions */}
        <div className="lg:col-span-5 flex flex-col rounded-2xl border-[3px] border-[#141118] bg-[#171B2A] p-5 text-[#FFF8E7] shadow-[0_6px_0_#141118]">
          {/* Brazilian accent stripe */}
          <div className="mb-3 flex h-1.5 w-full overflow-hidden rounded-xs border border-[#141118]">
            <div className="w-1/3 bg-[#15803D]" />
            <div className="w-1/3 bg-[#FACC15]" />
            <div className="w-1/3 bg-[#1D4ED8]" />
          </div>

          {/* Pixel Landmark Preview Thumbnail */}
          <div className="relative overflow-hidden rounded-xl border-2 border-[#141118] bg-[#0F131E] aspect-[16/9]">
            <img
              src={selectedStage.previewImage}
              alt={selectedLocale.name}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
              style={{ imageRendering: 'pixelated' }}
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0D101B] via-[#0D101B]/75 to-transparent px-3 py-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono-num text-[11px] font-bold uppercase tracking-wider text-[#FACC15]">
                  {t.stageWord} {selectedStage.order} · {selectedStage.code}
                </span>
                {selectedStage.hasBoss && (
                  <span className="rounded bg-[#9D174D] px-2 py-0.5 text-[10px] font-black uppercase text-[#FFF8E7]">
                    {t.finalBossBadge}
                  </span>
                )}
              </div>
            </div>
          </div>

          <h2 className="mt-3.5 font-display text-4xl font-black tracking-wide text-[#FFF8E7] uppercase leading-none">
            {selectedLocale.name}
          </h2>
          <p className="mt-1 text-xs font-bold text-[#FACC15]">{selectedLocale.landmarks}</p>
          <p className="mt-2 text-xs leading-relaxed text-[#CBD5E1]">
            <strong className="text-[#FFF8E7]">{t.verticalChallengesTitle}</strong>{' '}
            {selectedLocale.challengeHint}.
          </p>

          {/* Progress Stats Grid */}
          <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
            <div className="rounded-lg border-2 border-[#141118] bg-[#111522] p-2">
              <div className="text-[10px] font-semibold uppercase text-[#94A3B8]">
                {t.bestScoreLabel}
              </div>
              <div className="mt-0.5 font-mono-num text-base font-bold text-[#FACC15]">
                {stageRec.bestScore}
              </div>
            </div>
            <div className="rounded-lg border-2 border-[#141118] bg-[#111522] p-2">
              <div className="text-[10px] font-semibold uppercase text-[#94A3B8]">
                {t.collectiblesWord}
              </div>
              <div className="mt-0.5 font-mono-num text-base font-bold text-[#34D399]">
                ◆ {stageRec.collectiblesFound?.length ?? 0}/{TOTAL_COLLECTIBLES_PER_STAGE}
              </div>
            </div>
            <div className="rounded-lg border-2 border-[#141118] bg-[#111522] p-2">
              <div className="text-[10px] font-semibold uppercase text-[#94A3B8]">
                {t.relicWord}
              </div>
              <div
                className={`mt-0.5 text-xs font-bold truncate ${
                  stageRec.relicFound ? 'text-[#4ADE80]' : 'text-[#64748B]'
                }`}
                title={selectedLocale.relicName}
              >
                {stageRec.relicFound ? t.collectedStar : t.hiddenFemale}
              </div>
            </div>
            <div className="rounded-lg border-2 border-[#141118] bg-[#111522] p-2">
              <div className="text-[10px] font-semibold uppercase text-[#94A3B8]">
                {t.doorsWord}
              </div>
              <div className="mt-0.5 font-mono-num text-base font-bold text-[#38BDF8]">
                {stageRec.doorsOpened}/3
              </div>
            </div>
          </div>

          {/* Launch Buttons */}
          <div className="mt-4 flex flex-col gap-2.5">
            {hasStageCheckpoint && (
              <button
                type="button"
                onClick={() => onSelectStage(selectedStage.id, true)}
                className="w-full rounded-lg border-[3px] border-[#141118] bg-[#EAB308] px-5 py-2.5 font-display text-2xl font-black tracking-wider text-[#141118] uppercase shadow-[0_4px_0_#141118] transition-transform duration-150 hover:-translate-y-0.5 cursor-pointer"
              >
                {t.continueCheckpoint}
              </button>
            )}
            <button
              type="button"
              data-testid="launch-stage-btn"
              onClick={() => onSelectStage(selectedStage.id, false)}
              className="w-full rounded-lg border-[3px] border-[#141118] bg-[#15803D] px-5 py-3 font-display text-3xl font-black tracking-wider text-[#FFF8E7] uppercase shadow-[0_5px_0_#141118] transition-transform duration-150 hover:-translate-y-0.5 hover:bg-[#16A34A] active:translate-y-0.5 cursor-pointer"
            >
              {hasStageCheckpoint
                ? `${t.restartStatePrefix} ${selectedStage.code}`
                : `${t.playStatePrefix} ${selectedLocale.name}`}
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Controls Reference */}
      <footer className="mx-auto flex w-full max-w-6xl justify-center pt-1">
        <p className="text-center text-xs font-semibold tracking-wider text-[#CBD5E1]">
          {getControlHintLine(language, controlMode)}
        </p>
      </footer>
    </div>
  );
};
