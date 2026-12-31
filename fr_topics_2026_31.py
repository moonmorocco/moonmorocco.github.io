# -*- coding: utf-8 -*-
"""Le cinquième sujet des cinq comités qui n'en avaient que quatre.

Les quatre autres comités en ont cinq ou plus, et l'académie disait donc quatre
sujets à un délégué de ces cinq-là. Chaque sujet est tiré d'une source qui a
bougé en 2025 ou 2026, et chaque lien a été ouvert avant d'être publié.

L'ordre compte : chaque entrée s'ajoute après les sujets existants du comité,
donc en position 05. Aucun de ces cinq comités n'a de note de position dans
PAPER_TOPICS, sinon la note passerait après et changerait la numérotation.
"""

EXTRA_TOPICS = {
    'comite-cdh.html': [{
        'num': '05',
        'title': 'La peine de mort',
        'desc': ('L’Assemblée générale a adopté sa résolution sur le moratoire, A/RES/79/179, le 17 décembre 2024, '
                 'par 130 voix contre 32 et 22 abstentions. Elle demande aux États qui exécutent encore d’instituer un '
                 'moratoire et de restreindre les infractions passibles de la peine capitale. Le Conseil des droits de '
                 'l’homme n’a pas de mandat propre sur la peine de mort : le sujet lui arrive par l’examen périodique '
                 'universel, les organes de traité et le Rapporteur spécial sur les exécutions extrajudiciaires, '
                 'sommaires ou arbitraires.'),
        'angles': [
            'Une résolution de l’Assemblée générale n’est pas contraignante : ce qu’un texte du Conseil peut ajouter qu’un vote à New York ne peut pas',
            'Les garanties qui rendent une condamnation à mort licite : procès équitable, défense, appel, et le délai entre la sentence et l’exécution',
            'Peines obligatoires et condamnés mineurs au moment des faits : les affaires sur lesquelles les organes de traité reviennent',
            'Abolition en droit et abolition en pratique : ce qu’un moratoire engage, et ce qu’il laisse ouvert',
        ],
        'src': {
            'websites': [
                ['website', 'Bibliothèque numérique de l’ONU, A/RES/79/179, 17 décembre 2024', 'https://digitallibrary.un.org/record/4071803'],
                ['website', 'HCDH, la peine de mort', 'https://www.ohchr.org/en/topic/death-penalty'],
                ['website', 'CSMUN 2026, ordre du jour (la conférence qui porte ce sujet)', 'https://mun.campion.edu.gr/agenda-2026/'],
            ],
        },
    }],
    'comite-onu-femmes.html': [{
        'num': '05',
        'title': 'Les femmes au pouvoir et la participation politique',
        'desc': ('Les femmes occupaient 27,2 pour cent des sièges des parlements nationaux en 2025, contre 11,3 pour cent '
                 'en 1995, selon la rétrospective de trente ans de l’UIP sur les engagements de Pékin. La revue 2025 de '
                 'l’UIP décrit la même stagnation pour une deuxième décennie. Les quotas et les sièges réservés '
                 'expliquent l’essentiel des pays qui ont avancé vite ; les partis qui investissent des femmes dans des '
                 'sièges gagnables expliquent le reste.'),
        'angles': [
            'Quotas, sièges réservés et règles des partis : quelle formule fait monter le nombre, et laquelle remplit un banc',
            'La sélection avant le scrutin : pourquoi le vivier se resserre à l’intérieur des partis',
            'Le mandat local comme voie vers le mandat national, et ce que les données en disent',
            'Violences et harcèlement contre les femmes en politique : ce qu’un comité peut exiger d’un État',
        ],
        'src': {
            'websites': [
                ['website', 'UIP, Femmes au parlement 1995-2025', 'https://www.ipu.org/resources/publications/reports/2025-03/women-in-parliament-1995-2025'],
                ['website', 'ONU Femmes et UIP, Femmes en politique : 2025', 'https://www.unwomen.org/en/digital-library/publications/2025/03/women-in-politics-map-2025'],
                ['website', 'mymun, sujets MUN 2026-27 (comptage de l’agrégateur)', 'https://mymun.com/committees/topics'],
            ],
        },
    }],
    'comite-ue.html': [{
        'num': '05',
        'title': 'L’objectif climatique 2040 et son coût pour l’industrie',
        'desc': ('L’Union a inscrit son objectif 2040 dans le droit le 11 mars 2026 : une réduction nette de 90 pour cent '
                 'des émissions de gaz à effet de serre par rapport à 1990, par le règlement (UE) 2026/667, qui modifie '
                 'la loi européenne sur le climat et s’applique depuis le 7 avril 2026. Le Parlement européen l’a adopté '
                 'par 413 voix contre 226 et 12 abstentions. Ce que le texte laisse ouvert, c’est qui paie : l’industrie, '
                 'les ménages, ou les crédits internationaux qu’un État membre peut utiliser à partir de 2036.'),
        'angles': [
            'Qui porte le coût : l’industrie, les ménages ou le budget public',
            'Les crédits internationaux à partir de 2036 : quelle part de l’objectif peut s’acheter au lieu de se réduire',
            'L’objectif 2030 face à celui de 2040 : ce que la trajectoire dit de la dernière décennie',
            'Compétitivité et fuite de carbone : un ajustement aux frontières contre une course aux subventions',
        ],
        'src': {
            'websites': [
                ['website', 'Règlement (UE) 2021/1119 consolidé, avec l’objectif 2040', 'https://eur-lex.europa.eu/eli/reg/2021/1119'],
                ['website', 'Proposition de la Commission COM(2025) 524, 2 juillet 2025', 'https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=celex%3A52025PC0524'],
            ],
            'statements': [
                ['statement', 'Règlement (UE) 2026/667 du 11 mars 2026 (Journal officiel)', 'https://eur-lex.europa.eu/legal-content/EN/TXT/PDF/?uri=OJ%3AL_202600667'],
            ],
        },
    }],
    'comite-unesco.html': [{
        'num': '05',
        'title': 'La sécurité des journalistes et l’impunité qui suit',
        'desc': ('La Directrice générale de l’UNESCO a condamné le meurtre de 189 journalistes et professionnels des médias '
                 'en 2024 et 2025, soit 20 pour cent de plus que lors des deux années précédentes et le chiffre le plus '
                 'élevé depuis 2014-2015. Six meurtres sur sept sont restés impunis : le taux d’impunité est monté à '
                 '86 pour cent, contre 85 pour cent lors du précédent biennium. Les conflits armés en sont le premier '
                 'facteur, et l’Observatoire des journalistes tués enregistre chaque cas depuis 1993.'),
        'angles': [
            'L’impunité comme mécanisme : pourquoi les poursuites comptent plus que le nombre de meurtres',
            'Couvrir une guerre : équipement de protection, accréditation, et la frontière entre combattant et journaliste',
            'Sécurité numérique : le harcèlement en ligne qui précède la violence physique, et ce qu’un État doit',
            'Les instruments déjà écrits : le Plan d’action des Nations unies sur la sécurité des journalistes, et la cible 16.10 des objectifs de développement durable',
        ],
        'src': {
            'websites': [
                ['website', 'UNESCO, six meurtres de journalistes sur sept restent impunis', 'https://www.unesco.org/en/articles/six-out-seven-journalists-killings-are-not-brought-justice-reversing-progress-fight-against-impunity'],
                ['website', 'UNESCO, Observatoire des journalistes tués', 'https://www.unesco.org/en/safety-journalists/observatory'],
            ],
            'statements': [
                ['statement', 'ONU Info, novembre 2026 : six meurtres de journalistes sur sept impunis', 'https://news.un.org/en/story/2026/11/1168719'],
            ],
        },
    }],
    'comite-pnue.html': [{
        'num': '05',
        'title': 'L’exploitation minière des grands fonds marins et le code minier',
        'desc': ('L’Autorité internationale des fonds marins négocie depuis plus de dix ans le règlement qui autoriserait '
                 'l’exploitation commerciale des grands fonds. Son Conseil a achevé la deuxième lecture du projet de '
                 'règlement d’exploitation lors de sa trentième session, en juillet 2025, sans l’adopter. Trente-six '
                 'États demandent aujourd’hui un moratoire, une pause de précaution ou une interdiction pure et simple. '
                 'L’argument scientifique porte sur le panache sédimentaire : ce qu’il fait à une communauté du fond que '
                 'personne n’a encore inventoriée.'),
        'angles': [
            'La règle des deux ans : la demande de Nauru en 2021, et ce qu’elle a fait au calendrier',
            'Le parrainage : quel État parraine quel contractant, et qui répond du dommage',
            'Le panache : ce que l’on sait, ce que l’on ignore, et ce que le principe de précaution exige',
            'Le partage des bénéfices : redevances, l’Entreprise, et ce qui avait été promis aux États en développement en 1982',
        ],
        'src': {
            'websites': [
                ['website', 'AIFM, le Conseil conclut la deuxième partie de sa trentième session', 'https://isa.org.jm/news/isa-council-concludes-second-part-of-its-30th-session/'],
                ['website', 'AIFM, la trentième session et le code minier', 'https://isa.org.jm/news/international-seabed-authority-holds-a-landmark-30th-session-the-assembly-adopts-historic-decisions-as-negotiations-on-the-mining-code-progress/'],
                ['website', 'Bulletin des négociations d’IISD, Conseil de l’AIFM, 30e session, 2e partie', 'https://enb.iisd.org/international-seabed-authority-isa-council-30-2'],
            ],
        },
    }],
}
