export default {
  common: {
    back: 'Back',
    cancel: 'Cancel',
    close: 'Close',
    delete: 'Delete',
    refresh: 'Refresh',
    clear: 'Clear',
    min: 'min',
    credits: 'credits',
  },

  meta: {
    homeTitle: 'Talkiz.tv — Learn by Talking with Any YouTube Video',
  },

  nav: {
    myVideos: 'My Videos',
    creditsTooltip: 'Available conversation time',
    refreshCredits: 'Refresh balance',
    recharge: 'Top up',
    myAccount: 'My Account',
    signInGoogle: 'Sign in with Google',
    signInShort: 'Sign in',
    tvModeTooltip: 'TV / Second Screen Mode (/tv)',
    tvConnectedTooltip: 'Connected to TV ({{code}})',
  },

  tvBanner: {
    active: '📺 TV Mode active (Code {{code}}) — Pick a video below to cast it to your TV',
    disconnect: 'Disconnect',
  },

  tvDialog: {
    title: 'TV / Second Screen Mode',
    connectedNotice:
      'Connected to the TV screen (Code {{code}}). Your phone controls playback and the voice assistant stays right here.',
    instructionsBefore: 'Open ',
    instructionsAfter: ' on your TV or computer, then enter the 4-character code displayed on screen:',
    codeLabel: 'TV Code (e.g. A7K2)',
    openTvScreen: 'Open TV Screen (/tv)',
    close: 'Close',
    disconnect: 'Disconnect',
    connect: 'Connect TV',
  },

  footer: {
    copyright: '© 2026',
    terms: 'Terms',
    privacy: 'Privacy',
    legal: 'Legal Notice',
    disclaimer:
      'Talkiz Video is an independent service, not affiliated with, sponsored by, or endorsed by YouTube or Google LLC. YouTube is a registered trademark of Google LLC.',
  },

  home: {
    urlPlaceholder: 'https://www.youtube.com/watch?v=...',
    analyzeTooltip: 'Analyze this YouTube video',
    emailNotify: 'You will be notified by email when the process is complete.',
    processingTitle: 'PROCESSING ...',
    loadingPlayer: 'Loading player...',
    welcomeTitle: 'Have a voice chat with a YouTube video',
    welcomeSubtitleBefore: 'Paste the link of a public YouTube video above and click',
    welcomeSubtitleAfter: 'Talkiz generates your interactive voice assistant to answer all your questions.',
    freeToStart: 'Free to start. No credit card required.',
    recentVideosTitle: 'Recently explored videos',
    myRecentVideosTitle: 'My recent videos',
    suggestionsTitle: 'Suggested videos from other users',
    viewAllVideos: 'View all ({{count}})',
    viewMyVideos: 'View my {{count}} video',
    viewMyVideosPlural: 'View my {{count}} videos',
    cancelAnalysis: 'Cancel',
    cancelling: 'Cancelling...',
    alreadyExists: 'This video is already in your library — opening it now.',
    analysisCancelled: 'Video analysis cancelled.',
    errors: {
      emptyUrl: 'Please paste a YouTube URL.',
      invalidUrl: 'Invalid YouTube URL. Example: https://www.youtube.com/watch?v=...',
      sessionExpired: 'Session expired. Please sign in again.',
      createProjectFailed: 'Error while creating the video project.',
      taskExpired: 'The task expired or the server restarted. Please try again.',
      connectionLost: 'Connection lost while analyzing the YouTube video.',
      embedDisabled:
        'The creator of this video does not allow embedding on third-party applications. Talkiz Video respects this choice and cannot analyze this video.',
      genericProcessing: 'Error while processing the YouTube video.',
    },
    phases: {
      creatingProfile: 'Creating YouTube commentator profile...',
      configuringRules: 'Configuring GPT-Live voice & video commentator rules',
      connectingYoutube: 'Connecting to YouTube & fetching video metadata...',
      checkingDuration: 'Checking video duration & preparing multimodal analysis',
      finalizing: 'Finalizing assistant & loading player...',
      agentReady: 'Assistant ready for "{{label}}"',
    },
  },

  landing: {
    hero: {
      badge: 'Active learning powered by voice',
      titleStart: 'Stop just watching videos. ',
      titleHighlight: 'Learn by talking with them.',
      subtitle:
        'Paste any YouTube lecture, talk, or documentary: Talkiz.tv turns it into an interactive voice tutor that answers your questions, jumps to key moments, and tests your mastery.',
      ctaStart: 'Start learning free',
      reassurance: '10 free minutes at sign-up • No credit card required • All languages supported',
      exploreLink: 'Or try an already-indexed video below',
    },
    preview: {
      videoTitle: 'Quantum Mechanics & Wave-Particle Duality — Lecture #4',
      videoTimer: '14:22 / 48:10',
      syncedLabel: 'Synced playback',
      tutorHeader: 'Talkiz Voice Tutor',
      tutorLive: 'Live Voice',
      userBubble: '“Wait — why does observing the electron collapse the interference pattern?”',
      aiBubble: '“Because measurement entangles the detector with the path, destroying coherence. Want to jump right to the double-slit diagram?”',
      jumpBtn: '14:22 — Double-slit experiment',
      quizTitle: '5-Question Oral Quiz',
      quizBadge: '💎 Expert • 92%',
      feynmanBtn: '🧠 Feynman Challenge: Explain it back',
    },
    steps: {
      eyebrow: 'THE LEARNING LOOP',
      title: 'A new way to learn from any video',
      subtitle:
        'YouTube is already the world’s largest university. Talkiz.tv gives every video a patient private tutor.',
      s1Title: '1. Watch without limits',
      s1Desc:
        'Multimodal AI analyzes both spoken audio and on-screen slides, charts, and formulas — even on 2-hour lectures.',
      s2Title: '2. Talk out loud',
      s2Desc:
        'Pause anytime and ask questions by voice in your own language. The tutor answers accurately and jumps straight to the right timestamp.',
      s3Title: '3. Test your knowledge',
      s3Desc:
        'Launch an interactive 5-question oral quiz. Stuck? Click Video Hint to jump to the exact passage without spoiling the answer.',
      s4Title: '4. Master via Feynman',
      s4Desc:
        'Track your mastery tier (🔴🟡🟢💎) on every video. Reach 90%+ to unlock the Feynman Challenge and explain the topic in your own words.',
    },
    compare: {
      eyebrow: 'PASSIVE VS ACTIVE',
      title: 'Why watching alone isn’t enough anymore',
      passiveTitle: 'Traditional YouTube (Passive)',
      passiveItems: [
        'Watch 60 minutes straight and forget 80% within 48 hours',
        'Scrub the timeline manually to find one specific explanation',
        'Foreign-language lectures stay hard to follow and question',
        'No feedback loop to check what you truly understood',
      ],
      activeTitle: 'Talkiz.tv (Active Learning)',
      activeItems: [
        'Pause = instant voice Q&A synchronized with the video',
        'One-click jump buttons to exact explanations, skipping intros',
        'Watch in English or Japanese, discuss & quiz in your own language',
        '5-question oral quiz, targeted mistake review & Feynman Challenge',
      ],
    },
    tvMode: {
      badge: 'TV MODE • /tv',
      title: 'The video on the big screen. Your voice tutor in your hand.',
      description:
        'Open talkiz.tv/tv on your smart TV, living-room browser, or classroom projector and pair your phone in 3 seconds. Enjoy cinema-grade playback on screen while keeping voice chat, playback controls, and quizzes on mobile.',
      bullet1: 'Instant pairing via QR code or 4-character room code',
      bullet2: 'Synchronized voice control & ±10s remote from your phone',
      bullet3: 'Ideal for family documentaries, study sessions & classrooms',
      cta: 'Open TV Screen (/tv)',
      screenLabel: 'Cinema Screen (/tv)',
      phoneLabel: '🎙️ Voice tutor active on your phone',
    },
    useCases: {
      eyebrow: 'REAL-WORLD IMPACT',
      title: 'Designed for learners, families, teachers & builders',
      subtitle: 'Turn passive screen time into lasting understanding across every part of life.',
      items: [
        {
          icon: 'mdi-school-outline',
          title: 'Students & Exam Prep',
          desc: 'Turn revision videos into a 24/7 private tutor. Pause when stuck, ask for simpler examples, and verify mastery before test day.',
        },
        {
          icon: 'mdi-translate',
          title: 'Global Knowledge, Zero Language Barrier',
          desc: 'Import a Stanford lecture or international conference in any language and discuss or take the quiz naturally in your native tongue.',
        },
        {
          icon: 'mdi-presentation-play',
          title: 'Flipped Classrooms & Training',
          desc: 'Project /tv on the classroom screen while students ask live questions and tackle the 5-question oral quiz together.',
        },
        {
          icon: 'mdi-sofa-outline',
          title: 'Family Documentary Nights',
          desc: 'Watch science or history on the living-room TV. Every “Why?” becomes an interactive moment of shared curiosity.',
        },
        {
          icon: 'mdi-ear-hearing',
          title: 'Accessibility, Dyslexia & Hands-Free',
          desc: '100% voice-first learning without long text walls — empowering dyslexic, ADHD, visually impaired, or hands-busy learners (DIY, cooking, music).',
        },
        {
          icon: 'mdi-lightning-bolt-outline',
          title: 'Fast Pro Research & Upskilling',
          desc: 'Distill a 2-hour technical talk into key moments in minutes, jump straight to what matters, and retain core mechanisms.',
        },
      ],
    },
    explore: {
      title: 'Recently explored videos',
      subtitle: 'Already analyzed — click any video to start talking right away',
      readyBadge: 'Ready',
    },
    trust: {
      eyebrow: 'BUILT ON TRUST',
      title: 'Accurate, ethical & transparent by design',
      items: [
        {
          icon: 'mdi-shield-check-outline',
          title: 'Strictly grounded, zero hallucination',
          desc: 'Answers come from the video itself. If something isn’t covered, the tutor tells you and asks before searching the web.',
        },
        {
          icon: 'mdi-youtube',
          title: 'Creator-respectful',
          desc: 'Only public, embed-allowed YouTube videos are analyzed, with direct links back to the original creator.',
        },
        {
          icon: 'mdi-lock-outline',
          title: 'GDPR & AI Act compliant',
          desc: 'Explicit microphone consent, no audio recordings stored on our servers, and clear AI transparency.',
        },
        {
          icon: 'mdi-gift-outline',
          title: '10 free minutes, fair pricing',
          desc: 'Start free with no card required. Top-up packs never expire and auto-pause saves your minutes during silence.',
        },
      ],
    },
    finalCta: {
      title: 'Ready to turn every video into a conversation?',
      subtitle: 'Get 10 free voice minutes at sign-up — no credit card required.',
      button: 'Sign in with Google & start free',
    },
  },

  player: {
    watchOnYoutube: 'Watch on YouTube',
    embedDisabledNotice:
      'The creator of this video does not allow embedding on third-party applications. Talkiz Video respects this choice and cannot analyze this video.',
    creditsDepletedTitle: 'Out of credits (0 min remaining)',
    creditsDepletedSubtitle: 'Top up your account to continue talking with your YouTube videos.',
    topUpCredits: 'Top up my credits',
    defaultInvitation: 'Or click here and I will answer your questions!',
    aiActNotice:
      'You are interacting with an artificial intelligence. Responses may contain inaccuracies: always verify important information in the original video.',
    micConsent: {
      title: 'Microphone activation',
      bodyBefore: 'To answer your spoken questions, your voice stream is transmitted in real time to our technical provider ',
      bodyProvider: 'Google',
      bodyProviderAnd: '',
      bodyProvider2: '',
      bodyAfter:
        ' (United States, not used for model training). Your voice is not recorded or stored as an audio file on our servers.',
      privacyLink: 'Read our Privacy Policy',
      allowButton: 'Allow & speak',
    },
  },

  drawer: {
    title: 'My Videos',
    searchPlaceholder: 'Search a video...',
    emptySearch: 'No videos found',
    emptyList: 'No videos added yet',
    defaultVideoTitle: 'YouTube Video',
    deleteTooltip: 'Delete this video',
    deleteModalTitle: 'Delete this video?',
    deleteModalBodyBefore: 'The video ',
    deleteModalBodyAfter: ' will be permanently removed from your library.',
  },

  account: {
    title: 'My Account',
    defaultUser: 'Talkiz User',
    signInWith: '{{provider}} sign-in',
    remainingCredits: 'Available conversation time',
    creditRate: 'Remaining voice minutes',
    currentPlan: 'Current plan',
    analyzedVideos: 'Analyzed videos',
    topUpButton: 'Top up credits / Plans',
    signOut: 'Sign out',
    plans: {
      free: 'Free',
      starter: 'Starter / Free',
      standard: 'Standard',
      pro: 'Pro',
      depleted: 'Out of credits',
    },
    dangerZone: {
      title: 'Danger zone',
      description: 'Deleting your account permanently erases all your videos, notes, and conversation history.',
      button: 'Delete my account and all my data',
      modalTitle: 'Permanent account deletion',
      modalBody:
        'This action is permanent and irreversible. All your analyzed videos, associated notes, conversation history, and profile will be permanently deleted from our servers.',
      creditsWarningBefore: 'Your remaining credits (',
      creditsWarningAfter: ') will be permanently lost and cannot be recovered.',
      confirmButton: 'Confirm deletion',
      errorGeneric: 'Unable to delete your account right now.',
    },
  },

  login: {
    title: 'Sign in to talk with your YouTube videos',
    subtitle: 'Free plan available. No credit card required.',
    continueGoogle: 'Continue with Google',
    redirectingGoogle: 'Redirecting to Google...',
    continueApple: 'Continue with Apple',
    appleComingSoon: 'Apple sign-in will be available soon. Please use Google or your email.',
    orEmail: 'or continue with email',
    emailPlaceholder: 'Enter your email address',
    passwordPlaceholder: 'Password',
    continueEmail: 'Continue with email',
    signIn: 'Sign in',
    signingIn: 'Signing in...',
    useMagicLink: 'Receive a magic link by email',
    usePassword: 'Sign in with a password',
    magicLinkSent: 'A sign-in link has been sent to your email address.',
    errorGoogle: 'Error during Google sign-in.',
    errorGeneric: 'Error during sign-in.',
    legalPrefix: 'By continuing, you agree to the',
    legalTerms: 'Terms of Use',
    legalPrivacy: 'Privacy Policy',
    legalAnd: 'and',
    legalNotice: 'Legal Notice',
  },

  callback: {
    finalizing: 'Finalizing sign-in...',
    failed: 'Unable to complete sign-in. Redirecting...',
  },

  billing: {
    backToVideos: 'Back to my videos',
    currentBalance: 'Current balance: {{credits}} credits (min)',
    title: 'Top up your Talkiz Video credits',
    subtitleStrong: '1 credit = 1 minute',
    subtitleAfter: ' of voice conversation with your YouTube videos. Secure payment via Stripe.',
    popular: 'Most popular',
    oneTime: 'one-time payment',
    creditsLine: '{{credits}} credits ({{credits}} minutes)',
    choosePlan: 'Choose {{name}}',
    stripeNotConfigured:
      'The Stripe link for the "{{name}}" plan ({{credits}} credits) is not yet configured in .env (NUXT_PUBLIC_{{key}}).',
    securityFooter: '100% secure payment via Stripe • All prices include 20% VAT • Minutes are added automatically to your account.',
    freePlanBanner: 'Free Plan: €0 — 10 voice minutes included at sign-up, no credit card required.',
    perMonth: '/ month (incl. VAT)',
    oneTimeInclVat: 'one-time (incl. VAT)',
    subscribePlan: 'Subscribe to {{name}}',
    buyPack: 'Buy {{name}}',
    comingSoon: 'Coming soon',
    plans: {
      standard: {
        name: 'Standard',
        tagline: 'Monthly subscription for regular YouTube learning & research',
        durationLine: '1 hour (60 min) / month',
      },
      pack5h: {
        name: 'Pack +5h',
        tagline: 'Extra conversation time — never expires',
        durationLine: '5 hours (300 min) top-up',
      },
      pack10h: {
        name: 'Pack +10h',
        tagline: 'Best value top-up for heavy users & teams',
        durationLine: '10 hours (600 min) top-up',
      },
    },
  },
}
