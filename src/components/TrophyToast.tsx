import React from 'react';
import { UI_STRINGS } from '../game/i18n';
import type { Language } from '../game/settings';
import { getTrophyDef, type TrophyId } from '../game/trophies';

interface TrophyToastProps {
  trophyId: TrophyId | null;
  language: Language;
}

export const TrophyToast: React.FC<TrophyToastProps> = ({ trophyId, language }) => {
  if (!trophyId) return null;
  const def = getTrophyDef(trophyId);
  const t = UI_STRINGS[language];

  const tierColor =
    def.tier === 'platinum'
      ? 'border-[#38BDF8] text-[#BAE6FD]'
      : def.tier === 'gold'
        ? 'border-[#FACC15] text-[#FEF08A]'
        : def.tier === 'silver'
          ? 'border-[#CBD5E1] text-[#F1F5F9]'
          : 'border-[#D97706] text-[#FDE68A]';

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="trophy-toast"
      className="fixed bottom-5 right-5 z-50 pointer-events-none animate-modal-pop"
    >
      <div
        className={`flex items-center gap-3 rounded-xl border-[3px] ${tierColor} bg-[#141724]/95 px-4 py-3 shadow-[0_6px_0_#0D0F18]`}
      >
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border-2 border-[#141118] bg-[#222638] text-2xl">
          {def.icon}
        </div>
        <div className="min-w-0">
          <div className="text-[10px] font-black tracking-widest text-[#4ADE80] uppercase">
            🏆 {t.trophyUnlockedBanner}
          </div>
          <div className="font-display text-2xl font-black tracking-wide text-[#FFF8E7] uppercase leading-tight">
            {def.title[language]}
          </div>
          <div className="text-xs font-medium text-[#CBD5E1]">{def.description[language]}</div>
        </div>
      </div>
    </div>
  );
};
