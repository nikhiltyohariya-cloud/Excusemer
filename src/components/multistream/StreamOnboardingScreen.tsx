import { useState } from 'react';
import {
  ArrowRight,
  Atom,
  Briefcase,
  Check,
  Landmark,
  ShieldCheck,
} from 'lucide-react';
import { STREAM_LIST, StreamId } from '../../data/multiStreamData';

interface StreamOnboardingScreenProps {
  onConfirmStream: (streamId: StreamId) => void;
}

const STREAM_ICONS: Record<StreamId, typeof Landmark> = {
  arts: Landmark,
  commerce: Briefcase,
  science: Atom,
};

const STREAM_DESCRIPTIONS: Record<StreamId, string> = {
  arts: 'Humanities track with Board PYQ Papers, 30-day planner, History–Pol. Science zero-overlap schedule, Focus Timer & Grammar Lab.',
  commerce:
    'Commerce track with Accountancy, Economics & Business Studies Board PYQ Papers, numerical-balanced planner, Focus Timer & Grammar Lab.',
  science:
    'PCB Science track with Physics, Chemistry & Biology Board PYQ Papers, derivation-balanced planner, Focus Timer & Grammar Lab.',
};

export function StreamOnboardingScreen({
  onConfirmStream,
}: StreamOnboardingScreenProps) {
  const [selected, setSelected] = useState<StreamId | null>(null);
  const [logoError, setLogoError] = useState(false);

  const selectedStreamObj = STREAM_LIST.find((s) => s.id === selected) ?? null;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-10 bg-[#FAF7F2] text-[#1F080C] dark:bg-[#160306] dark:text-[#FBF5E9]">
      <div className="w-full max-w-4xl space-y-8">
        {/* Brand Header */}
        <header className="text-center space-y-3">
          <div className="mx-auto w-16 h-16 rounded-2xl overflow-hidden border border-[#D4AF37]/50 bg-[#2B060B] flex items-center justify-center shadow-lg">
            {!logoError ? (
              <img
                src="/logo-square.png"
                alt="VENI•VIDI•VICI logo"
                referrerPolicy="no-referrer"
                onError={() => setLogoError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="font-display text-sm font-bold text-[#E5C158]">V·V·V</span>
            )}
          </div>

          <p className="font-display text-xl sm:text-2xl font-bold tracking-[0.2em] text-[#7A1222] dark:text-[#E5C158]">
            VENI•VIDI•VICI
          </p>

          <div className="space-y-1.5">
            <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-wide text-[#1F080C] dark:text-[#FBF5E9]">
              Select Your Class 12 Stream
            </h1>
            <p className="text-xs sm:text-sm text-[#5C3B40] dark:text-[#D5BFA8] max-w-xl mx-auto">
              One-time setup for CBSE Board 2027. After selection, the entire dashboard, Board PYQ papers, planner, and focus timer lock exclusively to your stream with zero overlap.
            </p>
          </div>
        </header>

        {/* 3 Stream Choice Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {STREAM_LIST.map((stream) => {
            const Icon = STREAM_ICONS[stream.id];
            const isSelected = selected === stream.id;

            return (
              <button
                key={stream.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelected(stream.id)}
                className={`rounded-2xl border p-5 text-left flex flex-col justify-between gap-4 transition-all cursor-pointer ${
                  isSelected
                    ? 'border-[#7A1222] dark:border-[#E5C158] bg-[#7A1222]/8 dark:bg-[#2B060B] ring-1 ring-[#7A1222] dark:ring-[#E5C158]'
                    : 'border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-white dark:bg-[#24060B] hover:border-[#7A1222]/60 dark:hover:border-[#E5C158]/60'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="w-10 h-10 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-[#FAF7F2] dark:bg-[#160306] flex items-center justify-center text-[#7A1222] dark:text-[#E5C158]">
                      <Icon className="w-5 h-5" />
                    </span>

                    <span
                      className={`w-6 h-6 rounded-full border flex items-center justify-center transition-colors ${
                        isSelected
                          ? 'border-[#7A1222] dark:border-[#E5C158] bg-[#7A1222] dark:bg-[#E5C158] text-white dark:text-[#160306]'
                          : 'border-[#C9B69C] dark:border-[#D4AF37]/35'
                      }`}
                    >
                      {isSelected && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
                    </span>
                  </div>

                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A1222] dark:text-[#E5C158]">
                      CBSE Board 2027
                    </p>
                    <h2 className="mt-0.5 font-display text-xl font-bold text-[#1F080C] dark:text-[#FBF5E9]">
                      {stream.shortName}
                    </h2>
                  </div>

                  <p className="text-xs text-[#5C3B40] dark:text-[#D5BFA8] leading-relaxed">
                    {STREAM_DESCRIPTIONS[stream.id]}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#EFE5D7] dark:border-[#D4AF37]/15 space-y-1.5">
                  <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#5C3B40] dark:text-[#D5BFA8]">
                    5 Included Board Subjects
                  </div>
                  <ul className="space-y-1 text-xs font-medium text-[#1F080C] dark:text-[#FBF5E9]">
                    {stream.exams.map((exam) => (
                      <li key={exam.id} className="flex items-center justify-between gap-2">
                        <span className="truncate">{exam.subject}</span>
                        <span className="font-mono tabular-nums text-[11px] text-[#5C3B40] dark:text-[#D5BFA8] shrink-0">
                          {exam.dateLabel.split(' (')[0]}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </button>
            );
          })}
        </div>

        {/* Lock-In CTA */}
        <div className="flex flex-col items-center gap-3">
          <button
            type="button"
            disabled={!selectedStreamObj}
            onClick={() => {
              if (selectedStreamObj) onConfirmStream(selectedStreamObj.id);
            }}
            className="min-h-[50px] w-full sm:w-auto sm:min-w-[320px] px-7 py-3 rounded-xl bg-[#7A1222] hover:bg-[#5E0D19] dark:bg-[#D4AF37] dark:hover:bg-[#E5C158] text-white dark:text-[#160306] disabled:opacity-40 disabled:cursor-not-allowed text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <span>
              {selectedStreamObj
                ? `Enter ${selectedStreamObj.shortName} Board 2027 Dashboard`
                : 'Select Your Stream Above to Continue'}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <p className="inline-flex items-center gap-1.5 text-xs text-[#5C3B40] dark:text-[#D5BFA8]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#7A1222] dark:text-[#E5C158]" />
            <span>Saved locally on this device · Dedicated workspace with zero stream overlap</span>
          </p>
        </div>
      </div>
    </div>
  );
}
