import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, X, RotateCcw, StickyNote, Clock } from 'lucide-react';
import { Deck } from '../types/presentation';
import { SlideCanvas } from './SlideCanvas';

interface PresentModalProps {
  deck: Deck;
  initialIndex: number;
  onClose: () => void;
}

export const PresentModal: React.FC<PresentModalProps> = ({ deck, initialIndex, onClose }) => {
  const [index, setIndex] = useState(initialIndex);
  const [direction, setDirection] = useState<'next' | 'prev'>('next');
  const [replayKey, setReplayKey] = useState(0);
  const [showNotes, setShowNotes] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);

  const slide = deck.slides[index] || deck.slides[0];

  const goNext = () => {
    if (index < deck.slides.length - 1) {
      setDirection('next');
      setIndex((i) => i + 1);
    }
  };

  const goPrev = () => {
    if (index > 0) {
      setDirection('prev');
      setIndex((i) => i - 1);
    }
  };

  useEffect(() => {
    const timer = window.setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        setDirection('next');
        setIndex((i) => Math.min(deck.slides.length - 1, i + 1));
      }
      if (e.key === 'ArrowLeft') {
        setDirection('prev');
        setIndex((i) => Math.max(0, i - 1));
      }
      if (e.key.toLowerCase() === 'n') {
        setShowNotes((v) => !v);
      }
      if (e.key.toLowerCase() === 'r') {
        setReplayKey((k) => k + 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [deck.slides.length, onClose]);

  const mins = String(Math.floor(elapsedSec / 60)).padStart(2, '0');
  const secs = String(elapsedSec % 60).padStart(2, '0');

  return (
    <div className="no-print fixed inset-0 z-50 bg-[#0B1020] flex flex-col justify-between p-4 md:p-6">
      {/* Top minimal control bar */}
      <div className="flex items-center justify-between text-slate-300 text-sm px-1 pb-3">
        <div className="flex items-center gap-3 min-w-0">
          <span className="font-display font-semibold text-white truncate">{deck.title}</span>
          <span className="text-slate-500" aria-hidden="true">
            ·
          </span>
          <span className="font-mono-num text-xs text-slate-400 flex items-center gap-1.5 whitespace-nowrap">
            <Clock className="w-3.5 h-3.5" />
            {mins}:{secs}
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-200 hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <X className="w-4 h-4" />
          Exit
        </button>
      </div>

      {/* Main Centered Animated 16:9 Stage */}
      <div className="flex-1 flex items-center justify-center min-h-0">
        <div className="w-full max-w-[1160px] mx-auto">
          {slide && (
            <SlideCanvas
              slide={slide}
              slideIndex={index}
              totalSlides={deck.slides.length}
              themeId={deck.theme}
              animationStyle={slide.animation || deck.animation}
              animationSpeed={deck.animationSpeed}
              shapePreset={slide.shapePreset || deck.shapePreset || 'orbits'}
              direction={direction}
              replayKey={replayKey}
              interactiveQuiz
            />
          )}
        </div>
      </div>

      {/* Speaker notes drawer */}
      {showNotes && slide && (
        <div className="max-w-3xl w-full mx-auto mt-3 px-4 py-3 rounded-xl bg-slate-900/95 border border-slate-700 text-slate-100 text-sm leading-relaxed">
          <div className="text-xs font-mono-num text-sky-400 mb-1">Speaker Notes</div>
          {slide.speakerNotes || 'No speaker notes for this slide.'}
        </div>
      )}

      {/* Bottom presenter controls */}
      <div className="pt-3 flex items-center justify-center gap-2">
        <div className="inline-flex items-center gap-1 p-1.5 rounded-xl bg-slate-900/90 border border-slate-700/80 text-slate-200">
          <button
            type="button"
            onClick={goPrev}
            disabled={index === 0}
            className="p-2 rounded-lg hover:bg-white/10 disabled:opacity-35 transition-colors cursor-pointer"
            aria-label="Previous slide"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="font-mono-num text-xs px-3 whitespace-nowrap">
            {index + 1} / {deck.slides.length}
          </span>
          {slide && (
            <span className="hidden sm:inline text-[11px] text-slate-400 pr-2 capitalize whitespace-nowrap">
              · {(slide.animation || deck.animation).replace('-', ' ')} / {(slide.shapePreset || deck.shapePreset || 'orbits')}
            </span>
          )}
          <button
            type="button"
            onClick={goNext}
            disabled={index === deck.slides.length - 1}
            className="p-2 rounded-lg hover:bg-white/10 disabled:opacity-35 transition-colors cursor-pointer"
            aria-label="Next slide"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <div className="w-px h-5 bg-slate-700 mx-1" />
          <button
            type="button"
            onClick={() => setReplayKey((k) => k + 1)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Replay
          </button>
          <button
            type="button"
            onClick={() => setShowNotes((v) => !v)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              showNotes ? 'bg-blue-600 text-white' : 'hover:bg-white/10'
            }`}
          >
            <StickyNote className="w-3.5 h-3.5" />
            Notes
          </button>
        </div>
      </div>
    </div>
  );
};
