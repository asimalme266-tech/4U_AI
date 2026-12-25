import { AnimationSpeed, AnimationStyle, ThemeId } from '../types/presentation';

export interface ThemeDefinition {
  id: ThemeId;
  name: string;
  mood: string;
  surface: string;
  surfaceAlt: string;
  ink: string;
  inkMuted: string;
  accent: string;
  accentSoft: string;
  border: string;
  isDark: boolean;
  swatch: [string, string, string];
  decorativePattern: string;
}

export const THEMES: Record<ThemeId, ThemeDefinition> = {
  'editorial-ivory': {
    id: 'editorial-ivory',
    name: 'Editorial Ivory',
    mood: 'Calm academic monograph',
    surface: '#FCFBF8',
    surfaceAlt: '#F2EFE8',
    ink: '#1A1917',
    inkMuted: '#5C5850',
    accent: '#1D4ED8',
    accentSoft: 'rgba(29, 78, 216, 0.10)',
    border: 'rgba(26, 25, 23, 0.12)',
    isDark: false,
    swatch: ['#FCFBF8', '#1A1917', '#1D4ED8'],
    decorativePattern:
      'radial-gradient(circle at 92% 14%, rgba(29, 78, 216, 0.08) 0%, transparent 45%)',
  },
  'midnight-studio': {
    id: 'midnight-studio',
    name: 'Midnight Studio',
    mood: 'Bold keynote & science',
    surface: '#0F172A',
    surfaceAlt: '#1E293B',
    ink: '#F8FAFC',
    inkMuted: '#CBD5E1',
    accent: '#38BDF8',
    accentSoft: 'rgba(56, 189, 248, 0.16)',
    border: 'rgba(248, 250, 252, 0.14)',
    isDark: true,
    swatch: ['#0F172A', '#F8FAFC', '#38BDF8'],
    decorativePattern:
      'radial-gradient(circle at 88% 18%, rgba(56, 189, 248, 0.14) 0%, transparent 46%)',
  },
  'botanical-science': {
    id: 'botanical-science',
    name: 'Botanical Chalk',
    mood: 'Fresh biology & ecology',
    surface: '#F4F7F4',
    surfaceAlt: '#E6EEE7',
    ink: '#14261E',
    inkMuted: '#42594E',
    accent: '#047857',
    accentSoft: 'rgba(4, 120, 87, 0.12)',
    border: 'rgba(20, 38, 30, 0.12)',
    isDark: false,
    swatch: ['#F4F7F4', '#14261E', '#047857'],
    decorativePattern:
      'radial-gradient(circle at 90% 10%, rgba(4, 120, 87, 0.10) 0%, transparent 46%)',
  },
  'swiss-poster': {
    id: 'swiss-poster',
    name: 'Swiss Poster',
    mood: 'Sharp geometric clarity',
    surface: '#FFFFFF',
    surfaceAlt: '#F3F4F6',
    ink: '#111111',
    inkMuted: '#4B5563',
    accent: '#DC2626',
    accentSoft: 'rgba(220, 38, 38, 0.10)',
    border: 'rgba(17, 17, 17, 0.12)',
    isDark: false,
    swatch: ['#FFFFFF', '#111111', '#DC2626'],
    decorativePattern:
      'linear-gradient(135deg, transparent 72%, rgba(220, 38, 38, 0.06) 100%)',
  },
  'solar-humanities': {
    id: 'solar-humanities',
    name: 'Solar Humanities',
    mood: 'Warm essays & literature',
    surface: '#FAF6F0',
    surfaceAlt: '#F0E8DC',
    ink: '#231A14',
    inkMuted: '#635347',
    accent: '#B45309',
    accentSoft: 'rgba(180, 83, 9, 0.12)',
    border: 'rgba(35, 26, 20, 0.12)',
    isDark: false,
    swatch: ['#FAF6F0', '#231A14', '#B45309'],
    decorativePattern:
      'radial-gradient(circle at 86% 84%, rgba(180, 83, 9, 0.09) 0%, transparent 48%)',
  },
};

export const THEME_LIST = Object.values(THEMES);

export const ANIMATION_OPTIONS: Array<{
  id: AnimationStyle;
  label: string;
  description: string;
  className: string;
}> = [
  {
    id: 'slide-up',
    label: 'Slide Up',
    description: 'Smooth upward glide',
    className: 'anim-stage-slide-up',
  },
  {
    id: 'swipe',
    label: 'Deck Swipe',
    description: 'Directional push between slides',
    className: 'anim-stage-swipe',
  },
  {
    id: 'scale-pop',
    label: 'Scale Zoom',
    description: 'Gentle focal reveal',
    className: 'anim-stage-scale-pop',
  },
  {
    id: 'curtain',
    label: 'Curtain Wipe',
    description: 'Editorial left-to-right sweep',
    className: 'anim-stage-curtain',
  },
  {
    id: 'fade',
    label: 'Soft Fade',
    description: 'Minimal quiet dissolve',
    className: 'anim-stage-fade',
  },
];

export const SPEED_OPTIONS: Array<{ id: AnimationSpeed; label: string; ms: string }> = [
  { id: 'crisp', label: 'Crisp', ms: '340ms' },
  { id: 'smooth', label: 'Smooth', ms: '520ms' },
  { id: 'cinematic', label: 'Cinematic', ms: '780ms' },
];

export const SHAPE_PRESETS: Array<{
  id: 'orbits' | 'waves' | 'blocks' | 'prism' | 'dots' | 'none';
  label: string;
  description: string;
}> = [
  { id: 'orbits', label: 'Orbits', description: 'Rotating rings & moons' },
  { id: 'waves', label: 'Waves', description: 'Gliding layered curves' },
  { id: 'blocks', label: 'Floating Shapes', description: 'Drifting rounded tiles' },
  { id: 'prism', label: 'Prism', description: 'Breathing geometric facets' },
  { id: 'dots', label: 'Constellation', description: 'Soft pulsing dot grid' },
  { id: 'none', label: 'Minimal', description: 'Clean solid background' },
];

export function getAnimationDurationMs(speed: AnimationSpeed): string {
  return SPEED_OPTIONS.find((s) => s.id === speed)?.ms || '520ms';
}

export function getAnimationClass(style: AnimationStyle, direction: 'next' | 'prev' = 'next'): string {
  if (style === 'swipe' && direction === 'prev') {
    return 'anim-stage-swipe-prev';
  }
  return ANIMATION_OPTIONS.find((a) => a.id === style)?.className || 'anim-stage-slide-up';
}

export function suggestSlideMotion(
  slide: { layout: string; title: string; kicker?: string; subtitle?: string },
  index: number
): {
  animation: AnimationStyle;
  shapePreset: 'orbits' | 'waves' | 'blocks' | 'prism' | 'dots';
  animationReason: string;
} {
  const text = `${slide.title} ${slide.kicker || ''} ${slide.subtitle || ''}`.toLowerCase();

  if (/orbit|planet|solar|space|star|gravity|atom|cycle|earth|moon|galaxy/.test(text)) {
    return {
      animation: index === 0 ? 'scale-pop' : 'swipe',
      shapePreset: 'orbits',
      animationReason: 'Rotating orbits mirror planetary and cyclic motion',
    };
  }
  if (/ocean|water|plant|leaf|climate|coral|energy|wave|sound|wind|river|forest|biology/.test(text)) {
    return {
      animation: slide.layout === 'quote' ? 'fade' : 'slide-up',
      shapePreset: 'waves',
      animationReason: 'Flowing waves reflect natural growth and movement',
    };
  }
  if (/architect|column|build|math|geometry|angle|prism|design|city|tower|engineer|light/.test(text)) {
    return {
      animation: 'curtain',
      shapePreset: 'prism',
      animationReason: 'Architectural curtain reveals crisp geometric structure',
    };
  }

  switch (slide.layout) {
    case 'title':
      return { animation: 'scale-pop', shapePreset: 'orbits', animationReason: 'Focal zoom opens your presentation boldly' };
    case 'stat-grid':
      return { animation: 'scale-pop', shapePreset: 'dots', animationReason: 'Grid constellation frames headline numbers' };
    case 'two-column':
      return { animation: 'swipe', shapePreset: 'blocks', animationReason: 'Directional push separates both sides clearly' };
    case 'timeline':
      return { animation: 'curtain', shapePreset: 'dots', animationReason: 'Left-to-right sweep travels across steps' };
    case 'quiz':
      return { animation: 'scale-pop', shapePreset: 'prism', animationReason: 'Crisp zoom focuses attention on the question' };
    case 'quote':
      return { animation: 'fade', shapePreset: 'waves', animationReason: 'Quiet dissolve lets the quote resonate' };
    default: {
      const cycle: Array<{
        animation: AnimationStyle;
        shapePreset: 'orbits' | 'waves' | 'blocks' | 'prism' | 'dots';
        animationReason: string;
      }> = [
        { animation: 'slide-up', shapePreset: 'blocks', animationReason: 'Rising motion introduces each point in order' },
        { animation: 'swipe', shapePreset: 'waves', animationReason: 'Smooth push keeps the story flowing forward' },
        { animation: 'curtain', shapePreset: 'prism', animationReason: 'Editorial wipe uncovers key ideas cleanly' },
        { animation: 'fade', shapePreset: 'dots', animationReason: 'Gentle reveal balances dense information' },
      ];
      return cycle[index % cycle.length];
    }
  }
}
