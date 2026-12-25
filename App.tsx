import { useEffect, useState } from 'react';
import { AppView, Deck, ShapePreset, Slide, StudyPack, SubjectCategory, ThemeId } from './types/presentation';
import { STARTER_DECKS } from './data/starterDecks';
import { suggestSlideMotion } from './data/themes';
import { TopNav } from './components/TopNav';
import { HomeView } from './components/HomeView';
import { StudioView } from './components/StudioView';
import { StudyPackView } from './components/StudyPackView';
import { ProjectsView } from './components/ProjectsView';
import { PresentModal } from './components/PresentModal';
import { GenerateDeckParams, NewDeckModal } from './components/NewDeckModal';

const STORAGE_KEY = 'slidescholar_decks_v1';

function loadInitialDecks(): Deck[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return (parsed as Deck[]).map((d) => ({
          ...d,
          slides: d.slides.map((s, idx) => {
            if (s.animation && s.shapePreset) return s;
            const m = suggestSlideMotion(s, idx);
            return {
              ...s,
              animation: s.animation || m.animation,
              shapePreset: s.shapePreset || m.shapePreset,
              animationReason: s.animationReason || m.animationReason,
            };
          }),
        }));
      }
    }
  } catch {
    // Fallback to starter decks
  }
  return STARTER_DECKS;
}

export default function App() {
  const [decks, setDecks] = useState<Deck[]>(() => loadInitialDecks());
  const [activeDeckId, setActiveDeckId] = useState<string>(() => loadInitialDecks()[0]?.id || STARTER_DECKS[0].id);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [view, setView] = useState<AppView>('home');

  const [presentTarget, setPresentTarget] = useState<{ deck: Deck; startIndex: number } | null>(null);
  const [newDeckModalOpen, setNewDeckModalOpen] = useState(false);
  const [newDeckSeedTopic, setNewDeckSeedTopic] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generateError, setGenerateError] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(decks));
    } catch {
      // Ignore storage quota errors
    }
  }, [decks]);

  const activeDeck = decks.find((d) => d.id === activeDeckId) || decks[0] || STARTER_DECKS[0];

  const handleUpdateDeck = (updated: Deck) => {
    setDecks((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
  };

  const handleSaveStudyPack = (deckId: string, pack: StudyPack) => {
    setDecks((prev) =>
      prev.map((d) =>
        d.id === deckId ? { ...d, studyPack: pack, updatedAt: new Date().toISOString() } : d
      )
    );
  };

  const handleOpenDeck = (deck: Deck) => {
    const exists = decks.some((d) => d.id === deck.id);
    if (!exists) {
      setDecks((prev) => [deck, ...prev]);
    }
    setActiveDeckId(deck.id);
    setActiveSlideIndex(0);
    setView('studio');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDuplicateDeck = (deck: Deck) => {
    const copy: Deck = JSON.parse(JSON.stringify(deck));
    copy.id = `deck-${Date.now()}`;
    copy.title = `${deck.title} (Copy)`;
    copy.isTemplate = false;
    copy.updatedAt = new Date().toISOString();
    setDecks((prev) => [copy, ...prev]);
  };

  const handleDeleteDeck = (deckId: string) => {
    if (decks.length <= 1) return;
    const remaining = decks.filter((d) => d.id !== deckId);
    setDecks(remaining);
    if (activeDeckId === deckId) {
      setActiveDeckId(remaining[0].id);
      setActiveSlideIndex(0);
    }
  };

  const handleOpenNewDeck = (seedTopic = '') => {
    setNewDeckSeedTopic(seedTopic);
    setGenerateError(null);
    setNewDeckModalOpen(true);
  };

  const handleGenerateDeck = async (params: GenerateDeckParams) => {
    setIsGenerating(true);
    setGenerateError(null);
    try {
      const res = await fetch('/api/generate-deck', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not create presentation.');
      }

      const raw = data.deck || {};
      const slides: Slide[] = Array.isArray(raw.slides)
        ? raw.slides.map((s: Omit<Slide, 'id'>, idx: number) => {
            const match = suggestSlideMotion(s, idx);
            return {
              ...s,
              id: `s-${Date.now()}-${idx}`,
              speakerNotes: s.speakerNotes || '',
              animation: s.animation || match.animation,
              shapePreset:
                params.shapePreset !== 'auto'
                  ? params.shapePreset
                  : s.shapePreset || match.shapePreset,
              animationReason: s.animationReason || match.animationReason,
            };
          })
        : [];

      if (slides.length === 0) {
        throw new Error('The AI returned an empty slide deck. Please try again.');
      }

      const resolvedShape: ShapePreset =
        params.shapePreset === 'auto'
          ? (raw.suggestedShapePreset as ShapePreset) || 'orbits'
          : params.shapePreset;

      const coverFromSlide = slides.find((s) => s.imageUrl)?.imageUrl;

      const newDeck: Deck = {
        id: `deck-${Date.now()}`,
        title: String(raw.title || params.topic),
        subtitle: String(raw.subtitle || `Student presentation for ${params.gradeLevel}`),
        subject: (raw.subject as SubjectCategory) || 'General',
        gradeLevel: String(raw.gradeLevel || params.gradeLevel),
        theme: params.theme || (raw.suggestedTheme as ThemeId) || 'editorial-ivory',
        animation: params.animation,
        animationSpeed: 'smooth',
        shapePreset: resolvedShape,
        coverImage: coverFromSlide,
        slides,
        updatedAt: new Date().toISOString(),
        isTemplate: false,
      };

      setDecks((prev) => [newDeck, ...prev]);
      setActiveDeckId(newDeck.id);
      setActiveSlideIndex(0);
      setNewDeckModalOpen(false);
      setView('studio');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setGenerateError(err instanceof Error ? err.message : 'Something went wrong while building your deck.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8FA] text-[#111827]">
      <TopNav
        currentView={view}
        onNavigate={(nextView) => {
          setView(nextView);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenNewDeck={() => handleOpenNewDeck('')}
      />

      <div className="flex-1">
        {view === 'home' && (
          <HomeView
            templates={STARTER_DECKS}
            onQuickStartTopic={(topic) => handleOpenNewDeck(topic)}
            onOpenDeck={handleOpenDeck}
            onPresentDeck={(deck) => setPresentTarget({ deck, startIndex: 0 })}
            onOpenNewDeck={() => handleOpenNewDeck('')}
          />
        )}

        {view === 'studio' && activeDeck && (
          <StudioView
            deck={activeDeck}
            activeSlideIndex={activeSlideIndex}
            onSelectSlide={setActiveSlideIndex}
            onUpdateDeck={handleUpdateDeck}
            onPresent={(startIndex) => setPresentTarget({ deck: activeDeck, startIndex })}
            onOpenStudyPack={() => {
              setView('study-pack');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {view === 'study-pack' && activeDeck && (
          <StudyPackView
            deck={activeDeck}
            allDecks={decks}
            onSelectDeck={(id) => {
              setActiveDeckId(id);
              setActiveSlideIndex(0);
            }}
            onSaveStudyPack={handleSaveStudyPack}
          />
        )}

        {view === 'projects' && (
          <ProjectsView
            decks={decks}
            activeDeckId={activeDeck.id}
            onOpenDeck={handleOpenDeck}
            onPresentDeck={(deck) => setPresentTarget({ deck, startIndex: 0 })}
            onDuplicateDeck={handleDuplicateDeck}
            onDeleteDeck={handleDeleteDeck}
            onOpenNewDeck={() => handleOpenNewDeck('')}
          />
        )}
      </div>

      {/* Quiet Editorial Footer */}
      {view !== 'studio' && (
        <footer className="no-print border-t border-slate-200 bg-white">
          <div className="max-w-[1440px] mx-auto px-5 md:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
            <span className="font-display font-semibold text-slate-800">SlideScholar</span>
            <span>Animated presentations, live slide editing, and printable study guides for students.</span>
          </div>
        </footer>
      )}

      {newDeckModalOpen && (
        <NewDeckModal
          initialTopic={newDeckSeedTopic}
          isGenerating={isGenerating}
          error={generateError}
          onClose={() => !isGenerating && setNewDeckModalOpen(false)}
          onGenerate={handleGenerateDeck}
        />
      )}

      {presentTarget && (
        <PresentModal
          deck={presentTarget.deck}
          initialIndex={presentTarget.startIndex}
          onClose={() => setPresentTarget(null)}
        />
      )}
    </div>
  );
}
