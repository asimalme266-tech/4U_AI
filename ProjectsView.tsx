import React, { useMemo, useState } from 'react';
import { Search, Play, Copy, Trash2, Download, Plus, Layers } from 'lucide-react';
import { Deck, SubjectCategory } from '../types/presentation';
import { THEMES } from '../data/themes';
import { exportStandaloneHtml } from '../utils/exportDeck';

interface ProjectsViewProps {
  decks: Deck[];
  activeDeckId: string;
  onOpenDeck: (deck: Deck) => void;
  onPresentDeck: (deck: Deck) => void;
  onDuplicateDeck: (deck: Deck) => void;
  onDeleteDeck: (deckId: string) => void;
  onOpenNewDeck: () => void;
}

const SUBJECTS: Array<'All' | SubjectCategory> = [
  'All',
  'Science',
  'History',
  'Literature',
  'STEM',
  'Economics',
  'General',
];

export const ProjectsView: React.FC<ProjectsViewProps> = ({
  decks,
  activeDeckId,
  onOpenDeck,
  onPresentDeck,
  onDuplicateDeck,
  onDeleteDeck,
  onOpenNewDeck,
}) => {
  const [query, setQuery] = useState('');
  const [subject, setSubject] = useState<'All' | SubjectCategory>('All');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return decks.filter((d) => {
      const matchSubject = subject === 'All' || d.subject === subject;
      const matchQuery =
        !q ||
        d.title.toLowerCase().includes(q) ||
        d.subtitle.toLowerCase().includes(q) ||
        d.subject.toLowerCase().includes(q);
      return matchSubject && matchQuery;
    });
  }, [decks, query, subject]);

  return (
    <div className="max-w-[1280px] mx-auto px-5 md:px-8 py-8 md:py-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <p className="text-xs font-mono-num uppercase tracking-wider text-slate-500 mb-1.5">
            Saved Workspace
          </p>
          <h1 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-[#111827]">
            Your Presentations
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            All decks and PDF study packs are automatically saved in this browser.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenNewDeck}
          className="px-4 py-2 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          New Deck
        </button>
      </div>

      {/* Filter & Search Row */}
      <div className="mt-6 flex flex-col md:flex-row gap-3 md:items-center justify-between">
        <div className="relative w-full md:max-w-xs">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search decks..."
            className="w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg overflow-x-auto">
          {SUBJECTS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSubject(s)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                subject === s ? 'bg-white text-[#111827] shadow-sm font-semibold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Deck Grid */}
      {filtered.length === 0 ? (
        <div className="mt-10 bg-white border border-slate-200 rounded-2xl p-12 text-center">
          <Layers className="w-8 h-8 text-slate-400 mx-auto mb-3" />
          <h2 className="font-display text-xl font-bold text-[#111827]">No matching decks found</h2>
          <p className="text-sm text-slate-600 mt-1">
            Try clearing your search or create a brand-new student presentation.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((deck) => {
            const theme = THEMES[deck.theme] || THEMES['editorial-ivory'];
            const isActive = deck.id === activeDeckId;
            return (
              <article
                key={deck.id}
                className={`bg-white rounded-2xl border overflow-hidden flex flex-col justify-between transition-all ${
                  isActive ? 'border-blue-600/60 shadow-sm' : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onOpenDeck(deck)}
                  className="w-full text-left border-b border-slate-100 cursor-pointer overflow-hidden"
                  style={{
                    backgroundColor: theme.surface,
                    color: theme.ink,
                    backgroundImage: theme.decorativePattern,
                  }}
                >
                  {deck.coverImage && (
                    <div className="w-full aspect-[16/9] overflow-hidden bg-slate-100">
                      <img
                        src={deck.coverImage}
                        alt={deck.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <div className="p-5">
                    <div className="text-[11px] font-mono-num uppercase tracking-wider mb-2" style={{ color: theme.accent }}>
                      {deck.subject} · {deck.slides.length} slides
                    </div>
                    <h3 className="font-display text-xl font-bold leading-snug line-clamp-2">
                      {deck.title}
                    </h3>
                    <p className="text-xs mt-1.5 line-clamp-2" style={{ color: theme.inkMuted }}>
                      {deck.subtitle}
                    </p>
                  </div>
                </button>

                <div className="p-4 space-y-3">
                  <div className="flex items-center justify-between text-xs text-slate-500 font-mono-num">
                    <span>{deck.gradeLevel}</span>
                    <span>{deck.studyPack ? 'PDF Ready' : 'Slides Only'}</span>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onOpenDeck(deck)}
                        className="px-3 py-1.5 text-xs font-semibold text-white bg-[#111827] hover:bg-slate-800 rounded-lg cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => onPresentDeck(deck)}
                        className="px-2.5 py-1.5 text-xs font-semibold text-slate-700 border border-slate-200 hover:bg-slate-50 rounded-lg flex items-center gap-1 cursor-pointer"
                      >
                        <Play className="w-3 h-3" />
                        Play
                      </button>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => exportStandaloneHtml(deck)}
                        className="p-1.5 text-slate-500 hover:text-slate-900 rounded-md hover:bg-slate-100 cursor-pointer"
                        aria-label="Export HTML presentation"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDuplicateDeck(deck)}
                        className="p-1.5 text-slate-500 hover:text-slate-900 rounded-md hover:bg-slate-100 cursor-pointer"
                        aria-label="Duplicate presentation"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteDeck(deck.id)}
                        disabled={decks.length <= 1}
                        className="p-1.5 text-slate-500 hover:text-red-600 rounded-md hover:bg-red-50 disabled:opacity-30 cursor-pointer"
                        aria-label="Delete presentation"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
