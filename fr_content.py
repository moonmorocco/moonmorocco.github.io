# -*- coding: utf-8 -*-
"""Contenu des cinq pages françaises de base : accueil, calendrier, académie,
boîte à outils, articles. Chaque entrée de PAGES devient une page de /fr/."""

HOME = '''  <main>
    <section class="hero section-wrap" id="home">
      <div class="hero-copy">
        <h1>Chaque conférence.<br>Ce qu’elle coûte.<br><span>Qui peut y entrer.</span></h1>
        <p class="hero-lede">La saison MUN marocaine au même endroit. Les dates, les frais et la possibilité réelle de s’inscrire, vérifiés auprès des organisateurs et mis à jour quand ils changent.</p>
        <div class="hero-buttons"><a class="button button-primary" href="calendrier.html">Ouvrir le calendrier</a><a class="button button-ghost" href="academie.html">Découvrir l’académie</a></div>
        <div class="hero-proof"><span>Conçu pour les délégués, les membres du bureau et les organisateurs</span></div>
      </div>
      <div class="hero-art" aria-hidden="true">
        <div class="night">
          <i class="star s1 big"></i><i class="star s2"></i><i class="star s3"></i>
          <i class="star s4"></i><i class="star s5"></i><i class="star s6"></i>
          <i class="star s7 big"></i><i class="star s8"></i><i class="star s9"></i>
          <i class="star s10"></i><i class="star s11"></i><i class="star s12"></i>
          <i class="star s13"></i><i class="star s14"></i><i class="star s15"></i>
          <i class="star s16"></i><i class="star s17"></i><i class="star s18"></i>
        </div>
        <div class="planet"><span>مُون</span><small>MUN MOROCCO</small></div>
      </div>
    </section>

    <section class="ticker"><div><span>LA COMMUNAUTÉ MUN MAROCAINE</span><span>APPRENDRE AVEC UN BUT</span><span>DIRIGER AVEC IMPACT</span><span>LA COMMUNAUTÉ MUN MAROCAINE</span></div></section>

    <section class="section-wrap section-block" id="conferences">
      <div class="section-heading"><div><div class="eyebrow">TROUVEZ VOTRE PROCHAINE SALLE</div><h2>Les conférences <span>de la saison.</span></h2></div><a class="text-link" href="calendrier.html">Ouvrir tout le calendrier</a></div>
      <div class="filter-bar"><div class="search-box"><span>⌕</span><input id="conferenceSearch" type="search" placeholder="Rechercher une conférence, une ville ou un comité…" aria-label="Rechercher une conférence"></div></div>
      <div class="conference-grid" id="conferenceGrid">
        <article class="conference-card is-skeleton" aria-hidden="true"></article>
        <article class="conference-card is-skeleton" aria-hidden="true"></article>
        <article class="conference-card is-skeleton" aria-hidden="true"></article>
      </div>
      <noscript><p class="demo-note">Le calendrier a besoin de JavaScript. <a class="text-link" href="calendrier.html">Ouvrez-le ici</a>.</p></noscript>
      <p class="demo-note">Les dates, les frais et les inscriptions sont vérifiés auprès des organisateurs, et chaque fiche dit qui a confirmé quoi. Confirmez auprès de l’organisateur avant de payer ou de vous déplacer.</p>
      <p class="fr-note">Les fiches détaillées de chaque conférence n’existent qu’en anglais pour l’instant : les cartes ci-dessus ouvrent la page anglaise. <a href="calendrier.html">Le calendrier français</a> donne les mêmes dates, les mêmes frais et le même état des inscriptions.</p>
    </section>

    <section class="academy-section" id="academy"><div class="section-wrap academy-layout">
      <div><div class="eyebrow">VOTRE PROCHAINE ÉTAPE COMMENCE ICI</div><h2>Du premier discours<br>à <span>la tête de la salle.</span></h2><p class="section-lede">Que vous prépariez votre premier comité ou que vous construisiez vos compétences de présidence, apprenez à votre rythme avec des guides pratiques faits pour les participants MUN.</p><a class="button button-primary" href="academie.html">Explorer l’académie MUN</a></div>
      <div class="learning-paths">
        <a class="path-card" href="academie.html"><span class="path-number">01</span><span><strong>Les fondamentaux du MUN</strong><small>Règles, rôles et fonctionnement des comités</small></span></a>
        <a class="path-card" href="academie.html"><span class="path-number">02</span><span><strong>Recherche et notes de position</strong><small>Construire une position nationale claire et crédible</small></span></a>
        <a class="path-card" href="academie.html"><span class="path-number">03</span><span><strong>Prise de parole et débat</strong><small>Faire compter vos arguments</small></span></a>
        <a class="path-card" href="academie.html"><span class="path-number">04</span><span><strong>Présidence et bureau</strong><small>Conduire un comité juste et vivant</small></span></a>
      </div>
    </div></section>

    <section class="section-wrap section-block" id="toolkit">
      <div class="section-heading"><div><div class="eyebrow">LES OUTILS DE LA SALLE DE COMITÉ</div><h2>Votre <span>boîte à outils</span> MUN.</h2></div><p class="heading-note">De petits outils. Des simulations plus fluides.</p></div>
      <div class="tool-grid">
        <article class="tool-card"><div class="tool-icon">◷</div><h3>Minuteur de discours</h3><p>Entraînez-vous à des discours courts et assurés.</p><div class="timer-display" id="timerDisplay">01:00</div><div class="timer-controls"><button id="timerStart">Démarrer</button><button id="timerReset">Réinitialiser</button></div></article>
        <article class="tool-card"><div class="tool-icon">☷</div><h3>Guide des motions</h3><p>Un aide-mémoire des motions de procédure courantes.</p><a class="text-link" href="boite-a-outils.html#motions">Voir le guide</a></article>
        <article class="tool-card"><div class="tool-icon">✎</div><h3>Planificateur de note de position</h3><p>Organisez vos recherches avant d’écrire.</p><a class="text-link" href="boite-a-outils.html#planner">Ouvrir le planificateur</a></article>
      </div>
    </section>

    <section class="resource-section" id="resources"><div class="section-wrap resource-layout">
      <div><div class="eyebrow">CHERCHER AVEC ASSURANCE</div><h2>La bonne diplomatie<br>commence par <span>une bonne recherche.</span></h2><p class="section-lede">Un point de départ choisi pour une recherche crédible : documents officiels, positions des pays et droit international.</p></div>
      <div class="resource-list">
        <a href="https://www.un.org/fr/" target="_blank" rel="noreferrer"><span class="resource-index">01</span><span><strong>Nations unies</strong><small>Actualités, documents et informations officiels de l’ONU</small></span><b>↗</b></a>
        <a href="https://digitallibrary.un.org/" target="_blank" rel="noreferrer"><span class="resource-index">02</span><span><strong>Bibliothèque numérique de l’ONU</strong><small>Résolutions, votes et documents</small></span><b>↗</b></a>
        <a href="https://www.icj-cij.org/fr/accueil" target="_blank" rel="noreferrer"><span class="resource-index">03</span><span><strong>Cour internationale de justice</strong><small>Affaires, arrêts et avis consultatifs</small></span><b>↗</b></a>
        <a href="https://www.un.org/securitycouncil/fr" target="_blank" rel="noreferrer"><span class="resource-index">04</span><span><strong>Conseil de sécurité de l’ONU</strong><small>Mandats, séances et résolutions</small></span><b>↗</b></a>
      </div>
    </div></section>

    <section class="section-wrap section-block" id="opportunities"><div class="section-heading"><div><div class="eyebrow">PRENEZ VOTRE PROCHAIN ÉLAN</div><h2>Les opportunités <span>vous attendent.</span></h2></div><a class="text-link" href="../opportunities.html" hreflang="en">Partager une opportunité</a></div>
      <div class="opportunity-grid">
        <article class="opportunity-card"><span class="opportunity-type">RECRUTEMENT AU BUREAU</span><h3>Trouvez votre prochaine présidence</h3><p>Découvrez les appels à présidents, vice-présidents et secrétariats.</p><a href="../opportunities.html" hreflang="en">Explorer les opportunités</a></article>
        <article class="opportunity-card"><span class="opportunity-type">APPRENTISSAGE ET ÉCHANGES</span><h3>Faites sortir la diplomatie de votre campus</h3><p>Trouvez des forums de jeunesse, des débats et des expériences internationales.</p><a href="../opportunities.html" hreflang="en">Explorer les opportunités</a></article>
        <article class="opportunity-card"><span class="opportunity-type">COMMUNAUTÉ</span><h3>Rencontrez des gens qui partagent votre élan</h3><p>Échangez avec des délégués, des membres de bureau et des organisateurs.</p><a href="../people.html" hreflang="en">Rejoindre la communauté</a></article>
      </div>
      <p class="fr-note">Cette rubrique n’existe qu’en anglais pour l’instant, comme l’annuaire des membres, les fiches de conférence et les pages de positions des pays. Les pages de cette édition française le disent quand elles y renvoient.</p>
    </section>

    <section class="join-section" id="join"><div class="section-wrap join-inner"><div class="eyebrow">UNE COMMUNAUTÉ, PAS SEULEMENT UN ANNUAIRE</div><h2>Il y a une place<br><span>pour votre voix.</span></h2><p>MOON est une initiative communautaire indépendante pour l’écosystème MUN marocain. Aidez-nous à rendre les opportunités et les savoirs plus faciles à trouver.</p><a class="button button-primary" href="mailto:hello@moonmunmorocco.org?subject=Rejoindre%20MOON">Participer</a></div></section>
  </main>'''

CALENDRIER = '''  <main>
<section class="section-wrap page-hero"><div class="eyebrow">CALENDRIER MUN</div><h1 class="page-title">Le calendrier MUN <span>marocain.</span></h1><p class="section-lede">Toutes les conférences au même endroit. Choisissez une conférence pour voir ses dates, ses frais, qui peut s’inscrire, et la part de tout cela que l’organisateur a réellement confirmée.</p></section>
    <section class="section-wrap cal-layout">
      <div class="cal-card">
        <div class="cal-head">
          <h2 class="cal-title" id="calTitle"></h2>
          <div class="cal-nav">
            <button type="button" id="calPrev" aria-label="Mois précédent">←</button>
            <button type="button" id="calToday">Aujourd’hui</button>
            <button type="button" id="calNext" aria-label="Mois suivant">→</button>
          </div>
        </div>
        <div class="cal-grid" id="calGrid" role="grid" aria-label="Calendrier MUN"></div>
        <div class="cal-legend" id="calLegend"></div>
        <p class="fr-cal-note">Une bande de couleur continue sur plusieurs jours signale une conférence qui dure.</p>
      </div>
      <aside class="cal-side">
        <div class="cal-card">
          <div class="eyebrow">À VENIR</div>
          <div id="calUpcoming" class="upcoming-list"></div>
        </div>
        <div class="cal-card" id="calDetail" aria-live="polite"></div>
        <div class="cal-card" id="calUnconfirmed" hidden></div>
      </aside>
    </section>
    <section class="section-wrap cal-actions"><div class="btn-row"><a class="button button-primary button-small" href="../submit-conference.html" hreflang="en">+ Proposer une conférence</a></div><p class="demo-note">Les dates, les frais et les inscriptions sont vérifiés auprès des organisateurs et des annonces qui les portent, le plus récemment le 29 décembre 2026. Quand un organisateur n’a publié aucun frais, la fiche le dit au lieu de l’omettre. Confirmez auprès de l’organisateur avant de payer ou de vous déplacer.</p>
      <p class="fr-note">Ce calendrier est la liste vérifiée du dépôt, la même que celle de la page anglaise. <strong>Les fiches détaillées de chaque conférence et le formulaire de proposition n’existent qu’en anglais pour l’instant</strong> ; les liens de cette page y mènent et le disent.</p>
    </section>
  </main>'''

ACADEMIE = '''  <main>
<section class="section-wrap page-hero"><div class="eyebrow">ACADÉMIE MUN</div><h1 class="page-title">Du premier discours à <span>la tête de la salle.</span></h1><p class="section-lede">Choisissez un comité pour voir ses sujets et ses ordres du jour les plus courants, avec les articles, les vidéos, les sites et les déclarations officielles qui construiront votre recherche.</p></section>
    <section class="section-wrap section-block tight-top">
      <div class="section-heading"><div><div class="eyebrow">10 COMITÉS</div><h2>Choisissez votre <span>comité.</span></h2></div><p class="heading-note">Chaque comité a sa propre page.</p></div>
      <div class="conference-grid committee-grid"><a class="conference-card committee-card" href="comite-csn.html"><div class="card-top"><span class="card-tag">4 SUJETS</span><span class="card-year">AVANCÉ</span></div><div class="conference-symbol symbol-one">S</div><h3>CSNU</h3><p class="card-location">Conseil de sécurité des Nations unies</p><p class="card-desc">L’organe de l’ONU chargé au premier chef du maintien de la paix et de la sécurité internationales.</p><div class="card-bottom"><span class="status status-soon">Sujets, ordres du jour et sources</span><span class="card-arrow"></span></div></a><a class="conference-card committee-card" href="comite-spm.html"><div class="card-top"><span class="card-tag">5 SUJETS · ARABE</span><span class="card-year">INTERMÉDIAIRE</span></div><div class="conference-symbol symbol-two">M</div><h3>SPM</h3><p class="card-location">Simulation du Parlement marocain</p><p class="card-desc">Une simulation du parlement marocain à deux chambres, qui débat des projets de loi et des politiques publiques nationales.</p><div class="card-bottom"><span class="status status-soon">Sujets, ordres du jour et sources</span><span class="card-arrow"></span></div></a><a class="conference-card committee-card" href="comite-agnu.html"><div class="card-top"><span class="card-tag">4 SUJETS</span><span class="card-year">DÉBUTANT À INTERMÉDIAIRE</span></div><div class="conference-symbol symbol-three">G</div><h3>AGNU</h3><p class="card-location">Assemblée générale des Nations unies</p><p class="card-desc">Le principal organe délibérant, où tous les États membres de l’ONU ont une voix égale.</p><div class="card-bottom"><span class="status status-soon">Sujets, ordres du jour et sources</span><span class="card-arrow"></span></div></a><a class="conference-card committee-card" href="comite-cdh.html"><div class="card-top"><span class="card-tag">4 SUJETS</span><span class="card-year">INTERMÉDIAIRE</span></div><div class="conference-symbol symbol-one">H</div><h3>CDH</h3><p class="card-location">Conseil des droits de l’homme des Nations unies</p><p class="card-desc">L’organe de l’ONU qui promeut et protège les droits de l’homme dans le monde.</p><div class="card-bottom"><span class="status status-soon">Sujets, ordres du jour et sources</span><span class="card-arrow"></span></div></a><a class="conference-card committee-card" href="comite-oms.html"><div class="card-top"><span class="card-tag">4 SUJETS</span><span class="card-year">INTERMÉDIAIRE</span></div><div class="conference-symbol symbol-two">W</div><h3>OMS</h3><p class="card-location">Organisation mondiale de la Santé</p><p class="card-desc">L’agence de l’ONU qui dirige l’action internationale en santé publique.</p><div class="card-bottom"><span class="status status-soon">Sujets, ordres du jour et sources</span><span class="card-arrow"></span></div></a><a class="conference-card committee-card" href="comite-onu-femmes.html"><div class="card-top"><span class="card-tag">4 SUJETS</span><span class="card-year">DÉBUTANT À INTERMÉDIAIRE</span></div><div class="conference-symbol symbol-three">U</div><h3>ONU Femmes</h3><p class="card-location">ONU Femmes et la Commission de la condition de la femme</p><p class="card-desc">L’entité de l’ONU pour l’égalité des sexes et l’autonomisation des femmes et des filles.</p><div class="card-bottom"><span class="status status-soon">Sujets, ordres du jour et sources</span><span class="card-arrow"></span></div></a><a class="conference-card committee-card" href="comite-ua.html"><div class="card-top"><span class="card-tag">4 SUJETS</span><span class="card-year">INTERMÉDIAIRE</span></div><div class="conference-symbol symbol-one">A</div><h3>UA</h3><p class="card-location">Union africaine</p><p class="card-desc">L’organisation continentale de 55 États membres, qui œuvre à l’unité, à la paix et au développement en Afrique.</p><div class="card-bottom"><span class="status status-soon">Sujets, ordres du jour et sources</span><span class="card-arrow"></span></div></a><a class="conference-card committee-card" href="comite-ue.html"><div class="card-top"><span class="card-tag">4 SUJETS</span><span class="card-year">INTERMÉDIAIRE À AVANCÉ</span></div><div class="conference-symbol symbol-two">E</div><h3>UE</h3><p class="card-location">Union européenne (Conseil de l’UE)</p><p class="card-desc">L’Union de 27 États membres, qui façonne le droit et les politiques d’un marché unique et au-delà.</p><div class="card-bottom"><span class="status status-soon">Sujets, ordres du jour et sources</span><span class="card-arrow"></span></div></a><a class="conference-card committee-card" href="comite-unesco.html"><div class="card-top"><span class="card-tag">4 SUJETS</span><span class="card-year">DÉBUTANT À INTERMÉDIAIRE</span></div><div class="conference-symbol symbol-three">N</div><h3>UNESCO</h3><p class="card-location">UNESCO</p><p class="card-desc">L’agence de l’ONU pour l’éducation, les sciences, la culture et la communication.</p><div class="card-bottom"><span class="status status-soon">Sujets, ordres du jour et sources</span><span class="card-arrow"></span></div></a><a class="conference-card committee-card" href="comite-pnue.html"><div class="card-top"><span class="card-tag">4 SUJETS</span><span class="card-year">DÉBUTANT À INTERMÉDIAIRE</span></div><div class="conference-symbol symbol-one">P</div><h3>PNUE</h3><p class="card-location">Programme des Nations unies pour l’environnement</p><p class="card-desc">L’autorité mondiale de référence sur l’environnement au sein du système onusien.</p><div class="card-bottom"><span class="status status-soon">Sujets, ordres du jour et sources</span><span class="card-arrow"></span></div></a></div>
      <p class="demo-note">Positions des pays : ce que chaque délégation défend sur les sujets de son comité, avec une source par entrée. Ces pages n’existent qu’en anglais pour l’instant : <a href="../unsc-stances.html" hreflang="en" style="border-bottom:1px solid currentColor">CSNU</a>, <a href="../mps-stances.html" hreflang="en" style="border-bottom:1px solid currentColor">SPM</a>, <a href="../unga-stances.html" hreflang="en" style="border-bottom:1px solid currentColor">AGNU</a>, <a href="../unhrc-stances.html" hreflang="en" style="border-bottom:1px solid currentColor">CDH</a>, <a href="../who-stances.html" hreflang="en" style="border-bottom:1px solid currentColor">OMS</a>, <a href="../unwomen-stances.html" hreflang="en" style="border-bottom:1px solid currentColor">ONU Femmes</a>, <a href="../au-stances.html" hreflang="en" style="border-bottom:1px solid currentColor">UA</a>, <a href="../eu-stances.html" hreflang="en" style="border-bottom:1px solid currentColor">UE</a>, <a href="../unesco-stances.html" hreflang="en" style="border-bottom:1px solid currentColor">UNESCO</a>, <a href="../unep-stances.html" hreflang="en" style="border-bottom:1px solid currentColor">PNUE</a>.</p>
      <p class="demo-note">Les sujets reprennent les ordres du jour les plus souvent simulés en MUN. Ce ne sont pas les ordres du jour officiels d’une conférence en particulier : suivez toujours le guide de fond de votre conférence.</p>
    </section>
    <section class="academy-section"><div class="section-wrap academy-layout">
      <div><div class="eyebrow">APPRENDRE LE MÉTIER</div><h2>Des compétences pour <span>chaque rôle.</span></h2><p class="section-lede">La connaissance du comité, c’est la moitié du travail. Construisez l’autre moitié avec des guides sur la procédure, la recherche, la parole et la présidence.</p><a class="button button-primary" href="../resources.html" hreflang="en">Parcourir les ressources</a></div>
      <div class="learning-paths">
      <a class="path-card" href="https://outreach.un.org/mun/" target="_blank" rel="noopener"><span class="path-number">01</span><span><strong>Les fondamentaux du MUN</strong><small>Règles, rôles et fonctionnement des comités</small></span><b>↗</b></a>
      <a class="path-card" href="boite-a-outils.html#planner"><span class="path-number">02</span><span><strong>Recherche et notes de position</strong><small>Construire une position nationale claire et crédible</small></span></a>
      <a class="path-card" href="articles.html"><span class="path-number">03</span><span><strong>Prise de parole et débat</strong><small>Guides sur les discours, le caucus et l’art d’être entendu</small></span></a>
      <a class="path-card" href="../chair.html" hreflang="en"><span class="path-number">04</span><span><strong>Présidence et bureau</strong><small>Conduire une séance avec la console de présidence (en anglais)</small></span></a></div>
    </div></section>
  </main>'''

OUTILS = '''  <main>
    <section class="section-wrap page-hero">
      <div class="eyebrow">BOÎTE À OUTILS · GUIDES ET PRÉPARATION</div>
      <h1 class="page-title">Connaître les règles. <span>Préparer sa position.</span></h1>
      <p class="section-lede">Deux choses qu’un délégué utilise toute la séance : un guide des motions et des points que vous entendez en comité, et un planificateur pour la note de position que vous devez écrire. Cherchez ce que fait une motion et quand l’utiliser, puis construisez votre plan. Rien de ce que vous tapez ne quitte ce navigateur.</p>
      <div class="c-card chair-link">
        <p>Vous présidez la séance ? La console de présidence a sa propre page.</p>
        <a class="button button-outline button-small" href="../chair.html" hreflang="en">Ouvrir la console de présidence (en anglais)</a>
      </div>
    </section>
    <section class="section-wrap toolkit-body">
      <div class="c-card" id="motions">
        <h2 class="eyebrow">GUIDE DES MOTIONS</h2>
        <p class="section-lede guide-lede">Les motions et les points les plus courants. La formulation et l’ordre varient selon la conférence : suivez votre règlement intérieur.</p>
        <div class="table-wrap"><table class="motion-table"><thead><tr><th>Motion ou point</th><th>Ce qu’elle fait</th><th>Quand l’utiliser</th></tr></thead><tbody><tr><th scope="row">Fixer l’ordre du jour</th><td>Choisit le sujet que le comité débat en premier.</td><td>Au tout début de la séance.</td></tr><tr><th scope="row">Ouvrir la liste des orateurs</th><td>Lance le débat formel, avec des orateurs dans l’ordre.</td><td>Une fois l’ordre du jour fixé.</td></tr><tr><th scope="row">Caucus modéré</th><td>Des discours courts et chronométrés sur un sous-sujet précis. Précisez le sujet, la durée totale et le temps de parole.</td><td>Pendant le débat, pour concentrer la discussion.</td></tr><tr><th scope="row">Caucus non modéré</th><td>Un temps libre pour discuter, négocier et rédiger des textes. Précisez la durée.</td><td>Quand les délégués doivent former des blocs et rédiger.</td></tr><tr><th scope="row">Présenter un document de travail ou un projet de résolution</th><td>Présente des propositions écrites que le comité examine.</td><td>Une fois assez de parrains et de signataires inscrits.</td></tr><tr><th scope="row">Rappel au règlement</th><td>Corrige une erreur de procédure ou un écart aux règles.</td><td>À tout moment, mais seulement sur la procédure.</td></tr><tr><th scope="row">Point de privilège personnel</th><td>Demande un confort matériel : parler plus fort, changer de salle.</td><td>À tout moment ; ne peut pas interrompre un orateur sauf urgence.</td></tr><tr><th scope="row">Question de procédure</th><td>Pose au président une question sur les règles ou sur la suite.</td><td>Quand la parole est ouverte.</td></tr><tr><th scope="row">Point d’information</th><td>Pose une question à l’orateur après son discours.</td><td>Quand l’orateur a cédé son temps aux questions.</td></tr><tr><th scope="row">Droit de réponse</th><td>Répond à une remarque qui a insulté votre pays.</td><td>Juste après la remarque ; le président décide.</td></tr><tr><th scope="row">Clore le débat</th><td>Met fin au débat sur le point en cours et passe au vote.</td><td>Quand la plupart des délégués sont prêts à voter.</td></tr><tr><th scope="row">Lever la séance</th><td>Met fin à la séance jusqu’à la prochaine réunion prévue.</td><td>À la fin d’une séance.</td></tr></tbody></table></div>
      </div>
      <div class="c-card planner" id="planner">
        <h2 class="eyebrow">PLANIFICATEUR DE NOTE DE POSITION</h2>
        <p class="section-lede guide-lede">Remplissez chaque partie, puis copiez ou téléchargez votre plan. Tout reste dans votre navigateur.</p>
        <div class="planner-grid">
          <label>Pays ou délégation<input id="pp-country" placeholder="ex. Maroc"></label>
          <label>Comité<input id="pp-committee" placeholder="ex. CDH"></label>
          <label class="wide">Sujet<input id="pp-topic" placeholder="ex. Liberté d’expression et droits numériques"></label>
          <label class="wide">1. Contexte : quel est le problème, et pourquoi compte-t-il ?<textarea id="pp-bg" rows="4"></textarea></label>
          <label class="wide">2. Action internationale passée : traités, résolutions, programmes<textarea id="pp-past" rows="4"></textarea></label>
          <label class="wide">3. Position de votre pays : déclarations, lois, votes<textarea id="pp-pos" rows="4"></textarea></label>
          <label class="wide">4. Solutions proposées : précises, financées et mesurables<textarea id="pp-sol" rows="4"></textarea></label>
          <label class="wide">5. Sources : liens et documents utilisés<textarea id="pp-src" rows="3"></textarea></label>
        </div>
        <div class="timer-actions"><button type="button" class="button button-primary" id="ppCopy">Copier le plan</button><button type="button" class="button button-ghost" id="ppDownload">Télécharger en .txt</button><button type="button" class="button button-ghost" id="ppClear">Effacer</button></div>
      </div>
    </section>
  </main>'''

ARTICLES = '''  <main>
<section class="section-wrap page-hero"><div class="eyebrow">ARTICLES</div><h1 class="page-title">Lire, apprendre <span>et débattre.</span></h1><p class="section-lede">Guides, analyses et récits de la communauté MUN marocaine.</p></section>
    <section class="section-wrap section-block tight-top">
      <h2 class="sr-only">Tous les articles</h2><div id="artRoot"><noscript><p class="empty">Activez JavaScript pour lire les guides et les articles de la communauté MOON.</p></noscript></div>
      <p class="fr-note"><strong>Les articles sont écrits en anglais pour l’instant.</strong> Cette page les liste en français, mais les titres et les résumés restent dans leur langue d’origine : une version française d’un article serait une autre lecture de son auteur, pas une traduction. <a href="../articles.html" hreflang="en">Ouvrir l’index anglais</a>.</p>
    </section>
  </main>'''

PAGES = {
    'index.html': dict(
        en_slug='index.html',
        title='MOON — MUN Maroc',
        desc='MOON — la plateforme communautaire du Maroc pour les Model United Nations. Trouvez les conférences, développez vos compétences et rencontrez la communauté MUN marocaine.',
        body=HOME,
        extra_scripts=('fr-conferences.js', 'fr-home.js'),
    ),
    'calendrier.html': dict(
        en_slug='calendar.html',
        title='Calendrier MUN — MOON MUN Maroc',
        desc='Calendrier des conférences Model United Nations au Maroc : les dates, les frais et la possibilité de s’inscrire, avec tout ce que les organisateurs n’ont pas publié signalé comme non publié.',
        body=CALENDRIER,
        extra_scripts=('fr-conferences.js', 'fr-calendrier.js'),
    ),
    'academie.html': dict(
        en_slug='academy.html',
        title='Académie MUN — MOON MUN Maroc',
        desc='Dix comités MUN incontournables, avec leurs sujets les plus courants, leurs ordres du jour et leurs sources.',
        body=ACADEMIE,
    ),
    'boite-a-outils.html': dict(
        en_slug='toolkit.html',
        title='Boîte à outils MUN : guide des motions et planificateur de note de position — MOON MUN Maroc',
        desc='Un guide des motions et un planificateur de note de position pour les délégués MUN : ce que fait chaque motion courante, quand l’utiliser, et un planificateur qui transforme vos recherches en plan. Fonctionne hors ligne.',
        body=OUTILS,
        extra_scripts=('fr-toolkit.js',),
    ),
    'articles.html': dict(
        en_slug='articles.html',
        title='Articles — MOON MUN Maroc',
        desc='Articles sur les Model United Nations, la diplomatie et la communauté MUN marocaine.',
        body=ARTICLES,
        extra_scripts=('../md.js', '../guides.js', 'fr-articles.js'),
    ),
}
