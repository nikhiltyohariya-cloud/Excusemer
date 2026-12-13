import { ArrowUpRight, History, Trash2, X } from 'lucide-react';
import { AttemptRecord } from '../../types';
import { formatDuration } from '../../utils/scoring';

interface AttemptHistoryModalProps {
  attempts: AttemptRecord[];
  onClose: () => void;
  onSelectAttempt: (attempt: AttemptRecord) => void;
  onDeleteAttempt: (id: string) => void;
  onClearAll: () => void;
}

export function AttemptHistoryModal({
  attempts,
  onClose,
  onSelectAttempt,
  onDeleteAttempt,
  onClearAll,
}: AttemptHistoryModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="history-modal-title"
    >
      <div className="w-full max-w-3xl max-h-[85vh] rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl flex flex-col overflow-hidden">
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <History className="w-5 h-5 text-blue-700 dark:text-blue-400" />
            <div>
              <h2
                id="history-modal-title"
                className="font-display text-lg font-semibold text-slate-900 dark:text-slate-50"
              >
                Attempt History
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Saved locally in your browser · Open any attempt to review analytics or update subjective self-evaluation
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close history modal"
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-6 flex-1">
          {attempts.length === 0 ? (
            <div className="text-center py-12 space-y-2">
              <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                No completed test attempts yet
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                Start any CBSE Board Paper or the 45-Min Mega Mock Sprint to record scores, section-wise analytics, and self-evaluations.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 pr-4 font-medium">Subject &amp; Mode</th>
                    <th className="py-2.5 px-3 font-medium">Date</th>
                    <th className="py-2.5 px-3 font-medium">Score</th>
                    <th className="py-2.5 px-3 font-medium">Time</th>
                    <th className="py-2.5 pl-3 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                  {attempts.map((att) => (
                    <tr
                      key={att.id}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-3 pr-4">
                        <div className="font-medium text-slate-900 dark:text-slate-100">
                          {att.subjectName} ({att.subjectCode})
                          {att.chapters && att.chapters.length > 0 && (
                            <span className="ml-1.5 text-xs font-normal text-emerald-700 dark:text-emerald-400">
                              ·{' '}
                              {att.chapters.length === 1
                                ? att.chapters[0]
                                : `${att.chapters.length} Chapters Combined`}
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {att.setId ? `${att.setId} · ` : ''}
                          {att.mode === 'board' ? 'Board Mode' : 'Practice'} ·{' '}
                          {att.chapters && att.chapters.length > 0
                            ? 'Chapter Test'
                            : att.scope === 'full'
                              ? 'Full Paper'
                              : att.scope === 'mcq'
                                ? 'MCQs Only'
                                : 'Subjective'}
                        </div>
                      </td>
                      <td className="py-3 px-3 text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap tabular-nums">
                        {new Date(att.completedAt).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </td>
                      <td className="py-3 px-3 font-mono text-xs tabular-nums whitespace-nowrap">
                        <span className="font-semibold text-slate-900 dark:text-slate-100">
                          {att.summary.totalScored}/{att.summary.maxPossibleMarks}
                        </span>{' '}
                        <span className="text-slate-500 dark:text-slate-400">
                          ({att.summary.percentage}%)
                        </span>
                      </td>
                      <td className="py-3 px-3 font-mono text-xs text-slate-600 dark:text-slate-400 tabular-nums whitespace-nowrap">
                        {formatDuration(att.durationSeconds)}
                      </td>
                      <td className="py-3 pl-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onSelectAttempt(att)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-blue-700 hover:bg-blue-800 text-white text-xs font-medium transition-colors cursor-pointer"
                          >
                            Analytics
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteAttempt(att.id)}
                            aria-label={`Delete attempt for ${att.subjectName}`}
                            className="p-1.5 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {attempts.length > 0 && (
          <div className="flex items-center justify-between px-6 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60">
            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {attempts.length} recorded {attempts.length === 1 ? 'attempt' : 'attempts'}
            </span>
            <button
              type="button"
              onClick={onClearAll}
              className="text-xs font-medium text-rose-700 dark:text-rose-400 hover:underline cursor-pointer"
            >
              Clear All History
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
