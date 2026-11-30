import React, { useState } from 'react';
import { STAGE_LOCALE, UI_STRINGS } from '../game/i18n';
import { isStageUnlocked } from '../game/saveSystem';
import type { Language } from '../game/settings';
import { STAGES } from '../game/stages';
import {
  countSlotCollectibles,
  STAGE_COLLECTIBLES,
  TOTAL_CAMPAIGN_COLLECTIBLES,
  TOTAL_COLLECTIBLES_PER_STAGE,
  TROPHIES,
  type TrophyTier,
} from '../game/trophies';
import type { SaveSlotData } from '../game/types';

interface TrophiesModalProps {
  slot: SaveSlotData;
  language: Language;
  onClose: () => void;
}

const TIER_STYLES: Record<
  TrophyTier,
  { border: string; badgeBg: string; badgeText: string; iconGlow: string }
> = {
  bronze: {
    border: 'border-[#B45309]',
    badgeBg: 'bg-[#78350F]',
    badgeText: 'text-[#FDE68A]',
    iconGlow: 'bg-[#92400E]/35',
  },
  silver: {
    border: 'border-[#94A3B8]',
    badgeBg: 'bg-[#334155]',
    badgeText: 'text-[#F1F5F9]',
    iconGlow: 'bg-[#64748B]/35',
  },
  gold: {
    border: 'border-[#EAB308]',
    badgeBg: 'bg-[#854D0E]',
    badgeText: 'text-[#FEF08A]',
    iconGlow: 'bg-[#EAB308]/30',
  },
  platinum: {
    border: 'border-[#38BDF8]',
    badgeBg: 'bg-[#0C4A6E]',
    badgeText: 'text-[#BAE6FD]',
    iconGlow: 'bg-[#38BDF8]/30',
  },
};

export const TrophiesModal: React.FC<TrophiesModalProps> = ({
  slot,
  language,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'trophies' | 'collectibles'>('trophies');
  const t = UI_STRINGS[language];

  const unlockedSet = new Set(slot.unlockedTrophies ?? []);
  const unlockedCount = unlockedSet.size;
  const totalTrophies = TROPHIES.length;
  const trophyPct = Math.round((unlockedCount / totalTrophies) * 100);

  const totalCollectiblesFound = countSlotCollectibles(slot);
  const collectiblePct = Math.round(
    (totalCollectiblesFound / TOTAL_CAMPAIGN_COLLECTIBLES) * 100
  );

  const tierLabel = (tier: TrophyTier) =>
    tier === 'bronze'
      ? t.tierBronze
      : tier === 'silver'
        ? t.tierSilver
        : tier === 'gold'
          ? t.tierGold
          : t.tierPlatinum;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="trophies-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(10, 12, 20, 0.84)' }}
    >
      <div className="animate-modal-pop flex max-h-[90vh] w-full max-w-3xl flex-col rounded-2xl border-[3px] border-[#141118] bg-[#161926] p-5 md:p-6 text-[#FFF8E7] shadow-[0_8px_0_#141118]">
        {/* Brazilian tricolor top bar */}
        <div className="mb-4 flex h-1.5 w-full shrink-0 overflow-hidden rounded-xs border border-[#141118]">
          <div className="w-1/3 bg-[#15803D]" />
          <div className="w-1/3 bg-[#FACC15]" />
          <div className="w-1/3 bg-[#1D4ED8]" />
        </div>

        {/* Header */}
        <div className="flex shrink-0 items-start justify-between gap-3">
          <div>
            <h2
              id="trophies-modal-title"
              className="font-display text-4xl font-black tracking-wide text-[#FACC15] uppercase leading-none"
            >
              🏆 {t.trophiesTitle}
            </h2>
            <p className="mt-1 text-xs font-medium text-[#CBD5E1]">
              {slot.name} · {t.trophiesSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeIconAria}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border-2 border-[#141118] bg-[#24283A] text-sm font-black text-[#FFF8E7] hover:bg-[#31364F] cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Summary Progress Strip + Tabs */}
        <div className="mt-4 grid shrink-0 grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setActiveTab('trophies')}
            className={`rounded-xl border-2 p-3 text-left transition-colors cursor-pointer ${
              activeTab === 'trophies'
                ? 'border-[#FACC15] bg-[#1D2234]'
                : 'border-[#141118] bg-[#101420] hover:bg-[#181D2E]'
            }`}
          >
            <div className="flex items-baseline justify-between">
              <span className="text-xs font-extrabold tracking-wider text-[#FEF08A] uppercase">
                🏆 {t.trophiesTab}
              </span>
              <span className="font-mono-num text-sm font-bold text-[#FACC15]">
                {unlockedCount}/{totalTrophies} ({trophyPct}%)
              </span>
            </div>
            <div className="mt-2 h-2.5 w-full overflow-hidden rounded-xs border border-[#141118] bg-[#0B0E17]">
              <div
                className="h-full bg-[#FACC15] transition-all duration-300"
                style={{ width: `${trophyPct}%` }}
              />
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('collectibles')}
            className={`rounded-xl border-2 p-3 text-left transition-colors cursor-pointer ${
              activeTab === 'collectibles'
                ? 'border-[#34D399] bg-[#142624]'
                : 'border-[#141118] bg-[#101420] hover:bg-[#181D2E]'
            }`}
          >
            <div className="flex items-baseline justify-between">
              <span className="text-xs font-extrabold tracking-wider text-[#6EE7B7] uppercase">
                ◆ {t.collectiblesTab}
              </span>
              <span className="font-mono-num text-sm font-bold text-[#34D399]">
                {totalCollectiblesFound}/{TOTAL_CAMPAIGN_COLLECTIBLES} ({collectiblePct}%)
              </span>
            </div>
            <div className="mt-2 h-2.5 w-full overflow-hidden rounded-xs border border-[#141118] bg-[#0B0E17]">
              <div
                className="h-full bg-[#34D399] transition-all duration-300"
                style={{ width: `${collectiblePct}%` }}
              />
            </div>
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="mt-4 flex-1 overflow-y-auto pr-1">
          {activeTab === 'trophies' ? (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {TROPHIES.map((trophy) => {
                const unlocked = unlockedSet.has(trophy.id);
                const style = TIER_STYLES[trophy.tier];
                return (
                  <div
                    key={trophy.id}
                    data-testid={`trophy-card-${trophy.id}`}
                    className={`flex items-start gap-3 rounded-xl border-2 p-3 transition-colors ${
                      unlocked
                        ? `${style.border} bg-[#1A2033]`
                        : 'border-[#141118] bg-[#101420]/90 opacity-75'
                    }`}
                  >
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border-2 border-[#141118] text-xl ${
                        unlocked ? style.iconGlow : 'bg-[#0B0E17] grayscale'
                      }`}
                    >
                      {unlocked ? trophy.icon : '🔒'}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3
                          className={`truncate text-sm font-black ${
                            unlocked ? 'text-[#FFF8E7]' : 'text-[#94A3B8]'
                          }`}
                        >
                          {trophy.title[language]}
                        </h3>
                        <span
                          className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-extrabold uppercase ${
                            unlocked
                              ? `${style.badgeBg} ${style.badgeText}`
                              : 'bg-[#1E2436] text-[#64748B]'
                          }`}
                        >
                          {tierLabel(trophy.tier)}
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-snug text-[#CBD5E1]">
                        {trophy.description[language]}
                      </p>
                      <div className="mt-1.5 text-[10px] font-extrabold uppercase tracking-wider">
                        {unlocked ? (
                          <span className="text-[#4ADE80]">✓ {t.trophyUnlockedBadge}</span>
                        ) : (
                          <span className="text-[#64748B]">{t.trophyLockedBadge}</span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="space-y-2.5">
              {STAGES.map((st) => {
                const unlocked = isStageUnlocked(slot, st.id);
                const rec = slot.stages[st.id];
                const foundIds = new Set(rec.collectiblesFound ?? []);
                const items = STAGE_COLLECTIBLES[st.id];
                const stLocale = STAGE_LOCALE[language][st.id];

                return (
                  <div
                    key={st.id}
                    className={`rounded-xl border-2 border-[#141118] p-3 ${
                      unlocked ? 'bg-[#131826]' : 'bg-[#0E121D] opacity-70'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="rounded bg-[#1E293B] px-2 py-0.5 font-mono-num text-xs font-black text-[#FACC15]">
                          {unlocked ? st.code : '???'}
                        </span>
                        <span className="text-sm font-extrabold text-[#FFF8E7]">
                          {unlocked ? stLocale.name : `${t.stageWord} ${st.order} · ${t.hiddenLabel}`}
                        </span>
                      </div>
                      <span className="font-mono-num text-xs font-bold text-[#34D399]">
                        ◆ {foundIds.size}/{TOTAL_COLLECTIBLES_PER_STAGE}
                      </span>
                    </div>

                    {unlocked ? (
                      <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
                        {items.map((item) => {
                          const found = foundIds.has(item.id);
                          return (
                            <div
                              key={item.id}
                              className={`flex items-center gap-2 rounded-lg border border-[#141118] px-2.5 py-2 text-xs ${
                                found
                                  ? 'bg-[#122B25] text-[#A7F3D0]'
                                  : 'bg-[#0D101B] text-[#64748B]'
                              }`}
                            >
                              <span
                                className="text-sm leading-none"
                                style={{ color: found ? item.color : '#475569' }}
                              >
                                ◆
                              </span>
                              <span className="truncate font-bold">
                                {found ? item.name[language] : `??? #${item.index}`}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="mt-1.5 text-xs text-[#64748B]">{t.stateLockedHint}</p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mt-4 flex shrink-0 justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border-2 border-[#141118] bg-[#15803D] px-6 py-2.5 font-display text-2xl font-black tracking-wider text-[#FFF8E7] uppercase shadow-[0_4px_0_#141118] hover:bg-[#16A34A] cursor-pointer"
          >
            {t.closeModalBtn}
          </button>
        </div>
      </div>
    </div>
  );
};
