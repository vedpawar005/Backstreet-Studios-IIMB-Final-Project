/* ==========================================================================
   Backstreet Studios — Verified Business Data, Rates, Games & Gallery
   Edit GAMES_LIBRARY below anytime to update the on-site GAMES_LIB.SYS shelf.
   ========================================================================== */

(function () {
  'use strict';

  const BUSINESS = {
    name: 'Backstreet Studios',
    shortLocation: 'Churchgate, Mumbai',
    landmark: 'Ground Floor, Moti Mahal, 12, near A4 exit, Churchgate, Mumbai, Maharashtra 400020',
    mapEmbedUrl:
      'https://maps.google.com/maps?q=Moti%20Mahal,%20Churchgate,%20Mumbai,%20Maharashtra%20400020&ll=18.9322,72.8264&z=16&output=embed',
    directionsUrl:
      'https://www.google.com/maps/search/?api=1&query=Moti+Mahal,+12,+Churchgate,+Mumbai,+Maharashtra+400020',
    hoursText: '12:00 PM – 4:00 AM IST',
    hoursDays: 'Open Daily (Sun – Sat)',
    phoneDisplay: '+91 70454 75858',
    phoneHref: 'tel:+917045475858',
    whatsappNumber: '917045475858',
    whatsappBase: 'https://wa.me/917045475858',
    instagramHandle: '@the.backstreet.studios',
    instagramUrl: 'https://www.instagram.com/the.backstreet.studios/',
    rating: 5.0,
    reviewCount: 18,
    coords: { lat: 18.9322, lng: 72.8264, label: '18.93° N, 72.82° E' }
  };

  const ZONES = [
    {
      id: 'pool',
      code: '01 / POOL LOUNGE',
      title: 'Pool Lounge',
      spec: '2 FULL-SIZE TABLES',
      accent: 'emerald',
      description:
        'Crisp emerald felt, clean cues, and zero rush. Play by the frame or lock a table with your crew till 4 AM.',
      rateMain: '₹600 / hr',
      rateSub: '₹400 / 30m · ₹200 / frame',
      photos: [
        {
          src: 'assets/images/Pool_6.jpeg',
          code: 'POOL_06.JPG',
          alt: 'Racked billiard balls and cues on emerald felt at Backstreet Studios Pool Lounge',
          focalPool: true
        }
      ]
    },
    {
      id: 'pc',
      code: '02 / PC ARENA',
      title: 'High-FPS PC Arena',
      spec: '16 HIGH-FPS RIGS',
      accent: 'blue',
      description:
        '16 amber-lit custom towers overhead, Green Soul gaming chairs, and sharp monitors built for long late-night queues.',
      rateMain: '₹150 / hr',
      rateSub: '₹100 / 30 mins per rig',
      photos: [
        {
          src: 'assets/images/PC_3.jpeg',
          code: 'PC_03.JPG',
          alt: 'Row of amber-lit custom gaming PCs and Green Soul chairs at Backstreet Studios'
        },
        {
          src: 'assets/images/PC_1.jpeg',
          code: 'PC_01.JPG',
          alt: 'Illuminated gaming monitors and overhead PC rigs in the PC Arena'
        },
        {
          src: 'assets/images/PC_2.jpeg',
          code: 'PC_02.JPG',
          alt: 'Dual rows of custom gaming stations under green ambient lighting'
        },
        {
          src: 'assets/images/PC_4.jpeg',
          code: 'PC_04.JPG',
          alt: 'Close perspective of custom amber-fan PC towers and headset stations'
        }
      ]
    },
    {
      id: 'ps5',
      code: '03 / PS5 LOUNGES',
      title: 'PS5 Lounges',
      spec: '5 DEDICATED LOUNGES',
      accent: 'terracotta',
      description:
        'Plush navy loveseats, oversized terracotta & yellow beanbags, 4K screens, and GTA 5 & GTA 6 ready to launch.',
      rateMain: '₹300 / hr',
      rateSub: '₹200 / 30m · +₹100 extra pad/hr',
      photos: [
        {
          src: 'assets/images/PS5_1.jpeg',
          code: 'PS5_01.JPG',
          alt: 'Backstreet Studios PS5 Lounges with navy loveseats, colorful beanbags, and 4K screens'
        },
        {
          src: 'assets/images/PS5_2.jpeg',
          code: 'PS5_02.JPG',
          alt: 'Cozy PS5 couch seating and terracotta and yellow beanbags facing dual screens'
        },
        {
          src: 'assets/images/PS5_3.jpeg',
          code: 'PS5_03.JPG',
          alt: 'Wide view of dedicated PS5 lounge stations with DualSense controllers ready'
        }
      ]
    }
  ];

  /* Editable Games Directory powering GAMES_LIB.SYS */
  const GAMES_LIBRARY = [
    { title: 'GTA 5', platforms: ['PS5', 'PC'], coop: false, featured: true, note: 'READY TO LAUNCH' },
    { title: 'GTA 6', platforms: ['PS5'], coop: false, featured: true, note: 'HEADLINER' },
    { title: 'EA Sports FC 25', platforms: ['PS5'], coop: true, featured: false },
    { title: 'Valorant', platforms: ['PC'], coop: true, featured: false },
    { title: 'CS2', platforms: ['PC'], coop: true, featured: false },
    { title: 'Tekken 8', platforms: ['PS5', 'PC'], coop: true, featured: false },
    { title: 'WWE 2K', platforms: ['PS5'], coop: true, featured: false },
    { title: 'Mortal Kombat 1', platforms: ['PS5'], coop: true, featured: false },
    { title: 'Spider-Man 2', platforms: ['PS5'], coop: false, featured: false },
    { title: 'Call of Duty', platforms: ['PS5', 'PC'], coop: true, featured: false },
    { title: 'Apex Legends', platforms: ['PC'], coop: true, featured: false },
    { title: 'F1 24', platforms: ['PS5', 'PC'], coop: true, featured: false },
    { title: 'It Takes Two', platforms: ['PS5', 'PC'], coop: true, featured: false },
    { title: 'Rocket League', platforms: ['PS5', 'PC'], coop: true, featured: false }
  ];

  const GALLERY_ITEMS = [
    {
      id: 'pool-6',
      slot: 'hero-pool',
      category: 'pool',
      orientation: 'portrait',
      zoneLabel: 'POOL LOUNGE',
      filename: 'POOL_06.JPG',
      src: 'assets/images/Pool_6.jpeg',
      alt: 'Racked pool balls and cues on emerald felt at Backstreet Studios',
      caption: 'Full-size emerald billiard table ready for late-night frames.',
      focalPool: true
    },
    {
      id: 'pc-3',
      slot: 'wide-1',
      category: 'pc',
      zoneLabel: 'PC ARENA',
      filename: 'PC_03.JPG',
      src: 'assets/images/PC_3.jpeg',
      alt: 'Row of custom amber-lit PC towers and Green Soul chairs',
      caption: 'Amber-lit overhead custom towers paired with Green Soul ergonomic chairs.'
    },
    {
      id: 'ps5-1',
      slot: 'wide-2',
      category: 'ps5',
      zoneLabel: 'PS5 LOUNGES',
      filename: 'PS5_01.JPG',
      src: 'assets/images/PS5_1.jpeg',
      alt: 'Dedicated PS5 lounges with plush navy loveseats and yellow and terracotta beanbags',
      caption: '5 dedicated 4K PS5 lounges with navy loveseats and oversized beanbags.'
    },
    {
      id: 'pc-1',
      slot: 'mid-1',
      category: 'pc',
      zoneLabel: 'PC ARENA',
      filename: 'PC_01.JPG',
      src: 'assets/images/PC_1.jpeg',
      alt: 'PC Arena row glowing under neon emerald ceiling strip',
      caption: '16 high-FPS stations tuned for ranked grinds and college LAN nights.'
    },
    {
      id: 'ps5-2',
      slot: 'mid-2',
      category: 'ps5',
      zoneLabel: 'PS5 LOUNGES',
      filename: 'PS5_02.JPG',
      src: 'assets/images/PS5_2.jpeg',
      alt: 'Beanbags and loveseats facing 4K displays in the PS5 area',
      caption: 'Kick back with extra DualSense controllers for FIFA, Tekken & WWE nights.'
    },
    {
      id: 'pc-2',
      slot: 'mid-3',
      category: 'pc',
      zoneLabel: 'PC ARENA',
      filename: 'PC_02.JPG',
      src: 'assets/images/PC_2.jpeg',
      alt: 'Facing rows of custom PCs across the dark arcade floor',
      caption: 'Two facing aisles built for 5v5 custom lobbies and squad stacks.'
    },
    {
      id: 'ps5-3',
      slot: 'duo-1',
      category: 'ps5',
      zoneLabel: 'PS5 LOUNGES',
      filename: 'PS5_03.JPG',
      src: 'assets/images/PS5_3.jpeg',
      alt: 'Wide perspective of all PS5 lounge couches and mounted screens',
      caption: 'Spacious couch clusters with clean sightlines to every 4K display.'
    },
    {
      id: 'pc-4',
      slot: 'duo-2',
      category: 'pc',
      zoneLabel: 'PC ARENA',
      filename: 'PC_04.JPG',
      src: 'assets/images/PC_4.jpeg',
      alt: 'Headsets mounted on high-refresh monitors beneath glowing amber towers',
      caption: 'Headsets hung and rigs booted — walk in near Churchgate A4 exit and play.'
    }
  ];

  const REVIEWS = [
    {
      quote:
        'Insane place with really good pricing. The owner is pretty cool too and has amazing playlists',
      author: 'Hriday Gandhi',
      role: 'Local Guide',
      rating: 5,
      featured: true
    },
    {
      quote: "The place has a great vibe. It's a super chill place with great set up and games",
      author: 'Keegan Fernandes',
      role: 'Google Review',
      rating: 5
    },
    {
      quote: 'Ambient and chill place to game and hangout, staff is pretty chill too',
      author: 'Verified Visitor',
      role: 'Google',
      rating: 5
    },
    {
      quote: 'Chill owner, cool place to hang out, perfect location',
      author: 'Verified Visitor',
      role: 'Google',
      rating: 5
    }
  ];

  const SQUAD_PRESETS = [
    {
      id: 'lan-block',
      title: '10–16 PC LAN Block',
      desc: '5v5 Valorant / CS2 brackets, college post-exam runs, side-by-side aisles.',
      rateLabel: 'FROM ₹1,500/HR',
      bookingZone: 'Squad: 10–16 PC LAN Block',
      duration: '2 Hours',
      squadSize: 10,
      units: '10–16 PC Rigs',
      note: 'Squad Takeover: 10–16 PC LAN Block (₹150/rig/hr)'
    },
    {
      id: 'ps5-takeover',
      title: 'All 5 PS5 Lounges',
      desc: 'Private couch takeover for birthdays, FIFA cups, Tekken & GTA marathons.',
      rateLabel: '₹1,500/HR',
      bookingZone: 'Squad: All 5 PS5 Lounges',
      duration: '2 Hours',
      squadSize: 10,
      units: 'All 5 PS5 Lounges',
      note: 'Squad Takeover: All 5 PS5 Lounges (₹300/lounge/hr; extra controllers optional)'
    },
    {
      id: 'pool-takeover',
      title: 'Both Pool Tables',
      desc: 'Lock both full-size tables for knockouts, doubles, and zero table wait.',
      rateLabel: '₹1,200/HR',
      bookingZone: 'Squad: Both Pool Tables',
      duration: '2 Hours',
      squadSize: 8,
      units: '2 Full-Size Tables',
      note: 'Squad Takeover: Both Pool Tables (₹600/table/hr)'
    }
  ];

  const SPEECH_LINES = {
    regular: [
      'OPEN TIL 4 AM!',
      'GTA 5 & 6 READY',
      'CHALLENGE US AT POOL',
      'NEAR CHURCHGATE A4 EXIT',
      '16 HIGH-FPS PC RIGS'
    ],
    afterHours: [
      'AFTER-HOURS SHIFT: LIVE',
      'OPEN TIL 4 AM IST!',
      'NO RUSH · LATE-NIGHT VIBES',
      'CHURCHGATE 4 AM CREW',
      'AMAZING PLAYLISTS ON DECK'
    ]
  };

  window.BACKSTREET_DATA = {
    BUSINESS,
    ZONES,
    GAMES_LIBRARY,
    GALLERY_ITEMS,
    REVIEWS,
    SQUAD_PRESETS,
    SPEECH_LINES
  };
})();
