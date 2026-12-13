import { PlannerState } from '../types';
import {
  DEFAULT_EXAM_DATES,
  DEFAULT_START_DATE_ISO,
  generateDefault60DaySchedule,
} from '../data/plannerSyllabus';

const PLANNER_STORAGE_KEY = 'cbse_2027_daywise_planner_v1';

export function createDefaultPlannerState(
  startDateISO: string = DEFAULT_START_DATE_ISO
): PlannerState {
  return {
    startDateISO,
    slot2Mode: 'night',
    days: generateDefault60DaySchedule(startDateISO),
    examDates: DEFAULT_EXAM_DATES.map((e) => ({ ...e })),
  };
}

export function loadPlannerState(): PlannerState {
  try {
    const raw = localStorage.getItem(PLANNER_STORAGE_KEY);
    if (!raw) return createDefaultPlannerState();
    const parsed = JSON.parse(raw) as Partial<PlannerState>;
    if (
      !parsed ||
      typeof parsed.startDateISO !== 'string' ||
      !Array.isArray(parsed.days) ||
      parsed.days.length !== 60
    ) {
      return createDefaultPlannerState();
    }
    return {
      startDateISO: parsed.startDateISO,
      slot2Mode: parsed.slot2Mode === 'morning' ? 'morning' : 'night',
      days: parsed.days,
      examDates:
        Array.isArray(parsed.examDates) && parsed.examDates.length > 0
          ? parsed.examDates
          : DEFAULT_EXAM_DATES.map((e) => ({ ...e })),
    };
  } catch {
    return createDefaultPlannerState();
  }
}

export function savePlannerState(state: PlannerState): void {
  try {
    localStorage.setItem(PLANNER_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}
