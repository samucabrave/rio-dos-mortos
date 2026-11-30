import React from 'react';
import { UI_STRINGS } from '../game/i18n';
import type { ControlMode, GameSettings, Language } from '../game/settings';

interface SettingsModalProps {
  settings: GameSettings;
  gamepadName: string | null;
  onChange: (next: GameSettings) => void;
  onClose: () => void;
}

const LANGUAGE_OPTIONS: Array<{ code: Language; badge: string; label: string }> = [
  { code: 'pt', badge: 'BR', label: 'Português' },
  { code: 'en', badge: 'EN', label: 'English' },
  { code: 'es', badge: 'ES', label: 'Español' },
];

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  gamepadName,
  onChange,
  onClose,
}) => {
  const t = UI_STRINGS[settings.language];

  const controlOptions: Array<{ mode: ControlMode; title: string; desc: string; icon: string }> = [
    {
      mode: 'auto',
      title: t.modeAutoTitle,
      desc: t.modeAutoDesc,
      icon: '⌨ + 🎮',
    },
    {
      mode: 'keyboard',
      title: t.modeKeyboardTitle,
      desc: t.modeKeyboardDesc,
      icon: '⌨',
    },
    {
      mode: 'gamepad',
      title: t.modeGamepadTitle,
      desc: t.modeGamepadDesc,
      icon: '🎮',
    },
  ];

  const update = (patch: Partial<GameSettings>) => {
    onChange({ ...settings, ...patch });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      className="fixed inset-0 z-40 flex items-center justify-center p-4 overflow-y-auto"
      style={{ backgroundColor: 'rgba(10, 12, 22, 0.82)' }}
    >
      <div className="animate-modal-pop my-auto w-full max-w-xl rounded-2xl border-[3px] border-[#141118] bg-[#171A27] p-5 md:p-6 text-[#FFF8E7] shadow-[0_8px_0_#141118]">
        {/* Brazilian stripe */}
        <div className="mb-4 flex h-1.5 w-full overflow-hidden rounded-xs border border-[#141118]">
          <div className="w-1/3 bg-[#15803D]" />
          <div className="w-1/3 bg-[#FACC15]" />
          <div className="w-1/3 bg-[#1D4ED8]" />
        </div>

        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="settings-modal-title"
              className="font-display text-4xl font-black tracking-wide text-[#FACC15] uppercase leading-none"
            >
              {t.settingsTitle}
            </h2>
            <p className="mt-1 text-xs font-medium text-[#CBD5E1]">{t.settingsSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeAndApply}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border-2 border-[#141118] bg-[#24283A] text-sm font-black text-[#FFF8E7] hover:bg-[#323750] cursor-pointer"
          >
            ✕
          </button>
        </div>

        <div className="mt-5 space-y-5">
          {/* 1. Language Selector */}
          <section>
            <h3 className="mb-2 text-xs font-extrabold tracking-wider text-[#94A3B8] uppercase">
              {t.languageSection}
            </h3>
            <div className="grid grid-cols-3 gap-2">
              {LANGUAGE_OPTIONS.map((opt) => {
                const active = settings.language === opt.code;
                return (
                  <button
                    key={opt.code}
                    type="button"
                    aria-pressed={active}
                    onClick={() => update({ language: opt.code })}
                    className={`flex items-center justify-center gap-2 rounded-lg border-2 border-[#141118] px-3 py-2.5 text-sm font-extrabold transition-all cursor-pointer shadow-[0_3px_0_#141118] ${
                      active
                        ? 'bg-[#FACC15] text-[#141118] -translate-y-0.5'
                        : 'bg-[#111522] text-[#E2E8F0] hover:bg-[#1E2438]'
                    }`}
                  >
                    <span
                      className={`rounded px-1.5 py-0.5 font-mono-num text-[10px] font-black ${
                        active ? 'bg-[#141118] text-[#FACC15]' : 'bg-[#22283B] text-[#94A3B8]'
                      }`}
                    >
                      {opt.badge}
                    </span>
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 2. Control Mode Selector */}
          <section>
            <h3 className="mb-2 text-xs font-extrabold tracking-wider text-[#94A3B8] uppercase">
              {t.controlModeSection}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {controlOptions.map((opt) => {
                const active = settings.controlMode === opt.mode;
                return (
                  <button
                    key={opt.mode}
                    type="button"
                    aria-pressed={active}
                    onClick={() => update({ controlMode: opt.mode })}
                    className={`flex flex-col items-start rounded-xl border-2 border-[#141118] p-3 text-left transition-all cursor-pointer shadow-[0_3px_0_#141118] ${
                      active
                        ? 'bg-[#15803D] text-[#FFF8E7] -translate-y-0.5'
                        : 'bg-[#111522] text-[#E2E8F0] hover:bg-[#1E2438]'
                    }`}
                  >
                    <span className="text-base font-black leading-none">{opt.icon}</span>
                    <span className="mt-1.5 text-sm font-black leading-tight">{opt.title}</span>
                    <span
                      className={`mt-0.5 text-[11px] leading-snug ${
                        active ? 'text-[#DCFCE7]' : 'text-[#94A3B8]'
                      }`}
                    >
                      {opt.desc}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 3. Live Gamepad Status & Button Mapping Guide */}
          <section className="rounded-xl border-2 border-[#141118] bg-[#111522] p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-extrabold tracking-wider text-[#94A3B8] uppercase">
                {t.gamepadStatusSection}
              </span>
              <span
                data-testid="gamepad-status-badge"
                className={`inline-flex items-center gap-1.5 rounded-md border border-[#141118] px-2 py-0.5 text-[11px] font-bold ${
                  gamepadName
                    ? 'bg-[#15803D]/30 text-[#4ADE80]'
                    : 'bg-[#1E293B] text-[#94A3B8]'
                }`}
              >
                <span
                  className={`inline-block h-2 w-2 rounded-full ${
                    gamepadName ? 'bg-[#4ADE80]' : 'bg-[#64748B]'
                  }`}
                />
                {gamepadName ? `${t.gamepadConnected} ${gamepadName.slice(0, 28)}` : 'USB / BT'}
              </span>
            </div>

            {!gamepadName && (
              <p className="mt-1.5 text-xs text-[#94A3B8]">{t.gamepadWaiting}</p>
            )}

            <div className="mt-3 border-t border-[#1E293B] pt-2.5">
              <div className="mb-1.5 text-[11px] font-bold text-[#FACC15] uppercase">
                {t.gamepadMapTitle}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 text-xs text-[#CBD5E1]">
                <span>{t.gpMove}</span>
                <span>{t.gpJump}</span>
                <span>{t.gpShoot}</span>
                <span>{t.gpMelee}</span>
                <span>{t.gpRoll}</span>
                <span>{t.gpGrenade}</span>
                <span>{t.gpPause}</span>
              </div>
            </div>
          </section>

          {/* 4. Campaign Toggles (Boss Dialogues & Gamepad Vibration) */}
          <section className="space-y-2">
            <h3 className="text-xs font-extrabold tracking-wider text-[#94A3B8] uppercase">
              {t.optionsSection}
            </h3>

            <div className="flex items-center justify-between gap-3 rounded-xl border-2 border-[#141118] bg-[#111522] px-3.5 py-2.5">
              <div>
                <div className="text-sm font-bold text-[#FFF8E7]">{t.bossDialoguesLabel}</div>
                <div className="text-[11px] text-[#94A3B8]">{t.bossDialoguesDesc}</div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.bossDialogues}
                aria-label={t.bossDialoguesLabel}
                onClick={() => update({ bossDialogues: !settings.bossDialogues })}
                className={`shrink-0 rounded-lg border-2 border-[#141118] px-3 py-1.5 text-xs font-black uppercase cursor-pointer transition-colors ${
                  settings.bossDialogues
                    ? 'bg-[#15803D] text-[#FFF8E7]'
                    : 'bg-[#262B3E] text-[#94A3B8]'
                }`}
              >
                {settings.bossDialogues ? t.onLabel : t.offLabel}
              </button>
            </div>

            <div className="flex items-center justify-between gap-3 rounded-xl border-2 border-[#141118] bg-[#111522] px-3.5 py-2.5">
              <div>
                <div className="text-sm font-bold text-[#FFF8E7]">{t.rumbleLabel}</div>
                <div className="text-[11px] text-[#94A3B8]">{t.rumbleDesc}</div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.gamepadVibration}
                aria-label={t.rumbleLabel}
                onClick={() => update({ gamepadVibration: !settings.gamepadVibration })}
                className={`shrink-0 rounded-lg border-2 border-[#141118] px-3 py-1.5 text-xs font-black uppercase cursor-pointer transition-colors ${
                  settings.gamepadVibration
                    ? 'bg-[#15803D] text-[#FFF8E7]'
                    : 'bg-[#262B3E] text-[#94A3B8]'
                }`}
              >
                {settings.gamepadVibration ? t.onLabel : t.offLabel}
              </button>
            </div>
          </section>
        </div>

        {/* Footer Confirm Button */}
        <div className="mt-5">
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-lg border-[3px] border-[#141118] bg-[#EAB308] px-5 py-2.5 font-display text-2xl font-black tracking-wider text-[#141118] uppercase shadow-[0_4px_0_#141118] transition-transform duration-150 hover:-translate-y-0.5 cursor-pointer"
          >
            {t.closeAndApply}
          </button>
        </div>
      </div>
    </div>
  );
};
