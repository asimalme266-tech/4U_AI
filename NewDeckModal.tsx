import React, { useState } from 'react';
import { X, Loader2, ArrowRight } from 'lucide-react';
import { AnimationStyle, ShapePreset, ThemeId } from '../types/presentation';
import { ANIMATION_OPTIONS, SHAPE_PRESETS, THEME_LIST } from '../data/themes';

export interface GenerateDeckParams {
  topic: string;
  gradeLevel: string;
  slideCount: number;
  tone: string;
  theme: ThemeId;
  animation: AnimationStyle;
  shapePreset: ShapePreset | 'auto';
  includeQuiz: boolean;
}

interface NewDeckModalProps {
  initialTopic?: string;
  isGenerating: boolean;
  error: string | null;
  onClose: () => void;
  onGenerate: (params: GenerateDeckParams) => void;
}

const GRADE_LEVELS = ['Middle School', 'High School', 'College / University', 'Workshop'];
const TONES = ['Engaging & Clear', 'Academic & Formal', 'Visual Storytelling', 'Quick Summary'];
const SLIDE_COUNTS = [5, 7, 9, 11];

export const NewDeckModal: React.FC<NewDeckModalProps> = ({
  initialTopic = '',
  isGenerating,
  error,
  onClose,
  onGenerate,
}) => {
  const [topic, setTopic] = useState(initialTopic);
  const [gradeLevel, setGradeLevel] = useState('High School');
  const [slideCount, setSlideCount] = useState(7);
  const [tone, setTone] = useState('Engaging & Clear');
  const [theme, setTheme] = useState<ThemeId>('editorial-ivory');
  const [animation, setAnimation] = useState<AnimationStyle>('slide-up');
  const [shapePreset, setShapePreset] = useState<ShapePreset | 'auto'>('auto');
  const [includeQuiz, setIncludeQuiz] = useState(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim() || isGenerating) return;
    onGenerate({
      topic: topic.trim(),
      gradeLevel,
      slideCount,
      tone,
      theme,
      animation,
      shapePreset,
      includeQuiz,
    });
  };

  return (
    <div className="no-print fixed inset-0 z-50 bg-slate-950/45 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden max-h-[92vh] flex flex-col">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-[#111827]">Create New Presentation</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Describe your topic and SlideScholar will build an animated deck with speaker notes.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isGenerating}
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto thin-scroll">
          <div>
            <label htmlFor="deck-topic" className="block text-sm font-semibold text-slate-800 mb-1.5">
              Topic or assignment prompt
            </label>
            <textarea
              id="deck-topic"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g., Renewable energy solutions for modern cities, causes of the Industrial Revolution, or analyzing Romeo and Juliet..."
              rows={3}
              required
              disabled={isGenerating}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="grade-level" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Grade level
              </label>
              <select
                id="grade-level"
                value={gradeLevel}
                onChange={(e) => setGradeLevel(e.target.value)}
                disabled={isGenerating}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                {GRADE_LEVELS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="tone" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Presentation style
              </label>
              <select
                id="tone"
                value={tone}
                onChange={(e) => setTone(e.target.value)}
                disabled={isGenerating}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                {TONES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className="block text-xs font-semibold text-slate-700 mb-1.5">Slide count</span>
              <div className="grid grid-cols-4 gap-1 p-1 bg-slate-100 rounded-lg">
                {SLIDE_COUNTS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setSlideCount(c)}
                    className={`py-1.5 text-xs font-mono-num font-semibold rounded-md transition-colors cursor-pointer ${
                      slideCount === c ? 'bg-white text-[#111827] shadow-sm' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold text-slate-700 mb-2">Visual theme</span>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {THEME_LIST.map((t) => {
                const active = theme === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTheme(t.id)}
                    className={`p-2 rounded-xl border text-left transition-all cursor-pointer ${
                      active
                        ? 'border-blue-600 ring-2 ring-blue-600/20 bg-blue-50/40'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="flex gap-1 mb-2">
                      {t.swatch.map((hex, i) => (
                        <span
                          key={i}
                          className="h-3.5 flex-1 rounded-sm border border-black/10"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                    <div className="text-[11px] font-semibold text-slate-800 truncate">{t.name}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
            <div>
              <label htmlFor="anim-style" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Slide transition animation
              </label>
              <select
                id="anim-style"
                value={animation}
                onChange={(e) => setAnimation(e.target.value as AnimationStyle)}
                disabled={isGenerating}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                {ANIMATION_OPTIONS.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.label} — {a.description}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="shape-preset" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Animated shapes
              </label>
              <select
                id="shape-preset"
                value={shapePreset}
                onChange={(e) => setShapePreset(e.target.value as ShapePreset | 'auto')}
                disabled={isGenerating}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value="auto">Match topic automatically</option>
                {SHAPE_PRESETS.map((sp) => (
                  <option key={sp.id} value={sp.id}>
                    {sp.label} — {sp.description}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={includeQuiz}
              onChange={(e) => setIncludeQuiz(e.target.checked)}
              className="w-4 h-4 rounded accent-blue-600"
            />
            <span>Include matching topic pictures & an interactive quiz slide</span>
          </label>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
              {error}
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              disabled={isGenerating}
              className="px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!topic.trim() || isGenerating}
              className="px-5 py-2 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-50 rounded-lg transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Building slides...
                </>
              ) : (
                <>
                  Generate Presentation
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
