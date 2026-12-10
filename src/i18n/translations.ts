import { Difficulty, GameMode, Language } from '../types';

export interface Translations {
  brand: string;
  nav: {
    hub: string;
    math: string;
    puzzle: string;
    word: string;
    review: string;
  };
  stats: {
    level: string;
    xp: string;
    streak: string;
    days: string;
    solved: string;
    bestArcade: string;
  };
  modes: {
    daily: string;
    dailyDesc: string;
    arcade: string;
    arcadeDesc: string;
    zen: string;
    zenDesc: string;
  };
  difficulties: Record<Difficulty, string>;
  hub: {
    heroTitle: string;
    heroSubtitle: string;
    dailyCardTitle: string;
    dailyResetsIn: string;
    dailyProgress: string;
    dailyCompleted: string;
    startDaily: string;
    continueDaily: string;
    arcadeCardTitle: string;
    arcadeCardDesc: string;
    startArcade: string;
    categoriesTitle: string;
    mathTitle: string;
    mathSubtitle: string;
    mathGames: string;
    puzzleTitle: string;
    puzzleSubtitle: string;
    puzzleGames: string;
    wordTitle: string;
    wordSubtitle: string;
    wordGames: string;
    enterArena: string;
    adaptiveSkill: string;
  };
  common: {
    submit: string;
    check: string;
    hint: string;
    nextHint: string;
    reset: string;
    undo: string;
    skip: string;
    nextRound: string;
    playAgain: string;
    backToHub: string;
    correct: string;
    incorrect: string;
    tryAgain: string;
    solution: string;
    explanation: string;
    moves: string;
    par: string;
    difficulty: string;
    score: string;
    combo: string;
    timeLeft: string;
    seconds: string;
    yourAnswer: string;
    exactAnswer: string;
    showSolution: string;
    soundOn: string;
    soundOff: string;
    close: string;
  };
  math: {
    title: string;
    tabs: {
      target: string;
      chain: string;
      estimation: string;
    };
    target: {
      rule: string;
      targetLabel: string;
      stepPrompt: string;
      selectFirst: string;
      selectOperator: string;
      selectSecond: string;
      history: string;
      reached: string;
    };
    chain: {
      rule: string;
      startLabel: string;
      finalPrompt: string;
    };
    estimation: {
      rule: string;
      tolerance: string;
      withinBand: string;
      outsideBand: string;
      margin: string;
    };
  };
  puzzle: {
    title: string;
    tabs: {
      sliding: string;
      sudoku: string;
      pattern: string;
      matchstick: string;
    };
    sliding: {
      rule: string;
      gridSize: string;
      solvedMsg: string;
    };
    sudoku: {
      rule: string;
      conflictWarning: string;
      clearCell: string;
      solvedMsg: string;
    };
    pattern: {
      rule: string;
      chooseMissing: string;
    };
    matchstick: {
      rule: string;
      movesRemaining: string;
      heldMatch: string;
      pickUpHint: string;
      placeHint: string;
      trayEmpty: string;
      trayHolding: string;
      brokenEq: string;
      validEq: string;
    };
  };
  word: {
    title: string;
    allDomains: string;
    domains: {
      shopping: string;
      distance: string;
      sharing: string;
      ratios: string;
      geometry: string;
    };
    hintDrawerTitle: string;
    hintStep: string;
    revealStepByStep: string;
    enterNumber: string;
  };
  daily: {
    title: string;
    stageLabel: string;
    stageMath: string;
    stagePuzzle: string;
    stageWord: string;
    completeTitle: string;
    completeDesc: string;
    bonusXp: string;
  };
  arcade: {
    title: string;
    readyTitle: string;
    readyDesc: string;
    startRun: string;
    gameOverTitle: string;
    roundsCleared: string;
    maxCombo: string;
    newHighScore: string;
  };
  review: {
    title: string;
    subtitle: string;
    emptyTitle: string;
    emptyDesc: string;
    unresolvedCount: string;
    startRemediation: string;
    practiceSimilar: string;
    markResolved: string;
    clearResolved: string;
    yourWrong: string;
    correctWas: string;
    remediationTitle: string;
    remediationProgress: string;
    remediationComplete: string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    brand: 'LogiCraft',
    nav: {
      hub: 'Overview',
      math: 'Mental Math',
      puzzle: 'Puzzles',
      word: 'Word Problems',
      review: 'Error Review',
    },
    stats: {
      level: 'Level',
      xp: 'XP',
      streak: 'Streak',
      days: 'days',
      solved: 'Solved',
      bestArcade: 'Arcade Best',
    },
    modes: {
      daily: 'Daily Challenge',
      dailyDesc: 'Seeded 3-stage gauntlet',
      arcade: 'Arcade Rush',
      arcadeDesc: '60s timed combo streak',
      zen: 'Zen Practice',
      zenDesc: 'Untimed deep focus',
    },
    difficulties: {
      easy: 'Easy',
      medium: 'Medium',
      hard: 'Hard',
      master: 'Master',
    },
    hub: {
      heroTitle: 'Train Precision, Logic, and Rapid Reasoning',
      heroSubtitle: 'Every round is procedurally generated on the fly with guaranteed solvability and adaptive scaling.',
      dailyCardTitle: 'Daily Challenge',
      dailyResetsIn: 'Next challenge in',
      dailyProgress: 'Stages completed today',
      dailyCompleted: 'Today’s gauntlet complete',
      startDaily: 'Start Daily Challenge',
      continueDaily: 'Continue Daily Challenge',
      arcadeCardTitle: 'Arcade Rush · 60s',
      arcadeCardDesc: 'Chain rapid math, patterns, and word challenges before the clock runs out.',
      startArcade: 'Launch 60s Rush',
      categoriesTitle: 'Training Arenas',
      mathTitle: 'Mental Math Arena',
      mathSubtitle: 'Target cards, calculation chains, and tolerance estimation.',
      mathGames: 'Target Cards · Rapid Chains · Estimation',
      puzzleTitle: 'Buzzle Logic Studio',
      puzzleSubtitle: 'Sliding grids, Latin squares, visual matrices, and matchsticks.',
      puzzleGames: 'Sliding Tiles · Mini-Sudoku · Matrices · Matchsticks',
      wordTitle: 'Procedural Word Problems',
      wordSubtitle: 'Dynamic real-world math stories with progressive 2-step hints.',
      wordGames: 'Shopping · Distance · Sharing · Ratios · Geometry',
      enterArena: 'Open Arena',
      adaptiveSkill: 'Skill Rating',
    },
    common: {
      submit: 'Submit Answer',
      check: 'Check Grid',
      hint: 'Hint',
      nextHint: 'Next Hint',
      reset: 'Reset',
      undo: 'Undo',
      skip: 'Skip',
      nextRound: 'Next Challenge',
      playAgain: 'Play Again',
      backToHub: 'Back to Overview',
      correct: 'Correct!',
      incorrect: 'Not quite right',
      tryAgain: 'Try Again',
      solution: 'Solution',
      explanation: 'Step-by-Step Breakdown',
      moves: 'Moves',
      par: 'Par',
      difficulty: 'Difficulty',
      score: 'Score',
      combo: 'Combo',
      timeLeft: 'Time Left',
      seconds: 's',
      yourAnswer: 'Your Answer',
      exactAnswer: 'Exact Answer',
      showSolution: 'Show Solution',
      soundOn: 'Sound On',
      soundOff: 'Muted',
      close: 'Close',
    },
    math: {
      title: 'Mental Math Arena',
      tabs: {
        target: 'Target Cards',
        chain: 'Rapid Chain',
        estimation: 'Estimation',
      },
      target: {
        rule: 'Combine the number cards using +, −, ×, ÷ to hit the exact target number.',
        targetLabel: 'Target',
        stepPrompt: 'Build operations',
        selectFirst: 'Select a number card',
        selectOperator: 'Choose an operation (+, −, ×, ÷)',
        selectSecond: 'Select a second card to combine',
        history: 'Operation Steps',
        reached: 'Target reached!',
      },
      chain: {
        rule: 'Follow the sequential operations from left to right and compute the final result.',
        startLabel: 'Start',
        finalPrompt: 'Final Result',
      },
      estimation: {
        rule: 'Estimate the result mentally within the allowed tolerance band.',
        tolerance: 'Allowed Margin',
        withinBand: 'Within tolerance band!',
        outsideBand: 'Outside tolerance band',
        margin: 'Your error margin',
      },
    },
    puzzle: {
      title: 'Buzzle Logic Studio',
      tabs: {
        sliding: 'Sliding Tiles',
        sudoku: 'Mini-Sudoku',
        pattern: 'Pattern Matrix',
        matchstick: 'Matchsticks',
      },
      sliding: {
        rule: 'Slide tiles adjacent to the empty slot to order numbers sequentially from 1.',
        gridSize: 'Grid Size',
        solvedMsg: 'Board ordered cleanly!',
      },
      sudoku: {
        rule: 'Fill every row, column, and outlined box with each digit exactly once.',
        conflictWarning: 'Conflict detected in highlighted cells',
        clearCell: 'Clear',
        solvedMsg: 'Logic grid verified!',
      },
      pattern: {
        rule: 'Analyze row and column transformations to identify the missing 9th tile.',
        chooseMissing: 'Select the missing tile',
      },
      matchstick: {
        rule: 'Pick up lit matchsticks and place them in empty slots to make the equation true.',
        movesRemaining: 'Moves left',
        heldMatch: 'Matchsticks held',
        pickUpHint: 'Click any lit segment to pick up a matchstick.',
        placeHint: 'Now click any dashed slot to place your held matchstick.',
        trayEmpty: 'Hand empty — pick a stick',
        trayHolding: 'Holding 1 stick — click an empty slot',
        brokenEq: 'Equation is currently false',
        validEq: 'Equation balanced!',
      },
    },
    word: {
      title: 'Procedural Word Problems',
      allDomains: 'All Topics',
      domains: {
        shopping: 'Shopping',
        distance: 'Time & Distance',
        sharing: 'Sharing',
        ratios: 'Ratios',
        geometry: 'Geometry',
      },
      hintDrawerTitle: 'Progressive Hints',
      hintStep: 'Hint',
      revealStepByStep: 'Step-by-Step Solution',
      enterNumber: 'Enter numeric value',
    },
    daily: {
      title: 'Daily Challenge',
      stageLabel: 'Stage',
      stageMath: 'Mental Math',
      stagePuzzle: 'Logic Puzzle',
      stageWord: 'Word Problem',
      completeTitle: 'Daily Challenge Complete!',
      completeDesc: 'You cleared all 3 deterministic challenges for today and extended your streak.',
      bonusXp: 'Daily Bonus XP',
    },
    arcade: {
      title: 'Arcade Rush',
      readyTitle: '60-Second Rapid Gauntlet',
      readyDesc: 'Solve rapid chains, pattern matrices, and quick word challenges to build up to a 4x combo multiplier.',
      startRun: 'Start 60s Timer',
      gameOverTitle: 'Time Up!',
      roundsCleared: 'Challenges Cleared',
      maxCombo: 'Best Combo',
      newHighScore: 'New Personal Best!',
    },
    review: {
      title: 'Smart Error Review',
      subtitle: 'Targeted procedural remediation based on your missed challenges.',
      emptyTitle: 'Clean Record',
      emptyDesc: 'No missed problems logged yet. Any errors you make across arenas will appear here for targeted practice.',
      unresolvedCount: 'Active items to review',
      startRemediation: 'Generate Remediation Round',
      practiceSimilar: 'Practice Similar',
      markResolved: 'Mark Resolved',
      clearResolved: 'Clear Resolved',
      yourWrong: 'Your answer',
      correctWas: 'Correct answer',
      remediationTitle: 'Targeted Remediation Set',
      remediationProgress: 'Remediation item',
      remediationComplete: 'Remediation complete! Your weak spots are reinforced.',
    },
  },
  fr: {
    brand: 'LogiCraft',
    nav: {
      hub: 'Accueil',
      math: 'Calcul Mental',
      puzzle: 'Puzzles',
      word: 'Problèmes',
      review: 'Révision',
    },
    stats: {
      level: 'Niveau',
      xp: 'XP',
      streak: 'Série',
      days: 'jours',
      solved: 'Résolus',
      bestArcade: 'Record Arcade',
    },
    modes: {
      daily: 'Défi du Jour',
      dailyDesc: 'Parcours quotidien en 3 étapes',
      arcade: 'Arcade Chrono',
      arcadeDesc: 'Série chrono de 60 secondes',
      zen: 'Pratique Zen',
      zenDesc: 'Entraînement sans chrono',
    },
    difficulties: {
      easy: 'Facile',
      medium: 'Moyen',
      hard: 'Difficile',
      master: 'Maître',
    },
    hub: {
      heroTitle: 'Entraînez votre Précision, Logique et Calcul Rapide',
      heroSubtitle: 'Chaque défi est généré de manière procédurale à la volée avec solubilité garantie et difficulté adaptative.',
      dailyCardTitle: 'Défi du Jour',
      dailyResetsIn: 'Prochain défi dans',
      dailyProgress: 'Étapes terminées aujourd’hui',
      dailyCompleted: 'Défi du jour terminé',
      startDaily: 'Lancer le Défi du Jour',
      continueDaily: 'Continuer le Défi',
      arcadeCardTitle: 'Arcade Chrono · 60s',
      arcadeCardDesc: 'Enchaînez calculs, matrices visuelles et problèmes avant la fin du temps imparti.',
      startArcade: 'Lancer les 60s',
      categoriesTitle: 'Arènes d’Entraînement',
      mathTitle: 'Arène de Calcul Mental',
      mathSubtitle: 'Compte est bon, chaînes de calcul et estimation rapide.',
      mathGames: 'Nombre Cible · Chaînes · Estimation',
      puzzleTitle: 'Studio Logique Buzzle',
      puzzleSubtitle: 'Taquin, Mini-Sudoku, matrices visuelles et allumettes.',
      puzzleGames: 'Taquin · Mini-Sudoku · Matrices · Allumettes',
      wordTitle: 'Problèmes Rédigés',
      wordSubtitle: 'Scénarios concrets paramétrés avec indices progressifs en 2 étapes.',
      wordGames: 'Achats · Distance · Partage · Ratios · Géométrie',
      enterArena: 'Ouvrir l’Arène',
      adaptiveSkill: 'Indice de Maîtrise',
    },
    common: {
      submit: 'Valider',
      check: 'Vérifier',
      hint: 'Indice',
      nextHint: 'Indice Suivant',
      reset: 'Réinitialiser',
      undo: 'Annuler',
      skip: 'Passer',
      nextRound: 'Défi Suivant',
      playAgain: 'Rejouer',
      backToHub: 'Retour à l’Accueil',
      correct: 'Exact !',
      incorrect: 'Pas tout à fait',
      tryAgain: 'Réessayer',
      solution: 'Solution',
      explanation: 'Explication Étape par Étape',
      moves: 'Coups',
      par: 'Objectif',
      difficulty: 'Difficulté',
      score: 'Score',
      combo: 'Combo',
      timeLeft: 'Temps Restant',
      seconds: 's',
      yourAnswer: 'Votre Réponse',
      exactAnswer: 'Réponse Exacte',
      showSolution: 'Voir la Solution',
      soundOn: 'Son Activé',
      soundOff: 'Muet',
      close: 'Fermer',
    },
    math: {
      title: 'Arène de Calcul Mental',
      tabs: {
        target: 'Nombre Cible',
        chain: 'Chaîne Rapide',
        estimation: 'Estimation',
      },
      target: {
        rule: 'Combinez les cartes avec +, −, ×, ÷ pour atteindre exactement le nombre cible.',
        targetLabel: 'Cible',
        stepPrompt: 'Construire un calcul',
        selectFirst: 'Sélectionnez une première carte',
        selectOperator: 'Choisissez une opération (+, −, ×, ÷)',
        selectSecond: 'Sélectionnez une deuxième carte',
        history: 'Étapes de Calcul',
        reached: 'Cible atteinte !',
      },
      chain: {
        rule: 'Suivez les opérations de gauche à droite et calculez le résultat final.',
        startLabel: 'Départ',
        finalPrompt: 'Résultat Final',
      },
      estimation: {
        rule: 'Estimez le résultat mentalement dans la marge de tolérance autorisée.',
        tolerance: 'Marge Autorisée',
        withinBand: 'Dans la marge de tolérance !',
        outsideBand: 'Hors de la marge autorisée',
        margin: 'Votre écart',
      },
    },
    puzzle: {
      title: 'Studio Logique Buzzle',
      tabs: {
        sliding: 'Taquin',
        sudoku: 'Mini-Sudoku',
        pattern: 'Matrice Visuelle',
        matchstick: 'Allumettes',
      },
      sliding: {
        rule: 'Faites glisser les tuiles voisines de la case vide pour trier les nombres depuis 1.',
        gridSize: 'Taille',
        solvedMsg: 'Grille ordonnée avec succès !',
      },
      sudoku: {
        rule: 'Remplissez chaque ligne, colonne et bloc avec chaque chiffre une seule fois.',
        conflictWarning: 'Conflit détecté sur les cases surlignées',
        clearCell: 'Effacer',
        solvedMsg: 'Grille logique validée !',
      },
      pattern: {
        rule: 'Analysez les transformations en ligne et colonne pour trouver la 9e tuile manquante.',
        chooseMissing: 'Choisissez la tuile manquante',
      },
      matchstick: {
        rule: 'Prenez des allumettes allumées et placez-les dans les emplacements vides pour corriger l’équation.',
        movesRemaining: 'Coups restants',
        heldMatch: 'Allumettes en main',
        pickUpHint: 'Cliquez sur un segment allumé pour prendre une allumette.',
        placeHint: 'Cliquez maintenant sur un emplacement vide pour la poser.',
        trayEmpty: 'Main vide — prenez une allumette',
        trayHolding: '1 allumette en main — cliquez un vide',
        brokenEq: 'L’équation est actuellement fausse',
        validEq: 'Équation équilibrée !',
      },
    },
    word: {
      title: 'Problèmes Rédigés Procéduraux',
      allDomains: 'Tous les Thèmes',
      domains: {
        shopping: 'Achats',
        distance: 'Temps & Distance',
        sharing: 'Partage',
        ratios: 'Ratios',
        geometry: 'Géométrie',
      },
      hintDrawerTitle: 'Indices Progressifs',
      hintStep: 'Indice',
      revealStepByStep: 'Résolution Détaillée',
      enterNumber: 'Entrez une valeur numérique',
    },
    daily: {
      title: 'Défi du Jour',
      stageLabel: 'Étape',
      stageMath: 'Calcul Mental',
      stagePuzzle: 'Puzzle Logique',
      stageWord: 'Problème',
      completeTitle: 'Défi du Jour Réussi !',
      completeDesc: 'Vous avez résolu les 3 épreuves quotidiennes et prolongé votre série.',
      bonusXp: 'XP Bonus du Jour',
    },
    arcade: {
      title: 'Arcade Chrono',
      readyTitle: 'Sprint de 60 Secondes',
      readyDesc: 'Enchaînez calculs, matrices et problèmes rapides pour monter jusqu’à un multiplicateur x4.',
      startRun: 'Démarrer le Chrono (60s)',
      gameOverTitle: 'Temps Écoulé !',
      roundsCleared: 'Épreuves Réussies',
      maxCombo: 'Meilleur Combo',
      newHighScore: 'Nouveau Record !',
    },
    review: {
      title: 'Révision Intelligente',
      subtitle: 'Séances de remédiation ciblées générées à partir de vos erreurs.',
      emptyTitle: 'Aucune Erreur Enregistrée',
      emptyDesc: 'Vos erreurs dans les différentes arènes apparaîtront ici pour un entraînement ciblé.',
      unresolvedCount: 'Éléments à réviser',
      startRemediation: 'Générer une Série de Remédiation',
      practiceSimilar: 'S’entraîner sur un cas similaire',
      markResolved: 'Marquer comme maîtrisé',
      clearResolved: 'Effacer les résolus',
      yourWrong: 'Votre réponse',
      correctWas: 'Bonne réponse',
      remediationTitle: 'Séance de Remédiation Ciblée',
      remediationProgress: 'Exercice de remédiation',
      remediationComplete: 'Remédiation terminée ! Vos points faibles sont consolidés.',
    },
  },
  ar: {
    brand: 'لوجيكرافت',
    nav: {
      hub: 'الرئيسية',
      math: 'الحساب الذهني',
      puzzle: 'الألغاز',
      word: 'المسائل الكلامية',
      review: 'مراجعة الأخطاء',
    },
    stats: {
      level: 'المستوى',
      xp: 'نقاط الخبرة',
      streak: 'السلسلة',
      days: 'أيام',
      solved: 'المحلولة',
      bestArcade: 'أفضل نتيجة',
    },
    modes: {
      daily: 'التحدي اليومي',
      dailyDesc: 'تحدٍ يومي من 3 مراحل',
      arcade: 'سباق الأركيد',
      arcadeDesc: 'تحدي سرعة 60 ثانية',
      zen: 'التدريب الهادئ',
      zenDesc: 'تركيز عميق بلا مؤقت',
    },
    difficulties: {
      easy: 'سهل',
      medium: 'متوسط',
      hard: 'صعب',
      master: 'محترف',
    },
    hub: {
      heroTitle: 'طوّر دقة تفكيرك ومنطقك وسرعتك الحسابية',
      heroSubtitle: 'كل تحدٍ يتم توليده خوارزمياً في اللحظة نفسها مع ضمان قابلية الحل وتدرج الصعوبة تلقائياً.',
      dailyCardTitle: 'التحدي اليومي',
      dailyResetsIn: 'يتجدد التحدي خلال',
      dailyProgress: 'المراحل المنجزة اليوم',
      dailyCompleted: 'أتممت تحدي اليوم بنجاح',
      startDaily: 'ابدأ التحدي اليومي',
      continueDaily: 'أكمل التحدي اليومي',
      arcadeCardTitle: 'سباق الأركيد · 60 ثانية',
      arcadeCardDesc: 'اجمع سلاسل الإجابات الصحيحة في الحساب والأنماط والمسائل قبل انتهاء الوقت.',
      startArcade: 'ابدأ سباق 60 ثانية',
      categoriesTitle: 'ميادين التدريب',
      mathTitle: 'ميدان الحساب الذهني',
      mathSubtitle: 'بطاقات الرقم الهدف، سلاسل العمليات السريعة، وتحديات التقدير.',
      mathGames: 'الرقم الهدف · السلاسل السريعة · التقدير',
      puzzleTitle: 'مختبر الألغاز الذكية',
      puzzleSubtitle: 'الأرقام المنزلقة، السودوكو المصغر، مصفوفات الأنماط، وأعواد الثقاب.',
      puzzleGames: 'الأرقام المنزلقة · السودوكو · الأنماط · أعواد الثقاب',
      wordTitle: 'المسائل الكلامية المتجددة',
      wordSubtitle: 'قصص رياضية واقعية بأرقام متغيرة مع تلميحات تدريجية وشرح مفصل.',
      wordGames: 'التسوق · المسافة والوقت · التقسيم · النسب · الهندسة',
      enterArena: 'ادخل الميدان',
      adaptiveSkill: 'مؤشر المهارة',
    },
    common: {
      submit: 'إرسال الإجابة',
      check: 'تحقق من الحل',
      hint: 'تلميح',
      nextHint: 'التلميح التالي',
      reset: 'إعادة ضبط',
      undo: 'تراجع',
      skip: 'تخطي',
      nextRound: 'التحدي التالي',
      playAgain: 'العب مجدداً',
      backToHub: 'العودة للرئيسية',
      correct: 'إجابة صحيحة!',
      incorrect: 'إجابة غير دقيقة',
      tryAgain: 'حاول مرة أخرى',
      solution: 'الحل الصحيح',
      explanation: 'الشرح خطوة بخطوة',
      moves: 'الحركات',
      par: 'الهدف',
      difficulty: 'الصعوبة',
      score: 'النقاط',
      combo: 'مضاعف السلسلة',
      timeLeft: 'الوقت المتبقي',
      seconds: 'ث',
      yourAnswer: 'إجابتك',
      exactAnswer: 'الإجابة الدقيقة',
      showSolution: 'عرض الحل',
      soundOn: 'الصوت مفعل',
      soundOff: 'مكتوم',
      close: 'إغلاق',
    },
    math: {
      title: 'ميدان الحساب الذهني',
      tabs: {
        target: 'الرقم الهدف',
        chain: 'السلسلة السريعة',
        estimation: 'التقدير الذهني',
      },
      target: {
        rule: 'ادمج بطاقات الأرقام باستخدام (+، −، ×، ÷) للوصول إلى الرقم الهدف بالضبط.',
        targetLabel: 'الهدف',
        stepPrompt: 'تكوين العملية',
        selectFirst: 'اختر البطاقة الأولى',
        selectOperator: 'اختر العملية الحسابية (+، −، ×، ÷)',
        selectSecond: 'اختر البطاقة الثانية للدمج',
        history: 'خطوات الحل',
        reached: 'تم الوصول إلى الهدف!',
      },
      chain: {
        rule: 'تتبع العمليات الحسابية المتسلسلة واحسب النتيجة النهائية.',
        startLabel: 'البداية',
        finalPrompt: 'النتيجة النهائية',
      },
      estimation: {
        rule: 'قدّر الناتج ذهنياً ضمن هامش الخطأ المسموح به.',
        tolerance: 'الهامش المسموح',
        withinBand: 'ضمن النطاق المسموح!',
        outsideBand: 'خارج النطاق المسموح',
        margin: 'نسبة الخطأ',
      },
    },
    puzzle: {
      title: 'مختبر الألغاز الذكية',
      tabs: {
        sliding: 'الأرقام المنزلقة',
        sudoku: 'السودوكو المصغر',
        pattern: 'مصفوفة الأنماط',
        matchstick: 'أعواد الثقاب',
      },
      sliding: {
        rule: 'حرّك المربعات المجاورة للفراغ لترتيب الأرقام تصاعدياً بدءاً من 1.',
        gridSize: 'حجم الشبكة',
        solvedMsg: 'تم ترتيب اللوحة بنجاح!',
      },
      sudoku: {
        rule: 'املأ كل صف وعمود ومربع فرعي بجميع الأرقام دون تكرار.',
        conflictWarning: 'يوجد تعارض في الخانات المحددة',
        clearCell: 'مسح',
        solvedMsg: 'تم حل الشبكة بنجاح!',
      },
      pattern: {
        rule: 'اكتشف القاعدة عبر الصفوف والأعمدة لتحديد الشكل التاسع الناقص.',
        chooseMissing: 'اختر الشكل الناقص',
      },
      matchstick: {
        rule: 'التقط أعواد الثقاب المضيئة وضعها في الفراغات لجعل المعادلة صحيحة.',
        movesRemaining: 'الحركات المتبقية',
        heldMatch: 'الأعواد المحمولة',
        pickUpHint: 'اضغط على أي عود مضيء لالتقاطه.',
        placeHint: 'الآن اضغط على أي مكان فارغ متقطع لوضع العود.',
        trayEmpty: 'اليد فارغة — التقط عوداً',
        trayHolding: 'تحمل عوداً واحداً — اختر مكاناً فارغاً',
        brokenEq: 'المعادلة غير صحيحة حالياً',
        validEq: 'معادلة صحيحة ومتوازنة!',
      },
    },
    word: {
      title: 'المسائل الكلامية المتجددة',
      allDomains: 'جميع المجالات',
      domains: {
        shopping: 'التسوق',
        distance: 'المسافة والوقت',
        sharing: 'التقسيم والحصص',
        ratios: 'النسب والتناسب',
        geometry: 'الهندسة',
      },
      hintDrawerTitle: 'تلميحات تدريجية',
      hintStep: 'تلميح',
      revealStepByStep: 'خطوات الحل الكاملة',
      enterNumber: 'أدخل القيمة الرقمية',
    },
    daily: {
      title: 'التحدي اليومي',
      stageLabel: 'المرحلة',
      stageMath: 'حساب ذهني',
      stagePuzzle: 'لغز منطقي',
      stageWord: 'مسألة كلامية',
      completeTitle: 'أكملت التحدي اليومي!',
      completeDesc: 'تجاوزت المراحل الثلاث لليوم وحافظت على سلسلتك المتتالية.',
      bonusXp: 'مكافأة نقاط اليوم',
    },
    arcade: {
      title: 'سباق الأركيد',
      readyTitle: 'تحدي السرعة (60 ثانية)',
      readyDesc: 'حل أكبر عدد من السلاسل والأنماط والمسائل السريعة لرفع المضاعف إلى 4x.',
      startRun: 'ابدأ مؤقت 60 ثانية',
      gameOverTitle: 'انتهى الوقت!',
      roundsCleared: 'التحديات المحلولة',
      maxCombo: 'أعلى سلسلة',
      newHighScore: 'رقم قياسي جديد!',
    },
    review: {
      title: 'مراجعة الأخطاء الذكية',
      subtitle: 'جولات تدريب علاجية مخصصة بناءً على المسائل التي أخطأت فيها.',
      emptyTitle: 'سجل نظيف تماماً',
      emptyDesc: 'لم تُسجّل أي أخطاء بعد. أي خطأ ترتكبه في الميادين سيظهر هنا لتدريب مخصص.',
      unresolvedCount: 'مسائل بانتظار المراجعة',
      startRemediation: 'توليد جولة علاجية',
      practiceSimilar: 'تدرب على مسألة مشابهة',
      markResolved: 'تحديد كمُتقَن',
      clearResolved: 'مسح المُتقَنة',
      yourWrong: 'إجابتك',
      correctWas: 'الإجابة الصحيحة',
      remediationTitle: 'جولة التدريب العلاجي',
      remediationProgress: 'تمرين علاجي',
      remediationComplete: 'أحسنت! تمت معالجة نقاط الضعف بنجاح.',
    },
  },
};

export function getDifficultyXp(difficulty: Difficulty, mode: GameMode): number {
  const base = difficulty === 'easy' ? 15 : difficulty === 'medium' ? 25 : difficulty === 'hard' ? 40 : 60;
  return mode === 'daily' ? base * 2 : base;
}
