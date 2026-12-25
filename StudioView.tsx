import React, { useState } from 'react';
import {
  Play,
  Plus,
  Copy,
  Trash2,
  ChevronUp,
  ChevronDown,
  RotateCcw,
  Download,
  FileText,
  Wand2,
  Palette,
  SlidersHorizontal,
  StickyNote,
  Loader2,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  Image as ImageIcon,
  Upload,
  Search,
  X,
} from 'lucide-react';
import {
  AnimationSpeed,
  AnimationStyle,
  Deck,
  ShapePreset,
  Slide,
  SlideLayout,
  ThemeId,
} from '../types/presentation';
import { ANIMATION_OPTIONS, SHAPE_PRESETS, SPEED_OPTIONS, THEME_LIST, suggestSlideMotion } from '../data/themes';
import { SlideCanvas } from './SlideCanvas';
import { exportMarkdown, exportStandaloneHtml } from '../utils/exportDeck';

interface StudioViewProps {
  deck: Deck;
  activeSlideIndex: number;
  onSelectSlide: (index: number) => void;
  onUpdateDeck: (deck: Deck) => void;
  onPresent: (startIndex: number) => void;
  onOpenStudyPack: () => void;
}

type InspectorTab = 'content' | 'design' | 'ai' | 'notes';

const LAYOUT_OPTIONS: Array<{ id: SlideLayout; label: string }> = [
  { id: 'title', label: 'Title Cover' },
  { id: 'bullets', label: 'Key Points' },
  { id: 'two-column', label: 'Two Columns' },
  { id: 'stat-grid', label: 'Big Numbers' },
  { id: 'timeline', label: 'Timeline' },
  { id: 'quote', label: 'Pull Quote' },
  { id: 'quiz', label: 'Class Quiz' },
];

const QUICK_AI_ACTIONS = [
  { label: 'Make clearer & punchier', prompt: 'Tighten the wording so it is clearer, shorter, and easier to read from the back of a classroom.' },
  { label: 'Simplify for students', prompt: 'Rewrite using simpler everyday language and a friendly student-ready analogy while keeping facts accurate.' },
  { label: 'Add real-world example', prompt: 'Include concrete real-world examples students recognize inside the content and speaker notes.' },
  { label: 'Convert to comparison', prompt: 'Convert this slide into a two-column layout comparing two key sides, ideas, or processes.' },
  { label: 'Turn into class quiz', prompt: 'Transform this slide topic into an engaging 4-option multiple choice quiz slide with a clear explanation.' },
  { label: 'Expand speaker notes', prompt: 'Keep the visual slide concise, but write fuller, natural spoken presenter notes (4-5 sentences) with an opening hook.' },
];

export const StudioView: React.FC<StudioViewProps> = ({
  deck,
  activeSlideIndex,
  onSelectSlide,
  onUpdateDeck,
  onPresent,
  onOpenStudyPack,
}) => {
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>('content');
  const [replayKey, setReplayKey] = useState(0);
  const [direction, setDirection] = useState<'next' | 'prev'>('next');
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiBusy, setAiBusy] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [addingSlide, setAddingSlide] = useState(false);
  const [photoQuery, setPhotoQuery] = useState('');
  const [photoResults, setPhotoResults] = useState<Array<{ url: string; title: string; caption: string }>>([]);
  const [searchingPhotos, setSearchingPhotos] = useState(false);
  const [photoSearchDone, setPhotoSearchDone] = useState(false);

  const safeIndex = Math.min(Math.max(0, activeSlideIndex), Math.max(0, deck.slides.length - 1));
  const activeSlide = deck.slides[safeIndex];

  const handleSearchPhotos = async (customQuery?: string) => {
    const q = (customQuery ?? (photoQuery || activeSlide?.imageQuery || activeSlide?.title || deck.title)).trim();
    if (!q) return;
    setPhotoQuery(q);
    setSearchingPhotos(true);
    setPhotoSearchDone(false);
    try {
      const res = await fetch(`/api/search-images?q=${encodeURIComponent(q)}`);
      const data = await res.json();
      setPhotoResults(Array.isArray(data.images) ? data.images : []);
    } catch {
      setPhotoResults([]);
    } finally {
      setSearchingPhotos(false);
      setPhotoSearchDone(true);
    }
  };

  const handleUploadImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateSlide((s) => ({
          ...s,
          imageUrl: reader.result as string,
          imageCaption: file.name,
        }));
        setReplayKey((k) => k + 1);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const updateSlide = (updater: (slide: Slide) => Slide) => {
    const nextSlides = deck.slides.map((s, idx) => (idx === safeIndex ? updater(s) : s));
    onUpdateDeck({ ...deck, slides: nextSlides, updatedAt: new Date().toISOString() });
  };

  const handleLayoutChange = (layout: SlideLayout) => {
    updateSlide((s) => {
      const updated: Slide = { ...s, layout };
      if (layout === 'bullets' && !updated.bullets?.length) {
        updated.bullets = ['First key takeaway', 'Second supporting point', 'Third memorable detail'];
      }
      if (layout === 'two-column' && (!updated.leftColumn || !updated.rightColumn)) {
        updated.leftColumn = updated.leftColumn || { heading: 'First Side', items: ['Point one', 'Point two'] };
        updated.rightColumn = updated.rightColumn || { heading: 'Second Side', items: ['Point one', 'Point two'] };
      }
      if (layout === 'stat-grid' && !updated.stats?.length) {
        updated.stats = [
          { value: '3', label: 'Core Parts', note: 'Main pillars of this idea' },
          { value: '100%', label: 'Essential', note: 'Key concept for exams' },
          { value: '2x', label: 'Impact', note: 'Helps clarify the big picture' },
        ];
      }
      if (layout === 'timeline' && !updated.timeline?.length) {
        updated.timeline = [
          { period: 'Step 1', heading: 'Starting Point', detail: 'Describe how the process begins.' },
          { period: 'Step 2', heading: 'Turning Point', detail: 'Explain the key change or reaction.' },
          { period: 'Step 3', heading: 'Final Outcome', detail: 'Summarize the end result.' },
        ];
      }
      if (layout === 'quote' && !updated.quote) {
        updated.quote = { text: s.title, author: 'Key Principle', context: deck.title };
      }
      if (layout === 'quiz' && !updated.quiz) {
        updated.quiz = {
          question: `What is the main takeaway from "${s.title}"?`,
          options: ['Option A', 'Option B', 'Option C', 'Option D'],
          correctIndex: 0,
          explanation: 'Explain clearly why this option is correct.',
        };
      }
      return updated;
    });
    setReplayKey((k) => k + 1);
  };

  const addBlankSlide = () => {
    const newSlide: Slide = {
      id: `slide-${Date.now()}`,
      layout: 'bullets',
      kicker: 'New Section',
      title: 'Key Point Heading',
      subtitle: 'Add a concise lead-in sentence.',
      bullets: ['First clear idea', 'Second supporting example', 'Third takeaway for your class'],
      speakerNotes: 'Introduce this point in your own words and pause briefly for questions.',
    };
    const nextSlides = [...deck.slides];
    nextSlides.splice(safeIndex + 1, 0, newSlide);
    onUpdateDeck({ ...deck, slides: nextSlides, updatedAt: new Date().toISOString() });
    setDirection('next');
    onSelectSlide(safeIndex + 1);
  };

  const addAiSlide = async () => {
    setAddingSlide(true);
    setAiError(null);
    try {
      const res = await fetch('/api/add-slide', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          deckTitle: deck.title,
          gradeLevel: deck.gradeLevel,
          existingTitles: deck.slides.map((s) => s.title),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not add AI slide.');
      const newSlide: Slide = {
        ...data.slide,
        id: `slide-ai-${Date.now()}`,
      };
      const nextSlides = [...deck.slides];
      nextSlides.splice(safeIndex + 1, 0, newSlide);
      onUpdateDeck({ ...deck, slides: nextSlides, updatedAt: new Date().toISOString() });
      setDirection('next');
      onSelectSlide(safeIndex + 1);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Failed to generate slide.');
      setInspectorTab('ai');
    } finally {
      setAddingSlide(false);
    }
  };

  const duplicateSlide = (idx: number) => {
    const src = deck.slides[idx];
    if (!src) return;
    const copy: Slide = JSON.parse(JSON.stringify(src));
    copy.id = `slide-${Date.now()}`;
    const nextSlides = [...deck.slides];
    nextSlides.splice(idx + 1, 0, copy);
    onUpdateDeck({ ...deck, slides: nextSlides, updatedAt: new Date().toISOString() });
    onSelectSlide(idx + 1);
  };

  const deleteSlide = (idx: number) => {
    if (deck.slides.length <= 1) return;
    const nextSlides = deck.slides.filter((_, i) => i !== idx);
    onUpdateDeck({ ...deck, slides: nextSlides, updatedAt: new Date().toISOString() });
    onSelectSlide(Math.max(0, Math.min(idx, nextSlides.length - 1)));
  };

  const moveSlide = (idx: number, delta: -1 | 1) => {
    const target = idx + delta;
    if (target < 0 || target >= deck.slides.length) return;
    const nextSlides = [...deck.slides];
    const [item] = nextSlides.splice(idx, 1);
    nextSlides.splice(target, 0, item);
    onUpdateDeck({ ...deck, slides: nextSlides, updatedAt: new Date().toISOString() });
    onSelectSlide(target);
  };

  const runAiEdit = async (instruction: string) => {
    if (!activeSlide || !instruction.trim() || aiBusy) return;
    setAiBusy(true);
    setAiError(null);
    try {
      const res = await fetch('/api/edit-slide', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slide: activeSlide,
          instruction: instruction.trim(),
          deckTitle: deck.title,
          gradeLevel: deck.gradeLevel,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not edit slide.');
      const updated: Slide = {
        ...data.slide,
        id: activeSlide.id,
        imageUrl: activeSlide.imageUrl,
        imageCaption: activeSlide.imageCaption,
        showShapes: activeSlide.showShapes !== false,
      };
      const nextSlides = deck.slides.map((s, i) => (i === safeIndex ? updated : s));
      onUpdateDeck({ ...deck, slides: nextSlides, updatedAt: new Date().toISOString() });
      setAiPrompt('');
      setReplayKey((k) => k + 1);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Editing failed.');
    } finally {
      setAiBusy(false);
    }
  };

  const totalWords = deck.slides.reduce(
    (sum, s) => sum + (s.speakerNotes || '').trim().split(/\s+/).filter(Boolean).length,
    0
  );
  const estMinutes = Math.max(1, Math.round(totalWords / 125));

  if (!activeSlide) return null;

  return (
    <div className="no-print flex flex-col min-h-[calc(100vh-4rem)] bg-[#F7F8FA]">
      {/* Studio Action Toolbar */}
      <div className="border-b border-slate-200 bg-white">
        <div className="max-w-[1440px] mx-auto px-5 md:px-8 py-3 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0 flex-1">
            <input
              type="text"
              value={deck.title}
              onChange={(e) =>
                onUpdateDeck({ ...deck, title: e.target.value, updatedAt: new Date().toISOString() })
              }
              aria-label="Presentation title"
              className="font-display text-lg font-bold text-[#111827] bg-transparent border border-transparent hover:border-slate-200 focus:border-blue-600 focus:bg-slate-50 rounded-md px-2 py-1 min-w-0 flex-1 max-w-md focus:outline-none"
            />
            <span className="hidden lg:inline text-xs text-slate-500 whitespace-nowrap font-mono-num">
              {deck.slides.length} slides · ~{estMinutes} min talk · {deck.gradeLevel}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            <button
              type="button"
              onClick={onOpenStudyPack}
              className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" />
              Study PDF
            </button>
            <button
              type="button"
              onClick={() => exportStandaloneHtml(deck)}
              className="px-3 py-1.5 text-xs font-semibold text-slate-700 border border-slate-200 bg-white hover:bg-slate-50 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              HTML Deck
            </button>
            <button
              type="button"
              onClick={() => exportMarkdown(deck)}
              className="hidden sm:flex px-3 py-1.5 text-xs font-semibold text-slate-700 border border-slate-200 bg-white hover:bg-slate-50 rounded-lg transition-colors items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              Notes .md
            </button>
            <button
              type="button"
              onClick={() => onPresent(safeIndex)}
              className="px-4 py-1.5 text-xs font-semibold text-white bg-[#111827] hover:bg-slate-800 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              Present
            </button>
          </div>
        </div>
      </div>

      {/* Main 3-Pane Studio Workspace */}
      <div className="flex-1 max-w-[1440px] w-full mx-auto grid grid-cols-1 lg:grid-cols-[220px_minmax(0,1fr)_340px] gap-0 min-h-0">
        {/* Left Filmstrip Rail */}
        <aside className="border-b lg:border-b-0 lg:border-r border-slate-200 bg-white p-3 flex flex-col gap-3 max-h-[260px] lg:max-h-[calc(100vh-8rem)] overflow-y-auto thin-scroll">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={addBlankSlide}
              className="flex-1 py-1.5 px-2 text-xs font-semibold text-slate-700 border border-slate-200 hover:bg-slate-50 rounded-lg flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              Blank
            </button>
            <button
              type="button"
              onClick={addAiSlide}
              disabled={addingSlide}
              className="flex-1 py-1.5 px-2 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap disabled:opacity-60"
            >
              {addingSlide ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Wand2 className="w-3.5 h-3.5" />}
              AI Slide
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 gap-2.5">
            {deck.slides.map((slide, idx) => {
              const active = idx === safeIndex;
              return (
                <div
                  key={slide.id}
                  className={`group rounded-lg p-1.5 border transition-all ${
                    active ? 'border-blue-600 bg-blue-50/40' : 'border-transparent hover:bg-slate-50'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setDirection(idx >= safeIndex ? 'next' : 'prev');
                      onSelectSlide(idx);
                    }}
                    className="w-full text-left cursor-pointer focus-visible:outline-none"
                  >
                    <SlideCanvas
                      slide={slide}
                      slideIndex={idx}
                      totalSlides={deck.slides.length}
                      themeId={deck.theme}
                      animationStyle={deck.animation}
                      animationSpeed={deck.animationSpeed}
                      shapePreset={deck.shapePreset || 'orbits'}
                      thumbnail
                    />
                  </button>
                  <div className="flex items-center justify-between pt-1.5 px-0.5 text-[11px] text-slate-500">
                    <span className="font-mono-num">{String(idx + 1).padStart(2, '0')}</span>
                    <div className="flex items-center gap-0.5 opacity-80 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity">
                      <button
                        type="button"
                        onClick={() => moveSlide(idx, -1)}
                        disabled={idx === 0}
                        className="p-0.5 hover:text-slate-900 disabled:opacity-30 cursor-pointer"
                        aria-label="Move slide up"
                      >
                        <ChevronUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveSlide(idx, 1)}
                        disabled={idx === deck.slides.length - 1}
                        className="p-0.5 hover:text-slate-900 disabled:opacity-30 cursor-pointer"
                        aria-label="Move slide down"
                      >
                        <ChevronDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => duplicateSlide(idx)}
                        className="p-0.5 hover:text-slate-900 cursor-pointer"
                        aria-label="Duplicate slide"
                      >
                        <Copy className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteSlide(idx)}
                        disabled={deck.slides.length <= 1}
                        className="p-0.5 hover:text-red-600 disabled:opacity-30 cursor-pointer"
                        aria-label="Delete slide"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </aside>

        {/* Center Live Animated Canvas Stage */}
        <main className="p-5 md:p-8 flex flex-col items-center justify-center min-w-0">
          <div className="w-full max-w-[880px]">
            <SlideCanvas
              slide={activeSlide}
              slideIndex={safeIndex}
              totalSlides={deck.slides.length}
              themeId={deck.theme}
              animationStyle={deck.animation}
              animationSpeed={deck.animationSpeed}
              shapePreset={deck.shapePreset || 'orbits'}
              direction={direction}
              replayKey={replayKey}
              interactiveQuiz
            />

            {/* Stage Controls Below Canvas */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-lg">
                <button
                  type="button"
                  onClick={() => {
                    if (safeIndex > 0) {
                      setDirection('prev');
                      onSelectSlide(safeIndex - 1);
                    }
                  }}
                  disabled={safeIndex === 0}
                  className="p-1.5 rounded-md hover:bg-slate-100 disabled:opacity-35 cursor-pointer"
                  aria-label="Previous slide"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="font-mono-num text-xs px-2.5 text-slate-700">
                  {safeIndex + 1} / {deck.slides.length}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    if (safeIndex < deck.slides.length - 1) {
                      setDirection('next');
                      onSelectSlide(safeIndex + 1);
                    }
                  }}
                  disabled={safeIndex === deck.slides.length - 1}
                  className="p-1.5 rounded-md hover:bg-slate-100 disabled:opacity-35 cursor-pointer"
                  aria-label="Next slide"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center gap-3 text-xs text-slate-500 min-w-0">
                <span className="hidden sm:inline truncate max-w-[380px]">
                  <span className="font-medium text-slate-700 capitalize">
                    {(activeSlide.animation || deck.animation).replace('-', ' ')} ·{' '}
                    {activeSlide.shapePreset || deck.shapePreset || 'orbits'}
                  </span>
                  {activeSlide.animationReason ? ` — ${activeSlide.animationReason}` : ''}
                </span>
                <button
                  type="button"
                  onClick={() => setReplayKey((k) => k + 1)}
                  className="px-3 py-1.5 font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Replay Animation
                </button>
              </div>
            </div>
          </div>
        </main>

        {/* Right Inspector & AI Edit Rail */}
        <aside className="border-t lg:border-t-0 lg:border-l border-slate-200 bg-white flex flex-col lg:max-h-[calc(100vh-8rem)]">
          {/* Inspector Segmented Tabs */}
          <div className="p-2 border-b border-slate-200 grid grid-cols-4 gap-1 bg-slate-50">
            {[
              { id: 'content' as const, label: 'Edit', icon: SlidersHorizontal },
              { id: 'design' as const, label: 'Design', icon: Palette },
              { id: 'ai' as const, label: 'AI Edit', icon: Wand2 },
              { id: 'notes' as const, label: 'Notes', icon: StickyNote },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = inspectorTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setInspectorTab(tab.id)}
                  className={`py-2 px-1 rounded-md text-xs font-semibold flex flex-col items-center gap-1 transition-colors cursor-pointer whitespace-nowrap ${
                    active ? 'bg-white text-[#111827] shadow-sm' : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex-1 overflow-y-auto thin-scroll p-4 space-y-5">
            {inspectorTab === 'content' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Section kicker</label>
                  <input
                    type="text"
                    value={activeSlide.kicker}
                    onChange={(e) => updateSlide((s) => ({ ...s, kicker: e.target.value }))}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Slide title</label>
                  <textarea
                    rows={2}
                    value={activeSlide.title}
                    onChange={(e) => updateSlide((s) => ({ ...s, title: e.target.value }))}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                {/* Slide Picture Picker */}
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                      <ImageIcon className="w-3.5 h-3.5 text-blue-600" />
                      Slide picture
                    </span>
                    <div className="flex items-center gap-2">
                      <label className="text-[11px] font-semibold text-blue-700 hover:underline flex items-center gap-1 cursor-pointer">
                        <Upload className="w-3 h-3" />
                        Upload
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleUploadImage}
                          className="hidden"
                        />
                      </label>
                      {activeSlide.imageUrl && (
                        <button
                          type="button"
                          onClick={() => updateSlide((s) => ({ ...s, imageUrl: undefined, imageCaption: undefined }))}
                          className="text-[11px] font-medium text-red-600 hover:underline flex items-center gap-0.5 cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                          Remove
                        </button>
                      )}
                    </div>
                  </div>

                  {activeSlide.imageUrl && (
                    <div className="rounded-lg overflow-hidden border border-slate-200 aspect-[16/9] bg-white">
                      <img
                        src={activeSlide.imageUrl}
                        alt={activeSlide.imageCaption || activeSlide.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={photoQuery}
                      onChange={(e) => setPhotoQuery(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleSearchPhotos();
                        }
                      }}
                      placeholder={activeSlide.imageQuery || 'Search photos...'}
                      className="flex-1 min-w-0 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                    <button
                      type="button"
                      onClick={() => handleSearchPhotos()}
                      disabled={searchingPhotos}
                      className="px-2.5 py-1.5 rounded-lg bg-[#111827] hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer disabled:opacity-60 whitespace-nowrap"
                    >
                      {searchingPhotos ? <Loader2 className="w-3 h-3 animate-spin" /> : <Search className="w-3 h-3" />}
                      Find
                    </button>
                  </div>

                  {photoResults.length > 0 && (
                    <div className="grid grid-cols-3 gap-1.5 pt-1">
                      {photoResults.slice(0, 6).map((img, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => {
                            updateSlide((s) => ({
                              ...s,
                              imageUrl: img.url,
                              imageCaption: img.caption,
                            }));
                            setReplayKey((k) => k + 1);
                          }}
                          className={`aspect-[4/3] rounded-md overflow-hidden border transition-all cursor-pointer ${
                            activeSlide.imageUrl === img.url
                              ? 'border-blue-600 ring-2 ring-blue-600/30'
                              : 'border-slate-200 hover:border-blue-400'
                          }`}
                          title={img.title}
                        >
                          <img
                            src={img.url}
                            alt={img.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  )}

                  {photoSearchDone && photoResults.length === 0 && (
                    <p className="text-[11px] text-slate-500">No photos found. Try a simpler noun.</p>
                  )}

                  {!['title', 'bullets', 'quote'].includes(activeSlide.layout) && activeSlide.imageUrl && (
                    <p className="text-[11px] text-slate-500">
                      Switch layout to Title, Key Points, or Quote to display this photo on the slide.
                    </p>
                  )}
                </div>
                {(activeSlide.layout === 'title' ||
                  activeSlide.layout === 'bullets' ||
                  activeSlide.layout === 'stat-grid') && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Subtitle</label>
                    <textarea
                      rows={2}
                      value={activeSlide.subtitle || ''}
                      onChange={(e) => updateSlide((s) => ({ ...s, subtitle: e.target.value }))}
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                )}

                {activeSlide.layout === 'title' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Presenter line</label>
                    <input
                      type="text"
                      value={activeSlide.presenter || ''}
                      onChange={(e) => updateSlide((s) => ({ ...s, presenter: e.target.value }))}
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                )}

                {activeSlide.layout === 'bullets' && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-600">Bullet points</span>
                      <button
                        type="button"
                        onClick={() =>
                          updateSlide((s) => ({ ...s, bullets: [...(s.bullets || []), 'New takeaway'] }))
                        }
                        className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
                      >
                        + Add line
                      </button>
                    </div>
                    {(activeSlide.bullets || []).map((bullet, bi) => (
                      <div key={bi} className="flex gap-1.5 items-start">
                        <textarea
                          rows={2}
                          value={bullet}
                          onChange={(e) =>
                            updateSlide((s) => {
                              const next = [...(s.bullets || [])];
                              next[bi] = e.target.value;
                              return { ...s, bullets: next };
                            })
                          }
                          className="flex-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-600"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updateSlide((s) => ({
                              ...s,
                              bullets: (s.bullets || []).filter((_, i) => i !== bi),
                            }))
                          }
                          className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                          aria-label="Remove bullet"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {activeSlide.layout === 'two-column' && (
                  <div className="space-y-4">
                    {(['leftColumn', 'rightColumn'] as const).map((key, ci) => {
                      const col = activeSlide[key] || { heading: '', items: [] };
                      return (
                        <div key={key} className="space-y-2 pt-2 border-t border-slate-100">
                          <label className="block text-xs font-semibold text-slate-600">
                            {ci === 0 ? 'Left column' : 'Right column'}
                          </label>
                          <input
                            type="text"
                            value={col.heading}
                            onChange={(e) =>
                              updateSlide((s) => ({
                                ...s,
                                [key]: { ...col, heading: e.target.value },
                              }))
                            }
                            className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold"
                          />
                          <textarea
                            rows={4}
                            value={(col.items || []).join('\n')}
                            onChange={(e) =>
                              updateSlide((s) => ({
                                ...s,
                                [key]: {
                                  ...col,
                                  items: e.target.value.split('\n'),
                                },
                              }))
                            }
                            placeholder="One item per line"
                            className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                          />
                        </div>
                      );
                    })}
                  </div>
                )}

                {activeSlide.layout === 'stat-grid' && (
                  <div className="space-y-3">
                    <span className="text-xs font-semibold text-slate-600">Stat cards</span>
                    {(activeSlide.stats || []).map((st, si) => (
                      <div key={si} className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5">
                        <div className="grid grid-cols-2 gap-1.5">
                          <input
                            type="text"
                            value={st.value}
                            onChange={(e) =>
                              updateSlide((s) => {
                                const next = [...(s.stats || [])];
                                next[si] = { ...next[si], value: e.target.value };
                                return { ...s, stats: next };
                              })
                            }
                            placeholder="Value"
                            className="rounded border border-slate-200 bg-white px-2 py-1 text-xs font-mono-num font-semibold"
                          />
                          <input
                            type="text"
                            value={st.label}
                            onChange={(e) =>
                              updateSlide((s) => {
                                const next = [...(s.stats || [])];
                                next[si] = { ...next[si], label: e.target.value };
                                return { ...s, stats: next };
                              })
                            }
                            placeholder="Label"
                            className="rounded border border-slate-200 bg-white px-2 py-1 text-xs"
                          />
                        </div>
                        <input
                          type="text"
                          value={st.note}
                          onChange={(e) =>
                            updateSlide((s) => {
                              const next = [...(s.stats || [])];
                              next[si] = { ...next[si], note: e.target.value };
                              return { ...s, stats: next };
                            })
                          }
                          placeholder="Short explanation"
                          className="w-full rounded border border-slate-200 bg-white px-2 py-1 text-xs"
                        />
                      </div>
                    ))}
                  </div>
                )}

                {activeSlide.layout === 'timeline' && (
                  <div className="space-y-3">
                    <span className="text-xs font-semibold text-slate-600">Timeline steps</span>
                    {(activeSlide.timeline || []).map((step, ti) => (
                      <div key={ti} className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5">
                        <div className="grid grid-cols-2 gap-1.5">
                          <input
                            type="text"
                            value={step.period}
                            onChange={(e) =>
                              updateSlide((s) => {
                                const next = [...(s.timeline || [])];
                                next[ti] = { ...next[ti], period: e.target.value };
                                return { ...s, timeline: next };
                              })
                            }
                            className="rounded border border-slate-200 bg-white px-2 py-1 text-xs font-mono-num"
                          />
                          <input
                            type="text"
                            value={step.heading}
                            onChange={(e) =>
                              updateSlide((s) => {
                                const next = [...(s.timeline || [])];
                                next[ti] = { ...next[ti], heading: e.target.value };
                                return { ...s, timeline: next };
                              })
                            }
                            className="rounded border border-slate-200 bg-white px-2 py-1 text-xs font-medium"
                          />
                        </div>
                        <textarea
                          rows={2}
                          value={step.detail}
                          onChange={(e) =>
                            updateSlide((s) => {
                              const next = [...(s.timeline || [])];
                              next[ti] = { ...next[ti], detail: e.target.value };
                              return { ...s, timeline: next };
                            })
                          }
                          className="w-full rounded border border-slate-200 bg-white px-2 py-1 text-xs"
                        />
                      </div>
                    ))}
                  </div>
                )}

                {activeSlide.layout === 'quote' && (
                  <div className="space-y-2.5">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Quote text</label>
                      <textarea
                        rows={3}
                        value={activeSlide.quote?.text || ''}
                        onChange={(e) =>
                          updateSlide((s) => ({
                            ...s,
                            quote: { author: '', ...(s.quote || {}), text: e.target.value },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Author</label>
                      <input
                        type="text"
                        value={activeSlide.quote?.author || ''}
                        onChange={(e) =>
                          updateSlide((s) => ({
                            ...s,
                            quote: { text: '', ...(s.quote || {}), author: e.target.value },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                      />
                    </div>
                  </div>
                )}

                {activeSlide.layout === 'quiz' && activeSlide.quiz && (
                  <div className="space-y-2.5">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Quiz question</label>
                      <textarea
                        rows={2}
                        value={activeSlide.quiz.question}
                        onChange={(e) =>
                          updateSlide((s) => ({
                            ...s,
                            quiz: { ...s.quiz!, question: e.target.value },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                      />
                    </div>
                    {activeSlide.quiz.options.map((opt, oi) => (
                      <div key={oi} className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="correct-opt"
                          checked={activeSlide.quiz!.correctIndex === oi}
                          onChange={() =>
                            updateSlide((s) => ({
                              ...s,
                              quiz: { ...s.quiz!, correctIndex: oi },
                            }))
                          }
                          aria-label={`Mark option ${oi + 1} correct`}
                          className="accent-emerald-600"
                        />
                        <input
                          type="text"
                          value={opt}
                          onChange={(e) =>
                            updateSlide((s) => {
                              const next = [...s.quiz!.options];
                              next[oi] = e.target.value;
                              return { ...s, quiz: { ...s.quiz!, options: next } };
                            })
                          }
                          className="flex-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                        />
                      </div>
                    ))}
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Answer explanation</label>
                      <textarea
                        rows={2}
                        value={activeSlide.quiz.explanation}
                        onChange={(e) =>
                          updateSlide((s) => ({
                            ...s,
                            quiz: { ...s.quiz!, explanation: e.target.value },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                      />
                    </div>
                  </div>
                )}
              </>
            )}

            {inspectorTab === 'design' && (
              <>
                <div>
                  <span className="block text-xs font-semibold text-slate-600 mb-2">Slide layout</span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {LAYOUT_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleLayoutChange(opt.id)}
                        className={`px-3 py-2 rounded-lg text-xs font-medium border text-left transition-colors cursor-pointer ${
                          activeSlide.layout === opt.id
                            ? 'border-blue-600 bg-blue-50 text-blue-800 font-semibold'
                            : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-semibold text-slate-600 mb-2">Deck theme</span>
                  <div className="space-y-1.5">
                    {THEME_LIST.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => {
                          onUpdateDeck({
                            ...deck,
                            theme: t.id as ThemeId,
                            updatedAt: new Date().toISOString(),
                          });
                          setReplayKey((k) => k + 1);
                        }}
                        className={`w-full flex items-center justify-between gap-3 p-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                          deck.theme === t.id
                            ? 'border-blue-600 bg-blue-50/40'
                            : 'border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <div>
                          <div className="text-xs font-semibold text-slate-900">{t.name}</div>
                          <div className="text-[11px] text-slate-500">{t.mood}</div>
                        </div>
                        <div className="flex gap-1 shrink-0">
                          {t.swatch.map((hex, i) => (
                            <span
                              key={i}
                              className="w-4 h-4 rounded-sm border border-black/10"
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="block text-xs font-semibold text-slate-600">
                      This slide&apos;s animated shapes
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const nextSlides = deck.slides.map((s, idx) => {
                          const match = suggestSlideMotion(s, idx);
                          return {
                            ...s,
                            animation: match.animation,
                            shapePreset: match.shapePreset,
                            animationReason: match.animationReason,
                            showShapes: true,
                          };
                        });
                        onUpdateDeck({
                          ...deck,
                          slides: nextSlides,
                          updatedAt: new Date().toISOString(),
                        });
                        setReplayKey((k) => k + 1);
                      }}
                      className="text-[11px] font-semibold text-blue-700 hover:underline cursor-pointer whitespace-nowrap"
                    >
                      Auto-match all
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {SHAPE_PRESETS.map((sp) => {
                      const currentShape = activeSlide.shapePreset || deck.shapePreset || 'orbits';
                      return (
                        <button
                          key={sp.id}
                          type="button"
                          onClick={() => {
                            updateSlide((s) => ({
                              ...s,
                              shapePreset: sp.id as ShapePreset,
                              showShapes: sp.id !== 'none',
                              animationReason: `${sp.label} shapes chosen for this slide`,
                            }));
                            setReplayKey((k) => k + 1);
                          }}
                          className={`px-2.5 py-2 rounded-lg border text-left transition-colors cursor-pointer ${
                            currentShape === sp.id
                              ? 'border-blue-600 bg-blue-50 text-blue-900 font-semibold'
                              : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                          }`}
                        >
                          <div className="text-xs leading-tight">{sp.label}</div>
                          <div className="text-[10px] text-slate-500 mt-0.5 truncate">{sp.description}</div>
                        </button>
                      );
                    })}
                  </div>
                  <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={activeSlide.showShapes !== false}
                      onChange={(e) =>
                        updateSlide((s) => ({ ...s, showShapes: e.target.checked }))
                      }
                      className="w-3.5 h-3.5 rounded accent-blue-600"
                    />
                    <span>Show animated shapes on this slide</span>
                  </label>
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="block text-xs font-semibold text-slate-600">
                      This slide&apos;s entrance animation
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const chosenAnim = activeSlide.animation || deck.animation;
                        const chosenShape = activeSlide.shapePreset || deck.shapePreset || 'orbits';
                        const nextSlides = deck.slides.map((s) => ({
                          ...s,
                          animation: chosenAnim,
                          shapePreset: chosenShape,
                        }));
                        onUpdateDeck({
                          ...deck,
                          animation: chosenAnim,
                          shapePreset: chosenShape,
                          slides: nextSlides,
                          updatedAt: new Date().toISOString(),
                        });
                        setReplayKey((k) => k + 1);
                      }}
                      className="text-[11px] font-medium text-slate-500 hover:text-slate-900 hover:underline cursor-pointer whitespace-nowrap"
                    >
                      Apply to all
                    </button>
                  </div>
                  <div className="space-y-1.5">
                    {ANIMATION_OPTIONS.map((a) => {
                      const currentAnim = activeSlide.animation || deck.animation;
                      return (
                        <button
                          key={a.id}
                          type="button"
                          onClick={() => {
                            updateSlide((s) => ({
                              ...s,
                              animation: a.id as AnimationStyle,
                              animationReason: `${a.label} transition customized for this slide`,
                            }));
                            setReplayKey((k) => k + 1);
                          }}
                          className={`w-full flex items-center justify-between px-3 py-2 rounded-lg border text-left transition-colors cursor-pointer ${
                            currentAnim === a.id
                              ? 'border-blue-600 bg-blue-50 text-blue-900'
                              : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                          }`}
                        >
                          <span className="text-xs font-semibold">{a.label}</span>
                          <span className="text-[11px] text-slate-500">{a.description}</span>
                        </button>
                      );
                    })}
                  </div>
                  {activeSlide.animationReason && (
                    <p className="mt-2 text-[11px] text-slate-500 leading-snug">
                      {activeSlide.animationReason}
                    </p>
                  )}
                </div>

                <div>
                  <span className="block text-xs font-semibold text-slate-600 mb-2">Transition speed</span>
                  <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
                    {SPEED_OPTIONS.map((sp) => (
                      <button
                        key={sp.id}
                        type="button"
                        onClick={() => {
                          onUpdateDeck({
                            ...deck,
                            animationSpeed: sp.id as AnimationSpeed,
                            updatedAt: new Date().toISOString(),
                          });
                          setReplayKey((k) => k + 1);
                        }}
                        className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                          deck.animationSpeed === sp.id
                            ? 'bg-white text-[#111827] shadow-sm font-semibold'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {sp.label}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {inspectorTab === 'ai' && (
              <div className="space-y-4">
                <div>
                  <p className="text-xs text-slate-600 leading-relaxed mb-2">
                    Ask SlideScholar to polish, simplify, restructure, or expand the current slide.
                  </p>
                  <textarea
                    rows={3}
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    placeholder="e.g., Turn these bullets into 3 big stats with memorable numbers..."
                    disabled={aiBusy}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                  <button
                    type="button"
                    onClick={() => runAiEdit(aiPrompt)}
                    disabled={!aiPrompt.trim() || aiBusy}
                    className="mt-2 w-full py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-50 rounded-lg flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {aiBusy ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        Updating slide...
                      </>
                    ) : (
                      <>
                        <Wand2 className="w-3.5 h-3.5" />
                        Apply AI Edit
                      </>
                    )}
                  </button>
                </div>

                {aiError && (
                  <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800">
                    {aiError}
                  </div>
                )}

                <div className="pt-2 border-t border-slate-200">
                  <span className="block text-xs font-semibold text-slate-600 mb-2">One-click improvements</span>
                  <div className="space-y-1.5">
                    {QUICK_AI_ACTIONS.map((action) => (
                      <button
                        key={action.label}
                        type="button"
                        disabled={aiBusy}
                        onClick={() => runAiEdit(action.prompt)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 hover:border-blue-400 hover:bg-blue-50/40 text-left text-xs font-medium text-slate-700 transition-colors cursor-pointer disabled:opacity-50"
                      >
                        {action.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {inspectorTab === 'notes' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="font-semibold text-slate-700">Speaker notes</span>
                  <span className="font-mono-num">
                    {(activeSlide.speakerNotes || '').trim().split(/\s+/).filter(Boolean).length} words
                  </span>
                </div>
                <textarea
                  rows={10}
                  value={activeSlide.speakerNotes}
                  onChange={(e) => updateSlide((s) => ({ ...s, speakerNotes: e.target.value }))}
                  placeholder="Write what you plan to say aloud during this slide..."
                  className="w-full rounded-lg border border-slate-200 p-3 text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
                <button
                  type="button"
                  disabled={aiBusy}
                  onClick={() => {
                    setInspectorTab('ai');
                    runAiEdit(
                      'Keep the slide visual content unchanged, and write natural, engaging spoken presenter notes (3-5 sentences) tailored for presenting to classmates.'
                    );
                  }}
                  className="w-full py-2 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg cursor-pointer"
                >
                  Generate speaker script with AI
                </button>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};
