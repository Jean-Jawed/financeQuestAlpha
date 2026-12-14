/**
 * PASTFOLIO - I18N: PAGES PUBLIQUES (FRANÇAIS)
 * Accueil, « Le jeu », FAQ, magazine et métadonnées. Rendu côté serveur
 * uniquement : ces textes ne sont pas envoyés au navigateur avec l'interface.
 */

export const site = {
  seo: {
    siteName: 'PastFolio',
    defaultTitle: 'PastFolio : jeu de bourse gratuit sur les cours historiques réels',
    defaultDescription:
      'Simulateur de bourse gratuit : rejouez plus de dix ans de marchés séance par séance avec les vrais cours de clôture, sans argent réel. Seul, entre amis ou en classe, avec un classement.',
    keywords:
      'jeu de bourse, simulateur de bourse, simulation boursière, apprendre à trader, trading fictif, bourse virtuelle, portefeuille virtuel, jeu de trading gratuit',
    homeTitle: 'Jeu de bourse gratuit : rejouez les marchés avec les cours réels',
    aboutTitle: 'Les règles du jeu',
    aboutDescription:
      'Comment se joue PastFolio : ordres au cours de clôture, vente à découvert, devises de jeu, parties de groupe entre amis, catalogue de valeurs.',
    faqTitle: 'Questions fréquentes',
    faqDescription:
      'Tout savoir sur PastFolio : gratuité, origine des cours, déroulement d’une partie, vente à découvert, devises, parties de groupe, classement.',
    leaderboardTitle: 'Classement des joueurs',
    leaderboardDescription: 'Le tableau d’honneur de PastFolio : les meilleures parties terminées, scénario par scénario.',
    loginTitle: 'Connexion',
    signupTitle: 'Créer un compte',
    signupDescription: 'Créez votre compte PastFolio gratuitement et recevez votre capital de départ fictif.',
    dashboardTitle: 'Tableau de bord',
    gameTitle: 'Partie en cours',
    magTitle: 'La Gazette : apprendre la bourse et le trading',
    magDescription:
      'Les articles de La Gazette de PastFolio : comprendre la bourse, les notions de trading et les stratégies, avant de s’entraîner sans risque.',
    ogAlt: 'PastFolio : rejouez la Bourse avec les cours réels',
    gameGenre: 'Simulation boursière',
    profileTitle: 'Mon profil',
    welcomeTitle: 'Votre carte d’agent',
    forgotTitle: 'Mot de passe oublié',
    resetTitle: 'Nouveau mot de passe',
    privacyTitle: 'Politique de confidentialité',
    privacyDescription:
      'Les données que PastFolio collecte, pourquoi, où elles sont stockées, combien de temps, et comment supprimer votre compte.',
  },

  home: {
    eyebrow: 'Jeu de bourse gratuit · Cours réels',
    title: 'Rejouez la Bourse.',
    subtitle: 'Les cours sont réels, l’argent ne l’est pas.',
    ctaPrimary: 'Ouvrir une partie',
    ctaSecondary: 'J’ai déjà un compte',
    tickerTitle: 'Variation sur la période couverte',
    tickerTitlePeriod: 'Variation du {start} au {end}',
    coverageLine: 'Cours de clôture réels du {start} au {end}, soit {years} ans de séances',
    coverageUpdated: 'mis à jour le {updated}',
    stepsEyebrow: 'Une partie',
    stepsTitle: 'Une séance par clic, des années de marchés',
    steps: [
      {
        title: 'Remontez le temps',
        text: 'Choisissez une date de départ et une devise. Vous recevez votre capital, le marché ouvre.',
      },
      {
        title: 'Passez vos ordres',
        text: 'Achetez, vendez, vendez à découvert : actions, indices, matières premières, cryptos, devises.',
      },
      {
        title: 'Faites sonner la cloche',
        text: 'Un clic, une séance. Les cours de clôture réels tombent, votre portefeuille suit le marché.',
      },
    ],
    stats: {
      assets: 'Valeurs cotées',
      markets: 'Places de cotation',
      currencies: 'Devises de jeu',
      years: 'Années de cours',
      sessions: 'Séances de bourse',
    },
    introEyebrow: 'Le simulateur',
    introTitle: 'Un simulateur de bourse qui ne triche pas avec le temps',
    introParagraphs: [
      'PastFolio est un jeu de bourse gratuit. Vous partez d’une date du passé avec un capital fictif, puis vous gérez un portefeuille réel, au sens où chaque cours affiché est le vrai cours de clôture de ce jour-là.',
      'La règle d’or : vous ne voyez jamais le lendemain. Chaque séance se clôt d’un clic et révèle les cours suivants. Impossible de tricher avec ce que l’on sait aujourd’hui : comme un vrai investisseur, vous décidez avec l’information du moment.',
      'De quoi s’entraîner sans risque : comprendre l’effet des frais, de la diversification, du change ou de la vente à découvert, et mesurer ses décisions au rendement, face aux autres joueurs.',
    ],
    faqEyebrow: 'Questions fréquentes',
    faqTitle: 'Avant de commencer',
    faqMore: 'Toutes les questions',
    magEyebrow: 'La Gazette',
    magTitle: 'Comprendre avant de jouer',
    magMore: 'Lire La Gazette',
    finalTitle: 'Montez sur le podium',
    finalText:
      'Chaque partie est classée au rendement, quelle que soit la devise. Des succès à débloquer, un classement entre agents de change, et pas un euro réel en jeu.',
    finalCta: 'Prendre ma place',
    landing: {
      bellLabel: 'Sonner la cloche',
      period: 'La course aux valeurs, de {start} à {end}',
      periodDetail: '{years} ans de séances réelles, {assets} valeurs, de New York à Tokyo.',
      boardTitle: 'Des séances à rejouer',
      howMore: 'Tout savoir sur le jeu',
      screenshotAlt: 'L’écran de jeu : valeur du portefeuille, date de la séance, cotes, courbe du CAC 40 et positions',
      chips: { free: 'Gratuit', noCard: 'Sans carte bancaire', fakeMoney: 'Argent fictif' },
      sessions: {
        'chine-2015': 'Lundi noir à Shanghai',
        'brexit-2016': 'Le lendemain du Brexit',
        'trump-2016': 'Trump élu président',
        'covid-2020': 'Pire séance du Covid',
        'svb-2023': 'Faillite de Silicon Valley Bank',
        'nvidia-2024': 'NVIDIA, 1re capitalisation mondiale',
      },
      crises: {
        eyebrow: 'D’autres crises à revivre',
        title: 'Choisissez votre tempête',
        intro: 'Une partie peut commencer la veille d’un krach célèbre. Seul ou en groupe, saurez-vous garder la tête froide ?',
        cta: 'Revivre cette crise',
        more: 'Voir les six scénarios du jeu',
        article: 'Les grands krachs de l’histoire, racontés par la Gazette',
        cards: {
          'chine-2015': { title: 'Le krach chinois', text: 'Août 2015 : le yuan est dévalué, Shanghai perd 8,5 % en une séance et entraîne le monde.' },
          'brexit-2016': { title: 'Le Brexit', text: 'Juin 2016 : le Royaume-Uni vote la sortie de l’Europe, la livre tombe au plus bas depuis 1985.' },
          'bitcoin-2017': { title: 'La bulle du bitcoin', text: 'Décembre 2017 : le bitcoin frôle les 20 000 $. Un an plus tard, il a perdu 80 %.' },
          'automne-2018': { title: 'L’automne noir', text: 'Septembre 2018 : le S&P 500 au sommet, puis près de 20 % de baisse jusqu’à Noël.' },
          'inflation-2022': { title: 'L’année de l’inflation', text: 'Janvier 2022 : les taux montent, actions et obligations chutent ensemble.' },
          'banques-2023': { title: 'La ruée sur les banques', text: 'Mars 2023 : Silicon Valley Bank s’effondre en deux jours, Credit Suisse est sauvé de justesse.' },
        },
      },
      group: {
        title: 'Affrontez vos amis, ou toute une classe',
        text: 'Même date de départ, même capital, mêmes cours : le meilleur portefeuille l’emporte.',
        points: [
          { title: 'Un code, et tout le monde est dans la course', text: 'Créez un groupe, partagez son code : chacun gère son propre portefeuille.' },
          { title: 'Une messagerie de groupe', text: 'Parlez stratégie, ou bluffez. Vous ne voyez jamais les autres au-delà de votre date.' },
          { title: 'Cinq façons de s’affronter', text: 'Sprint, course à l’objectif, marathon de crise, élimination ou duel.' },
        ],
        imageAlt: 'Lithographie en couleur de 1893 : trois sulkies au coude à coude sur un champ de courses',
        more: 'Les modes de jeu en détail',
      },
      credits:
        'Illustrations : magazine Puck (1901-1913) et Currier & Ives (1893), domaine public, Library of Congress via Wikimedia Commons.',
      crash: {
        badge: 'Exemple de scénario à revivre',
        eyebrow: 'Le krach du Covid · février 2020',
        lead: 'Faites défiler : le S&P 500 rejoue ses vraies séances, du 3 février au 31 août 2020. Dans le jeu, vous les vivez une par une, sans connaître la suite.',
        intro: 'Février 2020. La Bourse n’a jamais été aussi haute.',
        question: 'Vous auriez vendu ?',
        missed: 'Ceux qui ont vendu au plus bas ont manqué {gain} de rebond.',
        index: 'S&P 500',
        fromPeak: 'Depuis le sommet',
        peakLine: 'Sommet du 19 février',
        notes: {
          peak: 'Plus haut historique',
          halt: 'Cotation suspendue',
          plunge: 'Pire séance depuis 1987',
          trough: 'Le creux',
          record: 'Nouveau record',
        },
        conclusion:
          'Dans PastFolio, vous ne voyez jamais le lendemain. Vous décidez avec l’information du jour, comme ceux qui ont vécu ces séances.',
        cta: 'Revivre février 2020',
      },
      certificateEyebrow: 'Certificat d’admission',
      certificateTitle: 'Votre place à la corbeille vous attend',
      certificateText:
        'Une date du passé, un capital fictif, les vrais cours de clôture. Gratuit, sans carte bancaire, et pas un euro réel en jeu.',
      stamp: 'Admis',
    },
    login: 'Se connecter',
  },

  /** Section « En groupe » (accueil et page Le jeu) */
  groupsShowcase: {
    eyebrow: 'En groupe',
    title: 'Affrontez vos amis, ou toute une classe',
    text: 'Même scénario, même date de départ, même capital : chacun gère son portefeuille, le meilleur l’emporte. Créez un groupe, partagez son code, et parlez stratégie (ou bluffez) dans la messagerie du groupe.',
    visibility:
      'Des autres joueurs, vous ne voyez que trois chiffres : la valeur du portefeuille, le nombre d’ordres et de positions ouvertes. Jamais au-delà de votre propre date.',
    tempoTitle: 'Deux tempos',
    modesTitle: 'Cinq façons de s’affronter',
    cta: 'Organiser une partie de groupe',
  },

  about: {
    eyebrow: 'Le jeu',
    titleLine1: 'Tradez le passé,',
    titleLine2: 'séance par séance.',
    intro:
      'Choisissez une date de départ, recevez votre capital et construisez un portefeuille sur les cours réels. Puis avancez, une séance à la fois, sans jamais connaître le lendemain.',
    imageAlt: 'Lithographie en couleur de Currier & Ives (1874) : deux trains express quittent la gare',
    nav: { rules: 'Les règles', scenarios: 'Les scénarios', groups: 'En groupe', catalog: 'La cote', currencies: 'Les devises' },
    rulesEyebrow: 'Les règles',
    rulesTitle: 'Les quatre règles de la corbeille',
    rulesIntro: 'Quatre règles, et l’écran de jeu qui va avec.',
    scenariosEyebrow: 'Les scénarios',
    scenariosTitle: 'Six façons de jouer',
    scenariosIntro:
      'Chaque partie suit un scénario, choisi à l’ouverture. Le classement compare les joueurs scénario par scénario.',
    scenarioPeriod: 'Du {start} au {end}',
    ctaPrimary: 'Créer mon compte gratuit',
    ctaSecondary: 'J’ai déjà un compte',
    ctaNote: 'Gratuit · Sans carte bancaire · Argent fictif',
    scenariosCta: 'Choisir mon scénario et jouer',
    readEyebrow: 'La Gazette',
    readTitle: 'Pour aller plus loin',
    readIntro: 'Trois dossiers pour comprendre ce que le jeu vous fait vivre.',
    readMore: 'Tous les articles',
    finalSteps: [
      { title: 'Créez votre compte', text: 'Une adresse e-mail et un mot de passe : trente secondes.' },
      { title: 'Ouvrez une partie', text: 'Une date de départ, une devise, un scénario.' },
      { title: 'Sonnez la première séance', text: 'Passez vos ordres, puis avancez d’un clic.' },
    ],
    rules: [
      {
        title: 'Le temps ne va que dans un sens',
        text: 'Vous voyez les cours jusqu’au jour simulé, jamais au-delà. Chaque clic clôt la séance et révèle les cours de clôture de la suivante.',
      },
      {
        title: 'Les ordres passent à la clôture',
        text: 'Un ordre s’exécute au cours de clôture du jour en jeu, frais de courtage inclus. Week-ends et jours fériés sont sautés.',
      },
      {
        title: 'Vendre à découvert se paie',
        text: 'Le produit d’une vente à découvert est réservé au rachat, et {margin} de la dette est bloqué en garantie : avec 10 000 €, on peut shorter jusqu’à 20 000 €. La garantie suit le cours. Si la valeur nette tombe sous 30 % de la dette, le courtier rachète d’office à l’ouverture de la séance.',
      },
      {
        title: 'Le change compte aussi',
        text: 'Les titres restent cotés dans leur devise. Ils sont convertis dans votre devise de jeu au taux du jour, et votre portefeuille suit le change.',
      },
    ],
    catalogEyebrow: 'La cote',
    catalogTitle: '{total} valeurs, {families} familles',
    catalogText: 'Actions de New York à Shanghai, indices, matières premières, cryptos et paires de devises.',
    catalogPeriod: 'Cours de clôture du {start} au {end}.',
    currencyEyebrow: 'Devise de jeu',
    currencyTitle: 'Jouez en euros, en yens ou en francs suisses',
    currencyText:
      'Capital, coûts et gains sont tenus dans la devise choisie à l’ouverture. Le classement compare les rendements, pas les montants.',
    finalTitle: 'La cloche va sonner',
    finalText: 'Une date, une devise, un scénario : votre partie commence.',
    finalCta: 'Créer mon compte et jouer',
    credits:
      'Illustrations : Currier & Ives (1874), magazine Puck (1896-1908), Katsushika Hokusai (vers 1830), domaine public, via Wikimedia Commons.',
  },

  /** Politique de confidentialité (/privacy) */
  privacy: {
    eyebrow: 'Confidentialité',
    title: 'Vos données, en clair',
    updated: 'Mise à jour : 3 décembre 2026',
    intro:
      'PastFolio est un jeu gratuit, sans publicité. Nous ne collectons que ce qui sert au jeu, nous ne vendons rien et ne partageons rien à des fins commerciales.',
    sections: [
      {
        title: 'Ce que nous collectons',
        items: [
          'Votre compte : adresse email, pseudo, mot de passe (stocké chiffré par notre prestataire d’authentification, jamais lisible par nous).',
          'Votre profil, si vous choisissez de le remplir : avatar, devise personnelle, pays, expérience de la Bourse, devise de jeu et langue préférées.',
          'Votre jeu : parties, ordres, succès, parties de groupe et messages envoyés dans les groupes.',
          'Le strict nécessaire technique : cookies de session (rester connecté) et de langue, préférence de son enregistrée dans votre navigateur, adresse IP traitée un court instant pour limiter les abus.',
          'Une mesure d’audience anonyme, sans cookie : pages vues, page d’origine et type de navigateur, ainsi que les installations et ouvertures de l’application. Votre adresse IP n’est pas conservée.',
        ],
      },
      {
        title: 'Pourquoi',
        items: [
          'Faire fonctionner le jeu : sauvegarder vos parties, calculer le classement, animer les parties de groupe.',
          'Vous permettre de vous connecter et de récupérer votre mot de passe.',
          'Aucune publicité, aucun profilage, aucune revente.',
        ],
      },
      {
        title: 'Ce que voient les autres joueurs',
        items: [
          'Votre pseudo et votre avatar, au classement et dans vos parties de groupe.',
          'Votre devise personnelle et votre pays, si votre profil est public (réglable dans votre profil).',
          'Dans un groupe : vos messages, et trois chiffres de votre partie (valeur du portefeuille, nombre d’ordres et de positions ouvertes).',
          'Votre adresse email n’est jamais affichée.',
        ],
      },
      {
        title: 'Où sont vos données',
        items: [
          'Base de données et authentification : Supabase, hébergée dans l’Union européenne.',
          'Hébergement du site : Vercel.',
          'Mesure d’audience : Vercel Analytics et l’outil de suivi de Virgule Studio (base Google Firebase).',
          'Avatars : stockage de fichiers Supabase.',
        ],
      },
      {
        title: 'Combien de temps',
        items: [
          'Tant que votre compte existe.',
          'Quand vous supprimez votre compte, tout est effacé immédiatement et définitivement : profil, parties, ordres, succès, messages. Les groupes que vous organisiez passent à leur membre le plus ancien.',
        ],
      },
      {
        title: 'Vos droits',
        items: [
          'Consulter et corriger vos informations : depuis la page « Mon profil ».',
          'Supprimer votre compte : bouton « Supprimer mon compte » de la page « Mon profil ».',
          'Pour toute autre demande, écrivez à l’éditeur du jeu, Virgule Studio (virgule-studio.fr). Vous pouvez aussi saisir la CNIL (cnil.fr).',
        ],
      },
    ],
  },

  faq: {
    eyebrow: 'Questions fréquentes',
    title: 'Tout ce qu’il faut savoir avant d’ouvrir une partie',
    intro: 'Les réponses courtes d’abord, les détails ensuite.',
    /** Question insérée après « D’où viennent les cours ? », remplie avec la période ouverte */
    coverage: {
      q: 'Quelle période couvrent les cours ?',
      a: 'Du {start} au {end}, soit {years} ans de séances de bourse. Vous choisissez votre date de départ dans cette période, au plus tard le {lastStart}, pour garder au moins {sessions} séances à jouer.',
      updated: 'Dernière mise à jour des cours : {updated}.',
      unavailable: 'Plusieurs années de séances réelles. La période exacte s’affiche quand vous ouvrez une partie.',
    },
    items: [
      {
        q: 'Qu’est-ce que PastFolio ?',
        a: 'Un jeu de bourse gratuit dans le navigateur. Vous partez d’une date du passé avec un capital fictif et vous gérez un portefeuille sur les vrais cours de clôture, séance par séance, sans jamais connaître le lendemain.',
      },
      {
        q: 'Est-ce gratuit ? Faut-il mettre de l’argent réel ?',
        a: 'C’est gratuit et l’argent est fictif. Aucune carte bancaire n’est demandée, et aucun gain ni aucune perte n’ont de conséquence réelle. Il suffit d’un compte pour retrouver ses parties.',
      },
      {
        q: 'D’où viennent les cours ?',
        a: 'Ce sont les cours de clôture historiques réels de chaque valeur, issus de données de marché publiques. Ils sont ajustés des divisions d’actions : quand une société divise son action par dix, les cours passés le sont aussi, pour que les variations restent comparables.',
      },
      {
        q: 'Pourquoi rejouer le passé plutôt que le marché en direct ?',
        a: 'Parce qu’on avance à son rythme : une séance par clic, au lieu d’attendre le lendemain. On peut aussi s’entraîner sur des périodes très différentes. Et comme le jeu ne montre jamais le jour suivant, on décide dans les mêmes conditions qu’un investisseur de l’époque.',
      },
      {
        q: 'Comment sait-on ce qui se passe dans le monde pendant la partie ?',
        a: 'Par « Les Nouvelles du monde », le journal de la partie. À chaque séance, il publie les vraies nouvelles du jour (banques centrales, crises, élections, résultats d’entreprises…), telles qu’elles sont parues à l’époque. Il ne dévoile jamais la suite : comme un investisseur de l’époque, vous lisez la nouvelle et vous décidez. Les jours de grande nouvelle, une édition spéciale s’ouvre d’elle-même.',
      },
      {
        q: 'Comment se déroule une partie ?',
        a: 'Vous choisissez un scénario, une date de départ et une devise de jeu, puis vous recevez votre capital. Vous passez des ordres d’achat, de vente ou de vente à découvert, exécutés au cours de clôture du jour. Quand vous êtes prêt, vous clôturez la séance : les cours du jour de bourse suivant tombent et votre portefeuille est réévalué. Après 20 séances, vous pouvez prendre votre retraite : vos positions sont soldées et votre résultat est figé.',
      },
      {
        q: 'Quels actifs peut-on acheter ?',
        a: 'Des actions de grandes places (New York, Paris, Londres, Francfort, Tokyo, Shanghai…), des indices boursiers, des matières premières, des cryptomonnaies et des paires de devises. La page « Le jeu » détaille le catalogue complet.',
      },
      {
        q: 'Qu’est-ce que la vente à découvert ?',
        a: 'Vendre un titre que l’on ne possède pas, en pariant sur sa baisse, puis le racheter plus tard. Si le cours baisse, on gagne la différence ; s’il monte, on perd, sans limite théorique. Dans le jeu, le produit de la vente reste bloqué en garantie et votre valeur nette doit couvrir la moitié des positions à découvert.',
      },
      {
        q: 'Quelle devise de jeu choisir ?',
        a: 'Celle qui vous parle : euro, dollar américain, livre sterling, franc suisse, yen, dollar canadien ou dollar australien. Les titres restent cotés dans leur devise et sont convertis au taux de change du jour. Le classement compare les rendements en pourcentage, donc aucune devise n’avantage.',
      },
      {
        q: 'Comment fonctionne le classement ?',
        a: 'Chaque scénario a son classement. Y figure la meilleure partie terminée de chaque joueur, classée au rendement : la progression en pourcentage de la valeur du portefeuille entre l’ouverture et la retraite. Les parties abandonnées ou de moins de 20 séances n’y figurent pas. Les parties de groupe ont leur propre classement, au sein du groupe.',
      },
      {
        q: 'Peut-on jouer à plusieurs, entre amis ou en classe ?',
        a: 'Oui. Créez une partie de groupe depuis votre tableau de bord et partagez son code : tous les joueurs partent de la même date, avec le même scénario, le même capital et la même devise. Cinq modes sont proposés : le sprint (meilleur rendement après un nombre de séances), la course (premier à atteindre un objectif), le marathon de crise (départ juste avant un krach), l’élimination et le duel. Une messagerie permet d’échanger pendant la partie.',
      },
      {
        q: 'Tempo libre ou synchronisé : que choisir ?',
        a: 'En tempo libre, chacun avance à son rythme ; des autres, vous ne voyez que la valeur du portefeuille, le nombre d’ordres et de positions ouvertes, jamais au-delà de votre propre date. En tempo synchronisé, tout le monde avance ensemble : la séance suivante sonne quand chacun s’est déclaré prêt, ou après un délai de secours. C’est le bon choix pour jouer en même temps, par exemple en classe.',
      },
      {
        q: 'Est-ce que le jeu apprend vraiment à investir ?',
        a: 'Il apprend les mécanismes : passer un ordre, payer des frais, diversifier, subir le change, gérer une position à découvert, tenir ses décisions dans la durée. Il ne remplace pas une formation, et les performances passées ne préjugent pas des performances futures. C’est un terrain d’entraînement, sans risque.',
      },
      {
        q: 'Peut-on jouer sur mobile ?',
        a: 'Oui. PastFolio fonctionne dans le navigateur, sur ordinateur, tablette et téléphone, sans application à installer.',
      },
      {
        q: 'Peut-on jouer en anglais ?',
        a: 'Oui. Le sélecteur FR · EN, en haut de chaque page, change la langue à tout moment, y compris en pleine partie. La devise de jeu, elle, ne change pas.',
      },
    ],
    ctaTitle: 'Une question de plus ? Le mieux est d’essayer.',
    ctaButton: 'Ouvrir une partie',
  },

  mag: {
    name: 'La Gazette',
    eyebrow: 'La Gazette de PastFolio',
    title: 'Comprendre la bourse avant de s’y risquer',
    intro:
      'Des articles pour débutants curieux : les notions qui comptent, expliquées simplement, puis mises à l’épreuve dans le jeu.',
    readingTime: '{minutes} min de lecture',
    publishedOn: 'Publié le {date}',
    updatedOn: 'Mis à jour le {date}',
    by: 'Par la rédaction de PastFolio',
    read: 'Lire l’article',
    readFiche: 'Lire la fiche',
    summary: 'L’essentiel',
    dossiersTitle: 'Les dossiers',
    dossiersIntro: 'Pour comprendre en profondeur : l’histoire, les mécanismes, les chiffres.',
    fichesTitle: 'Les fiches',
    fichesIntro: 'Une notion, trois minutes. Les bases à connaître avant de passer son premier ordre.',
    ficheLabel: 'Fiche',
    toc: 'Sommaire',
    related: 'À lire aussi',
    breadcrumbLabel: 'Fil d’Ariane',
    breadcrumbHome: 'Accueil',
    otherLanguage: 'Read in English',
    disclaimer: 'Contenu pédagogique, sans conseil en investissement.',
    ctaInlineLabel: 'À l’épreuve du jeu',
    ctaInlineButton: 'Essayer sans risque',
    ctaFinalTitle: 'Passez de la théorie à la séance',
    ctaFinalText:
      'Ouvrez une partie gratuite, choisissez une date du passé et testez ces notions sur les cours réels, sans argent en jeu.',
    ctaFinalButton: 'Ouvrir une partie',
    ctaFinalNote: 'Gratuit · Argent fictif · Cours historiques réels',
  },

  notFoundTitle: 'Page introuvable',
};
