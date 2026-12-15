import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  RefreshCw,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import {
  GRAMMAR_LAB_TOPICS,
  GRAMMAR_LEARN_CARDS,
  GRAMMAR_QUIZ_QUESTIONS,
  GrammarLabTopicId,
} from '../../data/grammarLabData';
import { GrammarLabProgressState } from '../../utils/multiStreamStorage';

interface EnglishGrammarLabWorkspaceProps {
  streamShortName: string;
  progress: GrammarLabProgressState;
  onToggleLearnedRule: (ruleId: string) => void;
  onAnswerQuestion: (questionId: string, selectedIndex: number, isCorrect: boolean) => void;
  onClearWrongAnswers: (questionIds: string[]) => void;
  onResetAllQuizAnswers: () => void;
}

export function EnglishGrammarLabWorkspace({
  streamShortName,
  progress,
  onToggleLearnedRule,
  onAnswerQuestion,
  onClearWrongAnswers,
  onResetAllQuizAnswers,
}: EnglishGrammarLabWorkspaceProps) {
  const [subTab, setSubTab] = useState<'learn' | 'practice'>('learn');
  const [topicFilter, setTopicFilter] = useState<'all' | GrammarLabTopicId>('all');
  const [expandedRuleIds, setExpandedRuleIds] = useState<string[]>([
    GRAMMAR_LEARN_CARDS[0].id,
  ]);
  const [retryQueueIds, setRetryQueueIds] = useState<string[] | null>(null);
  const [confirmQuizReset, setConfirmQuizReset] = useState(false);

  const learnedSet = useMemo(
    () => new Set(progress.learnedRuleIds),
    [progress.learnedRuleIds]
  );

  const totalRules = GRAMMAR_LEARN_CARDS.length;
  const learnedCount = GRAMMAR_LEARN_CARDS.filter((c) => learnedSet.has(c.id)).length;
  const masteryPercent = totalRules > 0 ? Math.round((learnedCount / totalRules) * 100) : 0;

  const filteredLearnCards = useMemo(() => {
    if (topicFilter === 'all') return GRAMMAR_LEARN_CARDS;
    return GRAMMAR_LEARN_CARDS.filter((c) => c.topicId === topicFilter);
  }, [topicFilter]);

  const baseTopicQuestions = useMemo(() => {
    if (topicFilter === 'all') return GRAMMAR_QUIZ_QUESTIONS;
    return GRAMMAR_QUIZ_QUESTIONS.filter((q) => q.topicId === topicFilter);
  }, [topicFilter]);

  const visibleQuizQuestions = useMemo(() => {
    if (retryQueueIds && retryQueueIds.length > 0) {
      const queueSet = new Set(retryQueueIds);
      return GRAMMAR_QUIZ_QUESTIONS.filter((q) => queueSet.has(q.id));
    }
    return baseTopicQuestions;
  }, [baseTopicQuestions, retryQueueIds]);

  const quizStats = useMemo(() => {
    const scope = baseTopicQuestions;
    let attempted = 0;
    let correct = 0;
    const wrongIds: string[] = [];

    for (const q of scope) {
      const ans = progress.quizAnswers[q.id];
      if (ans) {
        attempted += 1;
        if (ans.isCorrect) {
          correct += 1;
        } else {
          wrongIds.push(q.id);
        }
      }
    }

    return {
      total: scope.length,
      attempted,
      correct,
      wrongIds,
      accuracy: attempted > 0 ? Math.round((correct / attempted) * 100) : 0,
    };
  }, [baseTopicQuestions, progress.quizAnswers]);

  const toggleRuleExpand = (ruleId: string) => {
    setExpandedRuleIds((prev) =>
      prev.includes(ruleId) ? prev.filter((id) => id !== ruleId) : [...prev, ruleId]
    );
  };

  const handleRetryWrong = () => {
    if (quizStats.wrongIds.length === 0) return;
    const idsToRetry = [...quizStats.wrongIds];
    onClearWrongAnswers(idsToRetry);
    setRetryQueueIds(idsToRetry);
  };

  return (
    <div className="space-y-6">
      {/* Header + Sub-Tab Switcher */}
      <section className="rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-white dark:bg-[#24060B] p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A1222] dark:text-[#E5C158]">
              CBSE Class 12 · {streamShortName} Board 2027
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-wide text-[#1F080C] dark:text-[#FBF5E9]">
              English Grammar Lab
            </h1>
            <p className="text-xs sm:text-sm text-[#5C3B40] dark:text-[#D5BFA8]">
              6 CBSE Class 12 high-yield grammar topics · Interactive rules, contrast pairs, exam traps &amp; 36 board-style practice questions
            </p>
          </div>

          {/* Learn / Practice Segmented Control */}
          <div className="inline-flex items-center gap-1 p-1 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] shrink-0 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setSubTab('learn')}
              className={`min-h-[42px] px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${
                subTab === 'learn'
                  ? 'bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306]'
                  : 'text-[#5C3B40] dark:text-[#D5BFA8] hover:text-[#1F080C] dark:hover:text-[#FBF5E9]'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>Learn ({learnedCount}/{totalRules})</span>
            </button>
            <button
              type="button"
              onClick={() => setSubTab('practice')}
              className={`min-h-[42px] px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${
                subTab === 'practice'
                  ? 'bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306]'
                  : 'text-[#5C3B40] dark:text-[#D5BFA8] hover:text-[#1F080C] dark:hover:text-[#FBF5E9]'
              }`}
            >
              <HelpCircle className="w-4 h-4" />
              <span>Practice ({GRAMMAR_QUIZ_QUESTIONS.length} Qs)</span>
            </button>
          </div>
        </div>

        {/* Grammar Mastery Bar */}
        <div className="space-y-1.5 pt-1 border-t border-[#EFE5D7] dark:border-[#D4AF37]/15">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-[#1F080C] dark:text-[#FBF5E9]">
              Grammar Mastery Progress
            </span>
            <span className="font-mono tabular-nums font-bold text-[#7A1222] dark:text-[#E5C158]">
              {learnedCount}/{totalRules} rules learned · {masteryPercent}%
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-[#EFE5D7] dark:bg-[#3A0A12] overflow-hidden">
            <div
              className="h-full bg-[#7A1222] dark:bg-[#E5C158] transition-all duration-300"
              style={{ width: `${masteryPercent}%` }}
            />
          </div>
        </div>
      </section>

      {/* Topic Filter Row */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => {
            setTopicFilter('all');
            setRetryQueueIds(null);
          }}
          className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold border whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
            topicFilter === 'all'
              ? 'border-[#7A1222] dark:border-[#E5C158] bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306]'
              : 'border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-white dark:bg-[#24060B] text-[#5C3B40] dark:text-[#D5BFA8]'
          }`}
        >
          All 6 Topics
        </button>
        {GRAMMAR_LAB_TOPICS.map((topic) => {
          const active = topicFilter === topic.id;
          return (
            <button
              key={topic.id}
              type="button"
              onClick={() => {
                setTopicFilter(topic.id);
                setRetryQueueIds(null);
              }}
              className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold border whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                active
                  ? 'border-[#7A1222] dark:border-[#E5C158] bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306]'
                  : 'border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-white dark:bg-[#24060B] text-[#5C3B40] dark:text-[#D5BFA8] hover:text-[#1F080C] dark:hover:text-[#FBF5E9]'
              }`}
            >
              {topic.shortTitle}
            </button>
          );
        })}
      </div>

      {/* LEARN SUB-TAB */}
      {subTab === 'learn' && (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs text-[#5C3B40] dark:text-[#D5BFA8]">
              Showing <span className="font-mono font-semibold">{filteredLearnCards.length}</span>{' '}
              rule cards · Click any card to inspect formula, Incorrect vs. Correct pairs &amp; Exam Trap
            </p>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setExpandedRuleIds(filteredLearnCards.map((c) => c.id))}
                className="text-xs font-semibold text-[#7A1222] dark:text-[#E5C158] hover:underline cursor-pointer"
              >
                Expand all
              </button>
              <span className="text-[#5C3B40] dark:text-[#D5BFA8]">·</span>
              <button
                type="button"
                onClick={() => setExpandedRuleIds([])}
                className="text-xs font-semibold text-[#5C3B40] dark:text-[#D5BFA8] hover:underline cursor-pointer"
              >
                Collapse all
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {filteredLearnCards.map((card) => {
              const isExpanded = expandedRuleIds.includes(card.id);
              const isLearned = learnedSet.has(card.id);
              const topic = GRAMMAR_LAB_TOPICS.find((t) => t.id === card.topicId);

              return (
                <article
                  key={card.id}
                  className={`rounded-2xl border bg-white dark:bg-[#24060B] overflow-hidden transition-colors ${
                    isLearned
                      ? 'border-emerald-500/45'
                      : 'border-[#E5D8C5] dark:border-[#D4AF37]/25'
                  }`}
                >
                  {/* Collapsible Header */}
                  <div className="flex items-center justify-between gap-3 p-4 sm:p-5">
                    <button
                      type="button"
                      onClick={() => toggleRuleExpand(card.id)}
                      aria-expanded={isExpanded}
                      className="flex-1 min-w-0 text-left flex items-start gap-3 cursor-pointer"
                    >
                      <span className="mt-0.5 text-[#7A1222] dark:text-[#E5C158] shrink-0">
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </span>
                      <div className="min-w-0 space-y-0.5">
                        <div className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#7A1222] dark:text-[#E5C158]">
                          {topic?.title}
                        </div>
                        <h2 className="text-sm sm:text-base font-bold text-[#1F080C] dark:text-[#FBF5E9] leading-snug">
                          {card.title}
                        </h2>
                      </div>
                    </button>

                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={isLearned}
                      onClick={() => onToggleLearnedRule(card.id)}
                      className={`min-h-[40px] px-3 py-1.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors ${
                        isLearned
                          ? 'border-emerald-600 bg-emerald-600 text-white'
                          : 'border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-[#FAF7F2] dark:bg-[#160306] text-[#1F080C] dark:text-[#FBF5E9] hover:bg-[#F3ECE0] dark:hover:bg-[#3A0A12]'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span className="whitespace-nowrap">
                        {isLearned ? 'Learned' : 'Mark as Learned'}
                      </span>
                    </button>
                  </div>

                  {/* Expanded Body */}
                  {isExpanded && (
                    <div className="px-4 sm:px-5 pb-5 pt-1 space-y-4 border-t border-[#EFE5D7] dark:border-[#D4AF37]/15">
                      {/* Formula Box */}
                      <div className="mt-3 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#160306] px-4 py-3">
                        <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7A1222] dark:text-[#E5C158]">
                          Core Formula
                        </div>
                        <div className="mt-1 font-mono text-xs sm:text-sm font-medium text-[#1F080C] dark:text-[#FBF5E9]">
                          {card.formula}
                        </div>
                      </div>

                      <p className="text-xs sm:text-sm text-[#5C3B40] dark:text-[#D5BFA8] leading-relaxed">
                        {card.summary}
                      </p>

                      {/* Incorrect vs. Correct Pairs */}
                      <div className="space-y-2.5">
                        <div className="text-xs font-bold uppercase tracking-[0.1em] text-[#1F080C] dark:text-[#FBF5E9]">
                          Incorrect vs. Correct Examples
                        </div>
                        <div className="grid grid-cols-1 gap-2.5">
                          {card.comparisons.map((pair, idx) => (
                            <div
                              key={idx}
                              className="rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/20 bg-[#FAF7F2]/60 dark:bg-[#160306]/70 p-3.5 grid grid-cols-1 sm:grid-cols-2 gap-3"
                            >
                              <div className="space-y-1">
                                <div className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-rose-700 dark:text-rose-400">
                                  <XCircle className="w-3.5 h-3.5" />
                                  <span>Incorrect</span>
                                </div>
                                <p className="text-xs sm:text-sm text-[#5C3B40] dark:text-[#D5BFA8] line-through decoration-rose-500/60">
                                  {pair.incorrect}
                                </p>
                              </div>
                              <div className="space-y-1">
                                <div className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  <span>Correct</span>
                                </div>
                                <p className="text-xs sm:text-sm font-medium text-[#1F080C] dark:text-[#FBF5E9]">
                                  {pair.correct}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Exam Trap Tip Box (clean hairline border, zero border-l-4) */}
                      <div className="rounded-xl border border-[#D4AF37]/50 bg-[#D4AF37]/10 dark:bg-[#D4AF37]/10 px-4 py-3 flex items-start gap-2.5">
                        <Sparkles className="w-4 h-4 text-[#7A1222] dark:text-[#E5C158] shrink-0 mt-0.5" />
                        <div className="text-xs sm:text-sm leading-relaxed text-[#1F080C] dark:text-[#FBF5E9]">
                          <span className="font-bold text-[#7A1222] dark:text-[#E5C158]">
                            CBSE Exam Trap:{' '}
                          </span>
                          {card.examTrap}
                        </div>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* PRACTICE SUB-TAB */}
      {subTab === 'practice' && (
        <section className="space-y-4">
          {/* Accuracy Tracker & Retry Wrong Answers Bar */}
          <div className="rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-white dark:bg-[#24060B] p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="grid grid-cols-3 gap-4 sm:gap-6">
              <div>
                <div className="text-[11px] uppercase tracking-wider text-[#5C3B40] dark:text-[#D5BFA8]">
                  Attempted
                </div>
                <div className="font-mono tabular-nums text-lg sm:text-xl font-bold text-[#1F080C] dark:text-[#FBF5E9]">
                  {quizStats.attempted}/{quizStats.total}
                </div>
              </div>
              <div>
                <div className="text-[11px] uppercase tracking-wider text-[#5C3B40] dark:text-[#D5BFA8]">
                  Accuracy
                </div>
                <div className="font-mono tabular-nums text-lg sm:text-xl font-bold text-[#7A1222] dark:text-[#E5C158]">
                  {quizStats.accuracy}%
                </div>
              </div>
              <div>
                <div className="text-[11px] uppercase tracking-wider text-[#5C3B40] dark:text-[#D5BFA8]">
                  To Fix
                </div>
                <div className="font-mono tabular-nums text-lg sm:text-xl font-bold text-rose-700 dark:text-rose-400">
                  {quizStats.wrongIds.length}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {retryQueueIds && (
                <button
                  type="button"
                  onClick={() => setRetryQueueIds(null)}
                  className="min-h-[42px] px-3.5 py-2 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-[#FAF7F2] dark:bg-[#160306] text-xs font-semibold text-[#1F080C] dark:text-[#FBF5E9] cursor-pointer"
                >
                  Show All Questions
                </button>
              )}

              <button
                type="button"
                disabled={quizStats.wrongIds.length === 0}
                onClick={handleRetryWrong}
                className="min-h-[42px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#7A1222] hover:bg-[#5E0D19] dark:bg-[#D4AF37] dark:hover:bg-[#E5C158] text-white dark:text-[#160306] disabled:opacity-40 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Retry Wrong Answers ({quizStats.wrongIds.length})</span>
              </button>

              {!confirmQuizReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmQuizReset(true)}
                  className="min-h-[42px] inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 text-xs font-semibold text-[#5C3B40] dark:text-[#D5BFA8] hover:text-[#1F080C] dark:hover:text-[#FBF5E9] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Quiz</span>
                </button>
              ) : (
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-rose-400 dark:border-rose-500/60 bg-rose-50 dark:bg-rose-950/50 text-xs">
                  <AlertTriangle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-300" />
                  <span className="text-rose-800 dark:text-rose-200 font-medium">
                    Clear all answers?
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onResetAllQuizAnswers();
                      setRetryQueueIds(null);
                      setConfirmQuizReset(false);
                    }}
                    className="min-h-[30px] px-2.5 rounded-lg bg-rose-700 text-white font-semibold cursor-pointer"
                  >
                    Yes
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmQuizReset(false)}
                    className="min-h-[30px] px-2 rounded-lg text-rose-800 dark:text-rose-200 cursor-pointer"
                  >
                    No
                  </button>
                </div>
              )}
            </div>
          </div>

          {retryQueueIds && (
            <div className="rounded-xl border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-4 py-2.5 text-xs text-[#1F080C] dark:text-[#FBF5E9] flex items-center justify-between gap-2">
              <span>
                Focused Retry Mode: Re-attempting your{' '}
                <strong className="font-mono">{retryQueueIds.length}</strong> previously missed
                question{retryQueueIds.length === 1 ? '' : 's'}.
              </span>
              <button
                type="button"
                onClick={() => setRetryQueueIds(null)}
                className="font-semibold text-[#7A1222] dark:text-[#E5C158] hover:underline cursor-pointer shrink-0"
              >
                Exit Retry Mode
              </button>
            </div>
          )}

          {/* Quiz Question Cards */}
          <div className="space-y-4">
            {visibleQuizQuestions.map((q, index) => {
              const savedAns = progress.quizAnswers[q.id];
              const topic = GRAMMAR_LAB_TOPICS.find((t) => t.id === q.topicId);

              return (
                <article
                  key={q.id}
                  className="rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/25 bg-white dark:bg-[#24060B] p-4 sm:p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#7A1222] dark:text-[#E5C158]">
                      Q{index + 1} · {topic?.shortTitle} · {q.tag}
                    </span>
                    {savedAns && (
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-bold ${
                          savedAns.isCorrect
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-rose-700 dark:text-rose-400'
                        }`}
                      >
                        {savedAns.isCorrect ? (
                          <>
                            <CheckCircle2 className="w-4 h-4" />
                            <span>Correct</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="w-4 h-4" />
                            <span>Incorrect</span>
                          </>
                        )}
                      </span>
                    )}
                  </div>

                  <p className="text-sm sm:text-base font-semibold text-[#1F080C] dark:text-[#FBF5E9] leading-relaxed">
                    {q.prompt}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {q.options.map((opt, optIdx) => {
                      const letter = String.fromCharCode(65 + optIdx);
                      const isSelected = savedAns?.selectedIndex === optIdx;
                      const isCorrectOption = optIdx === q.correctIndex;

                      let btnStyle =
                        'border-[#E5D8C5] dark:border-[#D4AF37]/20 bg-[#FAF7F2]/60 dark:bg-[#160306]/70 hover:bg-[#FAF7F2] dark:hover:bg-[#3A0A12]/60 text-[#1F080C] dark:text-[#FBF5E9]';

                      if (savedAns) {
                        if (isCorrectOption) {
                          btnStyle =
                            'border-emerald-600 bg-emerald-500/15 text-emerald-950 dark:text-emerald-100';
                        } else if (isSelected && !isCorrectOption) {
                          btnStyle =
                            'border-rose-600 bg-rose-500/15 text-rose-950 dark:text-rose-100';
                        } else {
                          btnStyle =
                            'border-[#E5D8C5]/60 dark:border-[#D4AF37]/10 bg-[#FAF7F2]/30 dark:bg-[#160306]/40 text-[#5C3B40] dark:text-[#C5AE98] opacity-75';
                        }
                      }

                      return (
                        <button
                          key={optIdx}
                          type="button"
                          onClick={() =>
                            onAnswerQuestion(q.id, optIdx, optIdx === q.correctIndex)
                          }
                          className={`min-h-[46px] px-3.5 py-2.5 rounded-xl border text-left flex items-start gap-2.5 transition-colors cursor-pointer ${btnStyle}`}
                        >
                          <span className="font-mono text-xs font-bold mt-0.5 shrink-0">
                            {letter}.
                          </span>
                          <span className="text-xs sm:text-sm leading-snug flex-1">{opt}</span>
                          {savedAns && isCorrectOption && (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                          )}
                          {savedAns && isSelected && !isCorrectOption && (
                            <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {savedAns && (
                    <div
                      className={`rounded-xl border px-4 py-3 text-xs sm:text-sm leading-relaxed ${
                        savedAns.isCorrect
                          ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-950 dark:text-emerald-100'
                          : 'border-rose-500/40 bg-rose-500/10 text-rose-950 dark:text-rose-100'
                      }`}
                    >
                      <span className="font-bold">Explanation: </span>
                      {q.explanation}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
