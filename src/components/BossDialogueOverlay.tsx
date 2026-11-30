import React, { useEffect, useState } from 'react';
import type { DialogueLine, DialogueSequence, DialogueSpeaker } from '../game/dialogues';
import { getControlBadges, UI_STRINGS } from '../game/i18n';
import type { ControlMode, Language } from '../game/settings';

interface BossDialogueOverlayProps {
  sequence: DialogueSequence;
  lineIndex: number;
  language: Language;
  controlMode: ControlMode;
  onAdvance: () => void;
  onSkip: () => void;
}

const PixelPortrait: React.FC<{ speaker: DialogueSpeaker; mood: DialogueLine['mood'] }> = ({
  speaker,
  mood,
}) => {
  if (speaker === 'marquin') {
    return (
      <svg
        viewBox="0 0 32 32"
        className="h-20 w-20 shrink-0 rounded-lg border-2 border-[#141118] bg-[#163233]"
        style={{ imageRendering: 'pixelated' }}
        aria-hidden="true"
      >
        {/* Background glow */}
        <rect x="0" y="0" width="32" height="32" fill="#133A2E" />
        <rect x="0" y="24" width="32" height="8" fill="#0E251F" />
        {/* Dreads / Rasta hair */}
        <rect x="7" y="4" width="18" height="6" fill="#141118" />
        <rect x="5" y="7" width="4" height="12" fill="#141118" />
        <rect x="23" y="7" width="4" height="12" fill="#141118" />
        <rect x="9" y="5" width="3" height="2" fill="#2E2634" />
        <rect x="17" y="5" width="4" height="2" fill="#2E2634" />
        {/* Head (Black / Pardo skin) */}
        <rect x="9" y="8" width="14" height="12" fill="#6F4328" />
        <rect x="9" y="17" width="14" height="3" fill="#5A341E" />
        {/* Eyes & determined brow */}
        <rect x="11" y="11" width="4" height="1" fill="#141118" />
        <rect x="18" y="11" width="4" height="1" fill="#141118" />
        <rect x="12" y="12" width="2" height="2" fill="#FFF8E7" />
        <rect x="13" y="12" width="1" height="2" fill="#141118" />
        <rect x="19" y="12" width="2" height="2" fill="#FFF8E7" />
        <rect x="20" y="12" width="1" height="2" fill="#141118" />
        {/* Confident smirk */}
        <rect x="14" y="16" width="5" height="1" fill="#FFF8E7" />
        {/* Green & Yellow Jersey + Candomblé Guias (Exu red/black + Malandros red/white) */}
        <rect x="6" y="20" width="20" height="12" fill="#15803D" />
        <rect x="10" y="20" width="12" height="12" fill="#FACC15" />
        {/* Red/Black & Red/White necklaces */}
        <rect x="11" y="20" width="2" height="2" fill="#DC2626" />
        <rect x="13" y="22" width="2" height="2" fill="#141118" />
        <rect x="15" y="23" width="2" height="2" fill="#DC2626" />
        <rect x="17" y="22" width="2" height="2" fill="#FFF8E7" />
        <rect x="19" y="20" width="2" height="2" fill="#DC2626" />
      </svg>
    );
  }

  if (speaker === 'olsob_oran') {
    const isDance = mood === 'dance';
    const isPanicked = mood === 'panicked';
    return (
      <svg
        viewBox="0 0 32 32"
        className="h-20 w-20 shrink-0 rounded-lg border-2 border-[#141118]"
        style={{ imageRendering: 'pixelated' }}
        aria-hidden="true"
      >
        {/* TakTak Neon Studio Backdrop */}
        <rect x="0" y="0" width="32" height="32" fill={isDance ? '#3B0764' : '#2E1025'} />
        {/* Ring-light halo */}
        <circle
          cx="16"
          cy="14"
          r="12"
          fill="none"
          stroke={isDance ? '#22D3EE' : '#EC4899'}
          strokeWidth="1.5"
          strokeOpacity="0.65"
        />
        {/* Slick grey-brown politician hair */}
        <rect x="8" y="4" width="16" height="5" fill="#475569" />
        <rect x="10" y="3" width="12" height="2" fill="#94A3B8" />
        {/* Face */}
        <rect x="9" y="9" width="14" height="11" fill="#E6B89C" />
        {/* Sweat drop if panicked */}
        {isPanicked && <rect x="22" y="10" width="2" height="4" fill="#38BDF8" />}
        {/* Angry / frantic eyes */}
        <rect x="11" y="11" width="4" height="2" fill="#141118" />
        <rect x="17" y="11" width="4" height="2" fill="#141118" />
        <rect x="12" y="12" width="2" height="1" fill="#EF4444" />
        <rect x="18" y="12" width="2" height="1" fill="#EF4444" />
        {/* Yelling mouth */}
        <rect x="12" y="16" width="8" height="3" fill="#7F1D1D" />
        <rect x="13" y="16" width="6" height="1" fill="#FFF8E7" />
        {/* Dark suit + Green/Yellow Presidential/Mayor Sash */}
        <rect x="5" y="20" width="22" height="12" fill="#1E293B" />
        <rect x="13" y="20" width="6" height="12" fill="#FFF8E7" />
        <rect x="15" y="21" width="2" height="10" fill="#DC2626" />
        {/* Diagonal sash */}
        <polygon points="7,20 11,20 24,32 20,32" fill="#15803D" />
        <polygon points="9,20 11,20 24,32 22,32" fill="#FACC15" />
      </svg>
    );
  }

  // Regional Commander Zombie Portrait
  return (
    <svg
      viewBox="0 0 32 32"
      className="h-20 w-20 shrink-0 rounded-lg border-2 border-[#141118]"
      style={{ imageRendering: 'pixelated' }}
      aria-hidden="true"
    >
      <rect x="0" y="0" width="32" height="32" fill="#23192D" />
      {/* Military Cap */}
      <rect x="7" y="4" width="18" height="5" fill="#14532D" />
      <rect x="6" y="8" width="20" height="2" fill="#141118" />
      <rect x="14" y="5" width="4" height="2" fill="#FACC15" />
      {/* Zombie Green Head */}
      <rect x="9" y="10" width="14" height="10" fill="#65A30D" />
      {/* Shades / Red zombie eyes */}
      <rect x="10" y="12" width="5" height="3" fill="#141118" />
      <rect x="17" y="12" width="5" height="3" fill="#141118" />
      <rect x="12" y="13" width="2" height="1" fill="#EF4444" />
      <rect x="19" y="13" width="2" height="1" fill="#EF4444" />
      {/* Snarling mouth */}
      <rect x="12" y="17" width="8" height="2" fill="#141118" />
      <rect x="13" y="17" width="2" height="1" fill="#FFF8E7" />
      <rect x="17" y="17" width="2" height="1" fill="#FFF8E7" />
      {/* Blood-stained Brazil shirt */}
      <rect x="6" y="20" width="20" height="12" fill="#FACC15" />
      <rect x="6" y="20" width="6" height="12" fill="#15803D" />
      <rect x="14" y="22" width="5" height="4" fill="#B91C1C" />
      <rect x="17" y="26" width="3" height="3" fill="#991B1B" />
    </svg>
  );
};

export const BossDialogueOverlay: React.FC<BossDialogueOverlayProps> = ({
  sequence,
  lineIndex,
  language,
  controlMode,
  onAdvance,
  onSkip,
}) => {
  const line = sequence.lines[Math.min(lineIndex, sequence.lines.length - 1)];
  const fullText = line.text[language];
  const [visibleChars, setVisibleChars] = useState(0);

  const t = UI_STRINGS[language];
  const badges = getControlBadges(language, controlMode);
  const isLastLine = lineIndex >= sequence.lines.length - 1;
  const isTyping = visibleChars < fullText.length;

  useEffect(() => {
    setVisibleChars(0);
    const interval = window.setInterval(() => {
      setVisibleChars((prev) => {
        if (prev >= fullText.length) {
          window.clearInterval(interval);
          return prev;
        }
        return prev + 2;
      });
    }, 18);
    return () => window.clearInterval(interval);
  }, [sequence.id, lineIndex, fullText]);

  const handlePrimary = () => {
    if (isTyping) {
      setVisibleChars(fullText.length);
    } else {
      onAdvance();
    }
  };

  const isMarquin = line.speaker === 'marquin';
  const isBoss = line.speaker === 'olsob_oran';

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-label={line.name[language]}
      data-testid="boss-dialogue-box"
      className="fixed inset-x-0 bottom-0 z-30 flex justify-center p-3 md:p-6 pointer-events-none"
    >
      <div className="pointer-events-auto animate-modal-pop w-full max-w-3xl rounded-2xl border-[3px] border-[#141118] bg-[#141624]/95 p-4 md:p-5 text-[#FFF8E7] shadow-[0_8px_0_#141118]">
        {/* Top Accent Bar */}
        <div
          className={`mb-3 h-1.5 w-full rounded-xs border border-[#141118] ${
            isMarquin
              ? 'bg-gradient-to-r from-[#15803D] via-[#FACC15] to-[#1D4ED8]'
              : isBoss
                ? 'bg-gradient-to-r from-[#EC4899] via-[#FACC15] to-[#EF4444]'
                : 'bg-gradient-to-r from-[#EF4444] via-[#F97316] to-[#FACC15]'
          }`}
        />

        <div className="flex items-start gap-4">
          <PixelPortrait speaker={line.speaker} mood={line.mood} />

          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className="flex flex-wrap items-baseline gap-2">
                <span
                  className={`font-display text-2xl md:text-3xl font-black tracking-wide uppercase leading-none ${
                    isMarquin
                      ? 'text-[#4ADE80]'
                      : isBoss
                        ? 'text-[#F472B6]'
                        : 'text-[#FACC15]'
                  }`}
                >
                  {line.name[language]}
                </span>
                <span className="rounded border border-[#2C324B] bg-[#1D2136] px-2 py-0.5 text-[11px] font-bold text-[#CBD5E1]">
                  {line.role[language]}
                </span>
              </div>

              <span className="font-mono-num text-xs font-bold text-[#94A3B8]">
                {lineIndex + 1}/{sequence.lines.length}
              </span>
            </div>

            <p className="mt-2 min-h-[3.2rem] text-sm md:text-base font-medium leading-relaxed text-[#FFF8E7]">
              {fullText.slice(0, visibleChars)}
              {isTyping && <span className="ml-0.5 inline-block animate-pulse text-[#FACC15]">▌</span>}
            </p>

            <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                onClick={onSkip}
                className="rounded-lg border-2 border-[#141118] bg-[#24283A] px-3 py-1.5 text-xs font-extrabold text-[#CBD5E1] uppercase hover:bg-[#313750] cursor-pointer"
              >
                {t.dialogueSkip} ({badges.skip})
              </button>
              <button
                type="button"
                data-testid="dialogue-advance-btn"
                onClick={handlePrimary}
                className="rounded-lg border-2 border-[#141118] bg-[#15803D] px-4 py-1.5 text-xs md:text-sm font-black tracking-wide text-[#FFF8E7] uppercase shadow-[0_3px_0_#141118] hover:bg-[#16A34A] cursor-pointer"
              >
                {isLastLine && !isTyping ? t.dialogueFinish : t.dialogueAdvance} ({badges.confirm})
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
