export default {
  common: {
    back: 'Retour',
    cancel: 'Annuler',
    close: 'Fermer',
    delete: 'Supprimer',
    refresh: 'Actualiser',
    clear: 'Effacer',
    min: 'min',
    credits: 'crédits',
  },

  meta: {
    homeTitle: 'Talkiz.tv — Apprenez en dialoguant avec vos vidéos YouTube',
  },

  nav: {
    myVideos: 'Mes Vidéos',
    creditsTooltip: 'Temps de conversation disponible',
    refreshCredits: 'Actualiser le solde',
    recharge: 'Recharger',
    myAccount: 'Mon Compte',
    signInGoogle: 'Se connecter avec Google',
    signInShort: 'Connexion',
    tvModeTooltip: 'Mode TV / Second Écran (/tv)',
    tvConnectedTooltip: 'Connecté à la TV ({{code}})',
  },

  tvBanner: {
    active: '📺 Mode TV actif (Code {{code}}) — Choisissez une vidéo ci-dessous pour la diffuser sur la TV',
    disconnect: 'Déconnecter',
  },

  tvDialog: {
    title: 'Mode TV / Second Écran',
    connectedNotice:
      'Connecté à l’écran TV (Code {{code}}). Votre téléphone pilote la lecture et l’assistant vocal reste ici.',
    instructionsBefore: 'Ouvrez ',
    instructionsAfter: ' sur votre TV ou ordinateur, puis saisissez le code à 4 caractères affiché à l’écran :',
    codeLabel: 'Code TV (ex : A7K2)',
    openTvScreen: 'Ouvrir l’écran TV (/tv)',
    close: 'Fermer',
    disconnect: 'Déconnecter',
    connect: 'Connecter la TV',
  },

  footer: {
    copyright: '© 2026',
    terms: 'CGU',
    privacy: 'Confidentialité',
    legal: 'Mentions légales',
    disclaimer:
      'Talkiz Video est un service indépendant, non affilié, sponsorisé ou approuvé par YouTube ou Google LLC. YouTube est une marque déposée de Google LLC.',
  },

  home: {
    urlPlaceholder: 'https://www.youtube.com/watch?v=...',
    analyzeTooltip: 'Analyser cette vidéo YouTube',
    emailNotify: 'Vous serez prévenu par e-mail lorsque l’analyse sera terminée.',
    processingTitle: 'ANALYSE EN COURS ...',
    loadingPlayer: 'Chargement du lecteur...',
    welcomeTitle: 'Dialoguez à voix haute avec une vidéo YouTube',
    welcomeSubtitleBefore: 'Collez le lien d’une vidéo YouTube publique ci-dessus et cliquez sur',
    welcomeSubtitleAfter: 'Talkiz génère votre assistant vocal interactif pour répondre à toutes vos questions.',
    freeToStart: 'Gratuit pour démarrer. Sans carte bancaire.',
    recentVideosTitle: 'Vidéos explorées récemment',
    myRecentVideosTitle: 'Mes vidéos récentes',
    suggestionsTitle: 'Vidéos suggérées par la communauté',
    viewAllVideos: 'Tout voir ({{count}})',
    viewMyVideos: 'Voir ma {{count}} vidéo',
    viewMyVideosPlural: 'Voir mes {{count}} vidéos',
    cancelAnalysis: 'Annuler',
    cancelling: 'Annulation...',
    alreadyExists: 'Cette vidéo est déjà dans votre bibliothèque — ouverture en cours.',
    analysisCancelled: 'Analyse vidéo annulée.',
    errors: {
      emptyUrl: 'Veuillez coller une URL YouTube.',
      invalidUrl: 'URL YouTube invalide. Exemple : https://www.youtube.com/watch?v=...',
      sessionExpired: 'Session expirée. Veuillez vous reconnecter.',
      createProjectFailed: 'Erreur lors de la création du projet vidéo.',
      taskExpired: 'La tâche a expiré ou le serveur a redémarré. Veuillez réessayer.',
      connectionLost: 'Connexion perdue pendant l’analyse de la vidéo YouTube.',
      embedDisabled:
        'Le créateur de cette vidéo n’autorise pas son intégration sur des applications tierces. Talkiz Video respecte ce choix et ne peut pas analyser cette vidéo.',
      genericProcessing: 'Erreur lors du traitement de la vidéo YouTube.',
    },
    phases: {
      creatingProfile: 'Création du profil commentateur YouTube...',
      configuringRules: 'Configuration de l’assistant vocal et vidéo en temps réel',
      connectingYoutube: 'Connexion à YouTube et récupération des métadonnées...',
      checkingDuration: 'Vérification de la durée et préparation de l’analyse multimodale',
      finalizing: 'Finalisation de l’assistant et chargement du lecteur...',
      agentReady: 'Assistant prêt pour « {{label}} »',
    },
  },

  landing: {
    hero: {
      badge: 'L’apprentissage actif par la voix',
      titleStart: 'Ne regardez plus seulement vos vidéos. ',
      titleHighlight: 'Apprenez en dialoguant avec elles.',
      subtitle:
        'Collez n’importe quel cours, conférence ou documentaire YouTube : Talkiz.tv en fait un tuteur vocal interactif qui répond à vos questions, vous renvoie au bon passage et teste votre maîtrise.',
      ctaStart: 'Commencer gratuitement',
      reassurance: '10 minutes offertes • Sans carte bancaire • Compatible toutes langues',
      exploreLink: 'Ou essayez une vidéo déjà analysée ci-dessous',
    },
    preview: {
      videoTitle: 'Mécanique quantique & dualité onde-corpuscule — Cours #4',
      videoTimer: '14:22 / 48:10',
      syncedLabel: 'Lecture synchronisée',
      tutorHeader: 'Tuteur Vocal Talkiz',
      tutorLive: 'Voix Live',
      userBubble: '« Attends — pourquoi le fait d’observer l’électron détruit-il les franges d’interférence ? »',
      aiBubble: '« Parce que la mesure intrique le détecteur avec la trajectoire, ce qui brise la cohérence. Voulez-vous revoir le schéma des fentes de Young ? »',
      jumpBtn: '14:22 — Expérience des fentes de Young',
      quizTitle: 'Quiz oral en 5 questions',
      quizBadge: '💎 Expert • 92%',
      feynmanBtn: '🧠 Défi Feynman : Expliquer à l’agent',
    },
    steps: {
      eyebrow: 'LA BOUCLE D’APPRENTISSAGE',
      title: 'Une nouvelle façon d’apprendre, pensée pour le futur',
      subtitle:
        'YouTube est déjà la plus grande université du monde. Talkiz.tv donne un professeur particulier patient à chaque vidéo.',
      s1Title: '1. Regardez sans limite',
      s1Desc:
        'L’IA multimodale analyse la voix et ce qui s’affiche à l’écran (slides, schémas, formules), même sur des cours de 2 heures et plus.',
      s2Title: '2. Dialoguez à voix haute',
      s2Desc:
        'Mettez en pause à tout moment et posez vos questions dans votre langue. L’assistant répond avec précision et saute au passage exact.',
      s3Title: '3. Testez votre savoir',
      s3Desc:
        'Lancez un quiz oral progressif en 5 questions. Bloqué ? Cliquez sur Indice vidéo pour revoir le bon extrait sans révéler la réponse.',
      s4Title: '4. Maîtrisez par Feynman',
      s4Desc:
        'Suivez votre niveau (🔴🟡🟢💎) sur chaque vidéo. À 90 %+, relevez le Défi Feynman et réexpliquez le sujet avec vos propres mots.',
    },
    compare: {
      eyebrow: 'PASSIF VS ACTIF',
      title: 'Pourquoi regarder passivement ne suffit plus',
      passiveTitle: 'YouTube classique (Passif)',
      passiveItems: [
        'Regarder 1 heure de cours et oublier 80 % dès le surlendemain',
        'Chercher manuellement dans la barre de temps où se trouve une notion',
        'Subir les cours en langue étrangère sans pouvoir demander d’exemple',
        'Aucun retour pour savoir si vous avez vraiment compris le sujet',
      ],
      activeTitle: 'Talkiz.tv (Apprentissage Actif)',
      activeItems: [
        'Pause = question vocale immédiate synchronisée avec la vidéo',
        'Boutons cliquables vers les explications exactes, sans les intros',
        'Regardez en anglais ou japonais, échangez et passez le quiz en français',
        'Quiz oral en 5 questions, révision ciblée des erreurs et Défi Feynman',
      ],
    },
    tvMode: {
      badge: 'MODE TV • /tv',
      title: 'La vidéo sur grand écran. Votre tuteur vocal dans la main.',
      description:
        'Ouvrez talkiz.tv/tv sur votre TV connectée, ordinateur de salon ou vidéoprojecteur de classe et associez votre mobile en 3 secondes. Profitez du plein écran cinéma tout en gardant la voix, la télécommande et le quiz sur téléphone.',
      bullet1: 'Association instantanée par QR code ou code à 4 caractères',
      bullet2: 'Pilotage vocal synchronisé et contrôle ±10s depuis votre mobile',
      bullet3: 'Idéal pour les documentaires en famille, révisions et salles de classe',
      cta: 'Ouvrir l’écran TV (/tv)',
      screenLabel: 'Écran Cinéma (/tv)',
      phoneLabel: '🎙️ Assistant vocal actif sur votre mobile',
    },
    useCases: {
      eyebrow: 'CAS D’UTILISATION BÉNÉFIQUES',
      title: 'Pensé pour les apprenants, familles, enseignants et professionnels',
      subtitle: 'Transformez le temps d’écran en compréhension durable dans chaque situation.',
      items: [
        {
          icon: 'mdi-school-outline',
          title: 'Étudiants & révisions d’examens',
          desc: 'Transformez vos vidéos de cours en tuteur privé 24h/24. Demandez des exemples plus simples et validez vos acquis avant le contrôle.',
        },
        {
          icon: 'mdi-translate',
          title: 'Savoir mondial sans barrière de langue',
          desc: 'Importez un cours du MIT ou une conférence internationale en anglais et discutez ou passez le quiz naturellement en français.',
        },
        {
          icon: 'mdi-presentation-play',
          title: 'Classes inversées & formateurs',
          desc: 'Projetez /tv sur le tableau numérique pendant que la classe pose des questions en direct et joue ensemble au quiz oral en 5 questions.',
        },
        {
          icon: 'mdi-sofa-outline',
          title: 'Soirées documentaires en famille',
          desc: 'Regardez sciences ou histoire sur la TV du salon. Chaque « Pourquoi ? » des enfants devient un échange interactif passionnant.',
        },
        {
          icon: 'mdi-ear-hearing',
          title: 'Accessibilité, DYS & mains occupées',
          desc: '100 % pilotable à la voix sans murs de texte : un atout majeur pour les profils DYS/TDAH, malvoyants ou en bricolage, cuisine et musique.',
        },
        {
          icon: 'mdi-lightning-bolt-outline',
          title: 'Veille & formation pro accélérée',
          desc: 'Extrayez l’essentiel d’un webinaire de 2 heures en quelques minutes, sautez aux passages décisifs et retenez les mécanismes clés.',
        },
      ],
    },
    explore: {
      title: 'Vidéos explorées récemment',
      subtitle: 'Déjà analysées — cliquez sur une vidéo pour démarrer la discussion',
      readyBadge: 'Prêt',
    },
    trust: {
      eyebrow: 'CONFIANCE & ÉTHIQUE',
      title: 'Fiable, respectueux et transparent par conception',
      items: [
        {
          icon: 'mdi-shield-check-outline',
          title: 'Ancré dans la vidéo, zéro hallucination',
          desc: 'Chaque réponse s’appuie sur le contenu réel. Si une info manque, l’assistant le dit et demande votre accord avant de chercher sur le web.',
        },
        {
          icon: 'mdi-youtube',
          title: 'Respect des créateurs YouTube',
          desc: 'Seules les vidéos publiques autorisant l’intégration sont analysées, avec lien direct vers la vidéo originale du créateur.',
        },
        {
          icon: 'mdi-lock-outline',
          title: 'Conforme RGPD & AI Act',
          desc: 'Consentement micro explicite, aucun fichier audio enregistré sur nos serveurs et transparence IA permanente.',
        },
        {
          icon: 'mdi-gift-outline',
          title: '10 min offertes, tarifs équitables',
          desc: 'Démarrez gratuitement sans carte bancaire. Les packs n’expirent jamais et la pause auto après 20 s préserve vos minutes.',
        },
      ],
    },
    finalCta: {
      title: 'Prêt à transformer chaque vidéo en dialogue ?',
      subtitle: 'Profitez de 10 minutes de conversation vocale offertes à l’inscription, sans carte bancaire.',
      button: 'Se connecter avec Google et essayer',
    },
  },

  player: {
    watchOnYoutube: 'Voir sur YouTube',
    embedDisabledNotice:
      'Le créateur de cette vidéo n’autorise pas son intégration sur des applications tierces. Talkiz Video respecte ce choix et ne peut pas analyser cette vidéo.',
    creditsDepletedTitle: 'Crédits épuisés (0 min restante)',
    creditsDepletedSubtitle: 'Rechargez votre compte pour continuer à dialoguer avec vos vidéos YouTube.',
    topUpCredits: 'Recharger mes crédits',
    defaultInvitation: 'Ou cliquez ici et je répondrai à vos questions !',
    aiActNotice:
      'Vous échangez avec une intelligence artificielle. Les réponses peuvent comporter des inexactitudes : vérifiez toujours les informations importantes dans la vidéo d’origine.',
    micConsent: {
      title: 'Activation du microphone',
      bodyBefore: 'Pour répondre à vos questions orales, votre flux vocal est transmis en temps réel à notre prestataire technique ',
      bodyProvider: 'Google',
      bodyProviderAnd: '',
      bodyProvider2: '',
      bodyAfter:
        ' (États-Unis, non utilisé pour l’entraînement des modèles). Votre voix n’est ni enregistrée ni stockée sous forme de fichier audio sur nos serveurs.',
      privacyLink: 'Lire notre Politique de confidentialité',
      allowButton: 'Autoriser et parler',
    },
  },

  drawer: {
    title: 'Mes Vidéos',
    searchPlaceholder: 'Rechercher une vidéo...',
    emptySearch: 'Aucune vidéo trouvée',
    emptyList: 'Aucune vidéo ajoutée pour le moment',
    defaultVideoTitle: 'Vidéo YouTube',
    deleteTooltip: 'Supprimer cette vidéo',
    deleteModalTitle: 'Supprimer cette vidéo ?',
    deleteModalBodyBefore: 'La vidéo ',
    deleteModalBodyAfter: ' sera définitivement supprimée de votre bibliothèque.',
  },

  account: {
    title: 'Mon Compte',
    defaultUser: 'Utilisateur Talkiz',
    signInWith: 'Connexion {{provider}}',
    remainingCredits: 'Temps de conversation disponible',
    creditRate: 'Minutes vocales restantes',
    currentPlan: 'Offre actuelle',
    analyzedVideos: 'Vidéos analysées',
    topUpButton: 'Recharger mes crédits / Offres',
    signOut: 'Se déconnecter',
    plans: {
      free: 'Gratuit',
      starter: 'Découverte / Gratuit',
      standard: 'Standard',
      pro: 'Pro',
      depleted: 'Crédits épuisés',
    },
    dangerZone: {
      title: 'Zone de danger',
      description: 'La suppression de votre compte efface définitivement toutes vos vidéos, notes et historiques de conversation.',
      button: 'Supprimer mon compte et toutes mes données',
      modalTitle: 'Suppression définitive du compte',
      modalBody:
        'Cette action est définitive et irréversible. Toutes vos vidéos analysées, notes associées, historiques de conversation et votre profil seront définitivement supprimés de nos serveurs.',
      creditsWarningBefore: 'Vos crédits restants (',
      creditsWarningAfter: ') seront définitivement perdus et ne pourront pas être récupérés.',
      confirmButton: 'Confirmer la suppression',
      errorGeneric: 'Impossible de supprimer votre compte pour le moment.',
    },
  },

  login: {
    title: 'Connectez-vous pour dialoguer avec vos vidéos YouTube',
    subtitle: 'Offre gratuite disponible. Sans carte bancaire.',
    continueGoogle: 'Continuer avec Google',
    redirectingGoogle: 'Redirection vers Google...',
    continueApple: 'Continuer avec Apple',
    appleComingSoon: 'La connexion Apple arrive bientôt. Veuillez utiliser Google ou votre e-mail.',
    orEmail: 'ou continuer par e-mail',
    emailPlaceholder: 'Saisissez votre adresse e-mail',
    passwordPlaceholder: 'Mot de passe',
    continueEmail: 'Continuer par e-mail',
    signIn: 'Se connecter',
    signingIn: 'Connexion...',
    useMagicLink: 'Recevoir un lien magique par e-mail',
    usePassword: 'Se connecter avec un mot de passe',
    magicLinkSent: 'Un lien de connexion vient d’être envoyé à votre adresse e-mail.',
    errorGoogle: 'Erreur lors de la connexion Google.',
    errorGeneric: 'Erreur lors de la connexion.',
    legalPrefix: 'En continuant, vous acceptez les',
    legalTerms: 'Conditions d’utilisation',
    legalPrivacy: 'Politique de confidentialité',
    legalAnd: 'et les',
    legalNotice: 'Mentions légales',
  },

  callback: {
    finalizing: 'Finalisation de la connexion...',
    failed: 'Impossible de finaliser la connexion. Redirection...',
  },

  billing: {
    backToVideos: 'Retour à mes vidéos',
    currentBalance: 'Solde actuel : {{credits}} crédits (min)',
    title: 'Rechargez vos crédits Talkiz Video',
    subtitleStrong: '1 crédit = 1 minute',
    subtitleAfter: ' de conversation vocale avec vos vidéos YouTube. Paiement sécurisé via Stripe.',
    popular: 'Le plus populaire',
    oneTime: 'paiement unique',
    creditsLine: '{{credits}} crédits ({{credits}} minutes)',
    choosePlan: 'Choisir {{name}}',
    stripeNotConfigured:
      'Le lien Stripe pour l’offre « {{name}} » ({{credits}} crédits) n’est pas encore configuré dans le .env (NUXT_PUBLIC_{{key}}).',
    securityFooter: 'Paiement 100 % sécurisé via Stripe • Tous les prix incluent 20 % de TVA • Les minutes sont ajoutées automatiquement.',
    freePlanBanner: 'Offre Gratuite : 0 € — 10 minutes vocales offertes à l’inscription, sans carte bancaire.',
    perMonth: '/ mois (TTC)',
    oneTimeInclVat: 'paiement unique (TTC)',
    subscribePlan: 'S’abonner à {{name}}',
    buyPack: 'Acheter {{name}}',
    comingSoon: 'Bientôt disponible',
    plans: {
      standard: {
        name: 'Standard',
        tagline: 'Abonnement mensuel pour apprendre et réviser régulièrement sur YouTube',
        durationLine: '1 heure (60 min) / mois',
      },
      pack5h: {
        name: 'Pack +5h',
        tagline: 'Temps de conversation supplémentaire — n’expire jamais',
        durationLine: 'Recharge de 5 heures (300 min)',
      },
      pack10h: {
        name: 'Pack +10h',
        tagline: 'Meilleur tarif pour les utilisateurs intensifs et équipes',
        durationLine: 'Recharge de 10 heures (600 min)',
      },
    },
  },
}
