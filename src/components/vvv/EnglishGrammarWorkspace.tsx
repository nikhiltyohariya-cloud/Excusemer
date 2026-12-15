import { useMemo, useState } from 'react';
import {
  BookMarked,
  Check,
  CheckCircle2,
  FileEdit,
  HelpCircle,
  RotateCcw,
  Search,
  XCircle,
} from 'lucide-react';
import {
  GRAMMAR_DRILLS,
  GRAMMAR_RULES,
  GRAMMAR_TOPICS,
  GrammarTopicId,
  WRITING_FORMATS,
} from '../../data/englishGrammarData';
import { GrammarProgressState } from '../../utils/vvvStorage';

type GrammarSubView = 'drills' | 'rules' | 'writing';

interface EnglishGrammarWorkspaceProps {
  progress: GrammarProgressState;
  onAnswerDrill: (questionId: string, selectedIndex: number, isCorrect: boolean) => void;
  onResetDrills: () => void;
  onToggleRuleMastered: (ruleId: string) => void;
  onToggleWritingFormat: (formatId: string) => void;
}

export function EnglishGrammarWorkspace({
  progress,
  onAnswerDrill,
  onResetDrills,
  onToggleRuleMastered,
  onToggleWritingFormat,
}: EnglishGrammarWorkspaceProps) {
  const [subView, setSubView] = useState<GrammarSubView>('drills');
  const [topicFilter, setTopicFilter] = useState<'all' | GrammarTopicId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  const filteredDrills = useMemo(() => {
    return GRAMMAR_DRILLS.filter((q) => topicFilter === 'all' || q.topicId === topicFilter);
  }, [topicFilter]);

  const filteredRules = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return GRAMMAR_RULES.filter((rule) => {
      if (topicFilter !== 'all' && rule.topicId !== topicFilter) return false;
      if (!q) return true;
      return (
        rule.title.toLowerCase().includes(q) ||
        rule.formula.toLowerCase().includes(q) ||
        rule.explanation.toLowerCase().includes(q)
      );
    });
  }, [topicFilter, searchQuery]);

  const totalAnswered = Object.keys(progress.answeredDrills).length;
  const totalCorrect = Object.values(progress.answeredDrills).filter((a) => a.isCorrect).length;
  const accuracyPct = totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Header & Grammar Mastery Metrics */}
      <section className="rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-white dark:bg-[#24060B] p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#7A1222] dark:text-[#E5C158]">
              CBSE Class 12 English · Accuracy &amp; Expression Studio
            </p>
            <h1 className="mt-1 font-display text-xl sm:text-2xl font-bold tracking-wide text-[#1F080C] dark:text-[#FBF5E9]">
              English Grammar
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs font-mono tabular-nums">
            <div>
              <span className="text-[#5C3B40] dark:text-[#D5BFA8]">Drills: </span>
              <span className="font-semibold text-[#1F080C] dark:text-[#FBF5E9]">
                {totalAnswered}/{GRAMMAR_DRILLS.length}
              </span>
            </div>
            <div>
              <span className="text-[#5C3B40] dark:text-[#D5BFA8]">Accuracy: </span>
              <span className="font-semibold text-[#7A1222] dark:text-[#E5C158]">
                {totalAnswered > 0 ? `${accuracyPct}%` : '—'}
              </span>
            </div>
            <div>
              <span className="text-[#5C3B40] dark:text-[#D5BFA8]">Rules: </span>
              <span className="font-semibold text-[#1F080C] dark:text-[#FBF5E9]">
                {progress.masteredRuleIds.length}/{GRAMMAR_RULES.length}
              </span>
            </div>
          </div>
        </div>

        {/* 3-Tab Sub-Navigation Segmented Control */}
        <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#FAF7F2] dark:bg-[#160306] border border-[#E5D8C5] dark:border-[#D4AF37]/20">
          {(
            [
              { id: 'drills', label: 'Practice Drills', icon: HelpCircle },
              { id: 'rules', label: 'Golden Rules', icon: BookMarked },
              { id: 'writing', label: 'Writing Formats', icon: FileEdit },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = subView === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSubView(tab.id)}
                className={`min-h-[42px] px-3 py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306]'
                    : 'text-[#5C3B40] dark:text-[#D5BFA8] hover:text-[#1F080C] dark:hover:text-[#FBF5E9]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Topic Filter Row (for Drills & Rules) */}
        {subView !== 'writing' && (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => setTopicFilter('all')}
                className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  topicFilter === 'all'
                    ? 'bg-[#7A1222]/15 dark:bg-[#D4AF37]/20 text-[#7A1222] dark:text-[#E5C158] font-semibold border border-[#7A1222]/35 dark:border-[#D4AF37]/40'
                    : 'border border-[#E5D8C5] dark:border-[#D4AF37]/15 text-[#5C3B40] dark:text-[#D5BFA8]'
                }`}
              >
                All Topics
              </button>
              {GRAMMAR_TOPICS.map((topic) => {
                const active = topicFilter === topic.id;
                return (
                  <button
                    key={topic.id}
                    type="button"
                    onClick={() => setTopicFilter(topic.id)}
                    className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#7A1222]/15 dark:bg-[#D4AF37]/20 text-[#7A1222] dark:text-[#E5C158] font-semibold border border-[#7A1222]/35 dark:border-[#D4AF37]/40'
                        : 'border border-[#E5D8C5] dark:border-[#D4AF37]/15 text-[#5C3B40] dark:text-[#D5BFA8]'
                    }`}
                  >
                    {topic.shortLabel}
                  </button>
                );
              })}
            </div>

            {subView === 'drills' && totalAnswered > 0 && (
              <div className="flex items-center gap-2">
                {!confirmReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="min-h-[38px] inline-flex items-center gap-1.5 px-3 rounded-lg border border-[#E5D8C5] dark:border-[#D4AF37]/25 text-xs text-[#5C3B40] dark:text-[#D5BFA8] hover:text-[#7A1222] dark:hover:text-[#E5C158] cursor-pointer whitespace-nowrap"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Drills</span>
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        onResetDrills();
                        setConfirmReset(false);
                      }}
                      className="min-h-[38px] px-3 rounded-lg bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306] text-xs font-semibold cursor-pointer"
                    >
                      Confirm Reset
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="min-h-[38px] px-2.5 rounded-lg border border-[#E5D8C5] dark:border-[#D4AF37]/25 text-xs text-[#5C3B40] dark:text-[#D5BFA8] cursor-pointer"
                    >
                      Cancel
                    </button>
                  </>
                )}
              </div>
            )}

            {subView === 'rules' && (
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-[#8A6D71] dark:text-[#9A8174] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter rules or formulas..."
                  className="w-full min-h-[40px] pl-9 pr-3 rounded-lg border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] text-xs text-[#1F080C] dark:text-[#FBF5E9] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                />
              </div>
            )}
          </div>
        )}
      </section>

      {/* VIEW 1: INTERACTIVE BOARD GRAMMAR DRILLS */}
      {subView === 'drills' && (
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filteredDrills.map((q, index) => {
            const response = progress.answeredDrills[q.id];
            const topicLabel =
              GRAMMAR_TOPICS.find((t) => t.id === q.topicId)?.label ?? q.topicId;

            return (
              <article
                key={q.id}
                className="rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-white dark:bg-[#24060B] p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5C3B40] dark:text-[#D5BFA8]">
                    <span>
                      Q{index + 1} · {topicLabel} · {q.questionType}
                    </span>
                    <span className="font-mono text-[#7A1222] dark:text-[#E5C158]">
                      {q.pyqTag}
                    </span>
                  </div>

                  <p className="text-sm sm:text-[15px] font-medium leading-relaxed text-[#1F080C] dark:text-[#FBF5E9]">
                    {q.prompt}
                  </p>

                  <div className="space-y-2 pt-1">
                    {q.options.map((opt, optIdx) => {
                      const isChosen = response?.selectedIndex === optIdx;
                      const isCorrectOption = q.correctIndex === optIdx;

                      let btnStyle =
                        'border-[#E5D8C5] dark:border-[#D4AF37]/20 bg-[#FAF7F2] dark:bg-[#160306] text-[#1F080C] dark:text-[#FBF5E9] hover:border-[#7A1222]/50 dark:hover:border-[#D4AF37]/50';

                      if (response) {
                        if (isCorrectOption) {
                          btnStyle =
                            'border-emerald-600/50 bg-emerald-600/12 text-emerald-900 dark:text-emerald-200 font-medium';
                        } else if (isChosen && !isCorrectOption) {
                          btnStyle =
                            'border-red-500/50 bg-red-500/12 text-red-900 dark:text-red-200';
                        } else {
                          btnStyle =
                            'border-[#E5D8C5]/70 dark:border-[#D4AF37]/10 bg-transparent text-[#8A6D71] dark:text-[#9A8174] opacity-75';
                        }
                      }

                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => onAnswerDrill(q.id, optIdx, optIdx === q.correctIndex)}
                          className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border text-left text-xs sm:text-sm transition-colors flex items-center justify-between gap-3 cursor-pointer ${btnStyle}`}
                        >
                          <span className="flex items-start gap-2.5">
                            <span className="font-mono font-semibold opacity-80">
                              {String.fromCharCode(65 + optIdx)}.
                            </span>
                            <span>{opt}</span>
                          </span>
                          {response && isCorrectOption && (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                          )}
                          {response && isChosen && !isCorrectOption && (
                            <XCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {response && (
                  <div className="pt-3 border-t border-[#E5D8C5] dark:border-[#D4AF37]/20 text-xs leading-relaxed">
                    <p
                      className={`font-semibold mb-1 ${
                        response.isCorrect
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-amber-700 dark:text-amber-300'
                      }`}
                    >
                      {response.isCorrect
                        ? 'Correct Answer'
                        : `Incorrect — Correct Option: ${String.fromCharCode(65 + q.correctIndex)}`}
                    </p>
                    <p className="text-[#5C3B40] dark:text-[#D5BFA8]">{q.explanation}</p>
                  </div>
                )}
              </article>
            );
          })}
        </section>
      )}

      {/* VIEW 2: GOLDEN GRAMMAR RULES */}
      {subView === 'rules' && (
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filteredRules.length === 0 ? (
            <div className="lg:col-span-2 rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-white dark:bg-[#24060B] p-8 text-center text-sm text-[#5C3B40] dark:text-[#D5BFA8]">
              No grammar rules match your filter. Try clearing the search box.
            </div>
          ) : (
            filteredRules.map((rule) => {
              const mastered = progress.masteredRuleIds.includes(rule.id);
              const topicLabel =
                GRAMMAR_TOPICS.find((t) => t.id === rule.topicId)?.label ?? rule.topicId;

              return (
                <article
                  key={rule.id}
                  className="rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-white dark:bg-[#24060B] p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-medium text-[#7A1222] dark:text-[#E5C158]">
                          {topicLabel}
                        </p>
                        <h2 className="mt-0.5 font-display text-base font-semibold text-[#1F080C] dark:text-[#FBF5E9]">
                          {rule.title}
                        </h2>
                      </div>
                      <button
                        type="button"
                        onClick={() => onToggleRuleMastered(rule.id)}
                        className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          mastered
                            ? 'bg-emerald-600/15 border border-emerald-600/35 text-emerald-700 dark:text-emerald-300'
                            : 'border border-[#E5D8C5] dark:border-[#D4AF37]/30 text-[#5C3B40] dark:text-[#D5BFA8] hover:text-[#1F080C] dark:hover:text-[#FBF5E9]'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>{mastered ? 'Mastered' : 'Mark Mastered'}</span>
                      </button>
                    </div>

                    <div className="rounded-xl bg-[#FAF7F2] dark:bg-[#160306] border border-[#E5D8C5] dark:border-[#D4AF37]/20 px-3.5 py-2.5 font-mono text-xs text-[#7A1222] dark:text-[#E5C158]">
                      {rule.formula}
                    </div>

                    <p className="text-xs sm:text-sm leading-relaxed text-[#38161B] dark:text-[#EADAC7]">
                      {rule.explanation}
                    </p>

                    <div className="space-y-1.5 pt-2 border-t border-[#EFE6D8] dark:border-[#D4AF37]/15 text-xs">
                      <p className="text-[#1F080C] dark:text-[#FBF5E9]">
                        <strong className="text-emerald-700 dark:text-emerald-400">
                          Model Usage:
                        </strong>{' '}
                        {rule.correctExample}
                      </p>
                      <p className="text-[#5C3B40] dark:text-[#D5BFA8]">
                        <strong className="text-amber-700 dark:text-amber-300">
                          Board Trap:
                        </strong>{' '}
                        {rule.boardTrap}
                      </p>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </section>
      )}

      {/* VIEW 3: CBSE WRITING FORMATS */}
      {subView === 'writing' && (
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {WRITING_FORMATS.map((fmt) => {
            const isReviewed = progress.checkedFormats.includes(fmt.id);
            return (
              <article
                key={fmt.id}
                className="rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-white dark:bg-[#24060B] p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="font-display text-base sm:text-lg font-semibold text-[#1F080C] dark:text-[#FBF5E9]">
                        {fmt.title}
                      </h2>
                      <p className="mt-0.5 text-xs font-mono text-[#7A1222] dark:text-[#E5C158]">
                        {fmt.wordLimit} · {fmt.marks}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleWritingFormat(fmt.id)}
                      className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isReviewed
                          ? 'bg-emerald-600/15 border border-emerald-600/35 text-emerald-700 dark:text-emerald-300'
                          : 'border border-[#E5D8C5] dark:border-[#D4AF37]/30 text-[#5C3B40] dark:text-[#D5BFA8]'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>{isReviewed ? 'Revised' : 'Mark Revised'}</span>
                    </button>
                  </div>

                  <ol className="space-y-2 text-xs sm:text-sm text-[#38161B] dark:text-[#EADAC7] list-decimal pl-5 leading-relaxed">
                    {fmt.structure.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                </div>

                <div className="pt-3 border-t border-[#EFE6D8] dark:border-[#D4AF37]/15 text-xs text-[#5C3B40] dark:text-[#D5BFA8]">
                  <strong className="text-[#7A1222] dark:text-[#E5C158]">Examiner Tip:</strong>{' '}
                  {fmt.highScoreTip}
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
