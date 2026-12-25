import express, { type Request, type Response } from 'express';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const MODEL_FALLBACKS = ['gemini-helium', 'gemini-3.5-flash-lite'] as const;

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: { 'User-Agent': 'aistudio-build' },
  },
});

const app = express();
app.use(express.json({ limit: '4mb' }));

function isRateLimitError(error: unknown): boolean {
  const err = error as { status?: number; message?: string };
  const raw = String(err?.message || '');
  return err?.status === 429 || raw.includes('429') || raw.includes('RESOURCE_EXHAUSTED') || raw.includes('Rate limit');
}

async function createInteractionWithFallback(
  params: Omit<Parameters<typeof ai.interactions.create>[0], 'model' | 'stream'>
) {
  let lastError: unknown;
  for (const model of MODEL_FALLBACKS) {
    try {
      return await ai.interactions.create({ ...params, model, stream: false });
    } catch (err) {
      lastError = err;
      if (isRateLimitError(err) && model !== MODEL_FALLBACKS[MODEL_FALLBACKS.length - 1]) {
        console.warn(`[gemini fallback] ${model} hit rate limit; trying next model.`);
        continue;
      }
      throw err;
    }
  }
  throw lastError;
}

function parseGeminiError(error: unknown): { status: number; message: string } {
  const err = error as { status?: number; message?: string; code?: number };
  const raw = err?.message || 'Unexpected AI service error.';
  if (!process.env.GEMINI_API_KEY) {
    return {
      status: 500,
      message: 'API key is not configured yet. Please check Settings > Secrets.',
    };
  }
  if (raw.includes('API_KEY_INVALID') || raw.includes('PERMISSION_DENIED') || err?.status === 403) {
    return {
      status: 403,
      message: 'Please check your API key in Settings > Secrets and try again.',
    };
  }
  if (isRateLimitError(error)) {
    return {
      status: 429,
      message:
        'Daily free-tier AI quota reached. Please try again later or select a billing-enabled API key in Settings > Secrets to continue generating.',
    };
  }
  return {
    status: err?.status && err.status >= 400 && err.status < 600 ? err.status : 500,
    message: raw,
  };
}

function safeJsonParse<T>(rawText: string | undefined, fallbackError: string): T {
  const text = (rawText || '').trim();
  if (!text) {
    throw new Error(fallbackError);
  }
  try {
    return JSON.parse(text) as T;
  } catch {
    const fenced = text.match(/```json\s*([\s\S]*?)\s*```/) || text.match(/(\{[\s\S]*\}|\[[\s\S]*\])/);
    if (fenced) {
      return JSON.parse(fenced[1]) as T;
    }
    throw new Error(fallbackError);
  }
}

const SLIDE_SCHEMA = {
  type: 'object',
  properties: {
    layout: {
      type: 'string',
      enum: ['title', 'bullets', 'two-column', 'stat-grid', 'timeline', 'quote', 'quiz'],
      description: 'Visual slide layout type.',
    },
    kicker: { type: 'string', description: 'Short 1-3 word section label.' },
    title: { type: 'string', description: 'Punchy, clear slide headline (max 9 words).' },
    subtitle: { type: 'string', description: 'Optional 1-sentence subtitle or lead-in.' },
    bullets: {
      type: 'array',
      items: { type: 'string' },
      description: '3 to 5 crisp, scannable student-friendly bullet points (used for bullets layout).',
    },
    leftColumn: {
      type: 'object',
      properties: {
        heading: { type: 'string' },
        items: { type: 'array', items: { type: 'string' } },
      },
      description: 'Left column for two-column comparison layout.',
    },
    rightColumn: {
      type: 'object',
      properties: {
        heading: { type: 'string' },
        items: { type: 'array', items: { type: 'string' } },
      },
      description: 'Right column for two-column comparison layout.',
    },
    stats: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          value: { type: 'string', description: 'Short big figure, e.g. 98%, 4.5B yrs, 2x' },
          label: { type: 'string', description: 'Short label for the stat.' },
          note: { type: 'string', description: 'Brief 6-12 word explanation.' },
        },
        required: ['value', 'label', 'note'],
      },
      description: '3 to 4 key numbers or metrics for stat-grid layout.',
    },
    timeline: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          period: { type: 'string', description: 'Year, step, or stage label (e.g. Step 1, 1789).' },
          heading: { type: 'string', description: 'Short milestone title.' },
          detail: { type: 'string', description: 'Brief 1-sentence description.' },
        },
        required: ['period', 'heading', 'detail'],
      },
      description: '3 to 4 sequential steps or dates for timeline layout.',
    },
    quote: {
      type: 'object',
      properties: {
        text: { type: 'string' },
        author: { type: 'string' },
        context: { type: 'string' },
      },
      description: 'Notable quote or takeaway callout for quote layout.',
    },
    quiz: {
      type: 'object',
      properties: {
        question: { type: 'string' },
        options: {
          type: 'array',
          items: { type: 'string' },
          description: 'Exactly 4 answer choices.',
        },
        correctIndex: {
          type: 'integer',
          description: 'Zero-based index (0-3) of the correct choice.',
        },
        explanation: { type: 'string', description: 'Short explanation shown after answering.' },
      },
      description: 'Interactive audience knowledge check for quiz layout.',
    },
    speakerNotes: {
      type: 'string',
      description: 'Natural 2-4 sentence spoken presenter script tailored for a student.',
    },
    presenter: {
      type: 'string',
      description: 'Optional presenter line for title slide.',
    },
    imageQuery: {
      type: 'string',
      description:
        'Short concrete 2-4 word visual photo search phrase describing a real photograph or illustration for this slide (especially on title, bullets, and quote slides). Example: "coral reef underwater", "solar system planets", "leaf microscope cells".',
    },
    animation: {
      type: 'string',
      enum: ['fade', 'slide-up', 'scale-pop', 'swipe', 'curtain'],
      description:
        'Unique entrance animation specifically suited to THIS slide content. Vary across consecutive slides.',
    },
    shapePreset: {
      type: 'string',
      enum: ['orbits', 'waves', 'blocks', 'prism', 'dots'],
      description:
        'Animated geometric background shapes matching THIS slide topic/meaning (e.g. orbits for cycles/space/atoms, waves for nature/flow/sound, blocks for comparisons/structure, prism for geometry/architecture/logic, dots for data/stats/timelines). Vary across slides.',
    },
    animationReason: {
      type: 'string',
      description:
        'Brief 4-8 word natural explanation of why this animation and shape fit this slide (e.g. "Sweeps forward like a timeline across eras").',
    },
  },
  required: ['layout', 'kicker', 'title', 'speakerNotes', 'animation', 'shapePreset', 'animationReason'],
};

const DECK_SCHEMA = {
  type: 'object',
  properties: {
    title: { type: 'string', description: 'Memorable presentation title.' },
    subtitle: { type: 'string', description: 'One concise descriptive subtitle.' },
    subject: {
      type: 'string',
      enum: ['Science', 'History', 'Literature', 'STEM', 'Economics', 'General'],
    },
    gradeLevel: { type: 'string' },
    suggestedTheme: {
      type: 'string',
      enum: ['editorial-ivory', 'midnight-studio', 'botanical-science', 'swiss-poster', 'solar-humanities'],
    },
    suggestedShapePreset: {
      type: 'string',
      enum: ['orbits', 'waves', 'blocks', 'prism', 'dots'],
      description: 'Best matching animated geometric background shapes for the topic.',
    },
    slides: {
      type: 'array',
      items: SLIDE_SCHEMA,
      description: 'Ordered array of slides forming a cohesive presentation.',
    },
  },
  required: ['title', 'subtitle', 'subject', 'gradeLevel', 'suggestedTheme', 'suggestedShapePreset', 'slides'],
};

const STUDY_PACK_SCHEMA = {
  type: 'object',
  properties: {
    title: { type: 'string' },
    summary: { type: 'string', description: 'Clear 2-3 sentence executive summary for students.' },
    learningObjectives: {
      type: 'array',
      items: { type: 'string' },
      description: '3 to 5 clear learning goals.',
    },
    sections: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          heading: { type: 'string' },
          body: { type: 'string', description: 'Rich, easy-to-read paragraph explaining the concept.' },
          keyPoints: { type: 'array', items: { type: 'string' } },
        },
        required: ['heading', 'body', 'keyPoints'],
      },
      description: '3 to 5 structured study guide sections.',
    },
    vocabulary: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          term: { type: 'string' },
          definition: { type: 'string' },
          example: { type: 'string' },
        },
        required: ['term', 'definition', 'example'],
      },
      description: '5 to 8 essential glossary terms.',
    },
    flashcards: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          front: { type: 'string', description: 'Concise study prompt or question.' },
          back: { type: 'string', description: 'Clear, accurate answer.' },
        },
        required: ['front', 'back'],
      },
      description: '6 to 8 high-value flip flashcards.',
    },
    practiceQuestions: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          question: { type: 'string' },
          answer: { type: 'string' },
        },
        required: ['question', 'answer'],
      },
      description: '4 to 5 exam-style review questions with model answers.',
    },
    studyTips: {
      type: 'array',
      items: { type: 'string' },
      description: '3 practical presentation or exam study tips.',
    },
  },
  required: [
    'title',
    'summary',
    'learningObjectives',
    'sections',
    'vocabulary',
    'flashcards',
    'practiceQuestions',
    'studyTips',
  ],
};

interface FoundImage {
  url: string;
  caption: string;
  title: string;
}

async function fetchWikimediaImages(query: string, limit = 6): Promise<FoundImage[]> {
  const clean = query.trim();
  if (!clean) return [];

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5500);
  try {
    const params = new URLSearchParams({
      action: 'query',
      generator: 'search',
      gsrnamespace: '6',
      gsrlimit: String(Math.min(18, Math.max(8, limit * 3))),
      gsrsearch: `${clean} filetype:bitmap`,
      prop: 'imageinfo',
      iiprop: 'url|mime|size',
      iiurlwidth: '1000',
      format: 'json',
      origin: '*',
    });

    const resp = await fetch(`https://commons.wikimedia.org/w/api.php?${params.toString()}`, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'SlideScholar/1.0 (Student Presentation App)',
      },
    });
    if (!resp.ok) return [];
    const json = (await resp.json()) as {
      query?: {
        pages?: Record<
          string,
          {
            title?: string;
            imageinfo?: Array<{
              url?: string;
              thumburl?: string;
              mime?: string;
              width?: number;
              height?: number;
            }>;
          }
        >;
      };
    };

    const pages = Object.values(json.query?.pages || {});
    const results: FoundImage[] = [];
    const blocked = /logo|icon|flag|coat_of_arms|seal|signature|map_of|chart|diagram_blank|stamp|coin|button|symbol/i;

    for (const page of pages) {
      const info = page.imageinfo?.[0];
      const title = (page.title || '').replace(/^File:/i, '').replace(/\.[a-z0-9]+$/i, '').replace(/_/g, ' ');
      if (!info) continue;
      if (!info.mime || !/^image\/(jpeg|png|webp)$/i.test(info.mime)) continue;
      if ((info.width || 0) < 480 || (info.height || 0) < 320) continue;
      const aspect = (info.width || 1) / Math.max(1, info.height || 1);
      if (aspect < 0.7 || aspect > 2.4) continue;
      if (blocked.test(page.title || '')) continue;
      const url = info.thumburl || info.url;
      if (!url || !url.startsWith('https://')) continue;
      results.push({
        url,
        title: title.slice(0, 72),
        caption: `Wikimedia Commons · ${title.slice(0, 48)}`,
      });
      if (results.length >= limit) break;
    }

    return results;
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

// GET /api/search-images?q=...
app.get('/api/search-images', async (req: Request, res: Response) => {
  const q = String(req.query?.q || '').trim();
  if (!q) {
    res.json({ images: [] });
    return;
  }
  const images = await fetchWikimediaImages(q, 8);
  res.json({ images });
});

// POST /api/generate-deck
app.post('/api/generate-deck', async (req: Request, res: Response) => {
  try {
    const topic = String(req.body?.topic || '').trim();
    const gradeLevel = String(req.body?.gradeLevel || 'High School').trim();
    const slideCount = Math.min(12, Math.max(5, Number(req.body?.slideCount || 7)));
    const tone = String(req.body?.tone || 'Engaging & Clear').trim();
    const preferredTheme = String(req.body?.theme || '').trim();
    const includeQuiz = req.body?.includeQuiz !== false;

    if (!topic) {
      res.status(400).json({ error: 'Please enter a topic or assignment prompt.' });
      return;
    }

    const systemInstruction = [
      'You are an award-winning presentation designer and educator helping students build modern, memorable, animated classroom slide decks with real visuals.',
      'Produce concise, high-impact slide copy — avoid walls of text.',
      'Vary slide layouts across the deck so every slide feels intentionally designed: start with "title", mix "bullets", "two-column", "stat-grid", "timeline", and "quote", and include an interactive "quiz" slide near the end when requested.',
      'Provide a concise, concrete 2-4 word "imageQuery" on the "title" slide, every "bullets" slide, and any "quote" slide so real matching photographs can be fetched (avoid abstract phrases; use concrete nouns like "coral reef underwater" or "steam engine locomotive").',
      'Give EVERY slide its own unique "animation", "shapePreset", and short "animationReason" that specifically matches THAT slide’s meaning and layout. NEVER repeat the exact same animation+shape pair on two consecutive slides.',
      'Guidelines: cycles/space/physics/atoms -> orbits; nature/ocean/biology/sound/flow -> waves; comparisons/building/literature/systems -> blocks; geometry/architecture/quizzes/focus -> prism; data/stats/history/networks -> dots. Use "curtain" or "swipe" for timelines and contrasts, "scale-pop" for big stats and quizzes, "slide-up" for growth/processes, and "fade" for reflective quotes.',
      'Choose a matching "suggestedShapePreset" for the deck cover.',
      'Ensure factual accuracy appropriate to the requested grade level.',
      'Always include helpful spoken presenter notes (2-4 sentences) on every slide so the student knows exactly what to say.',
    ].join(' ');

    const userPrompt = [
      `Create a ${slideCount}-slide student presentation on: "${topic}"`,
      `Audience / Grade Level: ${gradeLevel}`,
      `Presentation Tone: ${tone}`,
      preferredTheme ? `Preferred visual theme: ${preferredTheme}` : '',
      includeQuiz ? 'Include exactly 1 interactive "quiz" slide near the end to engage classmates.' : 'Do not include a quiz slide.',
      'Make the first slide layout "title" with a strong headline, subtitle, and concrete imageQuery.',
      'Make the final slide a crisp memorable takeaway ("bullets" or "quote").',
    ]
      .filter(Boolean)
      .join('\n');

    const interaction = await createInteractionWithFallback({
      input: userPrompt,
      system_instruction: systemInstruction,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: DECK_SCHEMA,
      },
    });

    const deck = safeJsonParse<{
      slides?: Array<Record<string, unknown>>;
      [key: string]: unknown;
    }>(interaction.output_text, 'Could not parse generated presentation slides.');

    // Fetch real matching pictures for visual slides in parallel
    if (Array.isArray(deck.slides)) {
      const usedUrls = new Set<string>();
      await Promise.allSettled(
        deck.slides.map(async (slide) => {
          const layout = String(slide.layout || '');
          const shouldAttach = layout === 'title' || layout === 'bullets' || layout === 'quote';
          const query = String(slide.imageQuery || (layout === 'title' ? topic : '')).trim();
          if (!shouldAttach || !query) return;

          const candidates = await fetchWikimediaImages(query, 5);
          const pick = candidates.find((c) => !usedUrls.has(c.url)) || candidates[0];
          if (pick) {
            usedUrls.add(pick.url);
            slide.imageUrl = pick.url;
            slide.imageCaption = pick.caption;
          }
          slide.showShapes = true;
        })
      );
    }

    res.json({ deck });
  } catch (error) {
    const { status, message } = parseGeminiError(error);
    console.warn(`[generate-deck error] HTTP ${status}: ${message}`);
    res.status(status).json({ error: message });
  }
});

// POST /api/edit-slide
app.post('/api/edit-slide', async (req: Request, res: Response) => {
  try {
    const slide = req.body?.slide;
    const instruction = String(req.body?.instruction || '').trim();
    const deckTitle = String(req.body?.deckTitle || '').trim();
    const gradeLevel = String(req.body?.gradeLevel || 'High School').trim();

    if (!slide || !instruction) {
      res.status(400).json({ error: 'Slide content and editing instruction are required.' });
      return;
    }

    const interaction = await createInteractionWithFallback({
      system_instruction:
        'You are a modern presentation editor helping a student polish one slide in their deck. Keep copy crisp, visual, accurate, and classroom-ready. You may switch layout if the instruction calls for a quiz, comparison, stats, timeline, or quote. Always pick an animation, shapePreset, and brief animationReason tailored to the updated slide content, and return strong spoken speakerNotes.',
      input: `Deck title: "${deckTitle}"\nGrade level: ${gradeLevel}\nCurrent slide JSON:\n${JSON.stringify(
        slide
      )}\n\nStudent editing request:\n"${instruction}"\n\nReturn the updated single slide object.`,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: SLIDE_SCHEMA,
      },
    });

    const updatedSlide = safeJsonParse<Record<string, unknown>>(
      interaction.output_text,
      'Could not parse updated slide.'
    );
    res.json({ slide: updatedSlide });
  } catch (error) {
    const { status, message } = parseGeminiError(error);
    console.warn(`[edit-slide error] HTTP ${status}: ${message}`);
    res.status(status).json({ error: message });
  }
});

// POST /api/add-slide
app.post('/api/add-slide', async (req: Request, res: Response) => {
  try {
    const deckTitle = String(req.body?.deckTitle || '').trim();
    const gradeLevel = String(req.body?.gradeLevel || 'High School').trim();
    const existingTitles = Array.isArray(req.body?.existingTitles)
      ? req.body.existingTitles.map(String)
      : [];
    const layout = String(req.body?.layout || '').trim();
    const prompt = String(req.body?.prompt || '').trim();

    const interaction = await createInteractionWithFallback({
      system_instruction:
        'You are a skilled student presentation coach. Generate one fresh, cohesive slide that fits naturally into the deck without repeating earlier slide titles. Keep copy tight and visual, and assign a tailored animation, shapePreset, and short animationReason that fits this slide specifically.',
      input: [
        `Deck title: "${deckTitle}"`,
        `Grade level: ${gradeLevel}`,
        `Existing slide titles: ${existingTitles.join(' | ') || 'None'}`,
        layout ? `Required layout: ${layout}` : 'Choose the most engaging layout for this slide.',
        prompt ? `Focus for this new slide: ${prompt}` : 'Add the next most helpful educational slide or interactive quiz.',
      ].join('\n'),
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: SLIDE_SCHEMA,
      },
    });

    const newSlide = safeJsonParse<Record<string, unknown>>(
      interaction.output_text,
      'Could not parse new slide.'
    );

    const query = String(newSlide.imageQuery || newSlide.title || deckTitle).trim();
    const slideLayout = String(newSlide.layout || '');
    if (query && (slideLayout === 'title' || slideLayout === 'bullets' || slideLayout === 'quote')) {
      const photos = await fetchWikimediaImages(query, 3);
      if (photos[0]) {
        newSlide.imageUrl = photos[0].url;
        newSlide.imageCaption = photos[0].caption;
      }
    }
    newSlide.showShapes = true;

    res.json({ slide: newSlide });
  } catch (error) {
    const { status, message } = parseGeminiError(error);
    console.warn(`[add-slide error] HTTP ${status}: ${message}`);
    res.status(status).json({ error: message });
  }
});

// POST /api/generate-study-pack
app.post('/api/generate-study-pack', async (req: Request, res: Response) => {
  try {
    const deck = req.body?.deck;
    const topic = String(req.body?.topic || deck?.title || '').trim();
    const gradeLevel = String(req.body?.gradeLevel || deck?.gradeLevel || 'High School').trim();

    if (!topic) {
      res.status(400).json({ error: 'A presentation or topic is required to create a study pack.' });
      return;
    }

    const slideDigest = Array.isArray(deck?.slides)
      ? deck.slides
          .map(
            (s: { title?: string; subtitle?: string; bullets?: string[]; speakerNotes?: string }, i: number) =>
              `Slide ${i + 1}: ${s.title || ''}\n${s.subtitle || ''}\n${(s.bullets || []).join('; ')}\nNotes: ${s.speakerNotes || ''}`
          )
          .join('\n\n')
      : '';

    const interaction = await createInteractionWithFallback({
      system_instruction:
        'You are an academic study guide author creating a printable PDF packet, glossary, interactive flashcards, and exam practice questions for students. Write clearly, accurately, and practically with zero fluff.',
      input: [
        `Create a complete student study guide & printable project handout for: "${topic}"`,
        `Grade level: ${gradeLevel}`,
        slideDigest ? `\nBase it on these presentation slides:\n${slideDigest}` : '',
      ].join('\n'),
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: STUDY_PACK_SCHEMA,
      },
    });

    const studyPack = safeJsonParse<Record<string, unknown>>(
      interaction.output_text,
      'Could not parse study pack.'
    );
    res.json({ studyPack });
  } catch (error) {
    const { status, message } = parseGeminiError(error);
    console.warn(`[generate-study-pack error] HTTP ${status}: ${message}`);
    res.status(status).json({ error: message });
  }
});

// Mount Vite in dev or serve built assets in production
async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const disableHmr = process.env.DISABLE_HMR === 'true';
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: {
        middlewareMode: true,
        ...(disableHmr ? { hmr: false, ws: false, watch: null } : {}),
      },
      appType: 'spa',
    });
    if (disableHmr) {
      // Prevent @vite/client from opening a WebSocket to port 24678 behind the proxy
      app.get('/@vite/client', (_req, res) => {
        res.type('application/javascript').send('export function createHotContext() { return { accept(){}, dispose(){}, prune(){}, invalidate(){}, on(){}, off(){}, send(){}, data: {} }; } export function updateStyle(id, css) { let el = document.querySelector(`style[data-vite-dev-id="${id}"]`); if (!el) { el = document.createElement("style"); el.setAttribute("data-vite-dev-id", id); document.head.appendChild(el); } el.textContent = css; } export function removeStyle(id) { document.querySelector(`style[data-vite-dev-id="${id}"]`)?.remove(); } export function injectQuery(url) { return url; }');
      });
    }
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SlideScholar running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
