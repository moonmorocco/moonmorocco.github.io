# -*- coding: utf-8 -*-
"""Contenu français des dix comités. Une entrée par comité, ajoutée à la suite.
Chaque fait, chaque sujet et chaque source correspond à la page anglaise."""

from fr_committees import others, around

EXTRA = []

# ---------------------------------------------------------------- 01 CSNU
EXTRA.append(dict(
    slug='comite-csn.html', en='committee-unsc.html', code='CSNU', index='01',
    title='CSNU — sujets et ordres du jour — MOON MUN Maroc',
    desc='Conseil de sécurité des Nations unies : les sujets MUN les plus courants, les ordres du jour et les sources.',
    lead_strong='Conseil de sécurité des Nations unies.',
    lead='L’organe de l’ONU chargé au premier chef du maintien de la paix et de la sécurité internationales.',
    langs=[('../committee-unsc.html', 'en', 'en', 'English')],
    facts=[
        ('Membres', '15 (5 permanents, 10 élus)'),
        ('Résultats', 'Résolutions contraignantes, déclarations présidentielles'),
        ('Vote', '9 voix nécessaires, pas de veto des membres permanents'),
        ('Difficulté', 'Avancé'),
    ],
    about='Le Conseil de sécurité compte 15 membres : cinq membres permanents disposant du droit de veto (la Chine, la France, la Russie, le Royaume-Uni et les États-Unis) et dix membres élus pour deux ans. C’est le seul organe de l’ONU dont les résolutions sont juridiquement contraignantes. Le débat y est rapide, dicté par les crises et façonné par la politique des grandes puissances.',
    tips=[
        'Maîtrisez le veto : un seul membre permanent peut bloquer une résolution, donc construisez un texte que le P5 peut accepter.',
        'Lisez les résolutions récentes du Conseil sur votre sujet pour reprendre le langage et les précédents.',
        'Pensez en mandats : que fait la résolution, pour combien de temps, et qui paie ?',
    ],
    topics=[
        dict(num='01', title='L’Iran, le détroit d’Ormuz et la liberté de navigation',
             desc='La guerre a commencé le 28 février 2026 avec des frappes israéliennes et américaines sur l’Iran, puis s’est étendue à toute la région, l’Iran frappant les États du Golfe. La résolution 2817 du 11 mars 2026 a condamné ces attaques par 13 voix contre zéro, la Chine et la Russie s’abstenant, et un texte du Golfe sur la navigation a été frappé d’un veto le 7 avril 2026.',
             angles=[
                 'La liberté de navigation et le statut juridique d’un détroit qui transporte environ 38 pour cent du pétrole brut mondial',
                 'La légitime défense au titre de l’article 51, et la question de savoir si le Conseil peut autoriser la force pour rouvrir un passage maritime',
                 'Ce que coûte un veto : deux textes, deux veto, et un Conseil incapable de s’accorder sur la cause',
             ],
             src={
                 'videos': [('video', 'Réunion du Conseil de sécurité sur le détroit d’Ormuz', 'https://www.youtube.com/results?search_query=Security+Council+Strait+of+Hormuz+meeting')],
                 'websites': [
                     ('website', 'THIMUN La Haye 2027, les questions à l’ordre du jour', 'https://thehague.thimun.org/wp-content/uploads/2026/09/THIMUN-2027-Conference-Info-Handbook-final-1.pdf'),
                     ('website', 'mymun, sujets MUN 2026-27 (comptage de l’agrégateur)', 'https://mymun.com/committees/topics'),
                 ],
                 'statements': [
                     ('statement', 'S/RES/2817 (2026)', 'https://mandates.un.org/mandate/S/RES/2817%20(2026)'),
                     ('statement', 'Compte rendu de l’ONU, SC/16330, 7 avril 2026 (veto sur Ormuz)', 'https://press.un.org/en/2026/sc16330.doc.htm'),
                     ('statement', 'Compte rendu de l’ONU, SC/16315, 11 mars 2026 (résolution 2817)', 'https://press.un.org/en/2026/sc16315.doc.htm'),
                 ],
             }),
        dict(num='02', title='Le Moyen-Orient et la question palestinienne : mettre en œuvre la résolution 2803',
             desc='La résolution 2803 du 17 novembre 2025 a entériné le Plan global, le Conseil de paix et une Force internationale de stabilisation temporaire jusqu’au 31 décembre 2027. Un an plus tard, le Hamas n’a pas désarmé, l’Autorité palestinienne est en crise budgétaire, et 1,4 million de personnes à Gaza risquent de connaître une insécurité alimentaire de niveau critique.',
             angles=[
                 'Le Conseil de paix et la Force de stabilisation : mandat, commandement et consentement',
                 'L’accès humanitaire, et qui est responsable quand l’aide est détournée ou retardée',
                 'Le langage des deux États : ce que la résolution dit et ne dit pas, et ce que le Conseil peut y ajouter',
             ],
             src={
                 'websites': [
                     ('website', 'THIMUN La Haye 2027, les questions à l’ordre du jour', 'https://thehague.thimun.org/wp-content/uploads/2026/09/THIMUN-2027-Conference-Info-Handbook-final-1.pdf'),
                     ('website', 'THIMUN Qatar 2026, les questions à l’ordre du jour', 'https://qfmun.org/conference/issues-on-the-agenda/'),
                     ('website', 'OCHA, territoire palestinien occupé', 'https://www.ochaopt.org/'),
                 ],
                 'statements': [
                     ('statement', 'S/RES/2803 (2025)', 'https://www.un.org/unispal/en/document/security-council-resolution-on-president-donald-j-trumps-comprehensive-plan-to-end-the-gaza-conflict-s-res-2803-2025'),
                     ('statement', 'Compte rendu de l’ONU, SC/16225, 17 novembre 2025 (vote sur la 2803)', 'https://press.un.org/en/2025/sc16225.doc.htm'),
                     ('statement', 'Compte rendu de l’ONU, SC/16520, 30 novembre 2026', 'https://press.un.org/en/2026/sc16520.doc.htm'),
                 ],
             }),
        dict(num='03', title='Le Soudan et la protection des civils',
             desc='La guerre commencée en avril 2023 a provoqué des déplacements massifs, un risque de famine et une guerre de drones. La résolution 2841 du 11 décembre 2026 a prolongé le régime de sanctions 1591 et l’embargo sur les armes jusqu’au 12 février 2027, par une troisième reconduction technique, après qu’un membre permanent a menacé d’opposer son veto à des mesures plus fortes.',
             angles=[
                 'Flux d’armes et drones : ce qu’un embargo peut faire qu’un communiqué ne peut pas',
                 'Souveraineté contre protection : l’argument qui a bloqué le texte le plus ferme',
                 'L’arithmétique de la médiation : le Quintette de l’Union africaine, le Quad, et l’écart entre les deux',
             ],
             src={
                 'articles': [('article', 'International Crisis Group : Soudan', 'https://www.crisisgroup.org/africa/horn-africa/sudan')],
                 'websites': [('website', 'OCHA Soudan', 'https://www.unocha.org/sudan')],
                 'statements': [
                     ('statement', 'Compte rendu de l’ONU, SC/15728, 13 juin 2024 (résolution 2736)', 'https://press.un.org/en/2024/sc15728.doc.htm'),
                     ('statement', 'Compte rendu de l’ONU, SC/16536, 11 décembre 2026 (résolution 2841)', 'https://press.un.org/en/2026/sc16536.doc.htm'),
                     ('statement', 'Compte rendu de l’ONU, SC/16552, 21 décembre 2026', 'https://press.un.org/en/2026/sc16552.doc.htm'),
                 ],
             }),
        dict(num='04', title='La situation dans l’est de la République démocratique du Congo',
             desc='La résolution 2845 du 18 décembre 2026 a renouvelé la MONUSCO jusqu’au 20 décembre 2027, en gardant la protection des civils comme tâche principale, en ajoutant de la souplesse pour suivre les Forces démocratiques alliées et un rôle d’appui au cessez-le-feu. Le M23 a été remplacé le 12 octobre 2026 par le Front pour la refondation de la nation.',
             angles=[
                 'Surveiller un cessez-le-feu quand il n’y en a pas : l’argument de la Russie contre le nouveau mandat',
                 'Qui soutient qui : appuis extérieurs, drones et processus de Washington et de Doha',
                 'Un État hôte au Conseil : comment la RDC plaide son propre dossier',
             ],
             src={
                 'websites': [
                     ('website', 'THIMUN La Haye 2027, les questions à l’ordre du jour', 'https://thehague.thimun.org/wp-content/uploads/2026/09/THIMUN-2027-Conference-Info-Handbook-final-1.pdf'),
                     ('website', 'MONUSCO', 'https://monusco.unmissions.org/en'),
                     ('website', 'OCHA, République démocratique du Congo', 'https://www.unocha.org/democratic-republic-congo'),
                 ],
                 'statements': [
                     ('statement', 'Compte rendu de l’ONU, SC/16550, 18 décembre 2026 (résolution 2845)', 'https://press.un.org/en/2026/sc16550.doc.htm'),
                     ('statement', 'Compte rendu de l’ONU, SC/16531, 9 décembre 2026', 'https://press.un.org/en/2026/sc16531.doc.htm'),
                 ],
             }),
    ],
    stances='Positions des pays : où en sont les quinze membres — <a href="../unsc-stances.html" hreflang="en" style="border-bottom:1px solid currentColor">ouvrir les positions des pays (en anglais)</a>.',
    also=[
        ('also', 'L’Afghanistan sous les talibans : CSMUN 2026, Conseil de sécurité', 'https://mun.campion.edu.gr/agenda-2026/'),
        ('also', 'Les programmes nucléaire et balistique de la RPDC : CSMUN 2026, Conseil de sécurité', 'https://mun.campion.edu.gr/agenda-2026/'),
        ('also', 'La Somalie et al-Shabaab : sujets CSNU de mymun', 'https://mymun.com/committees/topics'),
        ('also', 'L’Ukraine et la sécurité européenne : dossier vivant du Conseil, 14 décembre 2026', 'https://press.un.org/en/blog/sc16539'),
    ],
    useful=[
        ('video', 'UN Web TV (séances officielles, en direct et archivées)', 'https://webtv.un.org/en'),
        ('statement', 'Débat général : les déclarations de chaque pays', 'https://gadebate.un.org/en'),
        ('statement', 'Secrétaire général : déclarations et discours', 'https://www.un.org/sg/en'),
        ('statement', 'Comptes rendus et communiqués de presse de l’ONU', 'https://press.un.org/en'),
    ],
    others=others('comite-csn.html'), **around('comite-csn.html')
))

# ---------------------------------------------------------------- 02 SPM
EXTRA.append(dict(
    slug='comite-spm.html', en='committee-mps-en.html', code='SPM', index='02',
    title='SPM — sujets et sources — MOON MUN Maroc',
    desc='Simulation du Parlement marocain : les sujets MUN les plus courants, les ordres du jour et les sources.',
    lead_strong='Simulation du Parlement marocain.',
    lead='Une simulation du parlement marocain à deux chambres, qui débat des projets de loi et des politiques publiques nationales.',
    langs=[('../committee-mps-en.html', 'en', 'en', 'English'), ('../committee-mps.html', 'ar', 'ar', 'العربية')],
    facts=[
        ('Chambres', 'Chambre des représentants (395) et Chambre des conseillers (120)'),
        ('Résultats', 'Projets de loi, amendements, questions orales'),
        ('Base juridique', 'Constitution de 2011'),
        ('Difficulté', 'Intermédiaire'),
    ],
    about='Le Parlement marocain compte deux chambres : la Chambre des représentants, avec 395 membres élus directement pour cinq ans (305 dans des circonscriptions locales et 90 sur des listes nationales réservées aux femmes et aux jeunes), et la Chambre des conseillers, avec 120 membres élus indirectement pour six ans. Le gouvernement comme les parlementaires peuvent proposer des lois, et les textes circulent entre les deux chambres. Le Parlement interroge aussi les ministres et peut créer des commissions d’enquête. Les élections législatives étaient prévues en septembre 2026 : vérifiez sur le site du Parlement la composition actuelle et le programme du gouvernement.',
    tips=[
        'Distinguez le projet de loi, qui vient du gouvernement, de la proposition de loi, qui vient d’un parlementaire, et sachez dans quelle chambre un texte commence.',
        'Citez des documents officiels : la Constitution, le Bulletin officiel et les statistiques des ministères, pas seulement des articles de presse.',
        'Argumentez à partir du programme de votre parti ou de votre bloc, et proposez des amendements avec leur coût et leur calendrier.',
        'Beaucoup de sujets nationaux sont sensibles. Restez factuel, respectez le règlement et le président de séance.',
    ],
    topics=[
        dict(num='01', title='Réforme du Code de la famille (Moudawana)',
             desc='Le Code de la famille régit le mariage, le divorce, la garde et l’héritage. Les propositions de révision de ces dernières années ont nourri le débat sur les droits des femmes et des enfants, les références religieuses et la manière de faire évoluer la loi.',
             angles=[
                 'L’âge du mariage, la garde et la tutelle',
                 'Le divorce et les droits financiers',
                 'Concilier les principes religieux, la Constitution et les engagements internationaux',
             ],
             src={
                 'articles': [
                     ('article', 'Moudawana (présentation)', 'https://en.wikipedia.org/wiki/Moudawana'),
                     ('article', 'Hespress English', 'https://en.hespress.com/'),
                 ],
                 'videos': [('video', 'La réforme de la Moudawana au Maroc, expliquée', 'https://www.youtube.com/results?search_query=Morocco+Moudawana+family+code+reform+explained')],
                 'websites': [
                     ('website', 'Conseil national des droits de l’homme (CNDH)', 'https://www.cndh.ma/'),
                     ('website', 'Conseil économique, social et environnemental (CESE)', 'https://www.cese.ma/'),
                 ],
                 'statements': [('statement', 'Constitution du Maroc, 2011 (texte intégral)', 'https://www.constituteproject.org/constitution/Morocco_2011')],
             }),
        dict(num='02', title='Le chômage des jeunes et la politique de l’emploi',
             desc='Le chômage des jeunes et des diplômés est une préoccupation majeure, tout comme le travail informel et l’écart entre les compétences et les emplois, ce qui nourrit le débat sur la formation, les aides à l’embauche et le soutien aux entrepreneurs.',
             angles=[
                 'La formation professionnelle et le passage de l’école à l’emploi',
                 'Les aides aux entreprises qui embauchent des jeunes',
                 'L’entrepreneuriat, le financement et le secteur informel',
             ],
             src={
                 'articles': [
                     ('article', 'Morocco World News', 'https://www.moroccoworldnews.com/'),
                     ('article', 'Policy Center for the New South', 'https://www.policycenter.ma/'),
                 ],
                 'videos': [('video', 'Le chômage des jeunes au Maroc', 'https://www.youtube.com/results?search_query=Morocco+youth+unemployment+explained')],
                 'websites': [
                     ('website', 'Haut-Commissariat au plan (HCP)', 'https://www.hcp.ma/'),
                     ('website', 'ANAPEC (agence nationale de l’emploi)', 'https://www.anapec.org/'),
                     ('website', 'Banque mondiale : Maroc', 'https://www.worldbank.org/en/country/morocco'),
                 ],
             }),
        dict(num='03', title='Pénurie d’eau, sécheresse et sécurité alimentaire',
             desc='Des années de sécheresse ont mis à mal les ressources en eau et l’agriculture, d’où un débat sur le dessalement, l’efficacité de l’irrigation, les barrages et le soutien aux agriculteurs.',
             angles=[
                 'Dessalement, réutilisation de l’eau et nouvelles infrastructures',
                 'Irrigation efficace et choix des cultures',
                 'Protéger les revenus ruraux et l’eau potable',
             ],
             src={
                 'articles': [
                     ('article', 'Policy Center for the New South', 'https://www.policycenter.ma/'),
                     ('article', 'Le360', 'https://fr.le360.ma/'),
                 ],
                 'videos': [('video', 'Sécheresse et crise de l’eau au Maroc', 'https://www.youtube.com/results?search_query=Morocco+drought+water+crisis+desalination+explained')],
                 'websites': [
                     ('website', 'Ministère de l’Équipement et de l’Eau', 'https://www.equipementeau.gov.ma/'),
                     ('website', 'Ministère de l’Agriculture', 'https://www.agriculture.gov.ma/'),
                     ('website', 'Convention des Nations unies sur la lutte contre la désertification', 'https://www.unccd.int/'),
                 ],
             }),
        dict(num='04', title='Le système de santé et la protection sociale',
             desc='Le Maroc étend la couverture sanitaire et la protection sociale à davantage de personnes : le débat porte donc sur le financement, la qualité des hôpitaux publics, le personnel et l’accès en milieu rural.',
             angles=[
                 'Le financement et la soutenabilité de l’assurance maladie obligatoire',
                 'Médecins, infirmiers et accès en milieu rural',
                 'La qualité des hôpitaux publics et les groupements sanitaires territoriaux',
             ],
             src={
                 'articles': [
                     ('article', 'Medias24', 'https://medias24.com/'),
                     ('article', 'OMS : Maroc', 'https://www.who.int/countries/mar'),
                 ],
                 'videos': [('video', 'Protection sociale et couverture santé au Maroc', 'https://www.youtube.com/results?search_query=Morocco+social+protection+health+coverage+AMO+explained')],
                 'websites': [
                     ('website', 'Ministère de la Santé et de la Protection sociale', 'https://www.sante.gov.ma/'),
                     ('website', 'CNSS (caisse de sécurité sociale)', 'https://www.cnss.ma/'),
                     ('website', 'ANAM (agence de l’assurance maladie)', 'https://www.anam.ma/'),
                 ],
             }),
        dict(num='05', title='Réforme de l’éducation et qualité de l’école',
             desc='La réforme de l’école publique se concentre sur les acquis des élèves, les enseignants, le décrochage scolaire et la langue d’enseignement, dans le cadre d’objectifs plus larges pour l’éducation et les compétences.',
             angles=[
                 'Formation, rémunération et conditions de travail des enseignants',
                 'Décrochage, accès et acquis scolaires',
                 'Langues d’enseignement et outils numériques',
             ],
             src={
                 'articles': [
                     ('article', 'Hespress English', 'https://en.hespress.com/'),
                     ('article', 'Policy Center for the New South', 'https://www.policycenter.ma/'),
                 ],
                 'videos': [('video', 'La réforme de l’éducation au Maroc', 'https://www.youtube.com/results?search_query=Morocco+education+reform+schools+explained')],
                 'websites': [
                     ('website', 'Ministère de l’Éducation nationale', 'https://www.men.gov.ma/'),
                     ('website', 'Conseil supérieur de l’éducation, de la formation et de la recherche scientifique', 'https://www.csefrs.ma/'),
                     ('website', 'Institut de statistique de l’UNESCO : Maroc', 'https://uis.unesco.org/en/country/ma'),
                 ],
             }),
    ],
    useful=[
        ('statement', 'Parlement du Maroc (site officiel)', 'https://www.parlement.ma/'),
        ('statement', 'Chambre des représentants', 'https://www.chambredesrepresentants.ma/'),
        ('statement', 'Chambre des conseillers', 'https://www.chambredesconseillers.ma/'),
        ('statement', 'Constitution du Maroc, 2011 (texte intégral)', 'https://www.constituteproject.org/constitution/Morocco_2011'),
        ('statement', 'Secrétariat général du gouvernement : lois et Bulletin officiel', 'https://www.sgg.gov.ma/'),
        ('website', 'Haut-Commissariat au plan (HCP) : statistiques nationales', 'https://www.hcp.ma/'),
    ],
    others=others('comite-spm.html'), **around('comite-spm.html')
))

# ---------------------------------------------------------------- 03 AGNU
EXTRA.append(dict(
    slug='comite-agnu.html', en='committee-unga.html', code='AGNU', index='03',
    title='AGNU — sujets et ordres du jour — MOON MUN Maroc',
    desc='Assemblée générale des Nations unies : les sujets MUN les plus courants, les ordres du jour et les sources.',
    lead_strong='Assemblée générale des Nations unies.',
    lead='Le principal organe délibérant, où tous les États membres de l’ONU ont une voix égale.',
    langs=[('../committee-unga.html', 'en', 'en', 'English')],
    facts=[
        ('Membres', 'Les 193 États membres de l’ONU'),
        ('Résultats', 'Résolutions non contraignantes'),
        ('Vote', 'Majorité simple ; deux tiers sur les questions importantes'),
        ('Difficulté', 'Débutant à intermédiaire'),
    ],
    about='L’Assemblée générale réunit les 193 États membres, chacun avec une voix. Ses résolutions sont des recommandations et non du droit contraignant, mais elles fixent des normes mondiales et montrent où se situe le monde. Ses six grandes commissions couvrent le désarmement, l’économie, les questions sociales, la politique, l’administration et les affaires juridiques.',
    tips=[
        'Visez un langage consensuel et une longue liste de parrains : ici, une résolution passe par la coalition.',
        'Prenez la déclaration de votre pays au Débat général comme colonne vertébrale de votre position.',
        'Reliez chaque proposition à un cadre onusien existant, comme les objectifs de développement durable ou le Pacte pour l’avenir.',
    ],
    topics=[
        dict(num='01', title='Gouverner l’intelligence artificielle et la coopération numérique',
             desc='L’intelligence artificielle est le sujet le plus débattu de la saison 2026-27 : 227 conférences sur 765 publiant sur mymun la portent à leur ordre du jour, contre 19 pour cent un an plus tôt. C’est à l’Assemblée générale qu’une norme universelle devrait être adoptée, et où l’écart entre règles contraignantes et principes volontaires est le plus net.',
             angles=[
                 'Des règles contraignantes ou des principes volontaires, et qui les écrit',
                 'L’accès à la puissance de calcul et aux données comme question de développement',
                 'Les usages militaires, et là où s’arrête un débat civil sur l’IA',
             ],
             src={
                 'articles': [('article', 'ONU Info : coopération numérique', 'https://news.un.org/en/')],
                 'videos': [('video', 'Débat de l’Assemblée générale sur l’intelligence artificielle', 'https://www.youtube.com/results?search_query=General+Assembly+artificial+intelligence+debate')],
                 'websites': [
                     ('website', 'mymun, sujets MUN 2026-27 (comptage de l’agrégateur)', 'https://mymun.com/committees/topics'),
                     ('website', 'NAMUN 2027, UNESCO (l’IA et le droit à l’éducation)', 'https://www.namun.org/unesco'),
                     ('website', 'Secrétaire général de l’ONU : déclarations et discours', 'https://www.un.org/sg/en'),
                 ],
             }),
        dict(num='02', title='La réforme du Conseil de sécurité',
             desc='Chaque délégation a une position sur la réforme du Conseil et presque aucune ne bougera : l’élargissement, le veto, la représentation régionale et les méthodes de travail d’un organe dont la composition date de 1945. C’est le seul point de l’Assemblée où le débat porte sur l’institution elle-même.',
             angles=[
                 'Sièges permanents et veto : ce que demande une position africaine',
                 'Représentation régionale contre ambition nationale',
                 'Méthodes de travail : ce qui peut changer sans réviser la Charte',
             ],
             src={
                 'articles': [('article', 'ONU Info', 'https://news.un.org/en/')],
                 'videos': [('video', 'Débat de l’Assemblée générale sur la réforme du Conseil de sécurité', 'https://www.youtube.com/results?search_query=General+Assembly+Security+Council+reform+debate')],
                 'websites': [('website', 'LEMUN 2026, comités et sujets', 'https://www.lemun.org/committees-and-issues-2026/')],
                 'statements': [('statement', 'Débat général : les déclarations de chaque pays', 'https://gadebate.un.org/en')],
             }),
        dict(num='03', title='Le financement du développement, la dette et les pays les moins avancés',
             desc='Le service de la dette entre désormais en concurrence avec les dépenses de santé et d’éducation dans une grande partie du monde en développement, et le Programme de Doha pour les pays les moins avancés court jusqu’en 2031. Les conférences l’abordent à la fois comme une question de financement et comme une question de souveraineté sur qui fixe les conditions.',
             angles=[
                 'Échanges de dette, restructuration et conditions attachées à l’allègement',
                 'Mobilisation des ressources intérieures et coopération fiscale',
                 'L’argument du piège de la dette : les faits contre la rhétorique',
             ],
             src={
                 'articles': [('article', 'ONU Info : développement économique', 'https://news.un.org/en/')],
                 'websites': [
                     ('website', 'THIMUN La Haye 2027, les questions à l’ordre du jour', 'https://thehague.thimun.org/wp-content/uploads/2026/09/THIMUN-2027-Conference-Info-Handbook-final-1.pdf'),
                     ('website', 'AMUN 2026, sujets', 'https://amun.org/topics/'),
                     ('website', 'Banque mondiale', 'https://www.worldbank.org/'),
                     ('website', 'Fonds monétaire international', 'https://www.imf.org/'),
                 ],
             }),
        dict(num='04', title='Les systèmes d’armes autonomes létaux',
             desc='Les armes autonomes figurent sur 8 pour cent des ordres du jour des conférences cette saison, contre 6 auparavant, et le débat est passé de la question de savoir s’il faut réguler à celle de savoir ce qu’une règle exigerait. La question à laquelle les délégués reviennent est de savoir si un humain doit toujours décider du tir.',
             angles=[
                 'Le contrôle humain significatif : ce qu’il exigerait en pratique',
                 'La responsabilité quand un système tue des civils',
                 'La vérification : comment un traité contrôlerait ce que les États testent',
             ],
             src={
                 'videos': [('video', 'Débat sur les systèmes d’armes autonomes létaux', 'https://www.youtube.com/results?search_query=lethal+autonomous+weapons+systems+UN+debate')],
                 'websites': [
                     ('website', 'AMUN 2026, sujets', 'https://amun.org/topics/'),
                     ('website', 'LEMUN 2026, comités et sujets', 'https://www.lemun.org/committees-and-issues-2026/'),
                     ('website', 'mymun, sujets MUN 2026-27 (comptage de l’agrégateur)', 'https://mymun.com/committees/topics'),
                     ('website', 'Bureau des affaires de désarmement de l’ONU', 'https://www.un.org/disarmament/'),
                 ],
             }),
    ],
    stances='Positions des pays : où en sont 26 délégations, sujet par sujet — <a href="../unga-stances.html" hreflang="en" style="border-bottom:1px solid currentColor">ouvrir les positions des pays (en anglais)</a>.',
    also=[
        ('also', 'Stratégie de sécurité et de développement au Sahel : THIMUN 2027, AG4', 'https://thehague.thimun.org/wp-content/uploads/2026/09/THIMUN-2027-Conference-Info-Handbook-final-1.pdf'),
        ('also', 'Insécurité maritime et piraterie : THIMUN 2027, AG1 et AG6', 'https://thehague.thimun.org/wp-content/uploads/2026/09/THIMUN-2027-Conference-Info-Handbook-final-1.pdf'),
    ],
    useful=[
        ('video', 'UN Web TV (séances officielles, en direct et archivées)', 'https://webtv.un.org/en'),
        ('statement', 'Débat général : les déclarations de chaque pays', 'https://gadebate.un.org/en'),
        ('statement', 'Secrétaire général : déclarations et discours', 'https://www.un.org/sg/en'),
        ('statement', 'Comptes rendus et communiqués de presse de l’ONU', 'https://press.un.org/en'),
    ],
    others=others('comite-agnu.html'), **around('comite-agnu.html')
))

# ---------------------------------------------------------------- 04 CDH
EXTRA.append(dict(
    slug='comite-cdh.html', en='committee-unhrc.html', code='CDH', index='04',
    title='CDH — sujets et ordres du jour — MOON MUN Maroc',
    desc='Conseil des droits de l’homme des Nations unies : les sujets MUN les plus courants, les ordres du jour et les sources.',
    lead_strong='Conseil des droits de l’homme des Nations unies.',
    lead='L’organe de l’ONU qui promeut et protège les droits de l’homme dans le monde.',
    langs=[('../committee-unhrc.html', 'en', 'en', 'English')],
    facts=[
        ('Membres', '47 États élus'),
        ('Résultats', 'Résolutions, mandats, missions d’enquête'),
        ('Outil clé', 'Examen périodique universel'),
        ('Difficulté', 'Intermédiaire'),
    ],
    about='Le Conseil des droits de l’homme compte 47 États membres élus par l’Assemblée générale. Il tient trois sessions ordinaires par an, mène l’Examen périodique universel du bilan de chaque pays, nomme des rapporteurs spéciaux et peut créer des organes d’enquête. Ses résolutions ne sont pas contraignantes mais pèsent politiquement.',
    tips=[
        'Citez les traités et la Déclaration universelle des droits de l’homme, et rattachez chaque proposition à un droit précis.',
        'Distinguez les résolutions par pays des résolutions thématiques : elles se négocient très différemment.',
        'Utilisez les rapports des rapporteurs spéciaux comme preuves faisant autorité pour votre position.',
    ],
    topics=[
        dict(num='01', title='IA, surveillance et droits numériques',
             desc='La surveillance de masse est devenue une question d’intelligence artificielle, et le Conseil est l’endroit où se discute la tension entre sécurité, vie privée et entreprises privées qui construisent les systèmes. LEMUN la traite comme la régulation de l’IA dans la surveillance de masse internationale.',
             angles=[
                 'Surveillance ciblée contre surveillance de masse, et les critères du droit international',
                 'Les entreprises privées comme sujets d’obligations',
                 'L’exportation de technologies de surveillance et le contrôle des biens à double usage',
             ],
             src={
                 'articles': [('article', 'ONU Info : droits de l’homme', 'https://news.un.org/en/')],
                 'websites': [
                     ('website', 'LEMUN 2026, comités et sujets', 'https://www.lemun.org/committees-and-issues-2026/'),
                     ('website', 'mymun, sujets MUN 2026-27 (comptage de l’agrégateur)', 'https://mymun.com/committees/topics'),
                     ('website', 'HCDH : vie privée et droits numériques', 'https://www.ohchr.org/en/topic/privacy'),
                 ],
             }),
        dict(num='02', title='Migrants et réfugiés, y compris les déplacements de longue durée',
             desc='Les déplacements durent plus longtemps, et les droits qui comptent pour un réfugié la première année ne sont pas ceux qui comptent la dixième. Les conférences traitent des droits des réfugiés de longue durée, de la protection des migrants et des déplacements en Afrique subsaharienne et du Nord.',
             angles=[
                 'Intégration contre retour, après une décennie',
                 'La rétention et ses alternatives',
                 'Les droits du travail des migrants en situation irrégulière',
             ],
             src={
                 'websites': [
                     ('website', 'LEMUN 2026, comités et sujets', 'https://www.lemun.org/committees-and-issues-2026/'),
                     ('website', 'AMUN 2026, sujets', 'https://amun.org/topics/'),
                     ('website', 'THIMUN Qatar 2026, les questions à l’ordre du jour', 'https://qfmun.org/conference/issues-on-the-agenda/'),
                     ('website', 'HCR', 'https://www.unhcr.org/'),
                     ('website', 'OIM', 'https://www.iom.int/'),
                 ],
             }),
        dict(num='03', title='La situation des droits de l’homme en Iran',
             desc='L’une des trois situations par pays à l’ordre du jour de la Commission des droits de l’homme de THIMUN 2027, avec la RDC et le Myanmar. Après la guerre de 2026, le dossier couvre les exécutions, les détentions après les manifestations, et la situation des femmes et des minorités.',
             angles=[
                 'Les résolutions par pays : sélectivité et deux poids deux mesures',
                 'Mandats d’enquête et accès au terrain',
                 'Ce qu’un Conseil non contraignant peut réellement changer',
             ],
             src={
                 'articles': [('article', 'ONU Info', 'https://news.un.org/en/')],
                 'videos': [('video', 'Débat du Conseil des droits de l’homme sur l’Iran', 'https://www.youtube.com/results?search_query=Human+Rights+Council+Iran+debate')],
                 'websites': [
                     ('website', 'THIMUN La Haye 2027, les questions à l’ordre du jour', 'https://thehague.thimun.org/wp-content/uploads/2026/09/THIMUN-2027-Conference-Info-Handbook-final-1.pdf'),
                     ('website', 'HCDH : Iran', 'https://www.ohchr.org/en/countries/iran'),
                 ],
             }),
        dict(num='04', title='Le changement climatique et le droit à un environnement sain',
             desc='Le droit à un environnement propre, sain et durable est désormais reconnu par l’Assemblée générale, et la question pour ce Conseil est ce que cette reconnaissance oblige les États à faire. Le climat figure sur 16 pour cent des ordres du jour des conférences cette saison.',
             angles=[
                 'Obligations extraterritoriales et émissions',
                 'Pertes et préjudices comme question de droits',
                 'Déplacements climatiques et non-refoulement',
             ],
             src={
                 'articles': [('article', 'ONU Info : climat', 'https://news.un.org/en/')],
                 'websites': [
                     ('website', 'mymun, sujets MUN 2026-27 (comptage de l’agrégateur)', 'https://mymun.com/committees/topics'),
                     ('website', 'HCDH : changement climatique et droits de l’homme', 'https://www.ohchr.org/en/topic/climate-change'),
                     ('website', 'CCNUCC', 'https://unfccc.int/'),
                 ],
             }),
    ],
    stances='Positions des pays : où en sont 21 délégations, sujet par sujet — <a href="../unhrc-stances.html" hreflang="en" style="border-bottom:1px solid currentColor">ouvrir les positions des pays (en anglais)</a>.',
    also=[
        ('also', 'La peine de mort : CSMUN 2026, Conseil des droits de l’homme', 'https://mun.campion.edu.gr/agenda-2026/'),
        ('also', 'Les droits des personnes LGBTQ+ dans les États théocratiques : CSMUN 2026, Conseil des droits de l’homme', 'https://mun.campion.edu.gr/agenda-2026/'),
    ],
    useful=[
        ('video', 'UN Web TV (séances officielles, en direct et archivées)', 'https://webtv.un.org/en'),
        ('statement', 'Débat général : les déclarations de chaque pays', 'https://gadebate.un.org/en'),
        ('statement', 'Secrétaire général : déclarations et discours', 'https://www.un.org/sg/en'),
        ('statement', 'Comptes rendus et communiqués de presse de l’ONU', 'https://press.un.org/en'),
    ],
    others=others('comite-cdh.html'), **around('comite-cdh.html')
))

# ---------------------------------------------------------------- 05 OMS
EXTRA.append(dict(
    slug='comite-oms.html', en='committee-who.html', code='OMS', index='05',
    title='OMS — sujets et ordres du jour — MOON MUN Maroc',
    desc='Organisation mondiale de la Santé : les sujets MUN les plus courants, les ordres du jour et les sources.',
    lead_strong='Organisation mondiale de la Santé.',
    lead='L’agence de l’ONU qui dirige l’action internationale en santé publique.',
    langs=[('../committee-who.html', 'en', 'en', 'English')],
    facts=[
        ('Organe directeur', 'Assemblée mondiale de la Santé'),
        ('Résultats', 'Résolutions, traités, stratégies mondiales'),
        ('Priorités', 'Urgences, systèmes de santé, prévention'),
        ('Difficulté', 'Intermédiaire'),
    ],
    about='L’Organisation mondiale de la Santé est dirigée par l’Assemblée mondiale de la Santé, où les États membres fixent la politique et approuvent le budget chaque année. Elle coordonne la réponse aux urgences sanitaires, fixe des normes mondiales et soutient les systèmes de santé, en particulier dans les pays à faible revenu. Les comités produisent généralement des résolutions et des plans d’action.',
    tips=[
        'Appuyez vos propositions sur les données de l’OMS et sur des travaux scientifiques évalués par les pairs.',
        'Équilibrez les objectifs de santé avec le coût, l’accès et les questions de souveraineté.',
        'Pensez à la mise en œuvre : qui finance, qui exécute, comment mesure-t-on ?',
    ],
    topics=[
        dict(num='01', title='Préparation aux pandémies et urgences sanitaires',
             desc='Les pandémies figurent sur 7 pour cent des ordres du jour cette saison, contre 4 auparavant, et la négociation qui compte porte sur des obligations plutôt que des intentions : la surveillance, le partage des agents pathogènes et des échantillons, et qui paie les capacités dans les pays qui n’en ont pas.',
             angles=[
                 'Le partage des agents pathogènes et le marché du partage des avantages',
                 'Les restrictions de voyage et les limites du Règlement sanitaire international',
                 'Financer la préparation quand l’urgence est passée',
             ],
             src={
                 'websites': [
                     ('website', 'mymun, sujets MUN 2026-27 (comptage de l’agrégateur)', 'https://mymun.com/committees/topics'),
                     ('website', 'AMUN 2026, sujets', 'https://amun.org/topics/'),
                     ('website', 'CSMUN 2026, ordre du jour', 'https://mun.campion.edu.gr/agenda-2026/'),
                     ('website', 'OMS : Assemblée mondiale de la Santé', 'https://www.who.int/about/governance/world-health-assembly'),
                     ('website', 'Données de l’OMS', 'https://data.who.int/'),
                 ],
             }),
        dict(num='02', title='Accès aux médicaments et financement de la santé',
             desc='LEMUN traite du prix des médicaments dans le monde, et le débat traverse les brevets, les licences volontaires, les achats groupés et la part des budgets de santé que consomment les médicaments. C’est le sujet OMS où une résolution peut nommer un mécanisme.',
             angles=[
                 'Les licences obligatoires au titre de l’accord sur les ADPIC, et ce qu’elles coûtent politiquement',
                 'Achats groupés et production régionale',
                 'La transparence sur ce que les gouvernements paient',
             ],
             src={
                 'articles': [('article', 'The Lancet', 'https://www.thelancet.com/')],
                 'websites': [
                     ('website', 'LEMUN 2026, comités et sujets', 'https://www.lemun.org/committees-and-issues-2026/'),
                     ('website', 'mymun, sujets MUN 2026-27 (comptage de l’agrégateur)', 'https://mymun.com/committees/topics'),
                     ('website', 'OMS : médicaments et produits de santé', 'https://www.who.int/teams/health-product-policy-and-standards'),
                 ],
             }),
        dict(num='03', title='L’IA en santé publique et les données des patients',
             desc='Réguler l’intelligence artificielle en santé publique est désormais un point de l’ordre du jour de l’OMS, et les questions difficiles portent sur les données des patients : qui les détient, qui peut entraîner un modèle dessus, et qui répond quand un modèle se trompe. La protection des données des patients est traitée séparément dans plusieurs conférences.',
             angles=[
                 'Le consentement et le réemploi des données de santé',
                 'Les biais algorithmiques dans le diagnostic',
                 'La responsabilité quand une décision clinique est assistée',
             ],
             src={
                 'websites': [
                     ('website', 'CSMUN 2026, ordre du jour', 'https://mun.campion.edu.gr/agenda-2026/'),
                     ('website', 'mymun, sujets MUN 2026-27 (comptage de l’agrégateur)', 'https://mymun.com/committees/topics'),
                     ('website', 'OMS : santé numérique', 'https://www.who.int/health-topics/digital-health'),
                     ('website', 'Données de l’OMS', 'https://data.who.int/'),
                 ],
             }),
        dict(num='04', title='Le personnel de santé et la couverture sanitaire universelle',
             desc='La couverture ne veut pas dire grand-chose sans personnel, et la pénurie est la plus forte là où elle fait le plus de mal. Le programme marocain vise 35 professionnels de santé pour 10 000 habitants d’ici 2031 : c’est le sujet où un délégué peut argumenter à partir d’un plan national autant que d’un principe.',
             angles=[
                 'La migration des personnels de santé et la compensation des formations',
                 'Le transfert de tâches et les agents de santé communautaires',
                 'Financer les soins primaires plutôt que les hôpitaux',
             ],
             src={
                 'articles': [('article', 'le360 : la réforme de la santé au Maroc, 22 octobre 2026', 'https://en.le360.ma/politics/four-new-university-hospitals-1600-health-centers-government-sets-out-health-reforms_KTESSPEWGVGAPPOZ73QF5POZAA/')],
                 'websites': [
                     ('website', 'AMUN 2026, sujets', 'https://amun.org/topics/'),
                     ('website', 'mymun, sujets MUN 2026-27 (comptage de l’agrégateur)', 'https://mymun.com/committees/topics'),
                     ('website', 'OMS : personnel de santé', 'https://www.who.int/health-topics/health-workforce'),
                 ],
             }),
    ],
    stances='Positions des pays : où en sont 21 délégations, sujet par sujet — <a href="../who-stances.html" hreflang="en" style="border-bottom:1px solid currentColor">ouvrir les positions des pays (en anglais)</a>.',
    also=[
        ('also', 'Résistance aux antimicrobiens : sur aucun des cinq ordres du jour de conférence échantillonnés ; technique et pauvre en sources', 'https://www.who.int/health-topics/antimicrobial-resistance'),
        ('also', 'Santé mentale et sur-médication : sujets mymun sur la sur-médication et les GLP-1', 'https://mymun.com/committees/topics'),
    ],
    useful=[
        ('video', 'UN Web TV (séances officielles, en direct et archivées)', 'https://webtv.un.org/en'),
        ('statement', 'Débat général : les déclarations de chaque pays', 'https://gadebate.un.org/en'),
        ('statement', 'Secrétaire général : déclarations et discours', 'https://www.un.org/sg/en'),
        ('statement', 'Comptes rendus et communiqués de presse de l’ONU', 'https://press.un.org/en'),
    ],
    others=others('comite-oms.html'), **around('comite-oms.html')
))

# ---------------------------------------------------------------- 06 ONU Femmes
EXTRA.append(dict(
    slug='comite-onu-femmes.html', en='committee-unwomen.html', code='ONU Femmes', index='06',
    title='ONU Femmes — sujets et ordres du jour — MOON MUN Maroc',
    desc='ONU Femmes et la Commission de la condition de la femme : les sujets MUN les plus courants, les ordres du jour et les sources.',
    lead_strong='ONU Femmes et la Commission de la condition de la femme.',
    lead='L’entité de l’ONU pour l’égalité des sexes et l’autonomisation des femmes et des filles.',
    langs=[('../committee-unwomen.html', 'en', 'en', 'English')],
    facts=[
        ('Organe principal', 'Commission de la condition de la femme'),
        ('Résultats', 'Conclusions concertées, résolutions'),
        ('Textes de référence', 'CEDEF, Déclaration de Beijing'),
        ('Difficulté', 'Débutant à intermédiaire'),
    ],
    about='ONU Femmes accompagne les États dans la promotion de l’égalité des sexes, et la Commission de la condition de la femme (CSW) est le principal organe mondial de politique sur le sujet, réuni chaque mois de mars. Le débat relie droits humains, développement et paix, et s’appuie sur la CEDEF et la Déclaration de Beijing.',
    tips=[
        'Fondez vos propositions sur la CEDEF, le Programme d’action de Beijing et l’objectif de développement durable 5.',
        'Utilisez des données désagrégées pour montrer le problème : les affirmations vagues affaiblissent une position.',
        'Incluez les hommes, les garçons, les communautés et les institutions dans les solutions, pas seulement les programmes destinés aux femmes.',
    ],
    topics=[
        dict(num='01', title='L’accès à la justice pour les femmes et les filles',
             desc='C’est le thème prioritaire de la CSW70 de mars 2026, mot pour mot : des systèmes juridiques inclusifs et équitables, l’élimination des lois discriminatoires, et les obstacles structurels qui maintiennent les droits sur le papier. C’est le texte en négociation de l’année, ce qui en fait le sujet le plus solide que ce comité puisse porter.',
             angles=[
                 'Le droit de la famille discriminatoire et les limites d’une réforme menée de l’intérieur',
                 'L’aide juridictionnelle, le coût et la distance comme obstacles',
                 'Les tribunaux coutumiers et religieux dans des systèmes parallèles',
             ],
             src={
                 'websites': [
                     ('website', 'ONU Femmes', 'https://www.unwomen.org/'),
                     ('website', 'CEDEF', 'https://www.ohchr.org/en/treaty-bodies/cedaw'),
                 ],
                 'statements': [('statement', 'CSW70 (2026) : thème prioritaire', 'https://www.unwomen.org/en/how-we-work/commission-on-the-status-of-women/csw70-2026')],
             }),
        dict(num='02', title='Mettre fin aux violences faites aux femmes et aux filles, y compris la violence en ligne et les hypertrucages',
             desc='La violence s’est déplacée en ligne plus vite que le droit, et les images de femmes générées par intelligence artificielle sont désormais un outil de campagne. Les conférences traitent ce sujet à la fois comme une question de violence et comme une question de technologie, et une résolution peut viser en même temps les plateformes, la police et les tribunaux.',
             angles=[
                 'La violence fondée sur l’image et la responsabilité des plateformes',
                 'Les hébergements d’urgence, le signalement et le coût de partir',
                 'Données et mesure : qu’est-ce qui compte comme violence',
             ],
             src={
                 'articles': [('article', 'ONU Info', 'https://news.un.org/en/')],
                 'websites': [
                     ('website', 'mymun, sujets MUN 2026-27 (comptage de l’agrégateur)', 'https://mymun.com/committees/topics'),
                     ('website', 'ONU Femmes : mettre fin à la violence à l’égard des femmes', 'https://www.unwomen.org/en/what-we-do/ending-violence-against-women'),
                     ('website', 'Campagne Tous unis', 'https://www.unwomen.org/en/what-we-do/ending-violence-against-women/unite'),
                 ],
             }),
        dict(num='03', title='L’autonomisation économique des femmes et l’économie du soin',
             desc='Le travail de soin non rémunéré est la raison pour laquelle l’écart de participation persiste, et le débat porte sur qui paie pour le combler. C’est le sujet le plus susceptible d’aboutir dans ce comité : crèches, congés parentaux, socles de protection sociale et économie informelle prennent tous un langage concret.',
             angles=[
                 'Reconnaître, réduire et redistribuer le soin non rémunéré',
                 'La protection sociale des travailleurs de l’informel',
                 'L’inclusion financière et la propriété des biens',
             ],
             src={
                 'articles': [('article', 'ONU Info : femmes', 'https://news.un.org/en/')],
                 'websites': [
                     ('website', 'mymun, sujets MUN 2026-27 (comptage de l’agrégateur)', 'https://mymun.com/committees/topics'),
                     ('website', 'ONU Femmes : autonomisation économique', 'https://www.unwomen.org/en/what-we-do/economic-empowerment'),
                     ('website', 'OIT', 'https://www.ilo.org/'),
                 ],
             }),
        dict(num='04', title='Femmes, paix et sécurité : otages, détention et violences sexuelles liées aux conflits',
             desc='AMUN traite de la libération des femmes et des enfants pris en otage dans les conflits armés, ce qui relève du programme femmes, paix et sécurité et touche au travail du Conseil de sécurité. C’est ici le sujet au cadre juridique le plus clair et à la couverture politique la plus mince.',
             angles=[
                 'Otages, détention et accès aux prisonniers',
                 'Les violences sexuelles liées aux conflits comme crime de guerre',
                 'Les femmes à la table : la participation comme prévention',
             ],
             src={
                 'articles': [('article', 'ONU Info', 'https://news.un.org/en/')],
                 'websites': [
                     ('website', 'AMUN 2026, sujets', 'https://amun.org/topics/'),
                     ('website', 'ONU Femmes : paix et sécurité', 'https://www.unwomen.org/en/what-we-do/peace-and-security'),
                     ('website', 'Bureau de la Représentante spéciale sur les violences sexuelles dans les conflits', 'https://www.un.org/sexualviolenceinconflict/'),
                 ],
             }),
    ],
    stances='Positions des pays : où en sont 23 délégations, sujet par sujet — <a href="../unwomen-stances.html" hreflang="en" style="border-bottom:1px solid currentColor">ouvrir les positions des pays (en anglais)</a>.',
    also=[
        ('also', 'Les femmes dans le leadership et la participation politique : LEMUN 2026 AG3 ; mymun', 'https://www.lemun.org/committees-and-issues-2026/'),
    ],
    useful=[
        ('video', 'UN Web TV (séances officielles, en direct et archivées)', 'https://webtv.un.org/en'),
        ('statement', 'Débat général : les déclarations de chaque pays', 'https://gadebate.un.org/en'),
        ('statement', 'Secrétaire général : déclarations et discours', 'https://www.un.org/sg/en'),
        ('statement', 'Comptes rendus et communiqués de presse de l’ONU', 'https://press.un.org/en'),
    ],
    others=others('comite-onu-femmes.html'), **around('comite-onu-femmes.html')
))

# ---------------------------------------------------------------- 07 UA
EXTRA.append(dict(
    slug='comite-ua.html', en='committee-au.html', code='UA', index='07',
    title='UA — sujets et ordres du jour — MOON MUN Maroc',
    desc='Union africaine : les sujets MUN les plus courants, les ordres du jour et les sources.',
    lead_strong='Union africaine.',
    lead='L’organisation continentale de 55 États membres, qui œuvre à l’unité, à la paix et au développement en Afrique.',
    langs=[('../committee-au.html', 'en', 'en', 'English')],
    facts=[
        ('Membres', '55 États membres'),
        ('Plan directeur', 'Agenda 2063'),
        ('Organe de sécurité', 'Conseil de paix et de sécurité'),
        ('Difficulté', 'Intermédiaire'),
    ],
    about='L’Union africaine réunit les 55 États membres du continent. Ses principaux organes comprennent la Conférence des chefs d’État, le Conseil exécutif, la Commission et le Conseil de paix et de sécurité. Son plan à long terme est l’Agenda 2063, et le débat mêle souvent sécurité, commerce, développement et la voix de l’Afrique dans les instances mondiales.',
    tips=[
        'Ancrez votre position dans l’Agenda 2063 et dans l’Acte constitutif de l’Union.',
        'Soulignez l’appropriation africaine : « des solutions africaines aux problèmes africains ».',
        'Utilisez les communiqués et les décisions de l’Union africaine comme sources primaires.',
    ],
    topics=[
        dict(num='01', title='Coups d’État, changements anticonstitutionnels de gouvernement et recul démocratique',
             desc='OLMUN a fait de ce sujet le seul sujet Union africaine de 2026, et TechMUN le présente comme un déficit de légitimité : plus de 10 pour cent des États membres sont suspendus après des prises de pouvoir militaires, et plus de 60 pour cent du budget de programme de l’Union vient encore de bailleurs extérieurs.',
             angles=[
                 'La suspension comme sanction, et ce qui se passe quand elle échoue',
                 'La reconnaissance des gouvernements et les limites des normes continentales',
                 'Financer l’Union pour qu’elle puisse agir',
             ],
             src={
                 'websites': [
                     ('website', 'OLMUN 2026, guide du comité UA', 'https://www.olmun.org/uploads/2026/Downloads/Committee/CG_AU.pdf'),
                     ('website', 'TechMUN, guide de fond UA', 'https://gtmun.gatech.edu/wp-content/uploads/2026/TECHMUN-BGG/African%20Union.pdf'),
                     ('website', 'Union africaine', 'https://au.int/en/overview'),
                     ('website', 'Amani Africa', 'https://amaniafrica-et.org/'),
                 ],
             }),
        dict(num='02', title='Les opérations de paix menées par l’UA et qui les paie',
             desc='Les opérations de paix de l’Union africaine sont désormais en partie financées par des contributions obligatoires au titre de la résolution 2719, que le Conseil de sécurité réexamine trois ans après. Le débat porte sur l’argent, sur le commandement, et sur ce que « mené par l’Afrique » signifie réellement.',
             angles=[
                 'Les contributions obligatoires et les conditions qui les accompagnent',
                 'L’AUSSOM et le recul des opérations de paix de l’ONU',
                 'Commandement, responsabilité et respect des droits humains',
             ],
             src={
                 'articles': [('article', 'Security Council Report : la résolution 2719, trois ans après', 'https://www.securitycouncilreport.org/monthly-forecast/2026-12/resolution-2719-three-years-on-where-to-from-here.php')],
                 'websites': [
                     ('website', 'TechMUN, guide de fond UA', 'https://gtmun.gatech.edu/wp-content/uploads/2026/TECHMUN-BGG/African%20Union.pdf'),
                     ('website', 'Conseil de paix et de sécurité de l’UA', 'https://www.peaceau.org/'),
                     ('website', 'Maintien de la paix de l’ONU', 'https://peacekeeping.un.org/en'),
                 ],
             }),
        dict(num='03', title='La rupture AES-CEDEAO et l’intégration continentale',
             desc='Le Mali, le Burkina Faso et le Niger ont formé l’Alliance des États du Sahel et quitté la CEDEAO, et l’Union africaine doit décider s’il s’agit d’un bloc rival ou d’une réalité régionale à intégrer. La question commerciale suit : la ZLECAf suppose un continent qui continue pourtant de se diviser en clubs.',
             angles=[
                 'Reconnaissance et dialogue avec les nouveaux blocs',
                 'Libre circulation et coût de la fermeture des frontières',
                 'Revendications de souveraineté face aux investisseurs extérieurs',
             ],
             src={
                 'articles': [('article', 'ONU Info : Afrique', 'https://news.un.org/en/news/region/africa')],
                 'websites': [
                     ('website', 'TechMUN, guide de fond UA (étude de cas AES)', 'https://gtmun.gatech.edu/wp-content/uploads/2026/TECHMUN-BGG/African%20Union.pdf'),
                     ('website', 'LEMUN 2026, comité UA', 'https://www.lemun.org/committees-and-issues-2026/'),
                     ('website', 'Secrétariat de la ZLECAf', 'https://au-afcfta.org/'),
                 ],
             }),
        dict(num='04', title='Pénurie d’eau et sécurité alimentaire en Afrique',
             desc='LEMUN traite de l’accès à l’eau douce comme d’une question d’Union africaine, et c’est sa place : bassins partagés, barrages en amont et en aval, et les systèmes alimentaires qui en dépendent. C’est aussi le sujet qui relie l’agenda de développement de l’Union à son agenda de sécurité.',
             angles=[
                 'Bassins transfrontaliers et obligation de notification',
                 'Irrigation, sécurité alimentaire et eau virtuelle',
                 'Demande urbaine contre offre rurale',
             ],
             src={
                 'articles': [('article', 'ONU Info : Afrique', 'https://news.un.org/en/news/region/africa')],
                 'websites': [
                     ('website', 'LEMUN 2026, comité UA', 'https://www.lemun.org/committees-and-issues-2026/'),
                     ('website', 'FAO', 'https://www.fao.org/'),
                     ('website', 'ONU-Eau', 'https://www.unwater.org/'),
                 ],
             }),
    ],
    stances='Positions des pays : où en sont 14 États membres, sujet par sujet — <a href="../au-stances.html" hreflang="en" style="border-bottom:1px solid currentColor">ouvrir les positions des pays (en anglais)</a>.',
    also=[
        ('also', 'L’Agenda 2063 et la voix de l’Afrique dans la gouvernance mondiale : trop abstrait pour être débattu ; renvoyé aux sujets 02 et 03', 'https://au.int/en/agenda2063/overview'),
    ],
    useful=[
        ('video', 'UN Web TV (séances officielles, en direct et archivées)', 'https://webtv.un.org/en'),
        ('statement', 'Débat général : les déclarations de chaque pays', 'https://gadebate.un.org/en'),
        ('statement', 'Secrétaire général : déclarations et discours', 'https://www.un.org/sg/en'),
        ('statement', 'Comptes rendus et communiqués de presse de l’ONU', 'https://press.un.org/en'),
    ],
    others=others('comite-ua.html'), **around('comite-ua.html')
))

# ---------------------------------------------------------------- 08 UE
EXTRA.append(dict(
    slug='comite-ue.html', en='committee-eu.html', code='UE', index='08',
    title='UE — sujets et ordres du jour — MOON MUN Maroc',
    desc='Union européenne (Conseil de l’UE) : les sujets MUN les plus courants, les ordres du jour et les sources.',
    lead_strong='Union européenne (Conseil de l’UE).',
    lead='L’Union de 27 États membres, qui façonne le droit et les politiques d’un marché unique et au-delà.',
    langs=[('../committee-eu.html', 'en', 'en', 'English')],
    facts=[
        ('Membres', '27 États membres'),
        ('Institutions', 'Conseil, Parlement, Commission'),
        ('Vote', 'Majorité qualifiée ou unanimité'),
        ('Difficulté', 'Intermédiaire à avancé'),
    ],
    about='Le Conseil de l’Union européenne réunit les ministres des 27 États membres pour adopter les lois et coordonner les politiques, aux côtés du Parlement européen et de la Commission. Les simulations MUN portent sur la négociation entre intérêts nationaux et objectifs européens communs. Les décisions exigent souvent la majorité qualifiée ou l’unanimité, selon le domaine.',
    tips=[
        'Sachez quelle règle de vote s’applique à votre sujet : elle décide qui peut bloquer un accord.',
        'Citez les traités et les règlements existants comme précédents.',
        'Équilibrez l’intérêt national et le compromis nécessaire pour réunir 27 voix.',
    ],
    topics=[
        dict(num='01', title='L’élargissement et la réforme de la prise de décision avant lui',
             desc='Le cycle Model EU 2027 traite de la réforme de la prise de décision avant tout nouvel élargissement, avec une adhésion associée proposée comme statut intermédiaire. Une Union de plus de trente membres ne peut pas garder l’unanimité en politique étrangère, et le marchandage porte sur le vote à la majorité contre des garanties pour les petits États.',
             angles=[
                 'La majorité qualifiée en politique étrangère : qu’est-ce qui remplace le veto',
                 'L’adhésion associée : une étape ou une destination',
                 'Des garanties pour les petits États membres',
             ],
             src={
                 'websites': [
                     ('website', 'West Coast Model EU 2027, sujets', 'https://jsis.washington.edu/euwesteurope/wp-content/uploads/sites/11/2026/10/WCMEU-2027-Topics-FINAL.pdf'),
                     ('website', 'LEMUN 2026, Conseil européen des affaires étrangères', 'https://www.lemun.org/committees-and-issues-2026/'),
                     ('website', 'Conseil européen', 'https://www.consilium.europa.eu/en/'),
                     ('website', 'Commission européenne : élargissement', 'https://enlargement.ec.europa.eu/'),
                 ],
             }),
        dict(num='02', title='La défense européenne et l’article 42.7',
             desc='LEMUN traite de l’interprétation et de la mise en œuvre possible de l’article 42.7, la clause de défense mutuelle qui n’a jamais été invoquée. C’est la question constitutionnelle la plus tranchante de l’Union : qui décide, ce qui est dû, et si elle remplace l’OTAN ou s’ajoute à elle.',
             angles=[
                 'L’article 42.7 face à l’article 5 du traité de l’OTAN',
                 'Qui décide qu’une agression armée a eu lieu',
                 'Dépenses de défense, achats communs et souveraineté',
             ],
             src={
                 'websites': [
                     ('website', 'LEMUN 2026, Conseil européen des affaires étrangères', 'https://www.lemun.org/committees-and-issues-2026/'),
                     ('website', 'Traité sur l’Union européenne, article 42.7', 'https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A12012M%2FTXT'),
                     ('website', 'Service européen pour l’action extérieure', 'https://www.eeas.europa.eu/_en'),
                     ('website', 'OTAN', 'https://www.nato.int/'),
                 ],
             }),
        dict(num='03', title='Migration, asile et sécurité des frontières',
             desc='La sécurité des frontières et la gestion des réfugiés figurent à l’ordre du jour de plusieurs conseils Model EU cette saison, et le débat porte autant sur la compétence que sur la politique : qui décide des retours, ce que la solidarité oblige un État membre à accepter, et ce qui se passe à la frontière extérieure.',
             angles=[
                 'La solidarité entre États membres : relocalisation ou paiement',
                 'Externaliser les frontières et la légalité des retours',
                 'Procédures d’asile et droit de recours',
             ],
             src={
                 'websites': [
                     ('website', 'GOMUN, Conseil de l’Union européenne', 'https://gomun.cz/european-union/'),
                     ('website', 'JAMUN, sécurité des frontières et gestion des réfugiés dans l’UE', 'https://jamun.org/modelun/background-guides/european-union-border-security'),
                     ('website', 'Agence de l’Union européenne pour l’asile', 'https://euaa.europa.eu/'),
                     ('website', 'HCR', 'https://www.unhcr.org/'),
                 ],
             }),
        dict(num='04', title='L’IA, les marchés numériques et la régulation des plateformes',
             desc='L’Union a le corpus de règles le plus développé sur les plateformes et écrit maintenant celui sur l’intelligence artificielle. Les conférences la traitent comme une régulation de marché, et c’est le bon cadre : le débat porte sur les contrôleurs d’accès, l’interopérabilité, et la capacité des entreprises européennes à être compétitives sous des règles européennes.',
             angles=[
                 'Contrôleurs d’accès, interopérabilité et définition du marché',
                 'Responsabilité de l’IA et obligations de transparence',
                 'Financement de la technologie souveraine et aides d’État',
             ],
             src={
                 'websites': [
                     ('website', 'LEMUN 2026, Conseil européen des affaires européennes', 'https://www.lemun.org/committees-and-issues-2026/'),
                     ('website', 'West Coast Model EU 2027, sujets (fonds pour la technologie souveraine)', 'https://jsis.washington.edu/euwesteurope/wp-content/uploads/sites/11/2026/10/WCMEU-2027-Topics-FINAL.pdf'),
                     ('website', 'Commission européenne : stratégie numérique', 'https://digital-strategy.ec.europa.eu/en'),
                     ('website', 'mymun, sujets MUN 2026-27 (comptage de l’agrégateur)', 'https://mymun.com/committees/topics'),
                 ],
             }),
    ],
    stances='Positions des pays : où en sont 19 États membres, sujet par sujet — <a href="../eu-stances.html" hreflang="en" style="border-bottom:1px solid currentColor">ouvrir les positions des pays (en anglais)</a>.',
    also=[
        ('also', 'Le Pacte vert européen et la neutralité climatique : le climat relève du PNUE et de l’AGNU cette saison ; aucun ordre du jour européen de l’échantillon ne le porte', 'https://climate.ec.europa.eu/index_en'),
    ],
    useful=[
        ('video', 'UN Web TV (séances officielles, en direct et archivées)', 'https://webtv.un.org/en'),
        ('statement', 'Débat général : les déclarations de chaque pays', 'https://gadebate.un.org/en'),
        ('statement', 'Secrétaire général : déclarations et discours', 'https://www.un.org/sg/en'),
        ('statement', 'Comptes rendus et communiqués de presse de l’ONU', 'https://press.un.org/en'),
    ],
    others=others('comite-ue.html'), **around('comite-ue.html')
))

# ---------------------------------------------------------------- 09 UNESCO
EXTRA.append(dict(
    slug='comite-unesco.html', en='committee-unesco.html', code='UNESCO', index='09',
    title='UNESCO — sujets et ordres du jour — MOON MUN Maroc',
    desc='UNESCO : les sujets MUN les plus courants, les ordres du jour et les sources.',
    lead_strong='UNESCO.',
    lead='L’agence de l’ONU pour l’éducation, les sciences, la culture et la communication.',
    langs=[('../committee-unesco.html', 'en', 'en', 'English')],
    facts=[
        ('Domaines', 'Éducation, sciences, culture, communication'),
        ('Connue pour', 'Les sites du patrimoine mondial'),
        ('Résultats', 'Conventions, recommandations, déclarations'),
        ('Difficulté', 'Débutant à intermédiaire'),
    ],
    about='L’UNESCO promeut la coopération internationale dans l’éducation, les sciences, la culture et l’information. Elle est connue pour la Liste du patrimoine mondial, le suivi mondial de l’éducation et les normes éthiques sur les technologies émergentes. Les comités produisent surtout des recommandations, des conventions et des plans d’action.',
    tips=[
        'Donnez des exemples concrets : des sites, des programmes et des pays nommés rendent un discours mémorable.',
        'Reliez vos propositions sur la culture et l’éducation aux objectifs de développement durable, en particulier l’objectif 4.',
        'Utilisez les conventions de l’UNESCO comme base juridique de vos solutions.',
    ],
    topics=[
        dict(num='01', title='L’éthique de l’IA et l’IA dans l’éducation',
             desc='L’intelligence artificielle dans l’éducation est le dossier de l’UNESCO qui avance le plus vite : moins de 10 pour cent des établissements interrogés avaient une politique en la matière quand les lignes directrices ont été écrites, et la question est maintenant de savoir si l’éducation s’adapte à la technologie ou lui fixe des conditions.',
             angles=[
                 'La dépendance cognitive et la finalité de l’évaluation',
                 'La formation des enseignants et les achats',
                 'Des recommandations plutôt qu’une régulation : ce que l’UNESCO peut réellement faire',
             ],
             src={
                 'articles': [('article', 'ONU Info', 'https://news.un.org/en/')],
                 'websites': [
                     ('website', 'NAMUN 2027, UNESCO', 'https://www.namun.org/unesco'),
                     ('website', 'UNESCO : intelligence artificielle', 'https://www.unesco.org/en/artificial-intelligence'),
                     ('website', 'mymun, sujets MUN 2026-27 (comptage de l’agrégateur)', 'https://mymun.com/committees/topics'),
                 ],
             }),
        dict(num='02', title='Le patrimoine culturel dans les conflits',
             desc='Le patrimoine est détruit délibérément en Ukraine, au Soudan, à Gaza et au Sahel, et les outils de l’UNESCO sont juridiques plutôt que militaires : les conventions de 1954 et de 1970, la liste de protection renforcée, et la documentation qui rend la reconstruction possible.',
             angles=[
                 'La protection renforcée et ce qu’elle impose',
                 'Le trafic illicite et les pays de marché',
                 'Reconstruction, authenticité et qui décide',
             ],
             src={
                 'articles': [('article', 'ONU Info', 'https://news.un.org/en/')],
                 'websites': [
                     ('website', 'CSMUN 2026, ordre du jour', 'https://mun.campion.edu.gr/agenda-2026/'),
                     ('website', 'UNESCO : patrimoine et conflits armés', 'https://www.unesco.org/en/heritage-armed-conflicts'),
                     ('website', 'Centre du patrimoine mondial de l’UNESCO', 'https://whc.unesco.org/'),
                 ],
             }),
        dict(num='03', title='Les langues en danger et les savoirs autochtones',
             desc='Environ 40 pour cent des plus de 7 000 langues du monde sont en danger, et la Décennie des langues autochtones court jusqu’en 2032. Le débat oppose l’archivage d’une langue à son maintien en vie, et la cohésion nationale aux droits des minorités.',
             angles=[
                 'L’enseignement en langue maternelle et son coût',
                 'L’archivage numérique face aux locuteurs vivants',
                 'Les savoirs traditionnels et la propriété intellectuelle',
             ],
             src={
                 'articles': [('article', 'ONU Info', 'https://news.un.org/en/')],
                 'websites': [
                     ('website', 'NAMUN 2027, UNESCO', 'https://www.namun.org/unesco'),
                     ('website', 'UNESCO : décennie des langues autochtones', 'https://www.unesco.org/en/decades/indigenous-languages'),
                 ],
             }),
        dict(num='04', title='L’accès à l’éducation et la fracture numérique',
             desc='L’accès à l’école et l’accès à la connexion sont devenus le même débat, et l’écart porte désormais sur les appareils, les données et l’électricité autant que sur les salles de classe. CSMUN l’aborde par le développement, comme la réduction de la fracture numérique au service d’un développement équitable.',
             angles=[
                 'Connexion, appareils et électricité comme préalables',
                 'L’accès des filles et le coût de la distance',
                 'Ressources éducatives libres et droit d’auteur',
             ],
             src={
                 'articles': [('article', 'ONU Info : éducation', 'https://news.un.org/en/')],
                 'websites': [
                     ('website', 'CSMUN 2026, ordre du jour', 'https://mun.campion.edu.gr/agenda-2026/'),
                     ('website', 'mymun, sujets MUN 2026-27 (comptage de l’agrégateur)', 'https://mymun.com/committees/topics'),
                     ('website', 'UNESCO : éducation', 'https://www.unesco.org/en/education'),
                 ],
             }),
    ],
    stances='Positions des pays : où en sont 14 États membres, sujet par sujet — <a href="../unesco-stances.html" hreflang="en" style="border-bottom:1px solid currentColor">ouvrir les positions des pays (en anglais)</a>.',
    also=[
        ('also', 'La liberté de la presse et la sécurité des journalistes : un programme permanent de l’UNESCO', 'https://www.unesco.org/en/safety-journalists'),
    ],
    useful=[
        ('video', 'UN Web TV (séances officielles, en direct et archivées)', 'https://webtv.un.org/en'),
        ('statement', 'Débat général : les déclarations de chaque pays', 'https://gadebate.un.org/en'),
        ('statement', 'Secrétaire général : déclarations et discours', 'https://www.un.org/sg/en'),
        ('statement', 'Comptes rendus et communiqués de presse de l’ONU', 'https://press.un.org/en'),
    ],
    others=others('comite-unesco.html'), **around('comite-unesco.html')
))

# ---------------------------------------------------------------- 10 PNUE
EXTRA.append(dict(
    slug='comite-pnue.html', en='committee-unep.html', code='PNUE', index='10',
    title='PNUE — sujets et ordres du jour — MOON MUN Maroc',
    desc='Programme des Nations unies pour l’environnement : les sujets MUN les plus courants, les ordres du jour et les sources.',
    lead_strong='Programme des Nations unies pour l’environnement.',
    lead='L’autorité mondiale de référence sur l’environnement au sein du système onusien.',
    langs=[('../committee-unep.html', 'en', 'en', 'English')],
    facts=[
        ('Organe directeur', 'Assemblée des Nations unies pour l’environnement'),
        ('Résultats', 'Résolutions, traités, évaluations mondiales'),
        ('Priorités', 'Climat, nature, pollution'),
        ('Difficulté', 'Débutant à intermédiaire'),
    ],
    about='Le PNUE fixe l’agenda environnemental mondial par l’Assemblée des Nations unies pour l’environnement, où tous les États membres se réunissent. Il appuie les politiques sur le climat, la biodiversité, la pollution et les océans, et travaille en lien étroit avec les secrétariats de conventions comme la CCNUCC et la Convention sur la diversité biologique.',
    tips=[
        'Utilisez les rapports du GIEC et du PNUE pour les chiffres : la crédibilité scientifique renforce une position.',
        'Distinguez les responsabilités : émissions historiques, capacités et vulnérabilité diffèrent selon les pays.',
        'Associez chaque ambition à un mécanisme de financement et de suivi.',
    ],
    topics=[
        dict(num='01', title='Un traité mondial contre la pollution plastique',
             desc='Le comité intergouvernemental de négociation est toujours ouvert, avec une session supplémentaire prévue après l’échec des tours précédents à surmonter le clivage sur les limites de production. Cet échec est le débat : un traité qui plafonne la quantité de plastique produite, ou seulement ce qu’on en fait.',
             angles=[
                 'Plafonds de production contre gestion des déchets',
                 'Les substances chimiques préoccupantes et la conception des produits',
                 'Financement et transfert de technologie',
             ],
             src={
                 'articles': [('article', 'ONU Info : environnement', 'https://news.un.org/en/')],
                 'websites': [
                     ('website', 'PNUE : comité intergouvernemental de négociation', 'https://www.unep.org/inc-plastic-pollution'),
                     ('website', 'AMUN 2026, sujets', 'https://amun.org/topics/'),
                     ('website', 'mymun, sujets MUN 2026-27 (comptage de l’agrégateur)', 'https://mymun.com/committees/topics'),
                 ],
             }),
        dict(num='02', title='Pénurie d’eau, sécheresse et dessalement',
             desc='L’eau est la question environnementale qui touche toutes les délégations, et le dessalement est devenu la réponse par défaut des États côtiers, Maroc compris. Le coût environnemental de la saumure et de l’énergie est là où une résolution du PNUE peut mordre.',
             angles=[
                 'Le rejet de saumure et les écosystèmes marins',
                 'La demande d’énergie et le compromis sur les émissions',
                 'Gérer la demande plutôt qu’ajouter de l’offre',
             ],
             src={
                 'articles': [('article', 'le360 : le programme de l’eau au Maroc, 21 octobre 2026', 'https://en.le360.ma/economy/desalination-plants-dams-and-water-transfers-what-moroccos-new-govt-program-proposes_VL7WAMW5CJF5HPMAIR44UQYMWM/')],
                 'websites': [
                     ('website', 'mymun, sujets MUN 2026-27 (comptage de l’agrégateur)', 'https://mymun.com/committees/topics'),
                     ('website', 'THIMUN La Haye 2027, les questions à l’ordre du jour', 'https://thehague.thimun.org/wp-content/uploads/2026/09/THIMUN-2027-Conference-Info-Handbook-final-1.pdf'),
                     ('website', 'ONU-Eau', 'https://www.unwater.org/'),
                 ],
             }),
        dict(num='03', title='Biodiversité et protection de la nature',
             desc='L’objectif mondial pour la nature à l’horizon 2030 est le cadre que reprennent les conférences, et l’écart entre les engagements et la gestion réelle des aires protégées en est la substance. C’est aussi là que l’argument sur qui paie la conservation pèse le plus lourd sur les pays en développement.',
             angles=[
                 'Trente pour trente : la surface contre l’efficacité',
                 'La gestion autochtone et les droits fonciers',
                 'Les crédits de biodiversité et leurs risques',
             ],
             src={
                 'websites': [
                     ('website', 'THIMUN La Haye 2027, les questions à l’ordre du jour', 'https://thehague.thimun.org/wp-content/uploads/2026/09/THIMUN-2027-Conference-Info-Handbook-final-1.pdf'),
                     ('website', 'mymun, sujets MUN 2026-27 (comptage de l’agrégateur)', 'https://mymun.com/committees/topics'),
                     ('website', 'Convention sur la diversité biologique', 'https://www.cbd.int/'),
                     ('website', 'UICN', 'https://www.iucn.org/'),
                 ],
             }),
        dict(num='04', title='Les minerais critiques et le coût environnemental de la transition numérique',
             desc='Les terres rares, le lithium et les centres de données qui entraînent les modèles forment la nouvelle frontière extractive, et LEMUN traite les deux. La question est de savoir si la transition a le droit de reproduire le bilan environnemental de la précédente.',
             angles=[
                 'Normes minières et devoir de diligence des chaînes d’approvisionnement',
                 'L’eau et l’énergie des centres de données',
                 'Recyclage, substitution et conception circulaire',
             ],
             src={
                 'articles': [('article', 'ONU Info : environnement', 'https://news.un.org/en/')],
                 'websites': [
                     ('website', 'LEMUN 2026, Assemblée des Nations unies pour l’environnement', 'https://www.lemun.org/committees-and-issues-2026/'),
                     ('website', 'THIMUN La Haye 2027, les questions à l’ordre du jour', 'https://thehague.thimun.org/wp-content/uploads/2026/09/THIMUN-2027-Conference-Info-Handbook-final-1.pdf'),
                     ('website', 'PNUE', 'https://www.unep.org/'),
                 ],
             }),
    ],
    stances='Positions des pays : où en sont 14 délégations, sujet par sujet — <a href="../unep-stances.html" hreflang="en" style="border-bottom:1px solid currentColor">ouvrir les positions des pays (en anglais)</a>.',
    also=[
        ('also', 'L’exploitation minière en haute mer et l’obsolescence programmée : CSMUN 2026, Commission de l’environnement ; LEMUN 2026, ANUE', 'https://www.isa.org.jm/'),
    ],
    useful=[
        ('video', 'UN Web TV (séances officielles, en direct et archivées)', 'https://webtv.un.org/en'),
        ('statement', 'Débat général : les déclarations de chaque pays', 'https://gadebate.un.org/en'),
        ('statement', 'Secrétaire général : déclarations et discours', 'https://www.un.org/sg/en'),
        ('statement', 'Comptes rendus et communiqués de presse de l’ONU', 'https://press.un.org/en'),
    ],
    others=others('comite-pnue.html'), **around('comite-pnue.html')
))

# --- fin des comités ---
