import { Deck, Slide } from '../types/presentation';
import { THEMES, getAnimationDurationMs } from '../data/themes';

function esc(str: string | undefined): string {
  return (str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderShapesSvg(preset: string, accent: string, ink: string, isDark: boolean): string {
  if (!preset || preset === 'none') return '';
  const op = isDark ? 0.24 : 0.16;
  if (preset === 'orbits') {
    return `<svg class="shapes-bg" viewBox="0 0 420 420" fill="none" style="right:-12%;top:-18%;width:58%;height:120%">
      <g class="spin-slow"><circle cx="210" cy="210" r="175" stroke="${accent}" stroke-opacity="${op}" stroke-width="1.5" stroke-dasharray="8 10"/><circle cx="385" cy="210" r="6" fill="${accent}" fill-opacity="${op * 2}"/></g>
      <g class="spin-rev"><circle cx="210" cy="210" r="120" stroke="${ink}" stroke-opacity="${op * 0.6}" stroke-width="1.5"/><circle cx="210" cy="90" r="8" fill="${accent}" fill-opacity="${op * 1.8}"/></g>
      <circle cx="210" cy="210" r="62" fill="${accent}" fill-opacity="${op * 0.45}"/>
    </svg>`;
  }
  if (preset === 'waves') {
    return `<svg class="shapes-bg" viewBox="0 0 1200 240" preserveAspectRatio="none" fill="none" style="left:-8%;bottom:0;width:118%;height:40%">
      <path class="wave-a" d="M0,120 C220,40 380,200 620,120 C860,40 1020,180 1200,110 L1200,240 L0,240 Z" fill="${accent}" fill-opacity="${op * 0.45}"/>
      <path class="wave-b" d="M0,160 C180,100 420,220 660,150 C900,80 1040,210 1200,150 L1200,240 L0,240 Z" fill="${accent}" fill-opacity="${op * 0.32}"/>
    </svg>`;
  }
  if (preset === 'prism') {
    return `<svg class="shapes-bg" viewBox="0 0 400 400" fill="none" style="right:-6%;bottom:-12%;width:52%;height:106%">
      <polygon class="pulse-s" points="220,40 360,260 110,320" fill="${accent}" fill-opacity="${op * 0.35}" stroke="${accent}" stroke-opacity="${op}" stroke-width="1.5"/>
      <polygon points="160,90 310,160 200,340 70,210" stroke="${ink}" stroke-opacity="${op * 0.6}" stroke-width="1.5"/>
    </svg>`;
  }
  if (preset === 'dots') {
    const dots = Array.from({ length: 25 })
      .map((_, i) => {
        const c = i % 5;
        const r = Math.floor(i / 5);
        return `<circle cx="${28 + c * 42}" cy="${28 + r * 42}" r="${c + r > 4 ? 4 : 3}" fill="${c % 2 === 0 ? accent : ink}" fill-opacity="${op}"/>`;
      })
      .join('');
    return `<svg class="shapes-bg pulse-s" viewBox="0 0 220 220" fill="none" style="right:4%;top:8%;width:34%;height:82%">${dots}</svg>`;
  }
  return `<div class="shapes-bg" style="inset:0"><div class="float-a" style="position:absolute;top:8%;right:6%;width:16%;aspect-ratio:1;border-radius:18px;background:${accent};opacity:${op * 0.55}"></div><div class="float-b" style="position:absolute;bottom:12%;right:14%;width:11%;aspect-ratio:1;border-radius:999px;border:2px solid ${accent};opacity:${op}"></div></div>`;
}

function renderSlideHtml(
  slide: Slide,
  index: number,
  total: number,
  shapePreset: string,
  accent: string,
  ink: string,
  isDark: boolean
): string {
  const num = `${String(index + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
  const imgBlock = slide.imageUrl
    ? `<figure class="media-card stagger" style="animation-delay:220ms"><img src="${esc(slide.imageUrl)}" alt="${esc(slide.imageCaption || slide.title)}" referrerpolicy="no-referrer"/>${
        slide.imageCaption ? `<figcaption>${esc(slide.imageCaption)}</figcaption>` : ''
      }</figure>`
    : '';
  let body = '';

  if (slide.layout === 'title') {
    body = `
      <div class="${imgBlock ? 'split-slide' : 'slide-title-wrap'}">
        <div>
          <p class="kicker">${esc(slide.kicker)}</p>
          <h1 class="display-xl">${esc(slide.title)}</h1>
          ${slide.subtitle ? `<p class="lead">${esc(slide.subtitle)}</p>` : ''}
          <div class="accent-bar"></div>
          ${slide.presenter ? `<p class="presenter">${esc(slide.presenter)}</p>` : ''}
        </div>
        ${imgBlock}
      </div>
    `;
  } else if (slide.layout === 'bullets') {
    const items = (slide.bullets || [])
      .map((b, i) => `<li class="stagger" style="animation-delay:${120 + i * 90}ms"><span class="bullet-num">${i + 1}</span><span>${esc(b)}</span></li>`)
      .join('');
    body = `
      <div class="${imgBlock ? 'split-slide' : ''}">
        <div>
          <p class="kicker">${esc(slide.kicker)}</p>
          <h2 class="display-lg">${esc(slide.title)}</h2>
          ${slide.subtitle ? `<p class="sub">${esc(slide.subtitle)}</p>` : ''}
          <ul class="bullet-list">${items}</ul>
        </div>
        ${imgBlock}
      </div>
    `;
  } else if (slide.layout === 'two-column') {
    const leftItems = (slide.leftColumn?.items || [])
      .map((x) => `<li>${esc(x)}</li>`)
      .join('');
    const rightItems = (slide.rightColumn?.items || [])
      .map((x) => `<li>${esc(x)}</li>`)
      .join('');
    body = `
      <p class="kicker">${esc(slide.kicker)}</p>
      <h2 class="display-lg">${esc(slide.title)}</h2>
      <div class="two-col">
        <div class="col-box stagger" style="animation-delay:120ms">
          <h3>${esc(slide.leftColumn?.heading || 'Point A')}</h3>
          <ul>${leftItems}</ul>
        </div>
        <div class="col-box stagger" style="animation-delay:240ms">
          <h3>${esc(slide.rightColumn?.heading || 'Point B')}</h3>
          <ul>${rightItems}</ul>
        </div>
      </div>
    `;
  } else if (slide.layout === 'stat-grid') {
    const stats = (slide.stats || [])
      .map(
        (s, i) => `
        <div class="stat-card stagger" style="animation-delay:${110 + i * 85}ms">
          <div class="stat-val">${esc(s.value)}</div>
          <div class="stat-label">${esc(s.label)}</div>
          <div class="stat-note">${esc(s.note)}</div>
        </div>`
      )
      .join('');
    body = `
      <p class="kicker">${esc(slide.kicker)}</p>
      <h2 class="display-lg">${esc(slide.title)}</h2>
      ${slide.subtitle ? `<p class="sub">${esc(slide.subtitle)}</p>` : ''}
      <div class="stat-grid">${stats}</div>
    `;
  } else if (slide.layout === 'timeline') {
    const steps = (slide.timeline || [])
      .map(
        (t, i) => `
        <div class="tl-step stagger" style="animation-delay:${120 + i * 95}ms">
          <div class="tl-period">${esc(t.period)}</div>
          <div class="tl-heading">${esc(t.heading)}</div>
          <div class="tl-detail">${esc(t.detail)}</div>
        </div>`
      )
      .join('');
    body = `
      <p class="kicker">${esc(slide.kicker)}</p>
      <h2 class="display-lg">${esc(slide.title)}</h2>
      <div class="tl-grid">${steps}</div>
    `;
  } else if (slide.layout === 'quote') {
    body = `
      <div class="${imgBlock ? 'split-slide' : ''}">
        <div>
          <p class="kicker">${esc(slide.kicker)}</p>
          <blockquote class="quote-text stagger" style="animation-delay:140ms">&ldquo;${esc(slide.quote?.text || slide.title)}&rdquo;</blockquote>
          <div class="accent-bar"></div>
          <p class="quote-author stagger" style="animation-delay:280ms">${esc(slide.quote?.author)}${slide.quote?.context ? ` · ${esc(slide.quote.context)}` : ''}</p>
        </div>
        ${imgBlock}
      </div>
    `;
  } else if (slide.layout === 'quiz' && slide.quiz) {
    const options = slide.quiz.options
      .map(
        (opt, i) =>
          `<button class="quiz-opt stagger" style="animation-delay:${120 + i * 75}ms" data-correct="${
            i === slide.quiz!.correctIndex
          }" onclick="answerQuiz(this, ${index})"><span class="opt-letter">${String.fromCharCode(65 + i)}</span><span>${esc(opt)}</span></button>`
      )
      .join('');
    body = `
      <p class="kicker">${esc(slide.kicker)}</p>
      <h2 class="display-lg">${esc(slide.quiz.question)}</h2>
      <div class="quiz-grid">${options}</div>
      <p class="quiz-feedback" id="qf-${index}" data-exp="${esc(slide.quiz.explanation)}"></p>
    `;
  }

  const slideShape = slide.shapePreset || shapePreset;
  const slideAnim = slide.animation || 'slide-up';
  const shapesLayer =
    slide.showShapes !== false ? renderShapesSvg(slideShape, accent, ink, isDark) : '';

  return `
    <section class="slide anim-${esc(slideAnim)} ${index === 0 ? 'active' : ''}" data-index="${index}">
      ${shapesLayer}
      <div class="slide-body">${body}</div>
      <footer class="slide-foot">
        <span>${esc(slide.kicker)}</span>
        <span class="mono">${num}</span>
      </footer>
      <div class="speaker-note" hidden>${esc(slide.speakerNotes)}</div>
    </section>
  `;
}

export function exportStandaloneHtml(deck: Deck): void {
  const theme = THEMES[deck.theme] || THEMES['editorial-ivory'];
  const dur = getAnimationDurationMs(deck.animationSpeed);
  const shapePreset = deck.shapePreset || 'orbits';
  const slidesMarkup = deck.slides
    .map((s, i) =>
      renderSlideHtml(s, i, deck.slides.length, shapePreset, theme.accent, theme.ink, theme.isDark)
    )
    .join('\n');

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width,initial-scale=1.0" />
<title>${esc(deck.title)}</title>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;700&family=DM+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap" rel="stylesheet">
<style>
  *{box-sizing:border-box;margin:0;padding:0}
  body{background:${theme.surface};color:${theme.ink};font-family:'DM Sans',system-ui,sans-serif;overflow:hidden;height:100vh}
  .mono{font-family:'IBM Plex Mono',monospace;font-variant-numeric:tabular-nums}
  .deck{position:relative;width:100vw;height:100vh;background:${theme.decorativePattern},${theme.surface}}
  .slide{position:absolute;inset:0;padding:7vh 8vw 9vh;display:none;flex-direction:column;justify-content:space-between;overflow:hidden}
  .slide.active{display:flex;animation:enter ${dur} cubic-bezier(0.16,1,0.3,1) both}
  .slide.active.anim-fade{animation:animFade ${dur} cubic-bezier(0.16,1,0.3,1) both}
  .slide.active.anim-slide-up{animation:enter ${dur} cubic-bezier(0.16,1,0.3,1) both}
  .slide.active.anim-scale-pop{animation:animScale ${dur} cubic-bezier(0.16,1,0.3,1) both}
  .slide.active.anim-swipe{animation:animSwipe ${dur} cubic-bezier(0.16,1,0.3,1) both}
  .slide.active.anim-curtain{animation:animCurtain ${dur} cubic-bezier(0.16,1,0.3,1) both}
  .slide-body,.slide-foot{position:relative;z-index:2}
  .shapes-bg{position:absolute;pointer-events:none;z-index:1}
  .split-slide{display:grid;grid-template-columns:1.25fr 0.9fr;gap:4vw;align-items:center}
  .media-card{border-radius:14px;overflow:hidden;border:1px solid ${theme.border};background:${theme.surfaceAlt}}
  .media-card img{display:block;width:100%;aspect-ratio:4/3;object-fit:cover}
  .media-card figcaption{font-size:11px;color:${theme.inkMuted};padding:8px 12px;opacity:.85}
  .spin-slow{transform-origin:center;animation:spin 28s linear infinite}
  .spin-rev{transform-origin:center;animation:spinr 20s linear infinite}
  .wave-a{animation:wd 11s ease-in-out infinite}
  .wave-b{animation:wd 15s ease-in-out infinite reverse}
  .float-a{animation:fa 8s ease-in-out infinite}
  .float-b{animation:fa 10s ease-in-out infinite reverse}
  .pulse-s{transform-origin:center;animation:ps 8s ease-in-out infinite}
  @keyframes spin{from{transform:rotate(0)}to{transform:rotate(360deg)}}
  @keyframes spinr{from{transform:rotate(360deg)}to{transform:rotate(0)}}
  @keyframes wd{0%,100%{transform:translateX(0)}50%{transform:translateX(-22px)}}
  @keyframes fa{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(-12px) rotate(6deg)}}
  @keyframes ps{0%,100%{transform:scale(1);opacity:.75}50%{transform:scale(1.06);opacity:1}}
  @keyframes animFade{from{opacity:0}to{opacity:1}}
  @keyframes animScale{from{opacity:0;transform:scale(0.95)}to{opacity:1;transform:scale(1)}}
  @keyframes animSwipe{from{opacity:0;transform:translate3d(38px,0,0)}to{opacity:1;transform:translate3d(0,0,0)}}
  @keyframes animCurtain{from{opacity:0;clip-path:inset(0 100% 0 0)}to{opacity:1;clip-path:inset(0 0% 0 0)}}
  @keyframes enter{from{opacity:0;transform:translate3d(0,22px,0)}to{opacity:1;transform:translate3d(0,0,0)}}
  @keyframes rise{from{opacity:0;transform:translate3d(0,14px,0)}to{opacity:1;transform:translate3d(0,0,0)}}
  .stagger{opacity:0;animation:rise 460ms cubic-bezier(0.16,1,0.3,1) both}
  .kicker{font-family:'IBM Plex Mono',monospace;font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:${theme.accent};margin-bottom:14px}
  .display-xl{font-family:'Bricolage Grotesque',sans-serif;font-size:clamp(2.4rem,5.5vw,4.5rem);line-height:1.05;letter-spacing:-0.02em;max-width:16ch}
  .display-lg{font-family:'Bricolage Grotesque',sans-serif;font-size:clamp(1.8rem,3.6vw,3rem);line-height:1.12;letter-spacing:-0.02em;margin-bottom:18px;max-width:22ch}
  .lead{font-size:clamp(1.05rem,1.8vw,1.4rem);color:${theme.inkMuted};max-width:48ch;margin-top:18px;line-height:1.5}
  .sub{font-size:1.1rem;color:${theme.inkMuted};margin-bottom:26px;max-width:56ch}
  .accent-bar{width:64px;height:4px;background:${theme.accent};border-radius:2px;margin:26px 0 18px}
  .presenter{font-size:14px;color:${theme.inkMuted}}
  .bullet-list{list-style:none;display:grid;gap:16px;max-width:60ch;margin-top:8px}
  .bullet-list li{display:flex;gap:16px;align-items:flex-start;font-size:clamp(1rem,1.5vw,1.3rem);line-height:1.45}
  .bullet-num{width:28px;height:28px;border-radius:8px;background:${theme.accentSoft};color:${theme.accent};display:grid;place-items:center;font-family:'IBM Plex Mono',monospace;font-size:13px;font-weight:600;flex-shrink:0;margin-top:2px}
  .two-col{display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-top:10px}
  .col-box{background:${theme.surfaceAlt};border:1px solid ${theme.border};border-radius:14px;padding:26px}
  .col-box h3{font-family:'Bricolage Grotesque',sans-serif;font-size:1.35rem;margin-bottom:14px;color:${theme.accent}}
  .col-box ul{list-style:none;display:grid;gap:10px;font-size:1.05rem;line-height:1.45}
  .stat-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:18px;margin-top:14px}
  .stat-card{background:${theme.surfaceAlt};border:1px solid ${theme.border};border-radius:14px;padding:24px}
  .stat-val{font-family:'Bricolage Grotesque',sans-serif;font-size:clamp(2rem,3.6vw,3.1rem);font-weight:700;color:${theme.accent};font-variant-numeric:tabular-nums}
  .stat-label{font-weight:600;margin-top:6px;font-size:1rem}
  .stat-note{color:${theme.inkMuted};font-size:0.9rem;margin-top:4px;line-height:1.4}
  .tl-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:20px;margin-top:20px;border-top:2px solid ${theme.border};padding-top:20px}
  .tl-period{font-family:'IBM Plex Mono',monospace;color:${theme.accent};font-size:13px;font-weight:600;margin-bottom:8px}
  .tl-heading{font-family:'Bricolage Grotesque',sans-serif;font-size:1.25rem;margin-bottom:6px}
  .tl-detail{font-size:0.95rem;color:${theme.inkMuted};line-height:1.5}
  .quote-text{font-family:'Bricolage Grotesque',sans-serif;font-size:clamp(1.7rem,3.4vw,2.75rem);line-height:1.22;max-width:26ch;margin-top:18px}
  .quote-author{font-size:1rem;color:${theme.inkMuted}}
  .quiz-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:16px}
  .quiz-opt{display:flex;align-items:center;gap:12px;padding:18px 20px;border-radius:12px;border:1px solid ${theme.border};background:${theme.surfaceAlt};color:${theme.ink};font-size:1.05rem;cursor:pointer;text-align:left;transition:transform 150ms,border-color 150ms}
  .quiz-opt:hover{transform:translateY(-2px);border-color:${theme.accent}}
  .quiz-opt.right{border-color:#16a34a;background:rgba(22,163,74,.14)}
  .quiz-opt.wrong{border-color:#dc2626;background:rgba(220,38,38,.12)}
  .opt-letter{font-family:'IBM Plex Mono',monospace;width:28px;height:28px;border-radius:7px;background:${theme.accentSoft};color:${theme.accent};display:grid;place-items:center;font-weight:600;flex-shrink:0}
  .quiz-feedback{margin-top:18px;font-size:1rem;color:${theme.inkMuted};min-height:24px}
  .slide-foot{display:flex;justify-content:space-between;font-size:12px;color:${theme.inkMuted};border-top:1px solid ${theme.border};padding-top:14px}
  .hud{position:fixed;bottom:18px;left:50%;transform:translateX(-50%);display:flex;gap:8px;align-items:center;background:${theme.isDark ? 'rgba(15,23,42,.85)' : 'rgba(255,255,255,.9)'};border:1px solid ${theme.border};border-radius:10px;padding:6px 10px;backdrop-filter:blur(8px)}
  .hud button{border:none;background:transparent;color:${theme.ink};font-size:13px;padding:6px 10px;cursor:pointer;border-radius:6px}
  .hud button:hover{background:${theme.accentSoft}}
  .bar{position:fixed;top:0;left:0;height:3px;background:${theme.accent};transition:width 300ms ease}
  .notes-drawer{position:fixed;bottom:68px;left:50%;transform:translateX(-50%);width:min(680px,90vw);padding:16px 20px;border-radius:12px;background:${theme.surfaceAlt};border:1px solid ${theme.border};color:${theme.ink};font-size:14px;line-height:1.5;display:none}
  .notes-drawer.open{display:block}
</style>
</head>
<body>
<div class="bar" id="bar"></div>
<main class="deck">${slidesMarkup}</main>
<div class="notes-drawer" id="notes"></div>
<nav class="hud">
  <button onclick="go(-1)">Prev</button>
  <span class="mono" id="counter" style="font-size:12px;padding:0 6px">1 / ${deck.slides.length}</span>
  <button onclick="go(1)">Next</button>
  <button onclick="toggleNotes()">Notes (N)</button>
</nav>
<script>
const slides=[...document.querySelectorAll('.slide')];
let idx=0;
function render(){
  slides.forEach((s,i)=>s.classList.toggle('active',i===idx));
  document.getElementById('counter').textContent=(idx+1)+' / '+slides.length;
  document.getElementById('bar').style.width=((idx+1)/slides.length*100)+'%';
  const note=slides[idx].querySelector('.speaker-note')?.textContent||'No notes for this slide.';
  document.getElementById('notes').textContent=note;
}
function go(d){idx=Math.max(0,Math.min(slides.length-1,idx+d));render();}
function toggleNotes(){document.getElementById('notes').classList.toggle('open');}
function answerQuiz(btn,i){
  const parent=btn.parentElement;
  parent.querySelectorAll('.quiz-opt').forEach(b=>{b.classList.remove('right','wrong');});
  const ok=btn.dataset.correct==='true';
  btn.classList.add(ok?'right':'wrong');
  const fb=document.getElementById('qf-'+i);
  fb.textContent=(ok?'Correct — ':'Not quite — ')+fb.dataset.exp;
}
window.addEventListener('keydown',e=>{
  if(e.key==='ArrowRight'||e.key===' ') {e.preventDefault();go(1);}
  if(e.key==='ArrowLeft') go(-1);
  if(e.key.toLowerCase()==='n') toggleNotes();
});
render();
</script>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${deck.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'presentation'}.html`;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportMarkdown(deck: Deck): void {
  const lines: string[] = [
    `# ${deck.title}`,
    `_${deck.subtitle}_`,
    ``,
    `Subject: ${deck.subject} · Grade Level: ${deck.gradeLevel}`,
    ``,
    `---`,
    ``,
  ];

  deck.slides.forEach((slide, i) => {
    lines.push(`## Slide ${i + 1}: ${slide.title}`);
    lines.push(`*${slide.kicker} · Layout: ${slide.layout}*`);
    if (slide.subtitle) lines.push(``, slide.subtitle);
    if (slide.bullets?.length) {
      lines.push('');
      slide.bullets.forEach((b) => lines.push(`- ${b}`));
    }
    if (slide.leftColumn || slide.rightColumn) {
      lines.push('', `**${slide.leftColumn?.heading || 'Left'}:**`);
      (slide.leftColumn?.items || []).forEach((item) => lines.push(`- ${item}`));
      lines.push('', `**${slide.rightColumn?.heading || 'Right'}:**`);
      (slide.rightColumn?.items || []).forEach((item) => lines.push(`- ${item}`));
    }
    if (slide.stats?.length) {
      lines.push('');
      slide.stats.forEach((s) => lines.push(`- **${s.value}** — ${s.label}: ${s.note}`));
    }
    if (slide.timeline?.length) {
      lines.push('');
      slide.timeline.forEach((t) => lines.push(`- **${t.period} (${t.heading}):** ${t.detail}`));
    }
    if (slide.quote) {
      lines.push('', `> "${slide.quote.text}" — ${slide.quote.author}`);
    }
    if (slide.quiz) {
      lines.push('', `**Quiz:** ${slide.quiz.question}`);
      slide.quiz.options.forEach((o, oi) => {
        lines.push(`- [${oi === slide.quiz!.correctIndex ? 'x' : ' '}] ${o}`);
      });
      lines.push(`*Explanation:* ${slide.quiz.explanation}`);
    }
    lines.push('', `**Speaker Notes:** ${slide.speakerNotes}`, '', `---`, '');
  });

  if (deck.studyPack) {
    lines.push(`# Study Guide: ${deck.studyPack.title}`, '', deck.studyPack.summary, '');
    lines.push(`## Vocabulary`);
    deck.studyPack.vocabulary.forEach((v) =>
      lines.push(`- **${v.term}:** ${v.definition} *(Example: ${v.example})*`)
    );
    lines.push('', `## Flashcards`);
    deck.studyPack.flashcards.forEach((f, i) =>
      lines.push(`${i + 1}. **Q:** ${f.front}  \n   **A:** ${f.back}`)
    );
  }

  const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${deck.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'study-deck'}.md`;
  a.click();
  URL.revokeObjectURL(url);
}
