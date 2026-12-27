import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const DEFAULT_MODEL = 'gemini-helium';
const ALLOWED_MODELS = new Set([
  'gemini-helium',
  'gemini-4-hydrogen',
  'gemini-3.5-flash-lite',
]);
const ALLOWED_SUBJECTS = new Set([
  'History',
  'Political Science',
  'Geography',
  'English Elective',
  'Physical Education',
]);
const ALLOWED_IMAGE_MIME = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_IMAGE_BASE64_LEN = 8_000_000; // ~6 MB decoded cap

let cachedAi: GoogleGenAI | null = null;
function getAiClient(): GoogleGenAI {
  if (!cachedAi) {
    cachedAi = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
  }
  return cachedAi;
}

interface EvaluateAnswerBody {
  subject?: unknown;
  maxMarks?: unknown;
  question?: unknown;
  model?: unknown;
  studentAnswer?: unknown;
  markingScheme?: unknown;
  imageBase64?: unknown;
  imageMimeType?: unknown;
}

const STRICT_EVALUATOR_SCHEMA = {
  type: 'object',
  properties: {
    transcription: {
      type: 'string',
      description:
        'Brief transcription of key points read from the handwritten photo plus any illegibility notes.',
    },
    marksAwarded: {
      type: 'number',
      description: 'Numeric score in 0.5 increments between 0 and maxMarks.',
    },
    maxMarks: {
      type: 'number',
      description: 'Numeric maximum marks for the question.',
    },
    breakdown: {
      type: 'object',
      properties: {
        contentAccuracy: {
          type: 'string',
          description:
            'Strict assessment of NCERT factual accuracy, dates, articles, scholars, maps, and examples.',
        },
        structurePresentation: {
          type: 'string',
          description:
            'Explicit check of: Introduction -> Inline Flowchart -> Boxed ALL-CAPS Roman-numeral subheadings -> Indented arrow sub-points (↳) -> Underlined keywords -> Conclusion.',
        },
        completeness: {
          type: 'string',
          description:
            'Whether every sub-part of the question and expected CBSE word/point depth was answered.',
        },
      },
      required: ['contentAccuracy', 'structurePresentation', 'completeness'],
    },
    strengths: {
      type: 'array',
      items: { type: 'string' },
      description: '1 to 2 specific strong points that earned marks.',
    },
    gaps: {
      type: 'array',
      items: { type: 'string' },
      description:
        'Blunt mistakes, missing NCERT facts, vague points, or skipped sub-questions.',
    },
    howToGetFullMarks: {
      type: 'string',
      description:
        'Concise rewritten mini-outline of the exact missing keywords and points needed for full marks.',
    },
    shortQuestionSummary: {
      type: 'string',
      description: '5 to 8 word summary of the question for the tracker table.',
    },
    keyMistakeShort: {
      type: 'string',
      description: 'Short phrase describing the main gap for the tracker table.',
    },
    areaToImproveShort: {
      type: 'string',
      description: 'Short actionable fix for the tracker table.',
    },
  },
  required: [
    'transcription',
    'marksAwarded',
    'maxMarks',
    'breakdown',
    'strengths',
    'gaps',
    'howToGetFullMarks',
    'shortQuestionSummary',
    'keyMistakeShort',
    'areaToImproveShort',
  ],
};

function asCleanString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function asStringArray(value: unknown, maxItems = 6, maxLen = 300): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
    .map((item) => item.trim().slice(0, maxLen))
    .slice(0, maxItems);
}

function roundToHalf(value: number): number {
  return Math.round(value * 2) / 2;
}

function extractErrorInfo(err: unknown): { status: number; message: string } {
  const anyErr = err as {
    status?: number;
    message?: string;
    error?: { code?: number; message?: string };
  };
  const rawStatus = anyErr?.status ?? anyErr?.error?.code ?? 500;
  const rawMsg =
    anyErr?.error?.message ?? anyErr?.message ?? 'Unable to evaluate answer right now.';
  const lower = rawMsg.toLowerCase();

  if (
    rawStatus === 403 ||
    rawStatus === 401 ||
    lower.includes('permission_denied') ||
    lower.includes('api_key_invalid')
  ) {
    return {
      status: 403,
      message:
        'AI evaluation is unavailable because the API key is missing or invalid. Check Settings > Secrets.',
    };
  }
  if (
    rawStatus === 429 ||
    lower.includes('resource_exhausted') ||
    lower.includes('quota')
  ) {
    return {
      status: 429,
      message: 'API quota reached for now. Please wait a moment and try again.',
    };
  }
  if (rawStatus === 404 || lower.includes('not_found')) {
    return {
      status: 502,
      message: 'Selected evaluator model could not be reached. Switch model in Settings and retry.',
    };
  }
  return {
    status: rawStatus >= 400 && rawStatus < 600 ? rawStatus : 500,
    message: 'Evaluation failed due to a server error. Please try again.',
  };
}

function isTransientError(err: unknown): boolean {
  const anyErr = err as { status?: number; code?: string };
  const status = anyErr?.status ?? 0;
  return (
    status >= 500 ||
    status === 503 ||
    anyErr?.code === 'ECONNRESET' ||
    anyErr?.code === 'ETIMEDOUT'
  );
}

const app = express();
app.use(express.json({ limit: '10mb' }));

app.post('/api/evaluate-answer', async (req: Request, res: Response) => {
  if (!process.env.GEMINI_API_KEY || !process.env.GEMINI_API_KEY.trim()) {
    res.status(503).json({
      error: 'Gemini evaluation is not configured yet. Please check Settings > Secrets.',
    });
    return;
  }

  const body = (req.body ?? {}) as EvaluateAnswerBody;
  const rawSubject = asCleanString(body.subject, 80);
  const subject = ALLOWED_SUBJECTS.has(rawSubject) ? rawSubject : 'History';

  const rawModel = asCleanString(body.model, 60);
  const selectedModel = ALLOWED_MODELS.has(rawModel) ? rawModel : DEFAULT_MODEL;

  const parsedMarks = Number(body.maxMarks);
  const maxMarks = Number.isFinite(parsedMarks)
    ? Math.min(20, Math.max(1, Math.round(parsedMarks)))
    : 6;

  const question = asCleanString(body.question, 3000);
  if (question.length < 5) {
    res.status(400).json({ error: 'Please enter the exact CBSE question first.' });
    return;
  }

  const studentAnswer = asCleanString(body.studentAnswer, 12000);
  const markingScheme = asCleanString(body.markingScheme, 5000);

  let cleanBase64 = '';
  let cleanMime = '';
  const rawImage = typeof body.imageBase64 === 'string' ? body.imageBase64.trim() : '';
  if (rawImage.length > 0) {
    const rawMime =
      typeof body.imageMimeType === 'string'
        ? body.imageMimeType.trim().toLowerCase()
        : '';
    if (!ALLOWED_IMAGE_MIME.has(rawMime)) {
      res.status(400).json({
        error: 'Please upload a valid JPG, PNG, or WebP photo of your handwritten answer.',
      });
      return;
    }
    const stripped = rawImage.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '');
    if (stripped.length > MAX_IMAGE_BASE64_LEN) {
      res.status(400).json({
        error: 'Image is too large. Please upload a clearer photo under 6 MB.',
      });
      return;
    }
    if (!/^[A-Za-z0-9+/=]+$/.test(stripped)) {
      res.status(400).json({
        error: 'Invalid image format. Please remove and re-upload your photo.',
      });
      return;
    }
    cleanBase64 = stripped;
    cleanMime = rawMime;
  }

  if (!cleanBase64 && studentAnswer.length < 5) {
    res.status(400).json({
      error: 'Type your answer or upload a photo of your handwritten answer sheet.',
    });
    return;
  }

  const systemInstruction = `You are a strict CBSE Class 12 Humanities Board Exam Evaluator (History, Political Science, Geography, English Elective, Physical Education).
Evaluate the student's answer (handwritten photo and/or typed response) ruthlessly yet accurately against NCERT Class 12 textbook facts and CBSE marking schemes.
Return ONLY valid JSON matching the exact schema.

CRITICAL structure & presentation rubric to explicitly audit inside breakdown.structurePresentation:
1. Introduction (crisp 1–2 line contextual opening)
2. Inline Flowchart / quick visual overview
3. Boxed ALL-CAPS Roman-numeral subheadings (e.g. [ I. CAUSES ])
4. Indented arrow sub-points (↳)
5. Underlined keywords / dates / articles / scholars
6. Conclusion (brief analytical wrap-up)

Be blunt in gaps: list factual errors, vague filler, missing NCERT terms, skipped sub-questions, and missing formatting elements.
Keep strengths strictly to 1–2 real earned strengths.
Keep shortQuestionSummary to 5–8 words.
Keep keyMistakeShort and areaToImproveShort crisp (3–7 words each) so they aggregate cleanly in a tracker dashboard.
Never invent facts not present in the student's answer; note any illegible handwriting in transcription (or say "Evaluated from typed answer." when no photo is provided).`;

  const promptText = [
    `Subject: ${subject}`,
    `Maximum Marks: ${maxMarks}`,
    `Exact Question:\n${question}`,
    markingScheme
      ? `Reference NCERT / CBSE Marking Scheme Value Points:\n${markingScheme}`
      : '',
    studentAnswer
      ? `Student Typed Answer:\n${studentAnswer}`
      : 'Student Answer: Provided in the attached handwritten answer-sheet photo. Transcribe key points first in transcription.',
    cleanBase64 && studentAnswer
      ? 'Note: A handwritten photo is also attached. Consider both the handwritten photo and typed text.'
      : '',
    `Evaluate strictly out of ${maxMarks} marks in 0.5 increments, audit the exact 6-step CBSE topper format, and return the required JSON.`,
  ]
    .filter(Boolean)
    .join('\n\n');

  const inputPayload = cleanBase64
    ? [
        { type: 'image' as const, mime_type: cleanMime, data: cleanBase64 },
        { type: 'text' as const, text: promptText },
      ]
    : promptText;

  const runEvaluation = async () =>
    getAiClient().interactions.create({
      model: selectedModel,
      system_instruction: systemInstruction,
      input: inputPayload,
      generation_config: {
        thinking_level: selectedModel === 'gemini-3.5-flash-lite' ? 'minimal' : 'medium',
      },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: STRICT_EVALUATOR_SCHEMA,
      },
      store: false,
    });

  try {
    let interaction;
    try {
      interaction = await runEvaluation();
    } catch (firstErr) {
      if (isTransientError(firstErr)) {
        await new Promise((r) => setTimeout(r, 800));
        interaction = await runEvaluation();
      } else {
        throw firstErr;
      }
    }

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      res.status(502).json({
        error: 'The evaluator returned an empty response. Please retry with a clearer photo.',
      });
      return;
    }

    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(rawText) as Record<string, unknown>;
    } catch {
      const match = rawText.match(/\{[\s\S]*\}/);
      if (!match) {
        res.status(502).json({
          error: 'Evaluator returned invalid JSON format. Please try again.',
        });
        return;
      }
      parsed = JSON.parse(match[0]) as Record<string, unknown>;
    }

    const rawAwarded = Number(parsed.marksAwarded);
    const marksAwarded = Number.isFinite(rawAwarded)
      ? Math.min(maxMarks, Math.max(0, roundToHalf(rawAwarded)))
      : 0;

    const rawBreakdown =
      parsed.breakdown && typeof parsed.breakdown === 'object'
        ? (parsed.breakdown as Record<string, unknown>)
        : {};

    res.json({
      transcription: asCleanString(parsed.transcription, 3500) || 'No readable text noted.',
      marksAwarded,
      maxMarks,
      breakdown: {
        contentAccuracy:
          asCleanString(rawBreakdown.contentAccuracy, 1000) || 'Checked against NCERT content.',
        structurePresentation:
          asCleanString(rawBreakdown.structurePresentation, 1200) ||
          'Checked against the 6-step CBSE topper format.',
        completeness:
          asCleanString(rawBreakdown.completeness, 1000) ||
          'Checked whether all sub-parts were addressed.',
      },
      strengths: asStringArray(parsed.strengths, 2, 320),
      gaps: asStringArray(parsed.gaps, 8, 320),
      howToGetFullMarks:
        asCleanString(parsed.howToGetFullMarks, 3500) ||
        'Add crisp NCERT keywords, dates, and structured headings.',
      shortQuestionSummary:
        asCleanString(parsed.shortQuestionSummary, 100) ||
        question.split(/\s+/).slice(0, 7).join(' '),
      keyMistakeShort:
        asCleanString(parsed.keyMistakeShort, 120) || 'Missing key NCERT points',
      areaToImproveShort:
        asCleanString(parsed.areaToImproveShort, 120) || 'Add structured headings & facts',
    });
  } catch (err) {
    const info = extractErrorInfo(err);
    console.error('[api/evaluate-answer] error:', info.status);
    res.status(info.status).json({ error: info.message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
      },
      plugins: [
        {
          name: 'disable-hmr-client-ws',
          enforce: 'post',
          transform(code, id) {
            if (id.includes('vite/dist/client/client.mjs')) {
              const patched = code
                .replace(
                  'transport.connect(createHMRHandler(handleMessage));',
                  '/* HMR WebSocket disabled in preview middlewareMode */'
                )
                .replace(
                  'else throw new SendBeforeConnectError("send was called before connect");',
                  'else return;'
                )
                .replace('ws.send(JSON.stringify(data));', 'ws?.send(JSON.stringify(data));');
              return { code: patched, map: null };
            }
            return null;
          },
        },
      ],
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
