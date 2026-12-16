// Chiffres du dossier SAE 303, pages « Data » du Canva. Les couleurs servent
// à choisir une fiche. Les valeurs ne sont pas les proportions d'un même total.
// Chaque fiche peut avoir plusieurs affiches du dossier assets/img/affiche/<métier>.
// Pour activer une affiche, vérifie le nom dans file, sélectionne les 3 lignes
// du bloc posters commenté, puis fais Ctrl + K suivi de Ctrl + U dans VS Code.
// Pour une solution, fais la même chose avec les 2 lignes image et alt avant action.
const jobs = {
  agriculture: {
    name: 'Agriculteur', field: 'Agriculture', sector: 'de l’agriculture',
    icon: 'Icone-plante', axis: 'right', tool: 'Ouvrir le carnet de terrain',
    intro: 'Du carburant du tracteur à l’eau des cultures, découvrez ce que mobilise une exploitation.',
    sources: [
      { label: 'SDES · Énergie de l’agriculture et de la pêche',
        url: 'https://www.statistiques.developpement-durable.gouv.fr/edition-numerique/chiffres-cles-energie/7-consommation-finale-denergie-par-secteur' },
      { label: 'Insee · Prélèvements d’eau et irrigation',
        url: 'https://www.insee.fr/fr/statistiques/7728881' },
      { label: 'ADEME · Énergie des engrais et des aliments du bétail',
        url: 'https://www.ademe.fr/wp-content/uploads/2024/12/ADEME_Le-mag_n124-Web.pdf#page=15' },
      { label: 'SDES · Pesticides dans les eaux de surface',
        url: 'https://www.statistiques.developpement-durable.gouv.fr/la-pollution-des-eaux-superficielles-et-souterraines-en-france-synthese-des-connaissances-en-2022' },
      { label: 'SDES · Haies et milieux agricoles',
        url: 'https://www.statistiques.developpement-durable.gouv.fr/milieux-agricoles-et-enjeux-environnementaux-en-france-etat-des-connaissances-en-2025' },
      { label: 'AILE · Consommation des tracteurs',
        url: 'https://aile.asso.fr/energie-et-territoire/diagnostiquer/economie-de-carburant/' },
      { label: 'ARVALIS · Pilotage de l’irrigation',
        url: 'https://www.arvalis.fr/outils-et-services/outils-et-fiches/irrinov' },
      { label: 'ARVALIS · Ajustement des apports d’azote',
        url: 'https://www.arvalis.fr/infos-techniques/ajuster-la-dose-dengrais-azote-la-parcelle' },
      { label: 'OFB · Bandes enherbées et zones tampons',
        url: 'https://ofb.gouv.fr/conception-et-implantation-une-zone-tampon' },
      { label: 'Ministère de l’Agriculture · Pacte en faveur de la haie',
        url: 'https://info.agriculture.gouv.fr/boagri/instruction-2024-130' }
    ],
    topics: [
      {
        title: 'Carburant et énergie directe', figure: '56,4 TWh',
        keyword: 'Carburant',
        posters: [
          { file: 'Carburant et énergie directe.png', alt: 'Agriculture et pêche : 56,4 TWh d’énergie finale, dont 73 % de produits pétroliers.' }
        ],
        text: 'C’est l’énergie finale consommée en France par l’agriculture et la pêche en 2025. Les produits pétroliers en représentent 73 %. Le gazole non routier alimente notamment les tracteurs.',
        // image: 'assets/img/affiche/agriculture/solution-tracteurs.png',
        // alt: 'Un relevé compare les litres de carburant consommés par hectare pour chaque opération.',
        action: 'Suivre la consommation des tracteurs',
        advice: 'Relevez les litres de carburant consommés par hectare et par opération. Avec les conducteurs, repérez les passages qui peuvent être regroupés et planifiez l’entretien des engins.'
      },
      {
        title: 'Eau et irrigation', figure: '3 milliards de m³',
        keyword: 'irrigation',
        // posters: [
        //   { file: "Eau et irrigation.png", alt: 'Entre 2010 et 2020, plus de 90 % de l’eau prélevée pour l’agriculture en France métropolitaine servait à l’irrigation.' }
        // ],
        text: 'C’est le volume moyen d’eau douce prélevé chaque année pour les usages agricoles en France métropolitaine entre 2010 et 2020. Plus de 90 % de ces prélèvements servaient à l’irrigation.',
        // image: 'assets/img/affiche/agriculture/solution-eau.png',
        // alt: 'Une sonde mesure l’humidité du sol avant l’arrosage.',
        action: 'Ajuster l’irrigation à chaque parcelle',
        advice: 'Équipez une parcelle pilote de sondes d’humidité. Avant chaque arrosage, comparez les relevés aux besoins de la culture et aux pluies prévues. Suivez les mètres cubes utilisés.'
      },
      {
        title: 'Engrais et aliments du bétail', figure: '50 à 60 %',
        keyword: 'Engrais',
        // posters: [
        //   { file: "Engrais et aliments du bétail.png", alt: 'En 2019, l’énergie indirecte, notamment celle liée aux engrais et aux aliments du bétail, représentait 50 à 60 % de l’énergie des exploitations.' }
        // ],
        text: 'En 2019, l’énergie indirecte représentait cette part de l’énergie totale des exploitations. Elle comprend la fabrication et le transport des engrais, des aliments du bétail et des produits phytosanitaires.',
        // image: 'assets/img/affiche/agriculture/solution-achats.png',
        // alt: 'Les commandes d’engrais et d’aliments sont ajustées aux besoins des cultures et du troupeau.',
        action: 'Examiner les achats de l’exploitation',
        advice: 'Faites le point sur les commandes d’engrais et d’aliments avec votre équipe. Ajustez les apports aux analyses des sols et les rations aux besoins du troupeau, avec votre conseiller agricole.'
      },
      {
        title: 'Des pesticides dans les rivières', figure: 'Près de 1 sur 2',
        keyword: 'pesticides',
        // posters: [
        //   { file: "Des pesticides dans les rivières.png", alt: 'Entre 2018 et 2020, près d’une station de suivi sur deux en France a relevé un mélange de pesticides à risque pour la vie aquatique.' }
        // ],
        text: 'Entre 2018 et 2020, dans près d’une station de suivi sur deux en France, le mélange de pesticides mesuré présentait un risque pour les organismes aquatiques.',
        // image: 'assets/img/affiche/agriculture/solution-cours-eau.png',
        // alt: 'Une bande enherbée sépare la parcelle cultivée du cours d’eau.',
        action: 'Protéger les cours d’eau',
        advice: 'Repérez les parcelles qui bordent un cours d’eau. Prévoyez des bandes enherbées et étudiez avec votre conseiller les alternatives au traitement systématique.'
      },
      {
        title: 'Les haies qui disparaissent', figure: 'Environ 70 %',
        keyword: 'haies',
        // posters: [
        //   { file: "Les haies qui disparaissent.png", alt: 'Depuis 1950, la longueur totale des haies en France a diminué d’environ 70 %.' }
        // ],
        text: 'Depuis 1950, la France a perdu environ 70 % de la longueur de ses haies. Elles offrent un abri aux oiseaux, aux insectes et aux petits mammifères et relient leurs habitats.',
        // image: 'assets/img/affiche/agriculture/solution-haies.png',
        // alt: 'De nouvelles plantations relient les haies existantes entre les parcelles.',
        action: 'Reconnecter les haies',
        advice: 'Cartographiez les haies de l’exploitation et les espaces qui les séparent. Programmez avec une association locale la plantation d’essences adaptées et prévoyez un budget pour leur entretien.'
      }
    ]
  },
  bureau: {
    name: 'Bureautique', field: 'Bureau', sector: 'de la bureautique',
    icon: 'icon-ecran', axis: 'down', tool: 'Tourner la feuille du tableau',
    intro: 'De l’ordinateur aux déplacements de l’équipe, explorez les effets du travail de bureau.',
    sources: [
      { label: 'ADEME · Écoresponsable au bureau',
        url: 'https://www.ecologie.gouv.fr/sites/default/files/documents/ecoresponsable_au_bureau-2.pdf' },
      { label: 'Insee · Trajets domicile-travail en voiture',
        url: 'https://www.insee.fr/fr/statistiques/5013868' },
      { label: 'ADEME · En route vers la sobriété numérique',
        url: 'https://lafibre.info/images/environnement/202205_ademe_sobriete_numerique.pdf#page=3' },
      { label: 'QQF · Le bureau des bonnes habitudes',
        url: 'https://www.qqf.fr/infographie/le-bureau-des-bonnes-habitudes-une-journee-pour-tout-changer/' },
      { label: 'ADEME · Télétravail, mobilité et modes de vie',
        url: 'https://www.ademe.fr/wp-content/uploads/2024/12/synthese_teletravail_modesdevie_final.pdf#page=11' },
      { label: 'ADEME · Durée de vie des équipements',
        url: 'https://www.ademe.fr/presse/communique-national/allonger-la-duree-dusage-des-objets-un-gain-pour-la-planete-et-pour-le-porte-monnaie/' },
      { label: 'ADEME · Limiter les impacts du numérique au bureau',
        url: 'https://agirpourlatransition.ademe.fr/particuliers/agir-bureau/agir-entreprise/limiter-impact-numerique-bureau' },
      { label: 'ADEME · Plan de mobilité employeur',
        url: 'https://employeursprocovoiturage.ademe.fr/centre-de-ressources-mobilite-durable-employeur/mettre-en-place-un-plan-de-mobilite-employeur/' },
      { label: 'ADEME · Organisation du travail et mobilité',
        url: 'https://employeursprocovoiturage.ademe.fr/centre-de-ressources-mobilite-durable-employeur/jai-un-projet-rh-ou-dorganisation-du-travail/' }
    ],
    topics: [
      {
        title: 'Production et matières premières', figure: '588 kg',
        keyword: 'matières premières',
        posters: [
          { file: 'Production et matières premières.png', alt: 'Une balance illustre les 588 kg de matières premières nécessaires à la fabrication d’un ordinateur de 2 kg.' }
        ],
        text: 'C’est la masse de matières premières mobilisées pour fabriquer un ordinateur de seulement 2 kg.',
        // image: 'assets/img/affiche/bureau/solution-materiel.png',
        // alt: 'Un ordinateur est réparé pour prolonger sa durée de vie.',
        action: 'Prolonger la vie du matériel',
        advice: 'Avant chaque achat, vérifiez si un poste peut être réparé, amélioré ou réaffecté. Ajoutez la disponibilité des pièces et la durée de garantie aux critères de votre prochain marché.'
      },
      {
        title: 'Les dangers de l’informatique', figure: '21 %',
        keyword: 'dangers',
         posters: [
          { file: "Les dangers de l'informatique.png", alt: 'L’informatique représente en moyenne 21 % de la consommation électrique d’une entreprise de bureau.' }
         ],
        text: 'En moyenne, l’informatique représente 21 % de l’électricité consommée dans une entreprise de bureau.',
        // image: 'assets/img/affiche/bureau/solution-extinction.png',
        // alt: 'Les écrans se mettent en veille et les postes inutilisés sont éteints le soir.',
        action: 'Éteindre les postes inutilisés',
        advice: 'Avec le service informatique, configurez la mise en veille des écrans et identifiez les équipements qui peuvent être éteints le soir. Comparez les consommations nocturnes avant et après ce réglage.'
      },
      {
        title: 'Transport et mobilité', figure: '60,3 %',
        keyword: 'Transport',
        // posters: [
        //   { file: "Transport et mobilité.png", alt: 'En 2017, 60,3 % des personnes travaillant à 5 km de chez elles déclaraient aller au travail en voiture chaque jour.' }
        // ],
        text: 'En 2017, 60,3 % des personnes en emploi travaillant à 5 km de leur domicile déclaraient utiliser chaque jour la voiture pour se rendre au travail.',
        // image: 'assets/img/affiche/bureau/solution-covoiturage.png',
        // alt: 'Des collègues aux horaires compatibles partagent leur trajet en voiture.',
        action: 'Faciliter les trajets partagés',
        advice: 'Demandez à vos équipes quels trajets et horaires sont compatibles. Organisez une mise en relation volontaire pour le covoiturage et prévoyez un espace sécurisé pour les vélos.'
      },
      {
        title: 'E-mails et numérique', figure: '10 à 12 milliards',
        keyword: 'E-mails',
        posters: [
          { file: 'E-Mails et numérique.png', alt: 'Les 10 à 12 milliards de mails envoyés par heure dans le monde représentent environ 48 000 tonnes de CO₂.' }
        ],
        text: 'C’est le nombre estimé d’e-mails envoyés chaque heure dans le monde, pour une empreinte évaluée à 48 000 tonnes de CO₂ par heure.',
        // image: 'assets/img/affiche/bureau/solution-emails.png',
        // alt: 'Un lien partagé permet à toute l’équipe de consulter le même document.',
        action: 'Alléger les envois collectifs',
        advice: 'Revoyez les listes de diffusion avec chaque équipe. Pour un document de travail, partagez un lien à accès contrôlé afin que les destinataires puissent consulter une seule version à jour.'
      },
      {
        title: 'Télétravail et trajets', figure: '−39 %',
        keyword: 'Télétravail',
        // posters: [
        //   { file: "Télétravail et trajets.png", alt: 'En 2020, la distance moyenne par déplacement passait de 9 à 5,5 km les jours de télétravail, soit une baisse de 39 %.' }
        // ],
        text: 'En 2020, la distance moyenne par déplacement passait de 9 à 5,5 km un jour télétravaillé. Le nombre moyen de déplacements quotidiens passait de 6 à 1,85, soit une baisse de 69 %.',
        // image: 'assets/img/affiche/bureau/solution-teletravail.png',
        // alt: 'Un calendrier regroupe les réunions sur les jours de présence commune au bureau.',
        action: 'Coordonner les jours de présence',
        advice: 'Regroupez les réunions en présentiel sur des journées communes. Vérifiez avec les salariés si cette organisation leur évite réellement des déplacements et ajustez le calendrier en conséquence.'
      }
    ]
  },
  btp: {
    name: 'Bâtiment', field: 'BTP', sector: 'du bâtiment',
    icon: 'icon-briques', axis: 'left', tool: 'Dérouler le plan de terrain',
    intro: 'Du choix des matériaux à l’usage du bâtiment, mesurez ce que vos chantiers laissent derrière eux.',
    sources: [
      { label: 'ADEME · Déchets du bâtiment',
        url: 'https://filieres-rep.ademe.fr/sites/default/files/2025-02/Plan%20DROM-COM%20PMCB.pdf#page=7' },
      { label: 'ADEME · Matériaux et réemploi en 2024',
        url: 'https://librairie.ademe.fr/economie-circulaire-et-dechets/8909-10722-produits-et-materiaux-de-construction-du-batiment-donnees-2024-9791029725883.html' },
      { label: 'Batizoom · Consommation énergétique des bâtiments',
        url: 'https://batizoom.ademe.fr/indicateurs/consommation-en-energie-finale-liee-a-lexploitation-des-batiments-tertiaires-et-residentiels' },
      { label: 'Perf in Mind 2 · Bilan carbone des rénovations',
        url: 'https://www.effinergie.org/web/images/attach/base_doc/3681/Lot%204-%20Perf%20in%20Mind%202%20ACV%20ACG.pdf#page=102' },
      { label: 'OFB · Eaux de lavage et laitances de béton',
        url: 'https://ofb.gouv.fr/doc/bonnes-pratiques-environnementales-protection-des-milieux-aquatiques-en-phase-chantier' },
      { label: 'SDES · Logement et imperméabilisation des sols',
        url: 'https://www.statistiques.developpement-durable.gouv.fr/le-secteur-du-logement-et-de-la-construction-et-lenvironnement-en-france-etat-des-connaissances-en' },
      { label: 'Ministère de la Transition écologique · Tri des déchets',
        url: 'https://www.ecologie.gouv.fr/politiques-publiques/tri-dechets' },
      { label: 'ADEME · Suivi des performances après rénovation',
        url: 'https://data.ademe.fr/datasets/pim2' },
      { label: 'Ministère de la Transition écologique · Diagnostic PEMD',
        url: 'https://www.ecologie.gouv.fr/politiques-publiques/diagnostic-produits-equipements-materiaux-dechets-pemd' },
      { label: 'OFB · Lutte contre l’artificialisation des sols',
        url: 'https://ofb.gouv.fr/lutter-contre-artificialisation-des-sols' }
    ],
    topics: [
      {
        title: 'Déchets et énergie du chantier', figure: '42 millions de tonnes',
        keyword: 'Déchets',
        posters: [
          { file: 'Déchets et énergie du chantier.png', alt: 'Le bâtiment produit 42 millions de tonnes de déchets par an.' }
        ],
        text: 'C’est la quantité de déchets produite chaque année par le bâtiment. En 2024, les éco-organismes en ont pris en charge 10,7 millions de tonnes. 29 000 tonnes ont été réemployées.',
        // image: 'assets/img/affiche/btp/solution-tri.png',
        // alt: 'Des bennes identifiées permettent de trier les déchets dès le début du chantier.',
        action: 'Préparer le tri avant le chantier',
        advice: 'Dès la préparation du chantier, attribuez un emplacement à chaque flux de déchets et désignez une personne pour suivre les enlèvements. Relevez aussi les consommations des engins.'
      },
      {
        title: 'Énergie après les travaux', figure: '45 %',
        keyword: 'Énergie',
        posters: [
          { file: 'Énergie après les travaux.png', label: 'Énergie', alt: 'En 2025, les bâtiments représentent 45 % de l’énergie finale consommée en France.' },
          { file: 'Rénovations.png', label: 'Rénovations', alt: 'Pour 74 % des rénovations de maisons individuelles étudiées, les émissions évitées compensent celles des travaux en moins de cinq ans.' }
        ],
        text: 'En 2025, l’usage des bâtiments représente 45 % de l’énergie finale consommée en France, soit 690 TWh. Dans 74 % des rénovations de maisons étudiées, les émissions évitées compensent celles des travaux en moins de cinq ans.',
        // image: 'assets/img/affiche/btp/solution-suivi.png',
        // alt: 'Après la première saison de chauffe, la consommation du bâtiment est comparée aux objectifs.',
        action: 'Suivre le bâtiment après livraison',
        advice: 'À la remise des clés, montrez aux occupants comment régler chauffage et ventilation. Prévoyez un bilan après la première saison de chauffe pour comparer les consommations aux objectifs.'
      },
      {
        title: 'Matériaux et réemploi', figure: '180 millions de tonnes',
        keyword: 'Matériaux',
        posters: [
          { file: 'Matériaux et réemploi.png', alt: 'En France, 180 millions de tonnes de produits et matériaux du bâtiment ont été mis sur le marché en 2024.' }
        ],
        text: 'En France, environ 180 millions de tonnes de produits et matériaux du bâtiment ont été mis sur le marché en 2024.',
        // image: 'assets/img/affiche/btp/solution-reemploi.png',
        // alt: 'Les matériaux réutilisables sont inventoriés et stockés avant toute nouvelle commande.',
        action: 'Inventorier avant de commander',
        advice: 'Avant la dépose, identifiez les éléments réutilisables avec la maîtrise d’œuvre. Réservez une zone de stockage et vérifiez les possibilités de réemploi sur place avant de commander du neuf.'
      },
      {
        title: 'L’eau et le béton frais', figure: 'pH ≈ 12',
        keyword: 'béton frais',
        // posters: [
        //   { file: "L’eau et le béton frais.png", alt: 'Deux jours après le bétonnage, le pH mesuré dans l’eau au contact de la paroi atteignait environ 12.' }
        // ],
        text: 'Deux jours après le bétonnage, l’eau au contact d’une paroi en béton atteignait un pH d’environ 12 dans la mesure rapportée. Un rejet aussi basique peut nuire à la faune aquatique.',
        // image: 'assets/img/affiche/btp/solution-lavage.png',
        // alt: 'Une zone de lavage dédiée permet de recueillir les eaux chargées en résidus de béton.',
        action: 'Isoler les eaux de lavage',
        advice: 'Prévoyez une zone dédiée au lavage des outils et à la collecte des eaux de béton. Définissez avec votre prestataire la filière de traitement avant le début des travaux.'
      },
      {
        title: 'Des sols recouverts d’aménagements', figure: '35 %',
        keyword: 'sols',
        // posters: [
        //   { file: "Des sols recouverts d’aménagements.png", alt: 'En 2023, les aménagements résidentiels représentaient 35 % des sols imperméabilisés en France.' }
        // ],
        text: 'En 2023, les aménagements résidentiels représentaient 35 % des sols imperméabilisés en France. Un sol recouvert laisse moins de place à la végétation et absorbe moins d’eau de pluie.',
        // image: 'assets/img/affiche/btp/solution-sols.png',
        // alt: 'Des espaces en pleine terre et des revêtements perméables laissent la pluie pénétrer dans le sol.',
        action: 'Préserver les surfaces perméables',
        advice: 'Dès l’esquisse, chiffrez les surfaces de pleine terre. Étudiez avec l’équipe de conception où réduire les surfaces revêtues et où un sol perméable convient aux usages prévus.'
      }
    ]
  }
};
