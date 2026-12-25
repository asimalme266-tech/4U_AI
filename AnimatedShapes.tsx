import React from 'react';
import { ShapePreset } from '../types/presentation';

interface AnimatedShapesProps {
  preset: ShapePreset;
  accent: string;
  ink: string;
  isDark: boolean;
  compact?: boolean;
}

export const AnimatedShapes: React.FC<AnimatedShapesProps> = ({
  preset,
  accent,
  ink,
  isDark,
  compact = false,
}) => {
  if (preset === 'none') return null;

  const baseOpacity = compact ? (isDark ? 0.24 : 0.16) : isDark ? 0.26 : 0.18;
  const secondaryStroke = isDark ? 'rgba(248,250,252,0.16)' : 'rgba(15,23,42,0.10)';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      {preset === 'orbits' && (
        <svg
          className="absolute -right-[14%] -top-[22%] w-[62%] h-[125%]"
          viewBox="0 0 420 420"
          fill="none"
        >
          <g className={compact ? '' : 'shape-orbit-spin'}>
            <circle cx="210" cy="210" r="175" stroke={accent} strokeOpacity={baseOpacity} strokeWidth="1.5" strokeDasharray="8 10" />
            <circle cx="385" cy="210" r="6" fill={accent} fillOpacity={baseOpacity * 2.1} />
            <circle cx="70" cy="105" r="4" fill={ink} fillOpacity={baseOpacity * 1.4} />
          </g>
          <g className={compact ? '' : 'shape-orbit-spin-rev'}>
            <circle cx="210" cy="210" r="122" stroke={secondaryStroke} strokeWidth="1.5" />
            <circle cx="210" cy="88" r="8" fill={accent} fillOpacity={baseOpacity * 1.8} />
            <circle cx="210" cy="332" r="4.5" fill={accent} fillOpacity={baseOpacity * 1.4} />
          </g>
          <circle cx="210" cy="210" r="64" fill={accent} fillOpacity={baseOpacity * 0.45} />
          <circle cx="210" cy="210" r="64" stroke={accent} strokeOpacity={baseOpacity * 0.9} strokeWidth="1" />
        </svg>
      )}

      {preset === 'waves' && (
        <svg
          className="absolute inset-x-0 bottom-0 w-[125%] -left-[10%] h-[42%]"
          viewBox="0 0 1200 240"
          preserveAspectRatio="none"
          fill="none"
        >
          <path
            className={compact ? '' : 'shape-wave-a'}
            d="M0,120 C220,40 380,200 620,120 C860,40 1020,180 1200,110 L1200,240 L0,240 Z"
            fill={accent}
            fillOpacity={baseOpacity * 0.45}
          />
          <path
            className={compact ? '' : 'shape-wave-b'}
            d="M0,160 C180,100 420,220 660,150 C900,80 1040,210 1200,150 L1200,240 L0,240 Z"
            fill={accent}
            fillOpacity={baseOpacity * 0.35}
          />
          <path
            className={compact ? '' : 'shape-wave-a'}
            d="M0,118 C220,38 380,198 620,118 C860,38 1020,178 1200,108"
            stroke={accent}
            strokeOpacity={baseOpacity * 0.95}
            strokeWidth="1.5"
          />
        </svg>
      )}

      {preset === 'blocks' && (
        <>
          <div
            className={`absolute -top-[8%] right-[6%] w-[18%] aspect-square rounded-2xl border ${
              compact ? '' : 'shape-block-a'
            }`}
            style={{
              backgroundColor: accent,
              opacity: baseOpacity * 0.45,
              borderColor: accent,
            }}
          />
          <div
            className={`absolute bottom-[10%] right-[14%] w-[12%] aspect-square rounded-full border-2 ${
              compact ? '' : 'shape-block-b'
            }`}
            style={{
              borderColor: accent,
              opacity: baseOpacity * 0.95,
            }}
          />
          <div
            className={`absolute top-[42%] -left-[3%] w-[9%] aspect-square rounded-xl rotate-12 ${
              compact ? '' : 'shape-block-b'
            }`}
            style={{
              backgroundColor: ink,
              opacity: baseOpacity * 0.25,
            }}
          />
          <div
            className={`absolute top-[16%] right-[24%] w-[5%] aspect-square rounded-full ${
              compact ? '' : 'shape-block-a'
            }`}
            style={{
              backgroundColor: accent,
              opacity: baseOpacity * 0.9,
            }}
          />
        </>
      )}

      {preset === 'prism' && (
        <svg
          className="absolute -right-[8%] -bottom-[14%] w-[55%] h-[110%]"
          viewBox="0 0 400 400"
          fill="none"
        >
          <polygon
            className={compact ? '' : 'shape-prism'}
            points="220,40 360,260 110,320"
            fill={accent}
            fillOpacity={baseOpacity * 0.35}
            stroke={accent}
            strokeOpacity={baseOpacity * 0.9}
            strokeWidth="1.5"
          />
          <polygon
            className={compact ? '' : 'shape-block-b'}
            points="160,90 310,160 200,340 70,210"
            stroke={secondaryStroke}
            strokeWidth="1.5"
          />
          <polygon
            className={compact ? '' : 'shape-block-a'}
            points="250,120 340,210 220,250"
            fill={ink}
            fillOpacity={baseOpacity * 0.16}
          />
        </svg>
      )}

      {preset === 'dots' && (
        <svg
          className="absolute right-[4%] top-[6%] w-[36%] h-[86%]"
          viewBox="0 0 240 240"
          fill="none"
        >
          {Array.from({ length: 36 }).map((_, i) => {
            const col = i % 6;
            const row = Math.floor(i / 6);
            const delay = `${((col + row) * 0.35).toFixed(2)}s`;
            return (
              <circle
                key={i}
                cx={24 + col * 38}
                cy={24 + row * 38}
                r={col + row > 6 ? 4 : 2.8}
                fill={col % 2 === 0 ? accent : ink}
                fillOpacity={baseOpacity * (col + row > 5 ? 1.15 : 0.65)}
                className={compact ? '' : 'shape-dot'}
                style={compact ? undefined : { animationDelay: delay }}
              />
            );
          })}
        </svg>
      )}
    </div>
  );
};
