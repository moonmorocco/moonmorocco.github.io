# -*- coding: utf-8 -*-
"""Contenu des cinq pages françaises de base : accueil, calendrier, académie,
boîte à outils, articles. Chaque entrée de PAGES devient une page de /fr/."""

import json as _json
import os as _os

_MONTHS_FR = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet',
              'août', 'septembre', 'octobre', 'novembre', 'décembre']


def _checked_fr():
    """The date the conference data was last re-checked, read from the data file."""
    path = _os.path.join(_os.path.dirname(_os.path.abspath(__file__)), 'conferences-2026-27.json')
    try:
        with open(path, encoding='utf-8') as fh:
            iso = _json.load(fh).get('checked') or ''
        year, month, day = [int(part) for part in iso.split('-')]
        return '%d %s %d' % (day, _MONTHS_FR[month - 1], year)
    except Exception:
        return ''


CHECKED_FR = _checked_fr()
CHECKED_FR_NOTE = ('le plus récemment le ' + CHECKED_FR) if CHECKED_FR else 'à jour'

HOME = '''  <main>
    <section class="hero section-wrap" id="home">
      <div class="hero-copy">
        <h1>Chaque conférence.<br>Ce qu’elle coûte.<br><span>Qui peut y entrer.</span></h1>
        <p class="hero-lede">La saison MUN marocaine au même endroit. Les dates, les frais et la possibilité réelle de s’inscrire, chaque ligne indiquant si elle vient de l’organisateur ou d’une annonce.</p>
        <div class="hero-buttons"><a class="button button-primary" href="calendrier.html">Ouvrir le calendrier</a><a class="button button-ghost" href="academie.html">Découvrir l’académie</a></div>
        <div class="hero-proof"><span>Conçu pour les délégués, les membres du bureau et les organisateurs</span></div>
      </div>
      <!-- hero-board:start --><!-- hero-board:end -->
    </section>
    <section class="section-wrap section-block" id="conferences">
      <div class="section-heading"><div><h2>Les conférences <span>de la saison.</span></h2></div><a class="text-link" href="calendrier.html">Ouvrir tout le calendrier</a></div>
      <div class="filter-bar"><div class="search-box"><span class="search-icon" aria-hidden="true"><svg viewBox="0 0 20 20" width="17" height="17" focusable="false"><circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" stroke-width="1.7"/><line x1="12.7" y1="12.7" x2="17" y2="17" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg></span><input id="conferenceSearch" type="search" placeholder="Rechercher une conférence, une ville ou un comité…" aria-label="Rechercher une conférence"></div></div>
      <div class="conference-grid" id="conferenceGrid">
        <article class="conference-card is-skeleton" aria-hidden="true"></article>
        <article class="conference-card is-skeleton" aria-hidden="true"></article>
        <article class="conference-card is-skeleton" aria-hidden="true"></article>
      </div>
      <noscript><p class="demo-note">Le calendrier a besoin de JavaScript. <a class="text-link" href="calendrier.html">Ouvrez-le ici</a>.</p></noscript>
      <p class="demo-note">Les dates, les frais et les inscriptions sont vérifiés auprès des organisateurs et des annonces qui les publient, ''' + CHECKED_FR_NOTE + '''. Chaque fiche dit qui a confirmé quoi. Confirmez auprès de l’organisateur avant de payer ou de vous déplacer.</p>
      <p class="fr-note">Les fiches détaillées de chaque conférence n’existent qu’en anglais pour l’instant : les cartes ci-dessus ouvrent la page anglaise. <a href="calendrier.html">Le calendrier français</a> donne les mêmes dates, les mêmes frais et le même état des inscriptions.</p>
    </section>

    <section class="academy-section" id="academy"><div class="section-wrap academy-layout">
      <div><h2>Des guides pour les délégués<br>et <span>les présidents.</span></h2><p class="section-lede">Quatre parcours courts : le fonctionnement d’un comité, la recherche sur un pays, la prise de parole et la présidence. Chacun réunit des guides pratiques à suivre à votre rythme.</p><a class="button button-primary" href="academie.html">Explorer l’académie MUN</a></div>
      <div class="learning-paths">
        <a class="path-card" href="academie.html"><span class="path-number">01</span><span><strong>Les fondamentaux du MUN</strong><small>Règles, rôles et fonctionnement des comités</small></span></a>
        <a class="path-card" href="academie.html"><span class="path-number">02</span><span><strong>Recherche et notes de position</strong><small>Construire une position nationale claire et crédible</small></span></a>
        <a class="path-card" href="academie.html"><span class="path-number">03</span><span><strong>Prise de parole et débat</strong><small>Faire compter vos arguments</small></span></a>
        <a class="path-card" href="academie.html"><span class="path-number">04</span><span><strong>Présidence et bureau</strong><small>Conduire un comité juste et vivant</small></span></a>
      </div>
    </div></section>

    <section class="section-wrap section-block" id="toolkit">
      <div class="section-heading"><div><h2>Votre <span>boîte à outils</span> MUN.</h2></div></div>
      <div class="toolkit-layout">
        <article class="tool-feature">
          <h3>Minuteur de parole</h3>
          <p>Réglez le temps, lancez-vous, et regardez les chiffres tourner. Il fonctionne dans le navigateur, donc dans une salle sans wifi.</p>
          <div class="timer-display" id="timerDisplay">01:00</div>
          <div class="timer-controls"><button id="timerStart">Démarrer</button><button id="timerReset">Réinitialiser</button></div>
        </article>
        <ul class="tool-list">
          <li><a href="boite-a-outils.html#motions"><strong>Guide des motions</strong><span>Quoi dire, et quand, pour un rappel au règlement, une motion de suspension du débat, et le reste de la procédure qu’un président attend.</span></a></li>
          <li><a href="boite-a-outils.html#planner"><strong>Planificateur de note de position</strong><span>Quatre questions à remplir avant d’écrire : ce que votre pays a fait, ce qu’il veut, qui est d’accord avec lui, et ce qu’il échangera.</span></a></li>
        </ul>
      </div>
    </section>

    <section class="resource-section" id="resources"><div class="section-wrap resource-layout">
      <div><h2>Les sources que les délégués<br><span>citent vraiment.</span></h2><p class="section-lede">Résolutions, votes, arrêts et mandats, sur les sites qui les publient. Tout est gratuit, sans compte.</p></div>
      <div class="resource-list">
        <a href="https://www.un.org/fr/" target="_blank" rel="noreferrer"><span><strong>Nations unies</strong><small>Actualités, documents et informations officiels de l’ONU</small></span><b aria-hidden="true"><svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true" focusable="false"><path d="M4.5 11.5 11.5 4.5M6 4.5h5.5V10" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></b></a>
        <a href="https://digitallibrary.un.org/" target="_blank" rel="noreferrer"><span><strong>Bibliothèque numérique de l’ONU</strong><small>Résolutions, votes et documents</small></span><b aria-hidden="true"><svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true" focusable="false"><path d="M4.5 11.5 11.5 4.5M6 4.5h5.5V10" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></b></a>
        <a href="https://www.icj-cij.org/fr/accueil" target="_blank" rel="noreferrer"><span><strong>Cour internationale de justice</strong><small>Affaires, arrêts et avis consultatifs</small></span><b aria-hidden="true"><svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true" focusable="false"><path d="M4.5 11.5 11.5 4.5M6 4.5h5.5V10" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></b></a>
        <a href="https://www.un.org/securitycouncil/fr" target="_blank" rel="noreferrer"><span><strong>Conseil de sécurité de l’ONU</strong><small>Mandats, séances et résolutions</small></span><b aria-hidden="true"><svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true" focusable="false"><path d="M4.5 11.5 11.5 4.5M6 4.5h5.5V10" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></b></a>
      </div>
    </div></section>

    <section class="section-wrap section-block" id="opportunities"><div class="section-heading"><div><h2>Présider un comité, ou candidater à un programme.</h2></div><a class="text-link" href="../opportunities.html" hreflang="en">Tout ce qui est ouvert</a></div>
      <ul class="opp-list">
        <li><a href="../opportunities.html" hreflang="en"><strong>Recrutement au bureau</strong><span>Appels à présidents, vice-présidents et secrétariats des conférences de la saison.</span></a></li>
        <li><a href="../opportunities.html" hreflang="en"><strong>Programmes officiels</strong><span>UN Youth Office, UN Volunteers, stages à l’ONU, échanges Erasmus+. Nous ne les organisons pas, donc vérifiez l’éligibilité auprès de l’organisateur.</span></a></li>
        <li><a href="../opportunities.html#share" hreflang="en"><strong>Publier le vôtre</strong><span>Envoyez-nous une conférence, un appel ou une offre et nous la publions, avec la date de vérification.</span></a></li>
      </ul>
      <p class="fr-note">Cette rubrique n’existe qu’en anglais pour l’instant, comme l’annuaire des membres, les fiches de conférence et les pages de positions des pays. Les pages de cette édition française le disent quand elles y renvoient.</p>
    </section>

    <section class="join-section" id="join"><div class="section-wrap join-inner"><h2>Envoyez-nous une conférence,<br>ou <span>écrivez pour MOON.</span></h2><p>MOON est une initiative communautaire indépendante pour l’écosystème MUN marocain. Si vous organisez une conférence, envoyez les dates et les frais : nous les vérifions. Si vous écrivez, nous publions les textes des délégués.</p><a class="button button-primary" href="mailto:hello@moonmunmorocco.org?subject=Rejoindre%20MOON">Participer</a></div></section>
  </main>'''

CALENDRIER = '''  <main>
<section class="section-wrap page-hero"><h1 class="page-title">Le calendrier MUN <span>marocain.</span></h1><p class="section-lede">Toutes les conférences au même endroit. Choisissez une conférence pour voir ses dates, ses frais, qui peut s’inscrire, et la part de tout cela que l’organisateur a réellement confirmée.</p></section>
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
<h3 class="block-title">À venir</h3>          <div id="calUpcoming" class="upcoming-list"></div>
        </div>
        <div class="cal-card" id="calDetail" aria-live="polite"></div>
        <div class="cal-card" id="calUnconfirmed" hidden></div>
      </aside>
    </section>
    <section class="section-wrap cal-actions"><div class="btn-row"><a class="button button-primary button-small" href="../submit-conference.html" hreflang="en">+ Proposer une conférence</a></div><p class="demo-note">Les dates, les frais et les inscriptions sont vérifiés auprès des organisateurs et des annonces qui les portent, ''' + CHECKED_FR_NOTE + '''. Quand un organisateur n’a publié aucun frais, la fiche le dit au lieu de l’omettre. Confirmez auprès de l’organisateur avant de payer ou de vous déplacer.</p>
      <p class="fr-note">Ce calendrier est la liste vérifiée du dépôt, la même que celle de la page anglaise. <strong>Les fiches détaillées de chaque conférence et le formulaire de proposition n’existent qu’en anglais pour l’instant</strong> ; les liens de cette page y mènent et le disent.</p>
    </section>
  </main>'''

ACADEMIE = '''  <main>
<section class="section-wrap page-hero"><h1 class="page-title">Des guides pour les délégués et <span>les présidents.</span></h1><p class="section-lede">Choisissez un comité pour voir ses sujets et ses ordres du jour les plus courants, avec les articles, les vidéos, les sites et les déclarations officielles qui construiront votre recherche.</p></section>
    <section class="section-wrap section-block tight-top">
      <div class="section-heading"><div><h2>Choisissez votre <span>comité.</span></h2></div><p class="heading-note">Chaque comité a sa propre page.</p></div>
      <div class="tips-card country-start">
        <div class="country-start-copy">
          <h2>Choisissez votre délégation.</h2>
          <p>Neuf comités ont une vue par pays. Choisissez le vôtre pour voir où il se situe, sujet par sujet, avec une source par entrée.</p>
        </div>
        <form class="country-start-form" action="positions-pays.html" method="get">
          <label for="startCountry">Votre pays</label>
          <select id="startCountry" name="c">
<!-- country-options:start -->
<!-- country-options:end -->
          </select>
          <button class="button button-small button-primary" type="submit">Voir ma délégation</button>
        </form>
      </div>
      <div class="conference-grid committee-grid"><div class="committee-item"><div class="conference-card committee-card"><a class="card-cover" href="comite-csn.html" aria-label="CSNU"></a><div class="card-top"><span class="card-tag">7 sujets</span><span class="card-year">Avancé</span></div><h3>CSNU</h3><p class="card-location">Conseil de sécurité des Nations unies</p><p class="card-desc">L’organe de l’ONU chargé au premier chef du maintien de la paix et de la sécurité internationales.</p><div class="card-bottom"><span class="status status-soon">Sujets, ordres du jour et sources</span><a class="card-stance" href="../unsc-stances.html" hreflang="en">Positions des pays</a></div></div></div><div class="committee-item"><div class="conference-card committee-card"><a class="card-cover" href="comite-spm.html" aria-label="SPM"></a><div class="card-top"><span class="card-tag">5 sujets · arabe</span><span class="card-year">Intermédiaire</span></div><h3>SPM</h3><p class="card-location">Simulation du Parlement marocain</p><p class="card-desc">Une simulation du parlement marocain à deux chambres, qui débat des projets de loi et des politiques publiques nationales.</p><div class="card-bottom"><span class="status status-soon">Sujets, ordres du jour et sources</span><a class="card-stance" href="../mps-stances.html" hreflang="en">Positions des pays</a></div></div></div><div class="committee-item"><div class="conference-card committee-card"><a class="card-cover" href="comite-agnu.html" aria-label="AGNU"></a><div class="card-top"><span class="card-tag">5 sujets</span><span class="card-year">Débutant à intermédiaire</span></div><h3>AGNU</h3><p class="card-location">Assemblée générale des Nations unies</p><p class="card-desc">Le principal organe délibérant, où tous les États membres de l’ONU ont une voix égale.</p><div class="card-bottom"><span class="status status-soon">Sujets, ordres du jour et sources</span><a class="card-stance" href="../unga-stances.html" hreflang="en">Positions des pays</a></div></div></div><div class="committee-item"><div class="conference-card committee-card"><a class="card-cover" href="comite-cdh.html" aria-label="CDH"></a><div class="card-top"><span class="card-tag">4 sujets</span><span class="card-year">Intermédiaire</span></div><h3>CDH</h3><p class="card-location">Conseil des droits de l’homme des Nations unies</p><p class="card-desc">L’organe de l’ONU qui promeut et protège les droits de l’homme dans le monde.</p><div class="card-bottom"><span class="status status-soon">Sujets, ordres du jour et sources</span><a class="card-stance" href="../unhrc-stances.html" hreflang="en">Positions des pays</a></div></div></div><div class="committee-item"><div class="conference-card committee-card"><a class="card-cover" href="comite-oms.html" aria-label="OMS"></a><div class="card-top"><span class="card-tag">5 sujets</span><span class="card-year">Intermédiaire</span></div><h3>OMS</h3><p class="card-location">Organisation mondiale de la Santé</p><p class="card-desc">L’agence de l’ONU qui dirige l’action internationale en santé publique.</p><div class="card-bottom"><span class="status status-soon">Sujets, ordres du jour et sources</span><a class="card-stance" href="../who-stances.html" hreflang="en">Positions des pays</a></div></div></div><div class="committee-item"><div class="conference-card committee-card"><a class="card-cover" href="comite-onu-femmes.html" aria-label="ONU Femmes"></a><div class="card-top"><span class="card-tag">4 sujets</span><span class="card-year">Débutant à intermédiaire</span></div><h3>ONU Femmes</h3><p class="card-location">ONU Femmes et la Commission de la condition de la femme</p><p class="card-desc">L’entité de l’ONU pour l’égalité des sexes et l’autonomisation des femmes et des filles.</p><div class="card-bottom"><span class="status status-soon">Sujets, ordres du jour et sources</span><a class="card-stance" href="../unwomen-stances.html" hreflang="en">Positions des pays</a></div></div></div><div class="committee-item"><div class="conference-card committee-card"><a class="card-cover" href="comite-ua.html" aria-label="UA"></a><div class="card-top"><span class="card-tag">5 sujets</span><span class="card-year">Intermédiaire</span></div><h3>UA</h3><p class="card-location">Union africaine</p><p class="card-desc">L’organisation continentale de 55 États membres, qui œuvre à l’unité, à la paix et au développement en Afrique.</p><div class="card-bottom"><span class="status status-soon">Sujets, ordres du jour et sources</span><a class="card-stance" href="../au-stances.html" hreflang="en">Positions des pays</a></div></div></div><div class="committee-item"><div class="conference-card committee-card"><a class="card-cover" href="comite-ue.html" aria-label="UE"></a><div class="card-top"><span class="card-tag">4 sujets</span><span class="card-year">Intermédiaire à avancé</span></div><h3>UE</h3><p class="card-location">Union européenne (Conseil de l’UE)</p><p class="card-desc">L’Union de 27 États membres, qui façonne le droit et les politiques d’un marché unique et au-delà.</p><div class="card-bottom"><span class="status status-soon">Sujets, ordres du jour et sources</span><a class="card-stance" href="../eu-stances.html" hreflang="en">Positions des pays</a></div></div></div><div class="committee-item"><div class="conference-card committee-card"><a class="card-cover" href="comite-unesco.html" aria-label="UNESCO"></a><div class="card-top"><span class="card-tag">4 sujets</span><span class="card-year">Débutant à intermédiaire</span></div><h3>UNESCO</h3><p class="card-location">UNESCO</p><p class="card-desc">L’agence de l’ONU pour l’éducation, les sciences, la culture et la communication.</p><div class="card-bottom"><span class="status status-soon">Sujets, ordres du jour et sources</span><a class="card-stance" href="../unesco-stances.html" hreflang="en">Positions des pays</a></div></div></div><div class="committee-item"><div class="conference-card committee-card"><a class="card-cover" href="comite-pnue.html" aria-label="PNUE"></a><div class="card-top"><span class="card-tag">4 sujets</span><span class="card-year">Débutant à intermédiaire</span></div><h3>PNUE</h3><p class="card-location">Programme des Nations unies pour l’environnement</p><p class="card-desc">L’autorité mondiale de référence sur l’environnement au sein du système onusien.</p><div class="card-bottom"><span class="status status-soon">Sujets, ordres du jour et sources</span><a class="card-stance" href="../unep-stances.html" hreflang="en">Positions des pays</a></div></div></div></div>
      <p class="demo-note">Les sujets reprennent les ordres du jour les plus souvent simulés en MUN. Ce ne sont pas les ordres du jour officiels d’une conférence en particulier : suivez toujours le guide de fond de votre conférence.</p>
    </section>
    <section class="academy-section"><div class="section-wrap academy-layout">
      <div><h2>Des compétences pour <span>chaque rôle.</span></h2><p class="section-lede">La connaissance du comité, c’est la moitié du travail. Construisez l’autre moitié avec des guides sur la procédure, la recherche, la parole et la présidence.</p><a class="button button-primary" href="../resources.html" hreflang="en">Parcourir les ressources</a></div>
      <div class="learning-paths">
      <a class="path-card" href="https://outreach.un.org/mun/" target="_blank" rel="noopener"><span class="path-number">01</span><span><strong>Les fondamentaux du MUN</strong><small>Règles, rôles et fonctionnement des comités</small></span><b aria-hidden="true"><svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true" focusable="false"><path d="M4.5 11.5 11.5 4.5M6 4.5h5.5V10" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></b></a>
      <a class="path-card" href="boite-a-outils.html#planner"><span class="path-number">02</span><span><strong>Recherche et notes de position</strong><small>Construire une position nationale claire et crédible</small></span></a>
      <a class="path-card" href="articles.html"><span class="path-number">03</span><span><strong>Prise de parole et débat</strong><small>Guides sur les discours, le caucus et l’art d’être entendu</small></span></a>
      <a class="path-card" href="../chair.html" hreflang="en"><span class="path-number">04</span><span><strong>Présidence et bureau</strong><small>Conduire une séance avec la console de présidence (en anglais)</small></span></a></div>
    </div></section>
  </main>'''

OUTILS = '''
  <main>
    <section class="section-wrap page-hero">
      <h1 class="page-title">Connaître les règles. <span>Mener votre séance.</span></h1>
      <p class="section-lede">Un minuteur de parole, le guide des motions, un constructeur de résolution qui gère la ponctuation et la numérotation, les termes que vous entendez dans les dix premières minutes, une liste de contrôle pour la veille et le planificateur de note de position. Tout fonctionne dans ce navigateur. Pas de compte, rien n’est envoyé, rien de ce que vous tapez ne quitte l’appareil.</p>
    </section>
    <div class="section-wrap"><nav class="topic-toc" aria-label="Sections de la boîte à outils"><a href="#timer">Minuteur de parole</a><a href="#motions">Motions</a><a href="#resolution">Constructeur de résolution</a><a href="#glossary">Glossaire</a><a href="#checklist">Liste de contrôle</a><a href="#planner">Note de position</a></nav></div>
    <section class="section-wrap toolkit-body">

      <div class="c-card tt-timer" id="timer">
        <h2 class="card-title">Minuteur de parole</h2>
        <p class="section-lede guide-lede">Réglez le temps de parole et lancez. Les chiffres virent à l’ambre à 15 secondes et au rouge à 5.</p>
        <div class="tt-clock-wrap">
          <div class="timer-big tt-clock" id="ttClock" role="timer" aria-label="Temps restant">1:00</div>
          <div class="timer-bar tt-bar"><div id="ttBar" style="width:100%"></div></div>
          <p class="tt-status" id="ttStatus" aria-live="polite">Prêt</p>
        </div>
        <div class="tt-controls">
          <button type="button" class="button button-primary" id="ttStart">Démarrer</button>
          <button type="button" class="button button-ghost" id="ttReset">Réinitialiser</button>
          <button type="button" class="button button-ghost" id="ttPlus">+30 s</button>
          <button type="button" class="button button-ghost" id="ttFull">Plein écran</button>
        </div>
        <div class="tt-set">
          <label class="tt-len" for="ttLen">Temps de parole
            <input id="ttLen" type="number" min="5" max="3600" step="5" value="60" inputmode="numeric" aria-label="Temps de parole en secondes">
            <span>secondes</span>
          </label>
          <div class="preset-row tt-presets" id="ttPresets" role="group" aria-label="Durées de parole courantes">
            <button type="button" data-sec="30">0:30</button>
            <button type="button" data-sec="45">0:45</button>
            <button type="button" data-sec="60">1:00</button>
            <button type="button" data-sec="90">1:30</button>
            <button type="button" data-sec="120">2:00</button>
            <button type="button" data-sec="180">3:00</button>
          </div>
          <label class="tt-sound" for="ttSound"><input type="checkbox" id="ttSound" checked> Son</label>
        </div>
        <p class="demo-note">La barre d’espace lance et met en pause, R réinitialise, tant que le minuteur est à l’écran. Fonctionne sans connexion une fois la page chargée.</p>
      </div>

      <div class="c-card" id="motions">
        <h2 class="card-title">Guide des motions</h2>
        <p class="section-lede guide-lede">Les motions et les points les plus courants. La formulation et l’ordre varient selon la conférence : suivez votre règlement intérieur.</p>
        <div class="table-wrap"><table class="motion-table"><thead><tr><th>Motion ou point</th><th>Ce qu’elle fait</th><th>Quand l’utiliser</th></tr></thead><tbody><tr><th scope="row">Fixer l’ordre du jour</th><td>Choisit le sujet que le comité débat en premier.</td><td>Au tout début de la séance.</td></tr><tr><th scope="row">Ouvrir la liste des orateurs</th><td>Lance le débat formel, avec des orateurs dans l’ordre.</td><td>Une fois l’ordre du jour fixé.</td></tr><tr><th scope="row">Caucus modéré</th><td>Des discours courts et chronométrés sur un sous-sujet précis. Précisez le sujet, la durée totale et le temps de parole.</td><td>Pendant le débat, pour concentrer la discussion.</td></tr><tr><th scope="row">Caucus non modéré</th><td>Un temps libre pour discuter, négocier et rédiger des textes. Précisez la durée.</td><td>Quand les délégués doivent former des blocs et rédiger.</td></tr><tr><th scope="row">Présenter un document de travail ou un projet de résolution</th><td>Présente des propositions écrites que le comité examine.</td><td>Une fois assez de parrains et de signataires inscrits.</td></tr><tr><th scope="row">Rappel au règlement</th><td>Corrige une erreur de procédure ou un écart aux règles.</td><td>À tout moment, mais seulement sur la procédure.</td></tr><tr><th scope="row">Point de privilège personnel</th><td>Demande un confort matériel : parler plus fort, changer de salle.</td><td>À tout moment ; ne peut pas interrompre un orateur sauf urgence.</td></tr><tr><th scope="row">Question de procédure</th><td>Pose au président une question sur les règles ou sur la suite.</td><td>Quand la parole est ouverte.</td></tr><tr><th scope="row">Point d’information</th><td>Pose une question à l’orateur après son discours.</td><td>Quand l’orateur a cédé son temps aux questions.</td></tr><tr><th scope="row">Droit de réponse</th><td>Répond à une remarque qui a insulté votre pays.</td><td>Juste après la remarque ; le président décide.</td></tr><tr><th scope="row">Clore le débat</th><td>Met fin au débat sur le point en cours et passe au vote.</td><td>Quand la plupart des délégués sont prêts à voter.</td></tr><tr><th scope="row">Lever la séance</th><td>Met fin à la séance jusqu’à la prochaine réunion prévue.</td><td>À la fin d’une séance.</td></tr></tbody></table></div>
      </div>

      <div class="c-card tt-res" id="resolution">
        <h2 class="card-title">Projet de résolution et document de travail</h2>
        <p class="section-lede guide-lede">Écrivez chaque clause une seule fois. Le constructeur pose la ponctuation, numérote les clauses du dispositif et lettre les sous-clauses (a, b, c). Collez le texte dans un document : les mots d’attaque arrivent en italique.</p>
        <div class="tt-build">
          <div class="tt-editor">
            <div class="planner-grid">
              <label>Comité<input id="rs-committee" placeholder="Conseil des droits de l’homme" autocomplete="off"></label>
              <label>Sujet<input id="rs-topic" placeholder="Liberté d’expression et droits numériques" autocomplete="off"></label>
              <label>Parrains<input id="rs-sponsors" placeholder="Maroc, Chili, Indonésie" autocomplete="off"></label>
              <label>Signataires<input id="rs-signatories" placeholder="12 délégations" autocomplete="off"></label>
            </div>
            <div class="tt-clause-head">
              <h3>Clauses du préambule</h3>
              <button type="button" class="tt-add" id="rsAddPre">Ajouter une clause</button>
            </div>
            <ol class="tt-clauses" id="rsPre"></ol>
            <div class="tt-clause-head">
              <h3>Clauses du dispositif</h3>
              <button type="button" class="tt-add" id="rsAddOp">Ajouter une clause</button>
            </div>
            <ol class="tt-clauses" id="rsOp"></ol>
            <div class="timer-actions tt-res-actions">
              <button type="button" class="button button-primary" id="rsCopy">Copier la résolution</button>
              <button type="button" class="button button-ghost" id="rsDownload">Télécharger en .txt</button>
            </div>
          </div>
          <div class="tt-preview">
            <h3 class="tt-preview-head">Aperçu</h3>
            <div class="tt-paper" id="rsPreview"></div>
            <p class="demo-note">Style onusien : une virgule après chaque clause du préambule, un point-virgule après chaque clause du dispositif, un point final à la fin. Un projet qui n’a qu’une seule clause du dispositif n’est pas numéroté. Certaines conférences soulignent les mots d’attaque au lieu de les mettre en italique. Dans d’autres guides, les clauses du dispositif s’appellent clauses opératives.</p>
          </div>
        </div>
        <datalist id="ttPreVerbs"><option>Affirmant</option><option>Alarmé par</option><option>Approuvant</option><option>Ayant adopté</option><option>Ayant entendu</option><option>Ayant examiné</option><option>Ayant reçu</option><option>Ayant étudié</option><option>Cherchant à</option><option>Conscient de</option><option>Considérant</option><option>Convaincu</option><option>Croyant</option><option>Déclarant</option><option>Déplorant</option><option>Désireux de</option><option>Exprimant sa reconnaissance</option><option>Gardant à l’esprit</option><option>Gardant présent à l’esprit</option><option>Guidé par</option><option>Insistant sur</option><option>Mettant l’accent sur</option><option>Notant</option><option>Notant avec préoccupation</option><option>Notant avec reconnaissance</option><option>Notant avec regret</option><option>Notant avec satisfaction</option><option>Observant</option><option>Pleinement conscient</option><option>Prenant conscience de</option><option>Prenant en compte</option><option>Prenant note</option><option>Profondément préoccupé</option><option>Profondément regrettant</option><option>Rappelant</option><option>Reconnaissant</option><option>Regrettant</option><option>Remplissant</option><option>Réaffirmant</option><option>Sachant</option><option>Se félicitant de</option><option>Se référant à</option><option>Soucieux de</option><option>Soulignant</option></datalist>
        <datalist id="ttOpVerbs"><option>Accepte</option><option>Affirme</option><option>Appelle</option><option>Appelle instamment</option><option>Approuve</option><option>Arrête</option><option>Attire l’attention sur</option><option>Autorise</option><option>Cherche à</option><option>Condamne</option><option>Condamne fermement</option><option>Confirme</option><option>Considère</option><option>Décide</option><option>Déclare</option><option>Déplore</option><option>Désigne</option><option>Encourage</option><option>Entérine</option><option>Exhorte</option><option>Exhorte instamment</option><option>Exprime l’espoir</option><option>Exprime sa reconnaissance</option><option>Félicite</option><option>Invite</option><option>Invite en outre</option><option>Prend note</option><option>Prend note de</option><option>Proclame</option><option>Prie</option><option>Prie en outre</option><option>Rappelle</option><option>Recommande</option><option>Recommande en outre</option><option>Regrette</option><option>Réaffirme</option><option>Souligne</option><option>Soutient</option><option>Suggère</option><option>Transmet</option></datalist>
      </div>

      <div class="c-card" id="glossary">
        <h2 class="card-title">Glossaire</h2>
        <p class="section-lede guide-lede">Ce que vous entendez dans les dix premières minutes, et ce qu’il faut faire quand vous l’entendez.</p>
        <dl class="tt-gloss">
          <div class="tt-gloss-item">
            <dt>Caucus modéré</dt>
            <dd><p>Un temps de séance découpé en discours courts sur un seul sous-sujet précis. La motion précise le sujet, la durée totale et le temps de parole.</p><p class="tt-do"><strong>Quand vous l’entendez</strong>Levez votre pancarte quand le président ouvre la parole, et faites un seul point sur le sous-sujet au lieu de reprendre toute votre position.</p></dd>
          </div>
          <div class="tt-gloss-item">
            <dt>Caucus non modéré</dt>
            <dd><p>Un temps libre, sans liste d’orateurs. Les délégués circulent dans la salle pour négocier et rédiger.</p><p class="tt-do"><strong>Quand vous l’entendez</strong>Allez d’abord vers les délégations les plus proches de votre position. Repartez avec le nom de votre pays sur un projet ou sur une clause.</p></dd>
          </div>
          <div class="tt-gloss-item">
            <dt>Rappel au règlement</dt>
            <dd><p>Vous dites que le président ou le comité a enfreint une règle de procédure.</p><p class="tt-do"><strong>Quand vous l’entendez</strong>Dites « Rappel au règlement » pour interrompre, puis attendez d’avoir la parole. Nommez la règle en une phrase. Ce n’est pas un moyen de contester ce qu’un orateur a dit.</p></dd>
          </div>
          <div class="tt-gloss-item">
            <dt>Question de procédure</dt>
            <dd><p>Une question posée au président sur les règles, ou sur ce qui va suivre.</p><p class="tt-do"><strong>Quand vous l’entendez</strong>Levez votre pancarte et posez une question courte : « Cette motion doit-elle être appuyée ? »</p></dd>
          </div>
          <div class="tt-gloss-item">
            <dt>Motion de prolongation</dt>
            <dd><p>Demande plus de temps pour un caucus, ou un temps de parole plus long, avant la fin du temps imparti.</p><p class="tt-do"><strong>Quand vous l’entendez</strong>Dites quoi et combien de temps : « Motion de prolongation du caucus modéré de cinq minutes. » La plupart des règlements exigent la majorité simple, et certains limitent la prolongation à la durée du caucus d’origine.</p></dd>
          </div>
          <div class="tt-gloss-item">
            <dt>Signataire</dt>
            <dd><p>Une délégation qui signe un projet pour qu’il puisse être présenté. Signer ne veut pas dire soutenir.</p><p class="tt-do"><strong>Quand vous l’entendez</strong>Signez les projets que vous voulez voir débattus, même ceux contre lesquels vous voterez. Le président annonce combien de signatures un texte doit réunir pour être présenté.</p></dd>
          </div>
          <div class="tt-gloss-item">
            <dt>Parrain</dt>
            <dd><p>Un auteur du projet. Un parrain est censé le défendre et voter pour.</p><p class="tt-do"><strong>Quand vous l’entendez</strong>Ne parrainez que ce que vous défendrez à la tribune. Quand un texte est présenté, le président lit la liste des parrains à voix haute.</p></dd>
          </div>
          <div class="tt-gloss-item">
            <dt>Division de la question</dt>
            <dd><p>Une motion pour voter séparément sur des parties d’un projet, plutôt que sur le texte entier.</p><p class="tt-do"><strong>Quand vous l’entendez</strong>Le délégué qui la présente dit comment découper le texte, clause par clause. Si elle passe, chaque partie est votée et les parties rejetées sont retirées du projet.</p></dd>
          </div>
          <div class="tt-gloss-item">
            <dt>Vote par appel nominal</dt>
            <dd><p>Le président appelle le rôle et chaque délégation répond à son nom, au lieu de lever la pancarte.</p><p class="tt-do"><strong>Quand vous l’entendez</strong>Répondez oui, non, abstention, ou « passage ». Si vous passez, vous votez au second tour et vous ne pouvez pas vous abstenir. Si vous votez contre la position annoncée de votre pays, demandez à expliquer votre vote, puis faites-le.</p></dd>
          </div>
          <div class="tt-gloss-item">
            <dt>Pancarte</dt>
            <dd><p>La carte au nom de votre pays, parfois appelée carton. C’est en la levant que vous obtenez la parole, soulevez un point ou votez.</p><p class="tt-do"><strong>Quand vous l’entendez</strong>Gardez-la face visible devant vous. Levez-la haut et tenez-la immobile jusqu’à ce que le président la voie.</p></dd>
          </div>
          <div class="tt-gloss-item">
            <dt>Bureau</dt>
            <dd><p>La table à l’avant du comité, où siègent le président, le vice-président et le secrétariat.</p><p class="tt-do"><strong>Quand vous l’entendez</strong>Adressez-vous au président, pas à la salle. Les notes, les projets et les demandes vont au bureau, pas au délégué d’à côté.</p></dd>
          </div>
          <div class="tt-gloss-item">
            <dt>Bloc</dt>
            <dd><p>Un groupe de délégations aux positions proches, qui se concertent et rédigent ensemble.</p><p class="tt-do"><strong>Quand vous l’entendez</strong>Rejoignez le bloc le plus proche de la position de votre pays dès le premier caucus non modéré. Arrivez avec une clause que vous savez défendre : c’est ainsi qu’on entre sur une liste de parrains.</p></dd>
          </div>
        </dl>
      </div>

      <div class="c-card" id="checklist">
        <h2 class="card-title">Liste de contrôle de la première conférence</h2>
        <p class="section-lede guide-lede">Les cases cochées restent dans ce navigateur. Vous retrouvez la liste là où vous l’avez laissée.</p>
        <div class="tt-check">
          <div class="tt-check-group">
            <h3>Ce qu’il faut apporter</h3>
            <ul>
              <li><label><input type="checkbox" data-k="bring-rules"> Votre règlement intérieur, imprimé ou enregistré hors ligne.</label></li>
              <li><label><input type="checkbox" data-k="bring-paper"> Votre note de position et vos recherches, lisibles sans connexion.</label></li>
              <li><label><input type="checkbox" data-k="bring-notes"> Un carnet et deux stylos.</label></li>
              <li><label><input type="checkbox" data-k="bring-laptop"> Un ordinateur portable ou une tablette avec son chargeur, et un adaptateur si vous voyagez.</label></li>
              <li><label><input type="checkbox" data-k="bring-schedule"> Le programme de la conférence et la salle de votre comité.</label></li>
              <li><label><input type="checkbox" data-k="bring-water"> De l’eau et de quoi manger entre les séances.</label></li>
              <li><label><input type="checkbox" data-k="bring-clothes"> Des vêtements conformes au code vestimentaire, et une couche que vous pouvez retirer.</label></li>
            </ul>
          </div>
          <div class="tt-check-group">
            <h3>La veille</h3>
            <ul>
              <li><label><input type="checkbox" data-k="night-read"> Lisez votre note de position à voix haute une fois, en vous chronométrant. Ramenez-la au temps de parole de votre comité.</label></li>
              <li><label><input type="checkbox" data-k="night-speech"> Écrivez le discours d’ouverture : une accroche, la position de votre pays, une proposition concrète, une demande d’appui.</label></li>
              <li><label><input type="checkbox" data-k="night-clauses"> Rédigez deux ou trois clauses que vous pouvez poser sur la table dès le premier caucus non modéré.</label></li>
              <li><label><input type="checkbox" data-k="night-redlines"> Fixez vos lignes rouges : ce que vous n’accepterez pas dans un texte, et ce que vous pouvez négocier.</label></li>
              <li><label><input type="checkbox" data-k="night-allies"> Listez les cinq délégations à qui parler en premier, et pourquoi chacune.</label></li>
              <li><label><input type="checkbox" data-k="night-agenda"> Sachez quel sujet votre pays veut débattre en premier, pour savoir comment voter sur l’ordre du jour.</label></li>
              <li><label><input type="checkbox" data-k="night-charge"> Chargez tout et téléchargez ce qu’il vous faut. Partez du principe qu’il n’y aura pas de wifi.</label></li>
            </ul>
          </div>
          <div class="tt-check-group">
            <h3>Les cinq premières minutes</h3>
            <ul>
              <li><label><input type="checkbox" data-k="five-seat"> Asseyez-vous là où vous voyez le bureau et l’écran, et posez votre pancarte avant l’appel.</label></li>
              <li><label><input type="checkbox" data-k="five-roll"> Répondez clairement à l’appel : « présent », ou « présent et votant » si vous ne comptez vous abstenir sur aucun vote de fond.</label></li>
              <li><label><input type="checkbox" data-k="five-times"> Notez le temps de parole et les règles de caucus annoncés par le président. Ils changent d’une conférence à l’autre.</label></li>
              <li><label><input type="checkbox" data-k="five-agenda"> Notez l’ordre du jour proposé par le président, et comment vous allez voter.</label></li>
              <li><label><input type="checkbox" data-k="five-list"> Levez votre pancarte à l’ouverture de la liste des orateurs. Parler tôt donne le ton pour votre délégation.</label></li>
              <li><label><input type="checkbox" data-k="five-allies"> Avant le premier caucus non modéré, trouvez les deux délégations les plus proches de votre position.</label></li>
            </ul>
          </div>
        </div>
      </div>

      <div class="c-card planner" id="planner">
        <h2 class="card-title">Planificateur de note de position</h2>
        <p class="section-lede guide-lede">Remplissez chaque partie, puis copiez ou téléchargez votre plan. Tout reste dans votre navigateur.</p>
        <div class="planner-grid">
          <label>Pays ou délégation<input id="pp-country" placeholder="ex. Maroc"></label>
          <label>Comité<input id="pp-committee" placeholder="ex. CDH"></label>
          <label class="wide">Sujet<input id="pp-topic" placeholder="ex. Liberté d’expression et droits numériques"></label>
          <label class="wide">1. Contexte : quel est le problème, et pourquoi compte-t-il ?<textarea id="pp-bg" rows="4"></textarea></label>
          <label class="wide">2. Action internationale passée : traités, résolutions, programmes<textarea id="pp-past" rows="4"></textarea></label>
          <label class="wide">3. Position de votre pays : déclarations, lois, votes<textarea id="pp-pos" rows="4"></textarea></label>
          <label class="wide">4. Solutions proposées : précises, financées et mesurables<textarea id="pp-sol" rows="4"></textarea></label>
          <label class="wide">5. Sources : liens et documents utilisés<textarea id="pp-src" rows="3"></textarea></label>
        </div>
        <div class="timer-actions"><button type="button" class="button button-primary" id="ppCopy">Copier le plan</button><button type="button" class="button button-ghost" id="ppDownload">Télécharger en .txt</button><button type="button" class="button button-ghost" id="ppClear">Effacer</button></div>
      </div>

      <div class="c-card chair-link">
        <p>Vous présidez la séance ? La console de présidence a sa propre page.</p>
        <a class="button button-outline button-small" href="../chair.html" hreflang="en">Ouvrir la console de présidence (en anglais)</a>
      </div>
    </section>
  </main>
'''

ARTICLES = '''  <main>
<section class="section-wrap page-hero"><h1 class="page-title">Les guides de MOON, et les notes des délégués.</h1><p class="section-lede">Les guides écrits par MOON, et les notes de position que nos délégués ont défendues en comité. Chaque entrée se lit ici, en entier, avec son comité, son pays et son sujet.</p></section>
    <section class="section-wrap section-block tight-top">
      <h2 class="sr-only">Tout ce que contient la bibliothèque</h2><div id="artRoot"><noscript><p class="empty">Activez JavaScript pour lire les guides et les notes de position de MOON.</p></noscript></div>
      <p class="fr-note"><strong>Les quatorze guides MOON sont écrits en français.</strong> Ce sont des textes français, pas des traductions mot à mot : même structure, même fond, écrits pour un délégué qui débat en français. Les notes de position, elles, ont été écrites en anglais par leurs délégués : elles figurent ici dans leur langue d’origine, sans traduction, avec la marque <em>EN</em>, comme le reste du site pour un texte anglais. <a href="../articles.html" hreflang="en">Ouvrir la bibliothèque anglaise</a>.</p>
    </section>
  </main>'''

ARTICLE = '''  <main>
    <section class="section-wrap section-block page-hero" style="padding-top:50px"><div id="artView"><noscript><p class="empty">Activez JavaScript pour lire les guides MOON.</p></noscript></div></section>
  </main>'''

PAGES = {
    'index.html': dict(
        en_slug='index.html',
        title='MOON — MUN Maroc',
        desc='La saison MUN marocaine en un seul endroit : chaque conférence avec ses dates, ses frais et son état d’inscription, vérifiés auprès des organisateurs.',
        body=HOME,
        extra_scripts=('fr-conferences.js', 'fr-home.js'),
    ),
    'calendrier.html': dict(
        en_slug='calendar.html',
        title='Calendrier MUN — MOON MUN Maroc',
        desc='Les conférences MUN au Maroc : les dates, les frais et la possibilité de s’inscrire, et tout ce que les organisateurs n’ont pas publié, signalé comme tel.',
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
        title='Boîte à outils MUN — MOON MUN Maroc',
        desc='La boîte à outils du délégué : minuteur de parole, constructeur de résolution, glossaire de procédure, liste de contrôle et planificateur de note. Hors ligne.',
        body=OUTILS,
        extra_scripts=('fr-toolkit.js',),
        extra_head='\n  <link rel="stylesheet" href="../toolkit-tools.css">',
    ),
    'articles.html': dict(
        en_slug='articles.html',
        title='Bibliothèque — MOON MUN Maroc',
        desc='La bibliothèque de MOON : les guides sur les Model United Nations, et les notes de position écrites par ses délégués pour leurs comités.',
        body=ARTICLES,
        extra_scripts=('../md.js', '../guides.js', '../papers.js', 'fr-guides.js', 'fr-articles.js'),
    ),
    'article.html': dict(
        en_slug='article.html',
        title='Bibliothèque — MOON MUN Maroc',
        desc='Lire une entrée de la bibliothèque MOON : un guide en français, ou une note de position de délégué.',
        body=ARTICLE,
        extra_scripts=('../md.js', '../guides.js', '../papers.js', 'fr-guides.js', 'fr-article.js'),
    ),
}
