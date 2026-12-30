# -*- coding: utf-8 -*-
"""Les sujets que les notes de position des délégués ont apportés au site.

Chaque entrée complète la liste de sujets d'un comité, après les sujets de
conférence. Le sujet lui-même est décrit en français ; la note de position, elle,
a été écrite en anglais par son délégué et se lit en anglais, avec la marque EN.
D'où le lien « en anglais » sur chaque sujet.

L'ordre et les numéros suivent la page anglaise : 05 à 07 pour le CSNU, 05 pour
les autres.
"""

YOUTUBE = 'https://www.youtube.com/results?search_query='

PAPER_TOPICS = {
    'comite-csn.html': [
        dict(
            num='05',
            title='La militarisation de l’espace extra-atmosphérique et la menace pour la paix mondiale',
            desc='L’espace est déjà un domaine militaire : des satellites assurent le renseignement, la navigation et les communications des armées, et un seul essai destructif de satellite peut remplir une orbite de débris qui menacent tous les opérateurs. Le traité de 1967 interdit les armes nucléaires en orbite et réserve l’espace à des fins pacifiques, mais il ne définit jamais « pacifique » et ne dit rien des armes classiques. Aucun instrument contraignant ne couvre une seule classe d’arme spatiale : c’est là que le débat commence.',
            angles=[
                'Là où le traité de 1967 s’arrête : des « fins pacifiques » jamais définies, et les armes classiques qu’il ignore',
                'Un moratoire vérifiable sur les essais destructifs de satellites, et qui le vérifierait',
                'Les constellations à double usage : quand un satellite commercial devient une cible légitime',
                'Les débris comme dommage commun : le risque de Kessler, et qui le paie',
            ],
            src={
                'websites': [
                    ('website', 'UNOOSA, Comité des utilisations pacifiques de l’espace extra-atmosphérique', 'https://www.unoosa.org/oosa/en/ourwork/copuos/index.html'),
                    ('website', 'UNOOSA, le traité de l’espace extra-atmosphérique en entier', 'https://www.unoosa.org/oosa/en/ourwork/spacelaw/treaties/outerspacetreaty.html'),
                ],
                'videos': [
                    ('video', 'Réunion du Conseil de sécurité sur l’espace et la course aux armements', YOUTUBE + 'Security+Council+outer+space+arms+race+meeting'),
                ],
            },
            paper=('article.html?id=position-paper-spain-unsc-outer-space',
                   'Espagne, Militarization of Outer Space and the Threat to Global Peace (en anglais)'),
        ),
        dict(
            num='06',
            title='Les acteurs armés non étatiques et leur impact sur la paix et la sécurité internationales',
            desc='Les acteurs armés non étatiques tiennent du territoire, lèvent de l’argent et traversent les frontières plus vite que les États qui les combattent, et la catégorie va aujourd’hui des groupes extrémistes violents aux sociétés militaires privées non encadrées. Le Conseil travaille par sanctions, mandats et résolutions, et le reproche qui revient est que la mise en œuvre reste derrière le texte. L’argent est le point d’appui : mines illicites, enlèvements contre rançon, trafics et criminalité organisée.',
            angles=[
                'Suivre l’argent : sanctions ciblées, cellules de renseignement financier et résolutions déjà adoptées',
                'Le partage de renseignement entre États qui ne se font pas confiance',
                'Les sociétés militaires privées : prestataire, proxy, ou opérateur de « zone grise »',
                'Consentement et souveraineté : agir dans un État qui ne contrôle pas son territoire',
                'Après la défaite du groupe : réintégration, et l’économie locale qui l’a nourri',
            ],
            src={
                'websites': [
                    ('website', 'ONU, lutte contre le terrorisme et Stratégie globale', 'https://www.un.org/counterterrorism/'),
                    ('website', 'Global Terrorism Index, rapports et données', 'https://www.economicsandpeace.org/reports/'),
                ],
                'videos': [
                    ('video', 'Réunion du Conseil de sécurité sur le terrorisme et les groupes armés', YOUTUBE + 'Security+Council+terrorism+armed+groups+meeting'),
                ],
            },
            paper=('article.html?id=position-paper-france-unsc-nonstate-actors',
                   'France, Addressing the Growing Threat of Non-State Armed Actors (en anglais)'),
        ),
        dict(
            num='07',
            title='L’avenir du Conseil de sécurité dans un monde multipolaire',
            desc='Quinze sièges, cinq vetos, et un équilibre des puissances dessiné en 1945. Les propositions de réforme s’accordent sur le diagnostic et divergent sur tout le reste : combien de sièges, qui les obtient à titre permanent, et ce qu’il advient du veto. La Charte rend l’arithmétique brutale : un amendement exige deux tiers de l’Assemblée générale et la ratification des cinq membres permanents.',
            angles=[
                'L’élargissement : combien de sièges, et si les nouveaux permanents auraient le veto',
                'Le veto comme privilège, comme responsabilité, ou comme ce qui fait fonctionner le Conseil',
                'Les méthodes de travail : transparence, porte-plumes et Conseil informel qui se réunit d’abord',
                'La représentation régionale : la demande africaine, et les candidatures africaines concurrentes',
                'Ce que la multipolarité fait à un organe conçu pour deux superpuissances',
            ],
            src={
                'websites': [
                    ('website', 'Mission permanente de la France à l’ONU, réforme du Conseil de sécurité', 'https://onu.delegfrance.org/france-supports-security-council-reform'),
                    ('website', 'Security Council Report, suivi indépendant du Conseil', 'https://www.securitycouncilreport.org/'),
                ],
                'statements': [
                    ('statement', 'Compte rendu de l’ONU, SC/16201 (débat sur la réforme du Conseil)', 'https://press.un.org/en/2025/sc16201.doc.htm'),
                ],
            },
            paper=('article.html?id=position-paper-france-unsc-multipolar',
                   'France, The Future of the UN Security Council in a Multipolar World (en anglais)'),
        ),
    ],

    'comite-oms.html': [
        dict(
            num='05',
            title='La santé mentale et le bien-être des jeunes à l’ère du numérique',
            desc='La santé mentale des jeunes est façonnée par des pressions plus anciennes que le téléphone et par des plateformes qui n’existaient pas quand le plan d’action actuel a été écrit. Les outils numériques jouent des deux côtés : la télémédecine et le conseil en ligne atteignent des personnes sans cabinet à proximité, et les mêmes écrans peuvent approfondir l’isolement. Le comité doit dire ce que les États membres font des deux faces.',
            angles=[
                'L’accès : conseil en ligne et télémédecine là où il n’y a pas de cabinet',
                'Conception et devoir : ce que les plateformes doivent aux jeunes, et si les recommandations de l’OMS lient quelqu’un',
                'Stigmatisation, école et intervention précoce',
                'Les données : mesurer la santé mentale des jeunes sans les surveiller',
                'Le financement : qui paie les services dans les pays qui ne peuvent pas les financer',
            ],
            src={
                'websites': [
                    ('website', 'OMS, aide-mémoire sur la santé mentale', 'https://www.who.int/news-room/fact-sheets/detail/mental-health-strengthening-our-response'),
                    ('website', 'OMS, aide-mémoire sur la santé mentale des adolescents', 'https://www.who.int/news-room/fact-sheets/detail/adolescent-mental-health'),
                    ('website', 'OMS, page consacrée à la santé mentale', 'https://www.who.int/health-topics/mental-health'),
                ],
                'videos': [
                    ('video', 'Débat de l’OMS sur la santé mentale des jeunes et le numérique', YOUTUBE + 'WHO+youth+mental+health+digital+technology'),
                ],
            },
            paper=('article.html?id=position-paper-japan-who-youth-mental-health',
                   'Japon, Mental Health and Wellbeing of Youth in the Digital Age (en anglais)'),
        ),
    ],

    'comite-agnu.html': [
        dict(
            num='05',
            title='Reconnaître la traite transatlantique comme le plus grand crime de l’histoire de l’humanité',
            desc='L’Assemblée générale peut nommer un crime, et elle peut instituer une journée de commémoration. Elle ne peut pas ordonner de réparations. Le débat porte sur ce que vaut la reconnaissance quand elle n’est pas seulement symbolique : réparations, restitution de biens culturels, et enseignement de la traite dans les écoles de chaque État membre.',
            angles=[
                'Reconnaissance contre réparation : ce qu’une résolution peut et ne peut pas livrer',
                'La restitution culturelle, et les archives qui documentent la traite',
                'Enseigner la traite : l’UNESCO, les programmes scolaires et la politique du manuel',
                'Qui parle pour les descendants : les États, la CARICOM, l’Union africaine',
                'La formulation elle-même : « plus grand crime de l’histoire », et ce que cette affirmation engage',
            ],
            src={
                'websites': [
                    ('website', 'ONU, Journée internationale de commémoration des victimes de l’esclavage', 'https://www.un.org/en/events/slaveryremembranceday/'),
                    ('website', 'UNESCO, Routes des peuples réduits en esclavage', 'https://www.unesco.org/en/routes-enslaved-peoples'),
                ],
                'videos': [
                    ('video', 'Réunion de l’Assemblée générale sur la traite transatlantique', YOUTUBE + 'General+Assembly+transatlantic+slave+trade+remembrance'),
                ],
            },
            paper=('article.html?id=position-paper-drc-ga-slave-trade',
                   'République démocratique du Congo, Recognizing the Transatlantic Slave Trade as the Greatest Crime in Human History (en anglais)'),
        ),
    ],

    'comite-ua.html': [
        dict(
            num='05',
            title='La souveraineté africaine dans un monde multipolaire',
            desc='L’Afrique détient une large part des minerais, des terres et de l’énergie que se disputent les puissances d’un monde multipolaire, et en exporte beaucoup sans transformation. La question, pour l’Union africaine, est de savoir si ce levier peut se convertir en souveraineté : transformer sur place, négocier en bloc, et refuser d’être le champ de bataille d’une compétition qui n’est pas la sienne.',
            angles=[
                'Brut contre transformé : ce que coûterait une exigence de transformation ou une interdiction d’exportation',
                'Le non-alignement : un levier entre les blocs, ou une clôture sur laquelle s’asseoir',
                'La dette : qui prête aux États africains, à quelles conditions, et à quoi ressemble un allègement',
                'Paix et sécurité : des opérations menées par l’Afrique, et financées par qui',
                'Une seule voix : aligner les États membres avant de négocier avec l’extérieur',
            ],
            src={
                'websites': [
                    ('website', 'Union africaine', 'https://au.int/en'),
                    ('website', 'Union africaine, Agenda 2063', 'https://au.int/en/agenda2063/overview'),
                    ('website', 'Commission économique des Nations unies pour l’Afrique', 'https://www.uneca.org/'),
                ],
                'videos': [
                    ('video', 'Conférence de l’Union africaine sur la souveraineté et les ressources', YOUTUBE + 'African+Union+Assembly+sovereignty+natural+resources'),
                ],
            },
            paper=('article.html?id=position-paper-libya-au-sovereignty',
                   'Libye, African Sovereignty in a Multipolar World (en anglais)'),
        ),
    ],
}
