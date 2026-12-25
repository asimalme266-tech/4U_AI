import React, { useEffect, useState } from 'react';
import { CheckCircle2, XCircle, Layers } from 'lucide-react';
import { AnimationSpeed, AnimationStyle, ShapePreset, Slide, ThemeId } from '../types/presentation';
import { THEMES, getAnimationClass, getAnimationDurationMs } from '../data/themes';
import { AnimatedShapes } from './AnimatedShapes';

interface SlideCanvasProps {
  slide: Slide;
  slideIndex: number;
  totalSlides: number;
  themeId: ThemeId;
  animationStyle: AnimationStyle;
  animationSpeed: AnimationSpeed;
  shapePreset?: ShapePreset;
  direction?: 'next' | 'prev';
  replayKey?: number;
  thumbnail?: boolean;
  interactiveQuiz?: boolean;
}

export const SlideCanvas: React.FC<SlideCanvasProps> = ({
  slide,
  slideIndex,
  totalSlides,
  themeId,
  animationStyle,
  animationSpeed,
  shapePreset = 'orbits',
  direction = 'next',
  replayKey = 0,
  thumbnail = false,
  interactiveQuiz = true,
}) => {
  const theme = THEMES[themeId] || THEMES['editorial-ivory'];
  const effectiveAnimation = slide.animation || animationStyle;
  const effectiveShape = slide.shapePreset || shapePreset || 'orbits';
  const animClass = thumbnail ? '' : getAnimationClass(effectiveAnimation, direction);
  const animDur = getAnimationDurationMs(animationSpeed);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [slide.imageUrl]);

  const showShapes = slide.showShapes !== false && effectiveShape !== 'none';

  const stageStyle: React.CSSProperties = {
    backgroundColor: theme.surface,
    backgroundImage: theme.decorativePattern,
    color: theme.ink,
    ['--ss-dur' as string]: animDur,
  };

  const stagger = (ms: number): React.CSSProperties =>
    thumbnail ? {} : { animationDelay: `${ms}ms` };

  const staggerCls = thumbnail ? '' : 'anim-stagger-item';

  // Thumbnail mini-view (crisp geometric miniature, zero clutter)
  if (thumbnail) {
    return (
      <div
        className="w-full aspect-video rounded-md overflow-hidden relative flex flex-col justify-between p-2.5 border select-none"
        style={{
          backgroundColor: theme.surface,
          backgroundImage: theme.decorativePattern,
          color: theme.ink,
          borderColor: theme.border,
        }}
      >
        {showShapes && (
          <AnimatedShapes preset={effectiveShape} accent={theme.accent} ink={theme.ink} isDark={theme.isDark} compact />
        )}
        <div className="relative z-10 text-[7px] uppercase tracking-wider truncate" style={{ color: theme.accent }}>
          {slide.kicker || slide.layout}
        </div>
        <div className="relative z-10 space-y-1 my-auto py-1">
          <div className="font-display text-[10px] font-bold leading-tight line-clamp-2">
            {slide.title}
          </div>
          {slide.layout === 'stat-grid' && (
            <div className="grid grid-cols-3 gap-1 pt-0.5">
              {(slide.stats || []).slice(0, 3).map((st, i) => (
                <div
                  key={i}
                  className="rounded px-1 py-0.5 text-[7px] font-mono-num font-semibold truncate"
                  style={{ backgroundColor: theme.surfaceAlt, color: theme.accent }}
                >
                  {st.value}
                </div>
              ))}
            </div>
          )}
          {slide.layout === 'two-column' && (
            <div className="grid grid-cols-2 gap-1 pt-0.5">
              <div className="h-3 rounded" style={{ backgroundColor: theme.surfaceAlt }} />
              <div className="h-3 rounded" style={{ backgroundColor: theme.surfaceAlt }} />
            </div>
          )}
          {slide.layout === 'timeline' && (
            <div className="flex gap-1 pt-1">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-1 flex-1 rounded-full" style={{ backgroundColor: theme.accent, opacity: 0.45 + i * 0.2 }} />
              ))}
            </div>
          )}
        </div>
        <div className="flex items-center justify-between text-[7px] font-mono-num opacity-60">
          <span className="capitalize">{slide.layout}</span>
          <span>{slideIndex + 1}</span>
        </div>
      </div>
    );
  }

  return (
    <div
      key={`${slide.id}-${replayKey}-${effectiveAnimation}-${effectiveShape}`}
      className={`w-full aspect-video rounded-xl overflow-hidden relative flex flex-col justify-between p-[5.5%] border shadow-sm select-none ${animClass}`}
      style={{ ...stageStyle, borderColor: theme.border }}
    >
      {/* Animated background geometric shapes */}
      {showShapes && (
        <AnimatedShapes preset={effectiveShape} accent={theme.accent} ink={theme.ink} isDark={theme.isDark} />
      )}

      {/* Top Progress hairline on active presentation */}
      <div
        className="absolute top-0 left-0 h-[3px] transition-transform duration-300 origin-left z-10"
        style={{
          width: `${((slideIndex + 1) / Math.max(1, totalSlides)) * 100}%`,
          backgroundColor: theme.accent,
        }}
      />

      {/* Main Slide Body */}
      <div className="relative z-10 flex-1 flex flex-col justify-center min-h-0 overflow-hidden">
        {slide.layout === 'title' && (
          <div className={`grid gap-8 h-full items-center ${slide.imageUrl && !imgFailed ? 'grid-cols-12' : 'grid-cols-1'}`}>
            <div className={`${slide.imageUrl && !imgFailed ? 'col-span-7' : 'col-span-1 max-w-4xl'} flex flex-col justify-center`}>
              <p
                className={`font-mono-num text-xs md:text-sm font-medium tracking-wider uppercase mb-3 ${staggerCls}`}
                style={{ ...stagger(80), color: theme.accent }}
              >
                {slide.kicker}
              </p>
              <h1
                className={`font-display font-bold leading-[1.06] tracking-tight ${
                  slide.imageUrl && !imgFailed
                    ? 'text-[clamp(1.6rem,3.4vw,3.1rem)]'
                    : 'text-[clamp(2rem,4.4vw,4rem)]'
                } ${staggerCls}`}
                style={stagger(160)}
              >
                {slide.title}
              </h1>
              {slide.subtitle && (
                <p
                  className={`mt-4 text-[clamp(0.88rem,1.4vw,1.25rem)] leading-relaxed max-w-[46ch] ${staggerCls}`}
                  style={{ ...stagger(250), color: theme.inkMuted }}
                >
                  {slide.subtitle}
                </p>
              )}
              <div
                className="w-16 h-1 rounded-full my-6 anim-accent-line"
                style={{ backgroundColor: theme.accent }}
              />
              {slide.presenter && (
                <p
                  className={`text-xs md:text-sm ${staggerCls}`}
                  style={{ ...stagger(340), color: theme.inkMuted }}
                >
                  {slide.presenter}
                </p>
              )}
            </div>

            {slide.imageUrl && (
              <div className={`col-span-5 h-full flex items-center justify-center ${staggerCls}`} style={stagger(220)}>
                {!imgFailed ? (
                  <div
                    className="w-full aspect-[4/3] rounded-xl overflow-hidden border"
                    style={{ borderColor: theme.border }}
                  >
                    <img
                      src={slide.imageUrl}
                      alt={slide.title}
                      referrerPolicy="no-referrer"
                      onError={() => setImgFailed(true)}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <div
                    className="w-full aspect-[4/3] rounded-xl border flex flex-col items-center justify-center gap-2"
                    style={{ backgroundColor: theme.surfaceAlt, borderColor: theme.border, color: theme.inkMuted }}
                  >
                    <Layers className="w-8 h-8 opacity-60" />
                    <span className="text-xs font-medium px-4 text-center">{slide.title}</span>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {slide.layout === 'bullets' && (
          <div className={`grid gap-6 md:gap-8 h-full items-center ${slide.imageUrl && !imgFailed ? 'grid-cols-12' : 'grid-cols-1'}`}>
            <div className={slide.imageUrl && !imgFailed ? 'col-span-7 min-w-0' : 'max-w-4xl'}>
              <p
                className={`font-mono-num text-xs md:text-sm font-medium tracking-wider uppercase mb-2.5 ${staggerCls}`}
                style={{ ...stagger(70), color: theme.accent }}
              >
                {slide.kicker}
              </p>
              <h2
                className={`font-display font-bold leading-[1.12] tracking-tight ${
                  slide.imageUrl && !imgFailed
                    ? 'text-[clamp(1.25rem,2.4vw,2.2rem)]'
                    : 'text-[clamp(1.4rem,2.9vw,2.6rem)]'
                } ${staggerCls}`}
                style={stagger(130)}
              >
                {slide.title}
              </h2>
              {slide.subtitle && (
                <p
                  className={`mt-2 text-[clamp(0.82rem,1.2vw,1.02rem)] ${staggerCls}`}
                  style={{ ...stagger(190), color: theme.inkMuted }}
                >
                  {slide.subtitle}
                </p>
              )}
              <ul className="mt-5 space-y-3">
                {(slide.bullets || []).map((bullet, idx) => (
                  <li
                    key={idx}
                    className={`flex items-start gap-3 text-[clamp(0.82rem,1.25vw,1.08rem)] leading-snug ${staggerCls}`}
                    style={stagger(240 + idx * 85)}
                  >
                    <span
                      className="w-6 h-6 md:w-7 md:h-7 rounded-lg font-mono-num text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5"
                      style={{ backgroundColor: theme.accentSoft, color: theme.accent }}
                    >
                      {idx + 1}
                    </span>
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            </div>

            {slide.imageUrl && !imgFailed && (
              <figure className={`col-span-5 flex flex-col justify-center gap-2 ${staggerCls}`} style={stagger(260)}>
                <div
                  className="w-full aspect-[4/3] rounded-xl overflow-hidden border shadow-sm"
                  style={{ borderColor: theme.border, backgroundColor: theme.surfaceAlt }}
                >
                  <img
                    src={slide.imageUrl}
                    alt={slide.imageCaption || slide.title}
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                </div>
                {slide.imageCaption && (
                  <figcaption
                    className="text-[10px] md:text-[11px] truncate opacity-75"
                    style={{ color: theme.inkMuted }}
                  >
                    {slide.imageCaption}
                  </figcaption>
                )}
              </figure>
            )}
          </div>
        )}

        {slide.layout === 'two-column' && (
          <div className="flex flex-col justify-center">
            <p
              className={`font-mono-num text-xs md:text-sm font-medium tracking-wider uppercase mb-2 ${staggerCls}`}
              style={{ ...stagger(70), color: theme.accent }}
            >
              {slide.kicker}
            </p>
            <h2
              className={`font-display font-bold text-[clamp(1.4rem,2.8vw,2.45rem)] leading-[1.12] tracking-tight mb-5 ${staggerCls}`}
              style={stagger(130)}
            >
              {slide.title}
            </h2>
            <div className="grid grid-cols-2 gap-4 md:gap-6">
              {[slide.leftColumn, slide.rightColumn].map((col, ci) => (
                <div
                  key={ci}
                  className={`rounded-xl p-4 md:p-6 border ${staggerCls}`}
                  style={{
                    ...stagger(220 + ci * 120),
                    backgroundColor: theme.surfaceAlt,
                    borderColor: theme.border,
                  }}
                >
                  <h3
                    className="font-display font-semibold text-[clamp(0.95rem,1.45vw,1.25rem)] mb-3"
                    style={{ color: theme.accent }}
                  >
                    {col?.heading || (ci === 0 ? 'Perspective A' : 'Perspective B')}
                  </h3>
                  <ul className="space-y-2 md:space-y-2.5 text-[clamp(0.75rem,1.15vw,0.98rem)] leading-snug">
                    {(col?.items || []).map((item, ii) => (
                      <li key={ii} className="flex items-start gap-2.5">
                        <span
                          className="font-mono-num text-xs opacity-70 mt-0.5 shrink-0"
                          style={{ color: theme.accent }}
                        >
                          —
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}

        {slide.layout === 'stat-grid' && (
          <div>
            <p
              className={`font-mono-num text-xs md:text-sm font-medium tracking-wider uppercase mb-2 ${staggerCls}`}
              style={{ ...stagger(70), color: theme.accent }}
            >
              {slide.kicker}
            </p>
            <h2
              className={`font-display font-bold text-[clamp(1.4rem,2.8vw,2.45rem)] leading-[1.12] tracking-tight ${staggerCls}`}
              style={stagger(130)}
            >
              {slide.title}
            </h2>
            {slide.subtitle && (
              <p
                className={`mt-2 text-[clamp(0.82rem,1.2vw,1.02rem)] mb-5 ${staggerCls}`}
                style={{ ...stagger(180), color: theme.inkMuted }}
              >
                {slide.subtitle}
              </p>
            )}
            <div
              className={`grid gap-3.5 md:gap-4 mt-5 ${
                (slide.stats?.length || 0) >= 4 ? 'grid-cols-4' : 'grid-cols-3'
              }`}
            >
              {(slide.stats || []).slice(0, 4).map((stat, idx) => (
                <div
                  key={idx}
                  className={`rounded-xl p-4 md:p-5 border flex flex-col justify-between ${staggerCls}`}
                  style={{
                    ...stagger(220 + idx * 95),
                    backgroundColor: theme.surfaceAlt,
                    borderColor: theme.border,
                  }}
                >
                  <div
                    className="font-display font-bold text-[clamp(1.5rem,3vw,2.75rem)] leading-none font-mono-num tracking-tight"
                    style={{ color: theme.accent }}
                  >
                    {stat.value}
                  </div>
                  <div className="mt-3">
                    <div className="font-semibold text-[clamp(0.78rem,1.1vw,0.98rem)] leading-tight">
                      {stat.label}
                    </div>
                    <p
                      className="text-[clamp(0.68rem,0.95vw,0.85rem)] mt-1 leading-snug"
                      style={{ color: theme.inkMuted }}
                    >
                      {stat.note}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {slide.layout === 'timeline' && (
          <div>
            <p
              className={`font-mono-num text-xs md:text-sm font-medium tracking-wider uppercase mb-2 ${staggerCls}`}
              style={{ ...stagger(70), color: theme.accent }}
            >
              {slide.kicker}
            </p>
            <h2
              className={`font-display font-bold text-[clamp(1.4rem,2.8vw,2.45rem)] leading-[1.12] tracking-tight mb-6 ${staggerCls}`}
              style={stagger(130)}
            >
              {slide.title}
            </h2>
            <div
              className="h-[2px] w-full mb-5 anim-accent-line"
              style={{ backgroundColor: theme.border }}
            />
            <div
              className={`grid gap-4 md:gap-6 ${
                (slide.timeline?.length || 0) >= 4 ? 'grid-cols-4' : 'grid-cols-3'
              }`}
            >
              {(slide.timeline || []).slice(0, 4).map((step, idx) => (
                <div key={idx} className={`${staggerCls}`} style={stagger(220 + idx * 100)}>
                  <div
                    className="font-mono-num text-xs md:text-sm font-semibold mb-2"
                    style={{ color: theme.accent }}
                  >
                    {step.period}
                  </div>
                  <h3 className="font-display font-semibold text-[clamp(0.88rem,1.25vw,1.15rem)] leading-snug mb-1.5">
                    {step.heading}
                  </h3>
                  <p
                    className="text-[clamp(0.72rem,1vw,0.88rem)] leading-relaxed"
                    style={{ color: theme.inkMuted }}
                  >
                    {step.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {slide.layout === 'quote' && (
          <div className={`grid gap-8 items-center ${slide.imageUrl && !imgFailed ? 'grid-cols-12' : 'grid-cols-1 max-w-4xl'}`}>
            <div className={slide.imageUrl && !imgFailed ? 'col-span-7' : ''}>
              <p
                className={`font-mono-num text-xs md:text-sm font-medium tracking-wider uppercase mb-4 ${staggerCls}`}
                style={{ ...stagger(80), color: theme.accent }}
              >
                {slide.kicker}
              </p>
              <blockquote
                className={`font-display font-semibold leading-[1.2] tracking-tight ${
                  slide.imageUrl && !imgFailed
                    ? 'text-[clamp(1.2rem,2.4vw,2.15rem)]'
                    : 'text-[clamp(1.35rem,3vw,2.65rem)]'
                } ${staggerCls}`}
                style={stagger(170)}
              >
                &ldquo;{slide.quote?.text || slide.title}&rdquo;
              </blockquote>
              <div
                className="w-14 h-1 rounded-full my-5 anim-accent-line"
                style={{ backgroundColor: theme.accent }}
              />
              <p
                className={`text-sm md:text-base font-medium ${staggerCls}`}
                style={{ ...stagger(300), color: theme.inkMuted }}
              >
                {slide.quote?.author || 'Key Takeaway'}
                {slide.quote?.context ? ` · ${slide.quote.context}` : ''}
              </p>
            </div>
            {slide.imageUrl && !imgFailed && (
              <figure className={`col-span-5 flex flex-col gap-2 ${staggerCls}`} style={stagger(240)}>
                <div
                  className="w-full aspect-[4/3] rounded-xl overflow-hidden border"
                  style={{ borderColor: theme.border, backgroundColor: theme.surfaceAlt }}
                >
                  <img
                    src={slide.imageUrl}
                    alt={slide.imageCaption || slide.title}
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                </div>
                {slide.imageCaption && (
                  <figcaption className="text-[10px] truncate opacity-75" style={{ color: theme.inkMuted }}>
                    {slide.imageCaption}
                  </figcaption>
                )}
              </figure>
            )}
          </div>
        )}

        {slide.layout === 'quiz' && slide.quiz && (
          <div>
            <p
              className={`font-mono-num text-xs md:text-sm font-medium tracking-wider uppercase mb-2 ${staggerCls}`}
              style={{ ...stagger(70), color: theme.accent }}
            >
              {slide.kicker}
            </p>
            <h2
              className={`font-display font-bold text-[clamp(1.25rem,2.4vw,2.1rem)] leading-[1.2] tracking-tight mb-5 max-w-3xl ${staggerCls}`}
              style={stagger(130)}
            >
              {slide.quiz.question}
            </h2>
            <div className="grid grid-cols-2 gap-3 md:gap-4 max-w-4xl">
              {slide.quiz.options.map((opt, idx) => {
                const isSelected = selectedOption === idx;
                const isCorrect = idx === slide.quiz!.correctIndex;
                const showResult = selectedOption !== null;
                let borderColor = theme.border;
                let bgColor = theme.surfaceAlt;
                if (showResult && isCorrect) {
                  borderColor = '#16A34A';
                  bgColor = theme.isDark ? 'rgba(22, 163, 74, 0.22)' : 'rgba(22, 163, 74, 0.10)';
                } else if (showResult && isSelected && !isCorrect) {
                  borderColor = '#DC2626';
                  bgColor = theme.isDark ? 'rgba(220, 38, 38, 0.22)' : 'rgba(220, 38, 38, 0.10)';
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => interactiveQuiz && setSelectedOption(idx)}
                    className={`flex items-center justify-between gap-3 p-3.5 md:p-4 rounded-xl border text-left transition-transform duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                      interactiveQuiz ? 'hover:-translate-y-0.5' : ''
                    } ${staggerCls}`}
                    style={{
                      ...stagger(200 + idx * 80),
                      borderColor,
                      backgroundColor: bgColor,
                    }}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className="w-7 h-7 rounded-lg font-mono-num text-xs font-semibold flex items-center justify-center shrink-0"
                        style={{ backgroundColor: theme.accentSoft, color: theme.accent }}
                      >
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span className="text-[clamp(0.78rem,1.15vw,1rem)] font-medium leading-snug">
                        {opt}
                      </span>
                    </div>
                    {showResult && isCorrect && (
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" aria-label="Correct answer" />
                    )}
                    {showResult && isSelected && !isCorrect && (
                      <XCircle className="w-5 h-5 text-red-500 shrink-0" aria-label="Incorrect answer" />
                    )}
                  </button>
                );
              })}
            </div>
            <div className="mt-4 min-h-[24px] flex items-center justify-between max-w-4xl gap-4">
              {selectedOption !== null ? (
                <p className="text-xs md:text-sm leading-snug" style={{ color: theme.inkMuted }}>
                  <strong style={{ color: selectedOption === slide.quiz.correctIndex ? '#16A34A' : '#DC2626' }}>
                    {selectedOption === slide.quiz.correctIndex ? 'Correct: ' : 'Not quite: '}
                  </strong>
                  {slide.quiz.explanation}
                </p>
              ) : (
                <p className="text-xs md:text-sm" style={{ color: theme.inkMuted }}>
                  Select an option to check your answer live.
                </p>
              )}
              {selectedOption !== null && (
                <button
                  type="button"
                  onClick={() => setSelectedOption(null)}
                  className="text-xs font-medium underline whitespace-nowrap shrink-0 cursor-pointer"
                  style={{ color: theme.accent }}
                >
                  Reset
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Subtle Slide Footer */}
      <div
        className="relative z-10 pt-3 border-t flex items-center justify-between text-[11px] md:text-xs font-mono-num shrink-0"
        style={{ borderColor: theme.border, color: theme.inkMuted }}
      >
        <span className="truncate">{slide.kicker}</span>
        <span>
          {String(slideIndex + 1).padStart(2, '0')} / {String(totalSlides).padStart(2, '0')}
        </span>
      </div>
    </div>
  );
};
