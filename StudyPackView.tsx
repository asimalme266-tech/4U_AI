import React, { useState } from 'react';
import { Printer, RotateCw, ChevronLeft, ChevronRight, Wand2, Loader2, Eye, EyeOff, FileDown } from 'lucide-react';
import { Deck, StudyPack } from '../types/presentation';
import { exportMarkdown } from '../utils/exportDeck';

interface StudyPackViewProps {
  deck: Deck;
  allDecks: Deck[];
  onSelectDeck: (deckId: string) => void;
  onSaveStudyPack: (deckId: string, pack: StudyPack) => void;
}

export const StudyPackView: React.FC<StudyPackViewProps> = ({
  deck,
  allDecks,
  onSelectDeck,
  onSaveStudyPack,
}) => {
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [revealedAnswers, setRevealedAnswers] = useState<Record<number, boolean>>({});

  const pack = deck.studyPack;

  const generatePack = async () => {
    setGenerating(true);
    setError(null);
    try {
      const res = await fetch('/api/generate-study-pack', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          deck,
          topic: deck.title,
          gradeLevel: deck.gradeLevel,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not generate study pack.');
      const newPack: StudyPack = {
        ...data.studyPack,
        generatedAt: new Date().toISOString(),
      };
      onSaveStudyPack(deck.id, newPack);
      setCardIndex(0);
      setFlipped(false);
      setRevealedAnswers({});
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to build study guide.');
    } finally {
      setGenerating(false);
    }
  };

  const currentCard = pack?.flashcards?.[cardIndex];

  return (
    <div className="max-w-[1120px] mx-auto px-5 md:px-8 py-8 md:py-10">
      {/* Screen-only toolbar */}
      <div className="no-print flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <p className="text-xs font-mono-num uppercase tracking-wider text-blue-700 mb-1.5">
            Printable Study Packet & Flashcards
          </p>
          <h1 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-[#111827]">
            PDF Study Guide Studio
          </h1>
          <p className="text-sm text-slate-600 mt-1.5 max-w-2xl">
            Turn any presentation into a clean printable PDF handout, vocabulary sheet, interactive flashcards, and practice exam questions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <select
            value={deck.id}
            onChange={(e) => {
              onSelectDeck(e.target.value);
              setCardIndex(0);
              setFlipped(false);
              setRevealedAnswers({});
            }}
            aria-label="Choose presentation deck"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 max-w-[230px]"
          >
            {allDecks.map((d) => (
              <option key={d.id} value={d.id}>
                {d.title}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={generatePack}
            disabled={generating}
            className="px-4 py-2 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-50 rounded-lg flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
            {pack ? 'Regenerate Guide' : 'Generate Study Pack'}
          </button>

          {pack && (
            <>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2 text-sm font-semibold text-white bg-[#111827] hover:bg-slate-800 rounded-lg flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                Save PDF
              </button>
              <button
                type="button"
                onClick={() => exportMarkdown(deck)}
                className="px-3 py-2 text-sm font-medium text-slate-700 border border-slate-300 bg-white hover:bg-slate-50 rounded-lg flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <FileDown className="w-4 h-4" />
                .md
              </button>
            </>
          )}
        </div>
      </div>

      {error && (
        <div className="no-print mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      {!pack ? (
        <div className="no-print mt-10 bg-white border border-slate-200 rounded-2xl p-10 md:p-14 text-center max-w-2xl mx-auto">
          <h2 className="font-display text-2xl font-bold text-[#111827]">
            No study guide yet for &ldquo;{deck.title}&rdquo;
          </h2>
          <p className="text-sm text-slate-600 mt-2.5 leading-relaxed">
            Generate a complete printable packet with key explanations, vocabulary definitions, flip flashcards, and review questions built directly from your slides.
          </p>
          <button
            type="button"
            onClick={generatePack}
            disabled={generating}
            className="mt-6 px-5 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg inline-flex items-center gap-2 cursor-pointer"
          >
            {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
            {generating ? 'Writing your study packet...' : 'Create Study Pack'}
          </button>
        </div>
      ) : (
        <div className="mt-8 space-y-10">
          {/* Interactive Flashcards Section (screen only) */}
          {pack.flashcards.length > 0 && currentCard && (
            <section className="no-print bg-white border border-slate-200 rounded-2xl p-6 md:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <div>
                  <h2 className="font-display text-xl font-bold text-[#111827]">Interactive Flashcards</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Click the card to flip between question and answer.
                  </p>
                </div>
                <div className="flex items-center gap-2 font-mono-num text-xs text-slate-600">
                  <button
                    type="button"
                    onClick={() => {
                      setFlipped(false);
                      setCardIndex((i) => Math.max(0, i - 1));
                    }}
                    disabled={cardIndex === 0}
                    className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-35 cursor-pointer"
                    aria-label="Previous flashcard"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="px-2">
                    {cardIndex + 1} / {pack.flashcards.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setFlipped(false);
                      setCardIndex((i) => Math.min(pack.flashcards.length - 1, i + 1));
                    }}
                    disabled={cardIndex === pack.flashcards.length - 1}
                    className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-35 cursor-pointer"
                    aria-label="Next flashcard"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setFlipped((f) => !f)}
                className="flashcard-perspective w-full h-56 md:h-64 block cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-xl"
              >
                <div className={`flashcard-inner relative w-full h-full ${flipped ? 'is-flipped' : ''}`}>
                  {/* Front */}
                  <div className="flashcard-face absolute inset-0 rounded-xl border border-slate-200 bg-[#F7F8FA] p-6 md:p-8 flex flex-col justify-between text-left">
                    <div className="text-xs font-mono-num uppercase tracking-wider text-blue-700 flex items-center justify-between">
                      <span>Question</span>
                      <span className="flex items-center gap-1 text-slate-400">
                        <RotateCw className="w-3.5 h-3.5" /> Flip
                      </span>
                    </div>
                    <div className="font-display text-xl md:text-2xl font-bold text-[#111827] leading-snug">
                      {currentCard.front}
                    </div>
                    <div className="text-xs text-slate-500">Tap card to reveal answer</div>
                  </div>
                  {/* Back */}
                  <div className="flashcard-face flashcard-back absolute inset-0 rounded-xl border border-blue-600/30 bg-[#111827] text-white p-6 md:p-8 flex flex-col justify-between text-left">
                    <div className="text-xs font-mono-num uppercase tracking-wider text-sky-400">
                      Answer
                    </div>
                    <div className="text-lg md:text-xl font-medium leading-relaxed">
                      {currentCard.back}
                    </div>
                    <div className="text-xs text-slate-400">Tap card to return to question</div>
                  </div>
                </div>
              </button>
            </section>
          )}

          {/* Printable Academic Document Sheet */}
          <article className="bg-white border border-slate-200 rounded-2xl p-8 md:p-12 print:border-0 print:rounded-none print:p-0 space-y-8">
            {/* PDF Cover Header */}
            <header className="pb-6 border-b border-slate-200">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono-num text-slate-500 mb-3">
                <span>
                  {deck.subject} · {deck.gradeLevel}
                </span>
                <span>SlideScholar Study Handout</span>
              </div>
              <h2 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-[#111827]">
                {pack.title}
              </h2>
              <p className="text-base text-slate-700 leading-relaxed mt-3 max-w-3xl">{pack.summary}</p>
            </header>

            {/* Learning Objectives */}
            <section className="print-avoid-break">
              <h3 className="font-display text-lg font-bold text-[#111827] mb-3">
                Learning Objectives
              </h3>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-sm text-slate-700">
                {pack.learningObjectives.map((obj, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <span className="font-mono-num text-xs font-semibold text-blue-700 mt-0.5">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span>{obj}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* Detailed Study Sections */}
            <section className="space-y-6 pt-4 border-t border-slate-200">
              <h3 className="font-display text-xl font-bold text-[#111827]">Core Notes & Explanations</h3>
              {pack.sections.map((sec, si) => (
                <div key={si} className="print-avoid-break space-y-2.5">
                  <h4 className="font-display text-lg font-semibold text-[#111827]">{sec.heading}</h4>
                  <p className="text-sm text-slate-700 leading-relaxed">{sec.body}</p>
                  {sec.keyPoints.length > 0 && (
                    <ul className="pl-5 list-disc space-y-1 text-sm text-slate-600">
                      {sec.keyPoints.map((kp, ki) => (
                        <li key={ki}>{kp}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </section>

            {/* Vocabulary Glossary Table */}
            <section className="print-page-break pt-4 border-t border-slate-200">
              <h3 className="font-display text-xl font-bold text-[#111827] mb-4">Key Vocabulary</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-slate-300 text-left text-xs font-semibold text-slate-500">
                      <th className="py-2.5 pr-4 w-44">Term</th>
                      <th className="py-2.5 pr-4">Definition</th>
                      <th className="py-2.5">Example in context</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {pack.vocabulary.map((v, vi) => (
                      <tr key={vi} className="print-avoid-break align-top">
                        <td className="py-3 pr-4 font-semibold text-[#111827]">{v.term}</td>
                        <td className="py-3 pr-4 text-slate-700 leading-snug">{v.definition}</td>
                        <td className="py-3 text-slate-600 italic leading-snug">{v.example}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Practice Exam Questions */}
            <section className="pt-4 border-t border-slate-200 space-y-4">
              <h3 className="font-display text-xl font-bold text-[#111827]">Practice Review Questions</h3>
              <div className="space-y-3">
                {pack.practiceQuestions.map((pq, qi) => {
                  const revealed = Boolean(revealedAnswers[qi]);
                  return (
                    <div
                      key={qi}
                      className="print-avoid-break rounded-xl border border-slate-200 p-4 bg-[#F9FAFB]"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <p className="text-sm font-semibold text-[#111827]">
                          <span className="font-mono-num text-blue-700 mr-2">Q{qi + 1}.</span>
                          {pq.question}
                        </p>
                        <button
                          type="button"
                          onClick={() =>
                            setRevealedAnswers((prev) => ({ ...prev, [qi]: !prev[qi] }))
                          }
                          className="no-print text-xs font-medium text-blue-700 hover:underline flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          {revealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          {revealed ? 'Hide' : 'Answer'}
                        </button>
                      </div>
                      <p
                        className={`mt-2 text-sm text-slate-700 leading-relaxed ${
                          revealed ? 'block' : 'hidden print:block'
                        }`}
                      >
                        <span className="font-semibold text-emerald-700">Answer: </span>
                        {pq.answer}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Study & Presentation Tips */}
            <section className="print-avoid-break pt-4 border-t border-slate-200">
              <h3 className="font-display text-lg font-bold text-[#111827] mb-3">
                Presentation & Study Tips
              </h3>
              <ul className="space-y-2 text-sm text-slate-700">
                {pack.studyTips.map((tip, ti) => (
                  <li key={ti} className="flex items-start gap-2.5">
                    <span className="font-mono-num text-xs text-slate-400 mt-0.5">—</span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </section>
          </article>
        </div>
      )}
    </div>
  );
};
