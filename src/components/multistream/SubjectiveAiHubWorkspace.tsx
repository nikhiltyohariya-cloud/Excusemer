import { useMemo, useState } from 'react';
import { FileText, Sparkles } from 'lucide-react';
import { SUBJECTIVE_1000_BANK } from '../../data/subjective1000';
import { loadEvaluatedAnswers } from '../../utils/answerEvaluatorStorage';
import { ManualMistakeEntry } from '../../utils/multiStreamStorage';
import { CbseAnswerEvaluatorWorkspace } from './CbseAnswerEvaluatorWorkspace';
import { SubjectiveMegaDrillWorkspace } from './SubjectiveMegaDrillWorkspace';

export type SubjectiveHubTab = 'bank' | 'evaluator';

interface SubjectiveAiHubWorkspaceProps {
  practicedSubjectiveIds: string[];
  needsRevisionIds: string[];
  notes: Record<string, string>;
  initialTab?: SubjectiveHubTab;
  controlledSubjectId?: string;
  controlledChapter?: string;
  onTogglePracticed: (questionId: string) => void;
  onToggleNeedsRevision: (questionId: string) => void;
  onUpdateNote: (questionId: string, text: string) => void;
  onClearScope: (questionIds: string[]) => void;
  onAddManualMistake?: (entry: ManualMistakeEntry) => void;
  onActivity?: () => void;
}

export function SubjectiveAiHubWorkspace({
  practicedSubjectiveIds,
  needsRevisionIds,
  notes,
  initialTab = 'bank',
  controlledSubjectId = 'all',
  controlledChapter = 'all',
  onTogglePracticed,
  onToggleNeedsRevision,
  onUpdateNote,
  onClearScope,
  onAddManualMistake,
  onActivity,
}: SubjectiveAiHubWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<SubjectiveHubTab>(initialTab);
  const [trackerVersion, setTrackerVersion] = useState(0);

  const savedTrackerCount = useMemo(() => {
    void trackerVersion;
    return loadEvaluatedAnswers().length;
  }, [trackerVersion]);

  const bumpTracker = () => setTrackerVersion((v) => v + 1);

  return (
    <div className="space-y-5">
      {/* Dedicated Subjective + AI Answer Checking Hub Header */}
      <section className="rounded-2xl border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-white dark:bg-[#24060B] p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A1222] dark:text-[#E5C158]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Dedicated Section · 2023–2026 Competency PYQs + AI</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1F080C] dark:text-[#FBF5E9]">
            Subjective &amp; AI Answer Checking
          </h1>
          <p className="text-xs sm:text-sm text-[#5C3B40] dark:text-[#D5BFA8]">
            Every question in the {SUBJECTIVE_1000_BANK.length}-question 2023–2026 bank includes built-in strict AI grading (typed or handwritten photo), saved to your permanent tracker.
          </p>
        </div>

        {/* 2-Tab Switcher */}
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl border border-[#E5D8C5] dark:border-[#D4AF37]/30 bg-[#FAF7F2] dark:bg-[#160306] shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('bank')}
            className={`min-h-[42px] px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${
              activeTab === 'bank'
                ? 'bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306]'
                : 'text-[#5C3B40] dark:text-[#D5BFA8] hover:text-[#1F080C] dark:hover:text-[#FBF5E9]'
            }`}
          >
            <FileText className="w-3.5 h-3.5 shrink-0" />
            <span>{SUBJECTIVE_1000_BANK.length} Subj + AI</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('evaluator')}
            className={`min-h-[42px] px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${
              activeTab === 'evaluator'
                ? 'bg-[#7A1222] dark:bg-[#D4AF37] text-white dark:text-[#160306]'
                : 'text-[#5C3B40] dark:text-[#D5BFA8] hover:text-[#1F080C] dark:hover:text-[#FBF5E9]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>Tracker ({savedTrackerCount})</span>
          </button>
        </div>
      </section>

      {activeTab === 'bank' ? (
        <SubjectiveMegaDrillWorkspace
          practicedSubjectiveIds={practicedSubjectiveIds}
          needsRevisionIds={needsRevisionIds}
          notes={notes}
          controlledSubjectId={controlledSubjectId}
          controlledChapter={controlledChapter}
          onTogglePracticed={onTogglePracticed}
          onToggleNeedsRevision={onToggleNeedsRevision}
          onUpdateNote={onUpdateNote}
          onClearScope={onClearScope}
          onAddManualMistake={onAddManualMistake}
          onTrackerUpdated={bumpTracker}
          onActivity={onActivity}
        />
      ) : (
        <CbseAnswerEvaluatorWorkspace
          onAddManualMistake={onAddManualMistake}
          onActivity={onActivity}
          trackerVersion={trackerVersion}
          onTrackerUpdated={bumpTracker}
        />
      )}
    </div>
  );
}
