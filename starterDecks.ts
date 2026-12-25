import { Deck } from '../types/presentation';

export const HERO_STUDIO_IMAGE = '/src/assets/images/hero_presentation_studio_1798148503607.jpg';

export const STARTER_DECKS: Deck[] = [
  {
    id: 'starter-solar-system',
    title: 'Inside the Solar System',
    subtitle: 'How gravity, sunlight, and planetary orbits shaped our cosmic neighborhood.',
    subject: 'Science',
    gradeLevel: 'Middle & High School',
    theme: 'midnight-studio',
    animation: 'swipe',
    animationSpeed: 'smooth',
    shapePreset: 'orbits',
    coverImage: '/src/assets/images/template_astronomy_solar_1798148503538.jpg',
    updatedAt: '2026-12-20T10:00:00.000Z',
    isTemplate: true,
    slides: [
      {
        id: 'sol-1',
        layout: 'title',
        kicker: 'Astronomy Unit',
        title: 'Inside the Solar System',
        subtitle: 'From scorching inner rock worlds to distant icy giants orbiting one star.',
        presenter: 'Prepared by Student Studio · Science Class',
        imageUrl: '/src/assets/images/template_astronomy_solar_1798148503538.jpg',
        animation: 'scale-pop',
        shapePreset: 'orbits',
        animationReason: 'Zooms in with rotating orbits like entering space',
        speakerNotes:
          'Welcome everyone. Today we will tour our solar system from the Sun out to Neptune and see how gravity keeps everything in balanced motion.',
      },
      {
        id: 'sol-2',
        layout: 'stat-grid',
        kicker: 'Scale & Perspective',
        title: 'Numbers That Anchor Our Neighborhood',
        subtitle: 'The Sun holds nearly every gram of mass in the entire system.',
        stats: [
          { value: '99.8%', label: 'Solar Mass', note: 'Contained inside the Sun alone' },
          { value: '8', label: 'Major Planets', note: 'Four rocky worlds and four giants' },
          { value: '4.6B', label: 'Years Old', note: 'Formed from a collapsing gas cloud' },
          { value: '8 min', label: 'Light Travel', note: 'Time sunlight takes to reach Earth' },
        ],
        animation: 'slide-up',
        shapePreset: 'dots',
        animationReason: 'Pulsing star-grid dots frame scale metrics',
        speakerNotes:
          'When you look at sunlight, you are seeing the Sun as it appeared eight minutes ago. Pause briefly so classmates can picture that distance.',
      },
      {
        id: 'sol-3',
        layout: 'two-column',
        kicker: 'Planetary Families',
        title: 'Rocky Worlds vs. Outer Giants',
        leftColumn: {
          heading: 'Inner Terrestrial Planets',
          items: [
            'Mercury, Venus, Earth, and Mars',
            'Compact silicate rock and metallic cores',
            'Few or zero natural moons',
            'Short orbits close to solar heat',
          ],
        },
        rightColumn: {
          heading: 'Outer Gas & Ice Giants',
          items: [
            'Jupiter, Saturn, Uranus, and Neptune',
            'Thick hydrogen, helium, and icy mantles',
            'Extensive ring systems and dozens of moons',
            'Decades to complete a single orbit',
          ],
        },
        animation: 'swipe',
        shapePreset: 'blocks',
        animationReason: 'Directional push separates inner and outer worlds',
        speakerNotes:
          'Notice how the frost line divides the two groups. Beyond Mars, temperatures were cold enough for water and gases to condense into giant planets.',
      },
      {
        id: 'sol-4',
        layout: 'timeline',
        kicker: 'Formation Story',
        title: 'How Our System Assembled',
        timeline: [
          {
            period: 'Stage 1',
            heading: 'Solar Nebula Collapses',
            detail: 'Gravity pulls dust and hydrogen inward, flattening into a spinning disk.',
          },
          {
            period: 'Stage 2',
            heading: 'Sun Ignites',
            detail: 'Core pressure triggers nuclear fusion, flooding the disk with light and wind.',
          },
          {
            period: 'Stage 3',
            heading: 'Planets Accrete',
            detail: 'Dust grains clump into boulders, protoplanets, and finally stable worlds.',
          },
          {
            period: 'Stage 4',
            heading: 'Orbits Stabilize',
            detail: 'Giant planets clear debris belts and lock the system into resonant paths.',
          },
        ],
        animation: 'curtain',
        shapePreset: 'waves',
        animationReason: 'Sweeps left to right through formation stages',
        speakerNotes:
          'Walk left to right along the four stages. Emphasize that collisions gradually cleared the early chaos into the predictable orbits we observe today.',
      },
      {
        id: 'sol-5',
        layout: 'quiz',
        kicker: 'Class Check',
        title: 'Quick Knowledge Check',
        quiz: {
          question: 'Which planet takes the shortest time to complete one orbit around the Sun?',
          options: ['Venus', 'Mercury', 'Mars', 'Earth'],
          correctIndex: 1,
          explanation: 'Mercury orbits closest to the Sun and finishes a full year in just 88 Earth days.',
        },
        animation: 'scale-pop',
        shapePreset: 'prism',
        animationReason: 'Focused pop draws attention to the class quiz',
        speakerNotes:
          'Ask the class to vote with raised hands before revealing the answer. After clicking Mercury, connect its short year to Kepler’s third law.',
      },
      {
        id: 'sol-6',
        layout: 'quote',
        kicker: 'Key Takeaway',
        title: 'Gravity Connects Everything',
        quote: {
          text: 'Every planet we know traces an invisible curve written by gravity and shaped by four billion years of light.',
          author: 'Summary Principle',
          context: 'Unit 4 · Orbital Mechanics',
        },
        animation: 'fade',
        shapePreset: 'orbits',
        animationReason: 'Quiet dissolve echoes calm orbital balance',
        speakerNotes:
          'Wrap up cleanly by reminding the class that the same law holding Earth around the Sun keeps satellites in orbit above us right now.',
      },
    ],
    studyPack: {
      title: 'Inside the Solar System — Study Guide',
      summary:
        'Our solar system formed roughly 4.6 billion years ago from a rotating cloud of dust and gas. Gravity concentrated 99.8% of the mass in the Sun, while remaining material organized into four rocky inner planets and four massive outer worlds.',
      learningObjectives: [
        'Explain how gravity and solar radiation produced distinct inner and outer planet zones.',
        'Compare the composition, size, and moon systems of terrestrial planets and giants.',
        'Sequence the four major stages of solar nebula formation.',
        'Estimate light travel time and orbital period trends with distance from the Sun.',
      ],
      sections: [
        {
          heading: '1. The Sun as Gravitational Anchor',
          body: 'Because the Sun accounts for nearly all mass in the system, its gravitational pull governs every planetary orbit. Nuclear fusion in its core converts hydrogen into helium, releasing light and heat that drive weather and life on Earth.',
          keyPoints: [
            'Sunlight travels roughly 150 million km to reach Earth in 8 minutes.',
            'Stronger gravity near the Sun produces faster orbital speeds.',
          ],
        },
        {
          heading: '2. Inner vs. Outer Planets',
          body: 'Closer to the Sun, intense heat prevented lightweight gases from condensing, leaving rocky planets like Earth and Mars. Beyond the frost line, ice and gases accumulated into massive worlds like Jupiter and Saturn.',
          keyPoints: [
            'Rocky planets have high density and solid crusts.',
            'Gas and ice giants hold ring systems and numerous moons.',
          ],
        },
      ],
      vocabulary: [
        {
          term: 'Solar Nebula',
          definition: 'The spinning cloud of gas and dust from which the solar system formed.',
          example: 'Gravity flattened the early solar nebula into a wide disk.',
        },
        {
          term: 'Terrestrial Planet',
          definition: 'A dense planet made primarily of silicate rock and metal.',
          example: 'Earth and Mars are both terrestrial planets.',
        },
        {
          term: 'Accretion',
          definition: 'The gradual buildup of larger bodies from smaller colliding particles.',
          example: 'Protoplanets grew steadily through accretion.',
        },
        {
          term: 'Orbital Period',
          definition: 'The total time a planet requires to complete one trip around the Sun.',
          example: 'Mercury has an orbital period of 88 Earth days.',
        },
      ],
      flashcards: [
        {
          front: 'What fraction of our solar system’s mass belongs to the Sun?',
          back: 'About 99.8% of the total mass.',
        },
        {
          front: 'Name the four rocky inner planets in order from the Sun.',
          back: 'Mercury, Venus, Earth, and Mars.',
        },
        {
          front: 'How long does sunlight take to travel from the Sun to Earth?',
          back: 'Approximately 8 minutes and 20 seconds.',
        },
        {
          front: 'Why are the outer planets mostly gas and ice?',
          back: 'Beyond the frost line, lower temperatures allowed gases and ices to condense and accumulate.',
        },
      ],
      practiceQuestions: [
        {
          question: 'Why does Mercury orbit faster than Neptune?',
          answer: 'Mercury is much closer to the Sun, where gravitational pull is stronger, requiring a higher orbital speed to stay in balance.',
        },
        {
          question: 'Briefly describe two differences between Mars and Saturn.',
          answer: 'Mars is a small rocky inner planet with two tiny moons, while Saturn is a massive gas giant with prominent ice rings and dozens of moons.',
        },
      ],
      studyTips: [
        'Practice pointing to the stat-grid numbers without reading directly from the slide.',
        'Use the class quiz slide to pause and regain audience attention halfway through your talk.',
        'Review flashcards aloud twice the evening before presenting.',
      ],
      generatedAt: '2026-12-20T10:00:00.000Z',
    },
  },
  {
    id: 'starter-photosynthesis',
    title: 'How Plants Turn Sunlight Into Fuel',
    subtitle: 'Inside leaves, chloroplasts, and the chemical cycle that feeds Earth.',
    subject: 'Science',
    gradeLevel: 'High School Biology',
    theme: 'botanical-science',
    animation: 'slide-up',
    animationSpeed: 'smooth',
    shapePreset: 'waves',
    coverImage: '/src/assets/images/template_botany_cell_1798148503040.jpg',
    updatedAt: '2026-12-18T14:30:00.000Z',
    isTemplate: true,
    slides: [
      {
        id: 'bio-1',
        layout: 'title',
        kicker: 'Cell Biology',
        title: 'How Plants Turn Sunlight Into Fuel',
        subtitle: 'Exploring light reactions, carbon capture, and leaf architecture.',
        presenter: 'Biology Lab Seminar · Chapter 6',
        imageUrl: '/src/assets/images/template_botany_cell_1798148503040.jpg',
        animation: 'fade',
        shapePreset: 'waves',
        animationReason: 'Soft fade with waves mirrors sunlight over leaves',
        speakerNotes:
          'Introduce photosynthesis as nature’s solar power system. Every breath of oxygen in the room started inside a chloroplast.',
      },
      {
        id: 'bio-2',
        layout: 'bullets',
        kicker: 'Core Equation',
        title: 'What Goes In and What Comes Out',
        bullets: [
          'Sunlight provides the activation energy captured by chlorophyll.',
          'Water enters through roots and travels upward inside xylem vessels.',
          'Carbon dioxide diffuses into leaves through microscopic stomata.',
          'Outputs are glucose for plant energy and oxygen released to the air.',
        ],
        animation: 'slide-up',
        shapePreset: 'blocks',
        animationReason: 'Upward rise traces water climbing inside xylem',
        speakerNotes:
          'Write the balanced equation on the board if you have one: 6CO₂ + 6H₂O + light → C₆H₁₂O₆ + 6O₂.',
      },
      {
        id: 'bio-3',
        layout: 'two-column',
        kicker: 'Two Stages',
        title: 'Light Reactions vs. Calvin Cycle',
        leftColumn: {
          heading: 'Light-Dependent Stage',
          items: [
            'Occurs in thylakoid membranes',
            'Splits water to release oxygen gas',
            'Produces ATP and NADPH energy carriers',
          ],
        },
        rightColumn: {
          heading: 'Calvin Cycle (Carbon Fixation)',
          items: [
            'Takes place in the chloroplast stroma',
            'Uses ATP and NADPH instead of direct light',
            'Assembles carbon dioxide into glucose sugars',
          ],
        },
        animation: 'swipe',
        shapePreset: 'orbits',
        animationReason: 'Cycling orbits link light stage and Calvin cycle',
        speakerNotes:
          'Think of the light stage as charging rechargeable batteries, and the Calvin cycle as spending those batteries to build sugar.',
      },
      {
        id: 'bio-4',
        layout: 'stat-grid',
        kicker: 'Global Impact',
        title: 'Why Leaves Matter at Scale',
        stats: [
          { value: '50%', label: 'Ocean Oxygen', note: 'Generated by tiny marine phytoplankton' },
          { value: '2', label: 'Reaction Zones', note: 'Thylakoid membranes and stroma fluid' },
          { value: '400+', label: 'Chloroplasts', note: 'Can pack inside a single leaf cell' },
        ],
        animation: 'scale-pop',
        shapePreset: 'dots',
        animationReason: 'Expanding dot grid reflects chloroplasts at scale',
        speakerNotes:
          'Remind classmates that trees get lots of credit, but microscopic marine plants produce about half of Earth’s oxygen.',
      },
      {
        id: 'bio-5',
        layout: 'quiz',
        kicker: 'Lab Check',
        title: 'Check Your Understanding',
        quiz: {
          question: 'Which tiny leaf openings allow carbon dioxide to enter for photosynthesis?',
          options: ['Xylem tubes', 'Stomata', 'Roots', 'Mitochondria'],
          correctIndex: 1,
          explanation: 'Stomata are adjustable pores on the underside of leaves that regulate gas exchange.',
        },
        animation: 'curtain',
        shapePreset: 'prism',
        animationReason: 'Crisp wipe unveils the leaf anatomy check',
        speakerNotes:
          'Give students ten seconds to pick an answer before revealing stomata and mentioning how guard cells close during drought.',
      },
    ],
  },
  {
    id: 'starter-architecture',
    title: 'From Classical Columns to Modern Skylines',
    subtitle: 'How materials and engineering transformed the cities students walk through today.',
    subject: 'History',
    gradeLevel: 'World History & Design',
    theme: 'editorial-ivory',
    animation: 'curtain',
    animationSpeed: 'cinematic',
    shapePreset: 'prism',
    coverImage: '/src/assets/images/template_history_arch_1798148503145.jpg',
    updatedAt: '2026-12-15T09:15:00.000Z',
    isTemplate: true,
    slides: [
      {
        id: 'arch-1',
        layout: 'title',
        kicker: 'Architectural History',
        title: 'From Classical Columns to Modern Skylines',
        subtitle: 'Tracing structural breakthroughs from carved marble to curtain-wall steel.',
        presenter: 'Humanities Research Deck',
        imageUrl: '/src/assets/images/template_history_arch_1798148503145.jpg',
        animation: 'curtain',
        shapePreset: 'prism',
        animationReason: 'Architectural sweep unveils marble to glass',
        speakerNotes:
          'Architecture reflects what a society values and what materials it can shape. Let’s follow four turning points from ancient Greece to today.',
      },
      {
        id: 'arch-2',
        layout: 'timeline',
        kicker: 'Turning Points',
        title: 'Four Eras of Structural Design',
        timeline: [
          {
            period: '450 BCE',
            heading: 'Classical Proportion',
            detail: 'Greek stone columns balanced weight using mathematical ratios.',
          },
          {
            period: '120 CE',
            heading: 'Roman Arches & Concrete',
            detail: 'Curved vaults spanned wide public halls without dense pillars.',
          },
          {
            period: '1885',
            heading: 'Steel-Frame Skyscrapers',
            detail: 'Internal skeletons freed walls from carrying the building’s weight.',
          },
          {
            period: 'Today',
            heading: 'Sustainable Glass & Timber',
            detail: 'Low-carbon towers harvest daylight and minimize heating demand.',
          },
        ],
        animation: 'swipe',
        shapePreset: 'dots',
        animationReason: 'Horizontal push travels forward across centuries',
        speakerNotes:
          'Highlight the leap in 1885: once steel frames carried the load, outer walls could become light sheets of glass.',
      },
      {
        id: 'arch-3',
        layout: 'quote',
        kicker: 'Design Thesis',
        title: 'Form Follows Engineering',
        quote: {
          text: 'We shape our buildings; thereafter they shape us.',
          author: 'Winston Churchill',
          context: 'Address on Architectural Reconstruction, 1943',
        },
        animation: 'fade',
        shapePreset: 'waves',
        animationReason: 'Quiet dissolve lets the design quote settle',
        speakerNotes:
          'Connect this quote back to schools, libraries, and transit hubs—spaces designed for daylight and movement change how people learn together.',
      },
      {
        id: 'arch-4',
        layout: 'bullets',
        kicker: 'Takeaways',
        title: 'Three Lessons for Modern Cities',
        bullets: [
          'Every new material unlocks a completely new silhouette.',
          'Civic buildings last longest when designed around human scale and daylight.',
          'Climate-responsive design combines ancient passive cooling with modern sensors.',
        ],
        animation: 'slide-up',
        shapePreset: 'blocks',
        animationReason: 'Rising tiles echo the vertical lift of modern towers',
        speakerNotes:
          'Finish by inviting classmates to name one favorite building in their city and guess which structural system holds it up.',
      },
    ],
  },
];
