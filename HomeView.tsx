import React, { useEffect, useState } from 'react';
import { ArrowRight, Play, Layers, Wand2, FileText } from 'lucide-react';
import { Deck } from '../types/presentation';
import { HERO_STUDIO_IMAGE } from '../data/starterDecks';

interface HomeViewProps {
  templates: Deck[];
  onQuickStartTopic: (topic: string) => void;
  onOpenDeck: (deck: Deck) => void;
  onPresentDeck: (deck: Deck) => void;
  onOpenNewDeck: () => void;
}

const SAMPLE_PROMPTS = [
  'How Climate Change Affects Coral Reefs',
  'The French Revolution in 7 Milestones',
  'Supply and Demand Explained Simply',
  'Intro to Python Loops for Beginners',
];

export const HomeView: React.FC<HomeViewProps> = ({
  templates,
  onQuickStartTopic,
  onOpenDeck,
  onPresentDeck,
  onOpenNewDeck,
}) => {
  const [topicInput, setTopicInput] = useState('');
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [activePreviewIdx, setActivePreviewIdx] = useState(0);

  useEffect(() => {
    const t = window.setInterval(() => {
      setActivePreviewIdx((i) => (i + 1) % 3);
    }, 4200);
    return () => window.clearInterval(t);
  }, []);

  const previewDeck = templates[activePreviewIdx] || templates[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topicInput.trim()) {
      onOpenNewDeck();
      return;
    }
    onQuickStartTopic(topicInput.trim());
  };

  return (
    <div className="bg-[#F7F8FA]">
      {/* Hero Split Section */}
      <section className="max-w-[1440px] mx-auto px-5 md:px-8 pt-10 md:pt-14 pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left Hero Column */}
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs font-mono-num uppercase tracking-wider text-blue-700 mb-3">
              Student Presentation Studio
            </p>
            <h1 className="font-display text-[clamp(2.4rem,4.5vw,3.9rem)] font-bold leading-[1.06] tracking-tight text-[#111827]">
              Build modern animated presentations in minutes.
            </h1>
            <p className="text-base md:text-lg text-slate-600 leading-relaxed mt-5 max-w-[54ch]">
              Turn any class topic or homework prompt into crisp animated slides, edit every line live with AI, present full-screen with speaker notes, and print matching PDF study guides.
            </p>

            {/* Quick-start topic input */}
            <form
              onSubmit={handleSubmit}
              className="mt-7 flex flex-col sm:flex-row gap-2.5 max-w-xl"
            >
              <input
                type="text"
                value={topicInput}
                onChange={(e) => setTopicInput(e.target.value)}
                placeholder="Type your assignment or topic..."
                className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-[#111827] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
              <button
                type="submit"
                className="px-5 py-3 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl transition-colors flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Create Deck
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Suggested prompt shortcuts (quiet unboxed text buttons) */}
            <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-slate-500">
              <span>Try:</span>
              {SAMPLE_PROMPTS.map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => onQuickStartTopic(sample)}
                  className="text-slate-700 hover:text-blue-700 underline decoration-slate-300 hover:decoration-blue-600 underline-offset-2 transition-colors cursor-pointer"
                >
                  {sample}
                </button>
              ))}
            </div>
          </div>

          {/* Right Hero Visual Column */}
          <div className="lg:col-span-6 relative flex flex-col">
            <div className="relative w-full h-full min-h-[340px] lg:min-h-[420px] rounded-2xl overflow-hidden border border-slate-200 bg-slate-200">
              {!heroImgFailed ? (
                <img
                  src={HERO_STUDIO_IMAGE}
                  alt="Modern sunlit student desk with open laptop displaying clean geometric presentation slides"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-100 to-blue-50">
                  <Layers className="w-12 h-12 text-blue-600/50" />
                </div>
              )}

              {/* Subtle scrim + cycling live deck preview strip */}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/50 to-transparent p-5 md:p-6 flex items-end justify-between gap-4">
                <div
                  key={previewDeck.id}
                  className="anim-stage-fade min-w-0 text-white"
                >
                  <p className="text-[11px] font-mono-num uppercase tracking-wider text-sky-300">
                    Featured Template · {previewDeck.slides.length} slides
                  </p>
                  <h2 className="font-display text-lg md:text-xl font-bold leading-snug truncate mt-0.5">
                    {previewDeck.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => onPresentDeck(previewDeck)}
                  className="px-3.5 py-2 rounded-lg bg-white text-[#111827] hover:bg-slate-100 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  Preview
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Three Clean Student Capabilities */}
      <section className="max-w-[1440px] mx-auto px-5 md:px-8 py-12 border-t border-slate-200">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-10">
          {[
            {
              icon: Layers,
              title: '01. Animated Slide Decks',
              text: 'Seven balanced layouts—covers, comparisons, big stats, timelines, quotes, and live quiz slides—with smooth GPU entrance transitions.',
            },
            {
              icon: Wand2,
              title: '02. One-Click AI Slide Editing',
              text: 'Rewrite any slide directly in the studio. Simplify complex chapters, add real-world examples, switch layouts, or generate spoken notes.',
            },
            {
              icon: FileText,
              title: '03. PDF Guides & Offline Export',
              text: 'Turn every deck into a printable PDF handout, interactive flip flashcards, review questions, or a standalone HTML presentation.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="space-y-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-display text-xl font-bold text-[#111827]">{item.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{item.text}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Starter Templates Gallery */}
      <section className="max-w-[1440px] mx-auto px-5 md:px-8 pt-6 pb-16 border-t border-slate-200">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 pt-6">
          <div>
            <p className="text-xs font-mono-num uppercase tracking-wider text-slate-500 mb-1.5">
              Ready to Remix
            </p>
            <h2 className="font-display text-2xl md:text-3xl font-bold tracking-tight text-[#111827]">
              Student Starter Presentations
            </h2>
          </div>
          <p className="text-sm text-slate-600">
            Open any deck to customize themes, transitions, and slides.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {templates.map((tpl) => (
            <article
              key={tpl.id}
              className="group bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-1"
            >
              <button
                type="button"
                onClick={() => onOpenDeck(tpl)}
                className="block w-full aspect-[4/3] overflow-hidden bg-slate-100 cursor-pointer"
              >
                {tpl.coverImage ? (
                  <img
                    src={tpl.coverImage}
                    alt={tpl.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-400">
                    <Layers className="w-10 h-10" />
                  </div>
                )}
              </button>

              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <div className="text-xs text-slate-500 font-mono-num mb-1.5">
                    {tpl.subject} · {tpl.slides.length} slides · {tpl.animation.replace('-', ' ')}
                  </div>
                  <h3 className="font-display text-xl font-bold text-[#111827] leading-snug">
                    {tpl.title}
                  </h3>
                  <p className="text-sm text-slate-600 mt-1.5 leading-relaxed line-clamp-2">
                    {tpl.subtitle}
                  </p>
                </div>

                <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => onOpenDeck(tpl)}
                    className="flex-1 py-2 px-3 text-xs font-semibold text-white bg-[#111827] hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                  >
                    Open in Studio
                  </button>
                  <button
                    type="button"
                    onClick={() => onPresentDeck(tpl)}
                    className="py-2 px-3 text-xs font-semibold text-slate-700 border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5" />
                    Play
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};
