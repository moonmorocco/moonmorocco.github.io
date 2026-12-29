/* MOON chair command space — chair.html
   Roll call, speakers list, caucuses, motions, points, votes, documents, scoring, CSV export.
   Everything lives in localStorage: no server is needed for any part of the tool. */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var KEY = 'moonChair.v1', LKEY = 'moonChairLang';
  var esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  var pad = function (n) { return String(n).padStart(2, '0'); };
  var fmt = function (sec) { sec = Math.max(0, Math.round(sec || 0)); return pad(Math.floor(sec / 60)) + ':' + pad(sec % 60); };
  var clock = function (ts) { var d = new Date(ts); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };
  var day = function (ts) { var d = new Date(ts); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  var toast = function (m, ms) { if (window.showToast) window.showToast(m, ms || 2400); };
  var fine = function () { try { return window.matchMedia('(pointer:fine)').matches; } catch (e) { return true; } };

  /* ---------- languages ---------- */
  var STR = {
    en: {
      eyebrow: 'CHAIR & CO-CHAIR · COMMAND SPACE',
      h1a: 'Chair console.', h1b: 'The whole session.',
      lede: 'Roll call and quorum, the speakers list and timers, caucuses, motions, points, votes, documents and awards scoring. Everything saves in this browser and keeps working with no connection.',
      barCommittee: 'COMMITTEE', barAgenda: 'AGENDA ITEM', barPresent: 'PRESENT', barFloor: 'FLOOR',
      barSeed: 'Load sample committee', barExport: 'Export CSV',
      tabRoll: 'Roll call', tabSpeakers: 'Speakers', tabMotions: 'Motions', tabPoints: 'Points',
      tabVoting: 'Voting', tabDocs: 'Documents', tabScoring: 'Scoring', tabExport: 'Export',
      shortcuts: 'Chair shortcuts: N next speaker · Space start or pause the timer · R reset the timer · 1 to 8 open a tab.',
      // roll call
      roster: 'Roster', rosterCount: 'delegations',
      addDelegate: 'Add', addPlaceholder: 'Delegation name, e.g. France',
      allPresent: 'All present', allPV: 'All present & voting', allAbsent: 'All absent',
      present: 'Present', presentVoting: 'Present & voting', absent: 'Absent',
      qPresent: 'PRESENT', qTwoThirds: 'TWO-THIRDS', qHalf: 'HALF PLUS ONE',
      qPresentLine: 'present, of the delegations on the roll.',
      qHalfLine: 'A simple majority of those present is {n} votes.',
      qTwoThirdsLine: 'A two-thirds majority of those present is {n} votes.',
      qNone: 'No delegation is present yet. Take the roll first.',
      noDelegates: 'No delegations yet. Add one above, or load the sample committee.',
      remove: 'Remove',
      // speakers
      floorTimer: 'Speech timer', noFloor: 'No one has the floor',
      speechLength: 'Speech length', seconds: 'seconds', start: 'Start', pause: 'Pause', resume: 'Resume',
      reset: 'Reset', nextSpeaker: 'Next speaker', endSpeech: 'End speech',
      gsl: 'General speakers list', gslEmpty: 'The list is empty. Add a delegation below.',
      addToGsl: 'Add to the list', speakNow: 'Speak now', up: 'Move up', down: 'Move down',
      speechNotes: 'Notes for this speech', speechNotesPh: 'What they argued, what to ask, what to score.',
      filed: 'Filed speeches', noFiled: 'Nothing filed yet. Notes save against the speech when you call the next speaker.',
      modCaucus: 'Moderated caucus', unmodCaucus: 'Unmoderated caucus',
      totalMinutes: 'Total minutes', speakingTime: 'Speaking time', perSpeaker: 'per speaker',
      set: 'Set', nextInCaucus: 'Next speaker', caucusLeft: 'Caucus left', speakerLeft: 'Speaker left',
      minutes: 'Minutes', timeUp: 'Time is up.',
      gslEmptyToast: 'The speakers list is empty.',
      speechFiled: 'Speech filed.',
      // motions
      motionType: 'Motion', movedBy: 'Moved by', result: 'Result', detail: 'Detail (topic, duration, paper)',
      passed: 'Passed', failed: 'Failed', logMotion: 'Log motion', noMotions: 'No motions logged yet.',
      mMod: 'Moderated caucus', mUnmod: 'Unmoderated caucus', mClose: 'Closure of debate',
      mTable: 'Tabling debate', mIntro: 'Introduction of a working paper or draft resolution',
      mRoll: 'Roll call vote', mExt: 'Extension of a caucus',
      chair: 'The chair',
      // points
      pointType: 'Point', logPoint: 'Log point', noPoints: 'No points raised yet.',
      pOrder: 'Point of order', pInquiry: 'Parliamentary inquiry', pPrivilege: 'Personal privilege',
      // voting
      voteTitle: 'Vote', voteTitlePh: 'e.g. Draft resolution 1.1', voteKind: 'Type',
      procedural: 'Procedural', substantive: 'Substantive', threshold: 'Threshold',
      simpleMajority: 'Simple majority', twoThirds: 'Two-thirds',
      openVote: 'Open the vote', closeVote: 'Record the result', noVote: 'No vote open. Start one above.',
      forVote: 'For', against: 'Against', abstain: 'Abstain', passVote: 'Pass',
      carries: 'Carries', doesNotCarry: 'Does not carry',
      needed: '{n} needed', basePresent: 'of {n} present', basePV: 'of {n} present and voting',
      voteHistory: 'Votes recorded', noVotes: 'No votes recorded yet.',
      voteRoll: 'Vote by delegation', absentNoVote: 'Absent delegations do not vote.',
      // documents
      docTitle: 'Title', docTitlePh: 'e.g. Working paper on maritime security',
      docKind: 'Kind', workingPaper: 'Working paper', draftResolution: 'Draft resolution',
      docStatus: 'Status', sDraft: 'Draft', sIntro: 'Introduced', sDebate: 'In debate', sVoted: 'Voted',
      addDoc: 'Add document', noDocs: 'No documents yet.',
      openVoteFor: 'Open vote', docResult: 'Result',
      // scoring
      criteria: 'Criteria', delegate: 'Delegation', newVote: 'New vote', newMotion: 'New motion', newPoint: 'New point', newDoc: 'New document', logLabel: 'Log', research: 'Research', speaking: 'Speaking', diplomacy: 'Diplomacy', resolution: 'Resolution',
      total: 'Total', rank: 'Rank', shortlist: 'Award shortlist', noScores: 'Score a delegation to build the shortlist.',
      delegateNotes: 'Notes', delegateNotesPh: 'Feedback for this delegation',
      clearScores: 'Clear all scores', scoresCleared: 'Scores cleared.',
      scored: 'scored',
      // export
      exportTitle: 'Session export', exportNote: 'One CSV with the roll call, speeches and their notes, motions, points, votes, documents, scores and delegate notes. It downloads straight from this page, so it works with no connection.',
      download: 'Download the session CSV', exportSummary: 'What is in it',
      eRoll: 'Roll call', eSpeeches: 'Speeches and speech notes', eMotions: 'Motions', ePoints: 'Points',
      eVotes: 'Votes', eDocs: 'Documents', eScores: 'Scores', eNotes: 'Delegate notes',
      seedDone: 'Sample committee loaded: 15 UNSC delegations.',
      resetDone: 'Session cleared.',
      clearSession: 'Clear the session',
      confirmClear: 'Click again to clear everything',
      csvDone: 'CSV downloaded.'
    },
    fr: {
      eyebrow: 'PRÉSIDENCE ET VICE-PRÉSIDENCE · ESPACE DE COMMANDE',
      h1a: 'Console de la présidence.', h1b: 'Toute la séance.',
      lede: 'Appel et quorum, liste des orateurs et minuteries, caucus, motions, points, votes, documents et notation des prix. Tout est enregistré dans ce navigateur et fonctionne sans connexion.',
      barCommittee: 'COMMISSION', barAgenda: 'POINT DE L’ORDRE DU JOUR', barPresent: 'PRÉSENTS', barFloor: 'À LA TRIBUNE',
      barSeed: 'Charger la commission exemple', barExport: 'Exporter en CSV',
      tabRoll: 'Appel', tabSpeakers: 'Orateurs', tabMotions: 'Motions', tabPoints: 'Points',
      tabVoting: 'Vote', tabDocs: 'Documents', tabScoring: 'Notation', tabExport: 'Export',
      shortcuts: 'Raccourcis : N orateur suivant · Espace lancer ou mettre en pause · R remettre à zéro · 1 à 8 ouvrir un onglet.',
      roster: 'Liste', rosterCount: 'délégations',
      addDelegate: 'Ajouter', addPlaceholder: 'Nom de la délégation, ex. France',
      allPresent: 'Tous présents', allPV: 'Tous présents et votants', allAbsent: 'Tous absents',
      present: 'Présent', presentVoting: 'Présent et votant', absent: 'Absent',
      qPresent: 'PRÉSENTS', qTwoThirds: 'DEUX TIERS', qHalf: 'MOITIÉ PLUS UN',
      qPresentLine: 'présents, sur les délégations inscrites.',
      qHalfLine: 'La majorité simple des présents est de {n} voix.',
      qTwoThirdsLine: 'La majorité des deux tiers des présents est de {n} voix.',
      qNone: 'Aucune délégation présente. Faites l’appel d’abord.',
      noDelegates: 'Aucune délégation. Ajoutez-en une ci-dessus ou chargez la commission exemple.',
      remove: 'Retirer',
      floorTimer: 'Minuterie de discours', noFloor: 'Personne à la tribune',
      speechLength: 'Durée du discours', seconds: 'secondes', start: 'Lancer', pause: 'Pause', resume: 'Reprendre',
      reset: 'Zéro', nextSpeaker: 'Orateur suivant', endSpeech: 'Terminer le discours',
      gsl: 'Liste générale des orateurs', gslEmpty: 'La liste est vide. Ajoutez une délégation ci-dessous.',
      addToGsl: 'Ajouter à la liste', speakNow: 'Prendre la parole', up: 'Monter', down: 'Descendre',
      speechNotes: 'Notes pour ce discours', speechNotesPh: 'Ce qui a été défendu, quoi demander, quoi noter.',
      filed: 'Discours enregistrés', noFiled: 'Rien encore. Les notes sont classées avec le discours quand vous appelez l’orateur suivant.',
      modCaucus: 'Caucus modéré', unmodCaucus: 'Caucus non modéré',
      totalMinutes: 'Minutes au total', speakingTime: 'Temps de parole', perSpeaker: 'par orateur',
      set: 'Régler', nextInCaucus: 'Orateur suivant', caucusLeft: 'Caucus restant', speakerLeft: 'Orateur restant',
      minutes: 'Minutes', timeUp: 'Temps écoulé.',
      gslEmptyToast: 'La liste des orateurs est vide.',
      speechFiled: 'Discours enregistré.',
      motionType: 'Motion', movedBy: 'Présentée par', result: 'Résultat', detail: 'Détail (sujet, durée, document)',
      passed: 'Adoptée', failed: 'Rejetée', logMotion: 'Enregistrer', noMotions: 'Aucune motion enregistrée.',
      mMod: 'Caucus modéré', mUnmod: 'Caucus non modéré', mClose: 'Clôture du débat',
      mTable: 'Report du débat', mIntro: 'Introduction d’un document de travail ou d’un projet de résolution',
      mRoll: 'Vote par appel nominal', mExt: 'Prolongation d’un caucus',
      chair: 'La présidence',
      pointType: 'Point', logPoint: 'Enregistrer', noPoints: 'Aucun point soulevé.',
      pOrder: 'Point d’ordre', pInquiry: 'Question de procédure', pPrivilege: 'Privilège personnel',
      voteTitle: 'Vote', voteTitlePh: 'ex. Projet de résolution 1.1', voteKind: 'Type',
      procedural: 'Procédural', substantive: 'Substantiel', threshold: 'Seuil',
      simpleMajority: 'Majorité simple', twoThirds: 'Deux tiers',
      openVote: 'Ouvrir le vote', closeVote: 'Enregistrer le résultat', noVote: 'Aucun vote ouvert. Lancez-en un ci-dessus.',
      forVote: 'Pour', against: 'Contre', abstain: 'Abstention', passVote: 'Passe',
      carries: 'Adopté', doesNotCarry: 'Rejeté',
      needed: '{n} requis', basePresent: 'sur {n} présents', basePV: 'sur {n} présents et votants',
      voteHistory: 'Votes enregistrés', noVotes: 'Aucun vote enregistré.',
      voteRoll: 'Vote par délégation', absentNoVote: 'Les délégations absentes ne votent pas.',
      docTitle: 'Titre', docTitlePh: 'ex. Document de travail sur la sécurité maritime',
      docKind: 'Type', workingPaper: 'Document de travail', draftResolution: 'Projet de résolution',
      docStatus: 'Statut', sDraft: 'Brouillon', sIntro: 'Introduit', sDebate: 'En débat', sVoted: 'Voté',
      addDoc: 'Ajouter le document', noDocs: 'Aucun document.',
      openVoteFor: 'Ouvrir le vote', docResult: 'Résultat',
      criteria: 'Critères', delegate: 'Délégation', newVote: 'Nouveau vote', newMotion: 'Nouvelle motion', newPoint: 'Nouveau point', newDoc: 'Nouveau document', logLabel: 'Journal', research: 'Recherche', speaking: 'Éloquence', diplomacy: 'Diplomatie', resolution: 'Résolution',
      total: 'Total', rank: 'Rang', shortlist: 'Liste des prix', noScores: 'Notez une délégation pour former la liste.',
      delegateNotes: 'Notes', delegateNotesPh: 'Retour pour cette délégation',
      clearScores: 'Effacer les notes', scoresCleared: 'Notes effacées.',
      scored: 'notés',
      exportTitle: 'Export de la session', exportNote: 'Un seul CSV avec l’appel, les discours et leurs notes, les motions, les points, les votes, les documents, les notes et les remarques. Il se télécharge depuis cette page, sans connexion.',
      download: 'Télécharger le CSV', exportSummary: 'Contenu',
      eRoll: 'Appel', eSpeeches: 'Discours et notes', eMotions: 'Motions', ePoints: 'Points',
      eVotes: 'Votes', eDocs: 'Documents', eScores: 'Notes', eNotes: 'Remarques par délégation',
      seedDone: 'Commission exemple chargée : 15 délégations du CSNU.',
      resetDone: 'Session effacée.',
      clearSession: 'Effacer la session',
      confirmClear: 'Cliquez encore pour tout effacer',
      csvDone: 'CSV téléchargé.'
    },
    ar: {
      eyebrow: 'الرئاسة ونائب الرئاسة · مساحة القيادة',
      h1a: 'لوحة الرئيس.', h1b: 'الجلسة كاملة.',
      lede: 'نداء الحضور والنصاب، قائمة المتحدثين والمؤقتات، جلسات المشاورة، الاقتراحات، النقاط، التصويت، الوثائق وتقييم الجوائز. كل شيء يُحفظ في هذا المتصفح ويعمل دون اتصال.',
      barCommittee: 'اللجنة', barAgenda: 'بند جدول الأعمال', barPresent: 'الحاضرون', barFloor: 'المنصة',
      barSeed: 'تحميل لجنة نموذجية', barExport: 'تصدير CSV',
      tabRoll: 'نداء الحضور', tabSpeakers: 'المتحدثون', tabMotions: 'الاقتراحات', tabPoints: 'النقاط',
      tabVoting: 'التصويت', tabDocs: 'الوثائق', tabScoring: 'التقييم', tabExport: 'التصدير',
      shortcuts: 'اختصارات الرئيس: N المتحدث التالي · مسافة تشغيل أو إيقاف المؤقت · R إعادة الضبط · 1 إلى 8 فتح تبويب.',
      roster: 'القائمة', rosterCount: 'وفدًا',
      addDelegate: 'إضافة', addPlaceholder: 'اسم الوفد، مثل فرنسا',
      allPresent: 'الجميع حاضر', allPV: 'الجميع حاضر ومصوّت', allAbsent: 'الجميع غائب',
      present: 'حاضر', presentVoting: 'حاضر ومصوّت', absent: 'غائب',
      qPresent: 'الحاضرون', qTwoThirds: 'الثلثان', qHalf: 'النصف زائد واحد',
      qPresentLine: 'حاضرون من الوفود المسجلة.',
      qHalfLine: 'الأغلبية البسيطة للحاضرين هي {n} صوتًا.',
      qTwoThirdsLine: 'أغلبية الثلثين للحاضرين هي {n} صوتًا.',
      qNone: 'لا يوجد وفد حاضر بعد. ابدأ بنداء الحضور.',
      noDelegates: 'لا توجد وفود. أضف وفدًا أعلاه أو حمّل اللجنة النموذجية.',
      remove: 'إزالة',
      floorTimer: 'مؤقت الكلمة', noFloor: 'لا أحد على المنصة',
      speechLength: 'مدة الكلمة', seconds: 'ثانية', start: 'تشغيل', pause: 'إيقاف', resume: 'متابعة',
      reset: 'إعادة ضبط', nextSpeaker: 'المتحدث التالي', endSpeech: 'إنهاء الكلمة',
      gsl: 'قائمة المتحدثين العامة', gslEmpty: 'القائمة فارغة. أضف وفدًا أدناه.',
      addToGsl: 'أضف إلى القائمة', speakNow: 'الكلمة الآن', up: 'أعلى', down: 'أسفل',
      speechNotes: 'ملاحظات هذه الكلمة', speechNotesPh: 'ما طُرح، وما يُسأل عنه، وما يُقيَّم.',
      filed: 'الكلمات المسجلة', noFiled: 'لا شيء بعد. تُحفظ الملاحظات مع الكلمة عند استدعاء المتحدث التالي.',
      modCaucus: 'مشاورة منظمة', unmodCaucus: 'مشاورة غير منظمة',
      totalMinutes: 'إجمالي الدقائق', speakingTime: 'زمن الكلمة', perSpeaker: 'لكل متحدث',
      set: 'ضبط', nextInCaucus: 'المتحدث التالي', caucusLeft: 'المتبقي للمشاورة', speakerLeft: 'المتبقي للمتحدث',
      minutes: 'دقائق', timeUp: 'انتهى الوقت.',
      gslEmptyToast: 'قائمة المتحدثين فارغة.',
      speechFiled: 'تم تسجيل الكلمة.',
      motionType: 'الاقتراح', movedBy: 'مقدَّم من', result: 'النتيجة', detail: 'التفصيل (الموضوع، المدة، الوثيقة)',
      passed: 'أُقرّ', failed: 'رُفض', logMotion: 'تسجيل الاقتراح', noMotions: 'لم تُسجَّل اقتراحات.',
      mMod: 'مشاورة منظمة', mUnmod: 'مشاورة غير منظمة', mClose: 'إغلاق النقاش',
      mTable: 'تأجيل النقاش', mIntro: 'تقديم ورقة عمل أو مشروع قرار',
      mRoll: 'تصويت بالمناداة', mExt: 'تمديد المشاورة',
      chair: 'الرئاسة',
      pointType: 'النقطة', logPoint: 'تسجيل', noPoints: 'لم تُطرح نقاط.',
      pOrder: 'نقطة نظام', pInquiry: 'استفسار إجرائي', pPrivilege: 'امتياز شخصي',
      voteTitle: 'التصويت', voteTitlePh: 'مثل: مشروع القرار 1.1', voteKind: 'النوع',
      procedural: 'إجرائي', substantive: 'موضوعي', threshold: 'العتبة',
      simpleMajority: 'أغلبية بسيطة', twoThirds: 'الثلثان',
      openVote: 'فتح التصويت', closeVote: 'تسجيل النتيجة', noVote: 'لا يوجد تصويت مفتوح. ابدأ واحدًا أعلاه.',
      forVote: 'مع', against: 'ضد', abstain: 'ممتنع', passVote: 'مرور',
      carries: 'يُعتمد', doesNotCarry: 'لا يُعتمد',
      needed: 'يلزم {n}', basePresent: 'من {n} حاضرًا', basePV: 'من {n} حاضرًا ومصوّتًا',
      voteHistory: 'التصويتات المسجلة', noVotes: 'لم يُسجَّل تصويت.',
      voteRoll: 'التصويت حسب الوفد', absentNoVote: 'الوفود الغائبة لا تصوّت.',
      docTitle: 'العنوان', docTitlePh: 'مثل: ورقة عمل حول الأمن البحري',
      docKind: 'النوع', workingPaper: 'ورقة عمل', draftResolution: 'مشروع قرار',
      docStatus: 'الحالة', sDraft: 'مسودة', sIntro: 'مُقدَّم', sDebate: 'قيد النقاش', sVoted: 'تم التصويت',
      addDoc: 'إضافة وثيقة', noDocs: 'لا توجد وثائق.',
      openVoteFor: 'فتح التصويت', docResult: 'النتيجة',
      criteria: 'المعايير', delegate: 'الوفد', newVote: 'تصويت جديد', newMotion: 'اقتراح جديد', newPoint: 'نقطة جديدة', newDoc: 'وثيقة جديدة', logLabel: 'السجل', research: 'البحث', speaking: 'الإلقاء', diplomacy: 'الدبلوماسية', resolution: 'القرار',
      total: 'المجموع', rank: 'الترتيب', shortlist: 'قائمة الجوائز', noScores: 'قيّم وفدًا لبناء القائمة.',
      delegateNotes: 'ملاحظات', delegateNotesPh: 'ملاحظات لهذا الوفد',
      clearScores: 'مسح كل الدرجات', scoresCleared: 'تم مسح الدرجات.',
      scored: 'مُقيَّم',
      exportTitle: 'تصدير الجلسة', exportNote: 'ملف CSV واحد يضم نداء الحضور والكلمات وملاحظاتها والاقتراحات والنقاط والتصويتات والوثائق والدرجات والملاحظات. يُنزَّل من هذه الصفحة، بلا اتصال.',
      download: 'تنزيل ملف الجلسة', exportSummary: 'المحتوى',
      eRoll: 'نداء الحضور', eSpeeches: 'الكلمات وملاحظاتها', eMotions: 'الاقتراحات', ePoints: 'النقاط',
      eVotes: 'التصويتات', eDocs: 'الوثائق', eScores: 'الدرجات', eNotes: 'ملاحظات الوفود',
      seedDone: 'تم تحميل اللجنة النموذجية: 15 وفدًا في مجلس الأمن.',
      resetDone: 'تم مسح الجلسة.',
      clearSession: 'مسح الجلسة',
      confirmClear: 'اضغط مرة أخرى لمسح كل شيء',
      csvDone: 'تم تنزيل الملف.'
    }
  };
  var LANG = (function () { try { var l = localStorage.getItem(LKEY); return STR[l] ? l : 'en'; } catch (e) { return 'en'; } })();
  var T = function (k) { var d = STR[LANG] || STR.en; return d[k] != null ? d[k] : (STR.en[k] != null ? STR.en[k] : k); };
  var fill = function (s, n) { return String(s).replace('{n}', n); };

  /* ---------- state ---------- */
  function blank() {
    return {
      committee: '', agenda: '', delegates: [], qtab: 'half',
      gsl: [], floor: null, speechLen: 90, mod: null, unmod: null,
      motions: [], points: [], vote: null, votes: [],
      docs: [], scores: {}, notes: {}, speeches: [],
      tab: 'roll', seq: 1
    };
  }
  var S = blank();
  try { var raw = localStorage.getItem(KEY); if (raw) S = Object.assign(blank(), JSON.parse(raw)); } catch (e) { /* storage blocked */ }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* full or blocked */ } }
  function uid(p) { S.seq = (S.seq || 1) + 1; return p + S.seq; }
  function counts() {
    var p = 0, pv = 0, ab = 0;
    S.delegates.forEach(function (d) { if (d.st === 'absent') ab++; else { p++; if (d.st === 'pv') pv++; } });
    return { present: p, pv: pv, absent: ab, total: S.delegates.length, half: p ? Math.floor(p / 2) + 1 : 0, two: p ? Math.ceil(p * 2 / 3) : 0 };
  }
  function nameOf(id) { var d = S.delegates.filter(function (x) { return x.id === id; })[0]; return d ? d.name : ''; }
  function presentList() { return S.delegates.filter(function (d) { return d.st !== 'absent'; }); }
  function find(list, id) { return list.filter(function (x) { return x.id === id; })[0]; }
  function drop(list, id) { return list.filter(function (x) { return x.id !== id; }); }
  function seg(label, val, cur, act, id, cls) {
    return '<button type="button" class="' + (cur === val ? 'on ' : '') + (cls || '') + '" data-act="' + act + '" data-id="' + esc(id) + '" data-v="' + val + '">' + esc(label) + '</button>';
  }

  /* ---------- static chrome ---------- */
  function applyStatic() {
    document.querySelectorAll('[data-i18n]').forEach(function (n) { n.textContent = T(n.getAttribute('data-i18n')); });
    var btn = $('langBtn');
    if (btn) {
      var tag = LANG === 'ar' ? 'ع' : LANG.toUpperCase();
      btn.innerHTML = tag + ' <span>⌄</span>';
      btn.setAttribute('aria-label', LANG === 'ar' ? 'تغيير اللغة' : (LANG === 'fr' ? 'Changer de langue' : 'Change language'));
    }
    var note = $('shortcutNote');
    if (note) note.textContent = T('shortcuts');
    document.documentElement.lang = LANG;
    document.documentElement.dir = LANG === 'ar' ? 'rtl' : 'ltr';
    var ci = $('cCommittee'), ai = $('cAgenda');
    if (ci) { ci.value = S.committee; ci.placeholder = LANG === 'ar' ? 'مجلس الأمن' : 'UNSC'; }
    if (ai) { ai.value = S.agenda; ai.placeholder = LANG === 'ar' ? 'الوضع في الشرق الأوسط' : (LANG === 'fr' ? 'La situation au Moyen-Orient' : 'The situation in the Middle East'); }
  }
  function setLang(l) {
    LANG = STR[l] ? l : 'en';
    try { localStorage.setItem(LKEY, LANG); } catch (e) { /* ignore */ }
    applyStatic(); render();
  }

  /* ---------- tabs ---------- */
  function setTab(t) {
    S.tab = t; save();
    document.querySelectorAll('.tab-btn').forEach(function (b) {
      var on = b.getAttribute('data-tab') === t;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', String(on));
    });
    ['roll', 'speakers', 'motions', 'points', 'voting', 'docs', 'scoring', 'export'].forEach(function (k) {
      var p = $('p-' + k); if (p) p.hidden = k !== t;
    });
    render();
  }

  function renderBar() {
    var c = counts();
    var p = $('barPresent'), f = $('barFloor');
    if (p) p.textContent = c.present + ' / ' + c.total;
    if (f) f.textContent = S.floor ? nameOf(S.floor.id) : (S.mod ? T('modCaucus') : (S.unmod ? T('unmodCaucus') : '—'));
  }

  function render() {
    renderBar();
    if (S.tab === 'roll') renderRoll();
    else if (S.tab === 'speakers') { renderSpeakers(); tickUI(); }
    else if (S.tab === 'motions') renderMotions();
    else if (S.tab === 'points') renderPoints();
    else if (S.tab === 'voting') renderVoting();
    else if (S.tab === 'docs') renderDocs();
    else if (S.tab === 'scoring') renderScoring();
    else if (S.tab === 'export') renderExport();
  }

  /* ---------- roll call ---------- */
  function renderRoll() {
    var c = counts(), el = $('p-roll');
    var rows = S.delegates.map(function (d) {
      return '<div class="roll-row">' +
        '<input class="roll-input" data-act="rename" data-id="' + esc(d.id) + '" value="' + esc(d.name) + '" aria-label="' + esc(T('roster')) + '">' +
        '<span class="seg">' +
          seg(T('present'), 'present', d.st, 'setStatus', d.id, 'st-present') +
          seg(T('presentVoting'), 'pv', d.st, 'setStatus', d.id, 'st-pv') +
          seg(T('absent'), 'absent', d.st, 'setStatus', d.id, 'st-absent') +
        '</span>' +
        '<button type="button" class="x-btn" data-act="delDelegate" data-id="' + esc(d.id) + '" aria-label="' + esc(T('remove')) + '">×</button>' +
      '</div>';
    }).join('');
    var qt = function (k, label, n) {
      return '<button type="button" class="q-tab' + (S.qtab === k ? ' on' : '') + '" data-act="qtab" data-v="' + k + '"><small>' + esc(label) + '</small><strong>' + n + '</strong></button>';
    };
    var line = c.present === 0 ? T('qNone')
      : (S.qtab === 'present' ? c.present + ' ' + T('qPresentLine')
        : (S.qtab === 'half' ? fill(T('qHalfLine'), c.half) : fill(T('qTwoThirdsLine'), c.two)));
    el.innerHTML =
      '<div class="c-card"><div class="eyebrow">' + esc(T('roster')) + ' · ' + S.delegates.length + ' ' + esc(T('rosterCount')) + '</div>' +
        '<div class="add-row"><input id="fDelegate" placeholder="' + esc(T('addPlaceholder')) + '" autocomplete="off"><button type="button" class="button button-primary button-small" data-act="addDelegate">' + esc(T('addDelegate')) + '</button></div>' +
        '<div class="btn-row"><button type="button" class="button button-ghost button-small" data-act="allPresent">' + esc(T('allPresent')) + '</button>' +
          '<button type="button" class="button button-ghost button-small" data-act="allPV">' + esc(T('allPV')) + '</button>' +
          '<button type="button" class="button button-ghost button-small" data-act="allAbsent">' + esc(T('allAbsent')) + '</button></div>' +
        (S.delegates.length ? '<div class="roll-list">' + rows + '</div>' : '<p class="empty">' + esc(T('noDelegates')) + '</p>') +
      '</div>' +
      '<div class="c-card"><div class="eyebrow">' + esc(T('qHalf')) + ' / ' + esc(T('qTwoThirds')) + '</div>' +
        '<div class="q-tabs">' + qt('present', T('qPresent'), c.present) + qt('half', T('qHalf'), c.half) + qt('two', T('qTwoThirds'), c.two) + '</div>' +
        '<p class="c-note">' + esc(line) + '<br>' + c.present + ' ' + esc(T('present')) + ' · ' + c.pv + ' ' + esc(T('presentVoting')) + ' · ' + c.absent + ' ' + esc(T('absent')) + '</p>' +
      '</div>';
  }

  /* ---------- speakers ---------- */
  var MOTION_KEYS = ['mMod', 'mUnmod', 'mClose', 'mTable', 'mIntro', 'mRoll', 'mExt'];
  var POINT_KEYS = ['pOrder', 'pInquiry', 'pPrivilege'];

  function renderSpeakers() {
    var el = $('p-speakers'), pres = presentList(), c = counts();
    var opt = function (v, l, sel) { return '<option value="' + esc(v) + '"' + (sel ? ' selected' : '') + '>' + esc(l) + '</option>'; };
    var addable = pres.filter(function (d) { return S.gsl.indexOf(d.id) < 0; });
    var list = S.gsl.map(function (id, i) {
      return '<li><span class="q-num">' + (i + 1) + '</span><span class="q-name">' + esc(nameOf(id)) + '</span><span class="q-btns">' +
        '<button type="button" data-act="speakNow" data-id="' + esc(id) + '" title="' + esc(T('speakNow')) + '">' + esc(T('speakNow')) + '</button>' +
        '<button type="button" data-act="up" data-id="' + esc(id) + '" aria-label="' + esc(T('up')) + '">↑</button>' +
        '<button type="button" data-act="down" data-id="' + esc(id) + '" aria-label="' + esc(T('down')) + '">↓</button>' +
        '<button type="button" data-act="rmGsl" data-id="' + esc(id) + '" aria-label="' + esc(T('remove')) + '">×</button></span></li>';
    }).join('');
    var filed = S.speeches.slice(0, 6).map(function (s) {
      return '<li><strong>' + esc(nameOf(s.delegate) || s.delegate) + '</strong> <time>' + fmt(s.len) + '</time><br><span>' + esc(s.note || '—') + '</span></li>';
    }).join('');
    var presets = [60, 90, 120, 150, 180].map(function (s) {
      return '<button type="button" class="' + (S.speechLen === s ? 'on' : '') + '" data-act="speechLen" data-v="' + s + '">' + fmt(s) + '</button>';
    }).join('');

    var modHtml = '<div class="c-card"><div class="eyebrow">' + esc(T('modCaucus')) + '</div>' +
      '<div class="two-inputs"><label class="c-field">' + esc(T('totalMinutes')) + '<input id="fModTotal" type="number" min="1" max="180" value="' + (S.mod ? Math.round(S.mod.total / 60) : 10) + '"></label>' +
      '<label class="c-field">' + esc(T('speakingTime')) + ' (' + esc(T('seconds')) + ')<input id="fModPer" type="number" min="5" max="600" step="5" value="' + (S.mod ? S.mod.per : 45) + '"></label></div>' +
      '<div class="btn-row"><button type="button" class="button button-ghost button-small" data-act="setMod">' + esc(T('set')) + '</button></div>' +
      (S.mod ? '<div class="caucus-row"><div><small>' + esc(T('caucusLeft')) + '</small><strong id="modRem">' + fmt(S.mod.remaining) + '</strong></div>' +
        '<div><small>' + esc(T('speakerLeft')) + '</small><strong id="modPerRem">' + fmt(S.mod.perRemaining) + '</strong></div></div>' +
        '<div class="btn-row"><button type="button" class="button button-primary button-small" data-act="modStart">' + esc(S.mod.running ? T('pause') : T('start')) + '</button>' +
        '<button type="button" class="button button-ghost button-small" data-act="modNext">' + esc(T('nextInCaucus')) + '</button>' +
        '<button type="button" class="button button-ghost button-small" data-act="modReset">' + esc(T('reset')) + '</button>' +
        '<button type="button" class="button button-ghost button-small" data-act="endMod">' + esc(T('endSpeech')) + '</button></div>' : '') +
      '</div>';

    var unHtml = '<div class="c-card"><div class="eyebrow">' + esc(T('unmodCaucus')) + '</div>' +
      '<label class="c-field">' + esc(T('minutes')) + '<input id="fUnmod" type="number" min="1" max="180" value="' + (S.unmod ? Math.round(S.unmod.total / 60) : 10) + '"></label>' +
      '<div class="btn-row"><button type="button" class="button button-ghost button-small" data-act="setUnmod">' + esc(T('set')) + '</button></div>' +
      (S.unmod ? '<div class="timer-big small" id="unDisp">' + fmt(S.unmod.remaining) + '</div>' +
        '<div class="btn-row center"><button type="button" class="button button-primary button-small" data-act="unStart">' + esc(S.unmod.running ? T('pause') : T('start')) + '</button>' +
        '<button type="button" class="button button-ghost button-small" data-act="unReset">' + esc(T('reset')) + '</button>' +
        '<button type="button" class="button button-ghost button-small" data-act="endUnmod">' + esc(T('endSpeech')) + '</button></div>' : '') +
      '</div>';

    el.innerHTML =
      '<div class="c-card status-card"><span class="mode-badge">' + esc(S.mod ? T('modCaucus') : (S.unmod ? T('unmodCaucus') : T('gsl'))) + '</span>' +
        '<p class="c-note" style="margin:0">' + c.present + ' / ' + c.total + ' ' + esc(T('present')) + ' · ' + esc(S.agenda || '—') + '</p></div>' +
      '<div class="c-grid timer-grid">' +
        '<div class="c-card timer-card2"><div class="eyebrow">' + esc(T('floorTimer')) + '</div>' +
          '<div class="spk-name" id="tName">' + esc(S.floor ? nameOf(S.floor.id) : T('noFloor')) + '</div>' +
          '<div class="timer-big" id="tDisp">' + fmt(S.floor ? S.floor.remaining : S.speechLen) + '</div>' +
          '<div class="timer-bar"><div id="tBar" style="width:' + ((S.floor ? S.floor.remaining / (S.floor.limit || 1) : 1) * 100) + '%"></div></div>' +
          '<div class="preset-row">' + presets + '</div>' +
          '<div class="btn-row center"><button type="button" class="button button-primary" id="bStart" data-act="start">' + esc(T('start')) + '</button>' +
            '<button type="button" class="button button-ghost" data-act="resetT">' + esc(T('reset')) + '</button>' +
            '<button type="button" class="button button-ghost" data-act="next">' + esc(T('nextSpeaker')) + '</button>' +
            '<button type="button" class="button button-ghost" data-act="endSpeech">' + esc(T('endSpeech')) + '</button></div>' +
          '<label class="c-field" style="margin-top:16px">' + esc(T('speechLength')) + ' (' + esc(T('seconds')) + ')<input id="fSpeechLen" type="number" min="15" max="1800" step="15" value="' + S.speechLen + '"></label>' +
          '<div class="speech-note"><div class="eyebrow">' + esc(T('speechNotes')) + '</div>' +
            '<textarea id="speechNote" placeholder="' + esc(T('speechNotesPh')) + '"' + (S.floor ? '' : ' disabled') + '>' + esc(S.floor ? S.floor.note : '') + '</textarea></div>' +
        '</div>' +
        '<div class="c-card"><div class="eyebrow">' + esc(T('gsl')) + '</div>' +
          '<div class="add-row"><select id="fGslAdd"><option value="">' + esc(T('addToGsl')) + '…</option>' + addable.map(function (d) { return opt(d.id, d.name); }).join('') + '</select>' +
          '<button type="button" class="button button-primary button-small" data-act="addGsl">' + esc(T('addDelegate')) + '</button></div>' +
          '<ul class="q-list">' + (list || '<li class="empty">' + esc(T('gslEmpty')) + '</li>') + '</ul>' +
          '<div class="eyebrow done-eyebrow">' + esc(T('filed')) + '</div>' +
          '<ul class="filed">' + (filed || '<li class="empty">' + esc(T('noFiled')) + '</li>') + '</ul>' +
        '</div>' +
      '</div>' +
      '<div class="c-grid two">' + modHtml + unHtml + '</div>';
  }

  /* ---------- timers ---------- */
  function setSpeaker(id) {
    if (S.floor) fileSpeech();
    S.floor = { id: id, limit: S.speechLen, remaining: S.speechLen, spoken: 0, note: '', running: false };
  }
  function fileSpeech() {
    if (!S.floor) return;
    if (S.floor.spoken > 0 || S.floor.note) {
      S.speeches.unshift({ id: uid('sp'), delegate: S.floor.id, len: S.floor.spoken, note: S.floor.note, ts: Date.now() });
    }
    S.floor = null;
  }
  function nextSpeaker() {
    if (!S.gsl.length) { toast(T('gslEmptyToast')); return; }
    var id = S.gsl.shift();
    setSpeaker(id);
    if (S.floor) S.floor.running = true;
    save(); render();
    focusNote();
  }
  function speakNow(id) {
    S.gsl = drop(S.gsl, id);
    setSpeaker(id);
    if (S.floor) S.floor.running = true;
    save(); render();
    focusNote();
  }
  function focusNote() {
    var n = $('speechNote');
    if (n && !n.disabled && fine()) { n.focus(); }
  }
  function startPause() {
    if (!S.floor) { nextSpeaker(); return; }
    if (S.floor.remaining <= 0) { S.floor.remaining = S.floor.limit; S.floor.spoken = 0; }
    S.floor.running = !S.floor.running;
    save(); tickUI();
  }
  function resetTimer() {
    if (!S.floor) return;
    S.floor.remaining = S.floor.limit; S.floor.spoken = 0; S.floor.running = false;
    save(); tickUI();
  }
  function tickUI() {
    var d = $('tDisp');
    if (d) {
      var rem = S.floor ? S.floor.remaining : S.speechLen;
      d.textContent = fmt(rem);
      d.classList.toggle('warn', !!S.floor && rem <= 15 && rem > 0);
      d.classList.toggle('done', !!S.floor && rem === 0);
      var bar = $('tBar');
      if (bar) bar.style.width = ((S.floor ? rem / (S.floor.limit || 1) : 1) * 100) + '%';
      var nm = $('tName');
      if (nm) nm.textContent = S.floor ? nameOf(S.floor.id) : T('noFloor');
      var b = $('bStart');
      if (b) b.textContent = S.floor && S.floor.running ? T('pause') : (S.floor && S.floor.remaining < S.floor.limit && S.floor.remaining > 0 ? T('resume') : T('start'));
    }
    var mr = $('modRem'); if (mr && S.mod) mr.textContent = fmt(S.mod.remaining);
    var mp = $('modPerRem'); if (mp && S.mod) mp.textContent = fmt(S.mod.perRemaining);
    var un = $('unDisp'); if (un && S.unmod) un.textContent = fmt(S.unmod.remaining);
  }
  function tick() {
    var changed = false;
    if (S.floor && S.floor.running) {
      S.floor.remaining = Math.max(0, S.floor.remaining - 1);
      S.floor.spoken++;
      changed = true;
      if (S.floor.remaining === 0) { S.floor.running = false; toast(T('timeUp'), 3000); }
    }
    if (S.mod && S.mod.running) {
      S.mod.remaining = Math.max(0, S.mod.remaining - 1);
      var wasPer = S.mod.perRemaining;
      S.mod.perRemaining = Math.max(0, S.mod.perRemaining - 1);
      if (wasPer > 0 && S.mod.perRemaining === 0) toast(T('timeUp'), 2400);
      changed = true;
      if (S.mod.remaining === 0) { S.mod.running = false; toast(T('timeUp'), 3000); }
    }
    if (S.unmod && S.unmod.running) {
      S.unmod.remaining = Math.max(0, S.unmod.remaining - 1);
      changed = true;
      if (S.unmod.remaining === 0) { S.unmod.running = false; toast(T('timeUp'), 3000); }
    }
    if (changed) { save(); tickUI(); }
  }
  setInterval(tick, 1000);

  /* ---------- motions ---------- */
  function renderMotions() {
    var el = $('p-motions');
    var opt = function (v, l) { return '<option value="' + esc(v) + '">' + esc(l) + '</option>'; };
    var movers = '<option value="">' + esc(T('chair')) + '</option>' + S.delegates.map(function (d) { return opt(d.id, d.name); }).join('');
    var rows = S.motions.map(function (m) {
      return '<li class="motion-row ' + (m.result === 'pass' ? 'passed' : 'failed') + '"><div><strong>' + esc(T(m.type)) + '</strong>' +
        '<small>' + esc(m.by ? nameOf(m.by) : T('chair')) + (m.detail ? ' · ' + esc(m.detail) : '') + ' · <time>' + clock(m.ts) + '</time></small></div>' +
        '<span class="res-tag ' + (m.result === 'pass' ? 'passed' : 'failed') + '">' + esc(m.result === 'pass' ? T('passed') : T('failed')) + '</span>' +
        '<button type="button" class="x-btn" data-act="rmMotion" data-id="' + esc(m.id) + '" aria-label="' + esc(T('remove')) + '">×</button></li>';
    }).join('');
    el.innerHTML =
      '<div class="c-card"><div class="eyebrow">' + esc(T('newMotion')) + '</div>' +
        '<div class="c-grid two"><label class="c-field">' + esc(T('motionType')) + '<select id="fMotionType">' + MOTION_KEYS.map(function (k) { return opt(k, T(k)); }).join('') + '</select></label>' +
        '<label class="c-field">' + esc(T('movedBy')) + '<select id="fMotionBy">' + movers + '</select></label></div>' +
        '<label class="c-field">' + esc(T('detail')) + '<input id="fMotionDetail" placeholder="' + esc(T('detail')) + '"></label>' +
        '<div class="btn-row"><button type="button" class="button button-primary button-small" data-act="logMotion" data-v="pass">' + esc(T('passed')) + '</button>' +
        '<button type="button" class="button button-ghost button-small" data-act="logMotion" data-v="fail">' + esc(T('failed')) + '</button></div>' +
      '</div>' +
      '<div class="c-card"><div class="eyebrow">' + esc(T('logLabel')) + '</div><ul class="motion-list">' +
        (rows || '<li class="empty">' + esc(T('noMotions')) + '</li>') + '</ul></div>';
  }

  /* ---------- points ---------- */
  function renderPoints() {
    var el = $('p-points');
    var opt = function (v, l) { return '<option value="' + esc(v) + '">' + esc(l) + '</option>'; };
    var rows = S.points.map(function (p) {
      return '<li class="motion-row"><div><strong>' + esc(T(p.type)) + '</strong>' +
        '<small>' + esc(p.by ? nameOf(p.by) : T('chair')) + (p.detail ? ' · ' + esc(p.detail) : '') + ' · <time>' + clock(p.ts) + '</time></small></div>' +
        '<button type="button" class="x-btn" data-act="rmPoint" data-id="' + esc(p.id) + '" aria-label="' + esc(T('remove')) + '">×</button></li>';
    }).join('');
    el.innerHTML =
      '<div class="c-card"><div class="eyebrow">' + esc(T('newPoint')) + '</div>' +
        '<div class="c-grid two"><label class="c-field">' + esc(T('pointType')) + '<select id="fPointType">' + POINT_KEYS.map(function (k) { return opt(k, T(k)); }).join('') + '</select></label>' +
        '<label class="c-field">' + esc(T('movedBy')) + '<select id="fPointBy"><option value="">' + esc(T('chair')) + '</option>' + S.delegates.map(function (d) { return opt(d.id, d.name); }).join('') + '</select></label></div>' +
        '<label class="c-field">' + esc(T('detail')) + '<input id="fPointDetail" placeholder="' + esc(T('detail')) + '"></label>' +
        '<div class="btn-row"><button type="button" class="button button-primary button-small" data-act="logPoint">' + esc(T('logPoint')) + '</button></div>' +
      '</div>' +
      '<div class="c-card"><div class="eyebrow">' + esc(T('logLabel')) + '</div><ul class="motion-list">' +
        (rows || '<li class="empty">' + esc(T('noPoints')) + '</li>') + '</ul></div>';
  }

  /* ---------- voting ---------- */
  function voteBase(v) {
    var c = counts();
    if (v.kind === 'procedural') return c.pv || c.present;
    return c.present;
  }
  function voteThreshold(v) {
    var base = voteBase(v);
    return v.rule === 'two' ? (base ? Math.ceil(base * 2 / 3) : 0) : (base ? Math.floor(base / 2) + 1 : 0);
  }
  function voteTally(v) {
    var t = { f: 0, a: 0, x: 0, p: 0 };
    Object.keys(v.votes).forEach(function (k) { var s = v.votes[k]; if (t[s] != null) t[s]++; });
    return t;
  }
  function renderVoting() {
    var el = $('p-voting'), c = counts();
    var opt = function (v, l, sel) { return '<option value="' + esc(v) + '"' + (sel ? ' selected' : '') + '>' + esc(l) + '</option>'; };
    var form = '<div class="c-card"><div class="eyebrow">' + esc(T('newVote')) + '</div>' +
      '<div class="c-grid two"><label class="c-field">' + esc(T('voteTitle')) + '<input id="fVoteTitle" placeholder="' + esc(T('voteTitlePh')) + '"></label>' +
      '<label class="c-field">' + esc(T('voteKind')) + '<select id="fVoteKind">' + opt('substantive', T('substantive')) + opt('procedural', T('procedural')) + '</select></label>' +
      '<label class="c-field">' + esc(T('threshold')) + '<select id="fVoteRule">' + opt('half', T('simpleMajority') + ' · ' + c.half) + opt('two', T('twoThirds') + ' · ' + c.two) + '</select></label></div>' +
      '<div class="btn-row"><button type="button" class="button button-primary button-small" data-act="openVote">' + esc(T('openVote')) + '</button></div></div>';

    var open = '';
    if (S.vote) {
      var v = S.vote, th = voteThreshold(v), base = voteBase(v), t = voteTally(v);
      var pass = t.f >= th && th > 0;
      var pick = presentList().map(function (d) {
        var cur = v.votes[d.id] || '';
        return '<div class="roll-row"><span class="roll-name">' + esc(d.name) + '</span><span class="seg">' +
          seg(T('forVote'), 'f', cur, 'cast', d.id, 'vb-f') + seg(T('against'), 'a', cur, 'cast', d.id, 'vb-a') +
          seg(T('abstain'), 'x', cur, 'cast', d.id, 'vb-x') + seg(T('passVote'), 'p', cur, 'cast', d.id, 'vb-x') +
        '</span></div>';
      }).join('');
      open = '<div class="c-card"><div class="eyebrow">' + esc(T('voteRoll')) + ' · ' + esc(v.title || T('voteTitle')) + '</div>' +
        '<p class="c-note">' + esc(v.kind === 'procedural' ? T('procedural') : T('substantive')) + ' · ' + esc(v.rule === 'two' ? T('twoThirds') : T('simpleMajority')) + ' · ' +
          fill(v.kind === 'procedural' ? T('basePV') : T('basePresent'), base) + ' · ' + fill(T('needed'), th) + '</p>' +
        '<div class="roll-list">' + (pick || '<p class="empty">' + esc(T('noDelegates')) + '</p>') + '</div>' +
        '<div class="tally"><div class="t-for"><small>' + esc(T('forVote')) + '</small><strong>' + t.f + '</strong></div>' +
          '<div class="t-against"><small>' + esc(T('against')) + '</small><strong>' + t.a + '</strong></div>' +
          '<div class="t-abs"><small>' + esc(T('abstain')) + '</small><strong>' + t.x + '</strong></div>' +
          '<div class="t-res ' + (pass ? 'pass' : 'fail') + '"><small>' + esc(T('threshold')) + '</small><strong>' + th + '</strong></div></div>' +
        '<div class="verdict ' + (pass ? 'pass' : 'fail') + '"><strong>' + esc(pass ? T('carries') : T('doesNotCarry')) + '</strong><small>' + t.f + ' ' + esc(T('forVote')) + ' · ' + esc(fill(T('needed'), th)) + '</small></div>' +
        '<div class="btn-row"><button type="button" class="button button-primary button-small" data-act="finalizeVote">' + esc(T('closeVote')) + '</button>' +
        '<button type="button" class="button button-ghost button-small" data-act="discardVote">' + esc(T('remove')) + '</button></div></div>';
    } else {
      open = '<div class="c-card"><p class="empty">' + esc(T('noVote')) + '</p></div>';
    }
    var hist = S.votes.map(function (v) {
      return '<li class="motion-row ' + (v.result === 'pass' ? 'passed' : 'failed') + '"><div><strong>' + esc(v.title || T('voteTitle')) + '</strong>' +
        '<small>' + esc(v.kind === 'procedural' ? T('procedural') : T('substantive')) + ' · ' + v.tally.f + '/' + v.tally.a + '/' + v.tally.x + ' · ' + v.tally.f + ' / ' + v.threshold + ' · <time>' + clock(v.ts) + '</time></small></div>' +
        '<span class="res-tag ' + (v.result === 'pass' ? 'passed' : 'failed') + '">' + esc(v.result === 'pass' ? T('carries') : T('doesNotCarry')) + '</span></li>';
    }).join('');
    el.innerHTML = form + open +
      '<div class="c-card"><div class="eyebrow">' + esc(T('voteHistory')) + '</div><ul class="motion-list">' +
        (hist || '<li class="empty">' + esc(T('noVotes')) + '</li>') + '</ul></div>';
  }

  /* ---------- documents ---------- */
  function renderDocs() {
    var el = $('p-docs');
    var opt = function (v, l, sel) { return '<option value="' + esc(v) + '"' + (sel ? ' selected' : '') + '>' + esc(l) + '</option>'; };
    var rows = S.docs.map(function (d) {
      return '<li class="motion-row doc-row"><div><strong>' + esc(d.title) + '</strong>' +
        '<small>' + esc(d.kind === 'resolution' ? T('draftResolution') : T('workingPaper')) +
        (d.result ? ' · ' + esc(T(d.result)) : '') + ' · <time>' + clock(d.ts) + '</time></small></div>' +
        '<select data-act="docStatus" data-id="' + esc(d.id) + '">' + opt('draft', T('sDraft'), d.status === 'draft') + opt('intro', T('sIntro'), d.status === 'intro') + opt('debate', T('sDebate'), d.status === 'debate') + opt('voted', T('sVoted'), d.status === 'voted') + '</select>' +
        '<button type="button" class="button button-ghost button-small" data-act="docVote" data-id="' + esc(d.id) + '">' + esc(T('openVoteFor')) + '</button>' +
        '<button type="button" class="x-btn" data-act="rmDoc" data-id="' + esc(d.id) + '" aria-label="' + esc(T('remove')) + '">×</button></li>';
    }).join('');
    el.innerHTML =
      '<div class="c-card"><div class="eyebrow">' + esc(T('newDoc')) + '</div>' +
        '<div class="add-row"><input id="fDocTitle" placeholder="' + esc(T('docTitlePh')) + '"><select id="fDocKind">' + opt('paper', T('workingPaper')) + opt('resolution', T('draftResolution')) + '</select>' +
        '<button type="button" class="button button-primary button-small" data-act="addDoc">' + esc(T('addDoc')) + '</button></div>' +
      '</div>' +
      '<div class="c-card"><div class="eyebrow">' + esc(T('tabDocs')) + '</div><ul class="motion-list">' +
        (rows || '<li class="empty">' + esc(T('noDocs')) + '</li>') + '</ul></div>';
  }

  /* ---------- scoring ---------- */
  var CRIT = ['r', 's', 'd', 'x'];
  function scoreOf(id) { return S.scores[id] || {}; }
  function totalOf(id) {
    var s = scoreOf(id), sum = 0, any = false;
    CRIT.forEach(function (k) { var v = s[k]; if (v != null && v !== '' && !isNaN(v)) { sum += Number(v); any = true; } });
    return { sum: sum, any: any };
  }
  function ranked() {
    var arr = S.delegates.map(function (d) { var t = totalOf(d.id); return { id: d.id, name: d.name, total: t.sum, any: t.any }; })
      .filter(function (x) { return x.any; });
    arr.sort(function (a, b) { return b.total - a.total || String(a.name).localeCompare(String(b.name)); });
    var rank = 0, prev = null;
    arr.forEach(function (x, i) { if (x.total !== prev) { rank = i + 1; prev = x.total; } x.rank = rank; });
    return arr;
  }
  function shortlistHtml(r) {
    var top = r.slice(0, 3);
    if (!top.length) return '<p class="empty">' + esc(T('noScores')) + '</p>';
    return '<div class="shortlist">' + top.map(function (x) {
      return '<div class="sl-item' + (x.rank === 1 ? ' first' : '') + '"><span class="sl-num">' + x.rank + '</span><span class="sl-name">' + esc(x.name) + '</span><b>' + x.total + '</b></div>';
    }).join('') + '</div>';
  }
  function renderScoring() {
    var el = $('p-scoring');
    var r = ranked(), byId = {};
    r.forEach(function (x) { byId[x.id] = x; });
    var labels = [['r', T('research')], ['s', T('speaking')], ['d', T('diplomacy')], ['x', T('resolution')]];
    var head = '<div class="score-head"><span>' + esc(T('delegate')) + '</span>' + labels.map(function (l) { return '<span>' + esc(l[1]) + '</span>'; }).join('') +
      '<span>' + esc(T('total')) + '</span><span>' + esc(T('delegateNotes')) + '</span></div>';
    var rows = S.delegates.map(function (d) {
      var s = scoreOf(d.id), t = totalOf(d.id), rk = byId[d.id];
      return '<div class="score-row' + (rk && rk.rank <= 3 ? ' top3' : '') + '" data-row="' + esc(d.id) + '">' +
        '<div class="score-name">' + esc(d.name) + '<em data-rank="' + esc(d.id) + '">' + (rk ? '#' + rk.rank : '') + '</em></div>' +
        labels.map(function (l) {
          return '<label class="score-cell"><small>' + esc(l[1]) + '</small><input type="number" min="1" max="10" inputmode="numeric" data-act="score" data-id="' + esc(d.id) + '" data-k="' + l[0] + '" value="' + (s[l[0]] != null ? s[l[0]] : '') + '" aria-label="' + esc(l[1]) + '"></label>';
        }).join('') +
        '<div class="score-total"><small>' + esc(T('total')) + '</small><strong data-total="' + esc(d.id) + '">' + t.sum + '</strong></div>' +
        '<div class="score-note"><textarea rows="1" data-act="dnote" data-id="' + esc(d.id) + '" placeholder="' + esc(T('delegateNotesPh')) + '">' + esc(S.notes[d.id] || '') + '</textarea></div>' +
      '</div>';
    }).join('');
    el.innerHTML =
      '<div class="c-card"><div class="eyebrow">' + esc(T('shortlist')) + '</div><div id="shortlistBody">' + shortlistHtml(r) + '</div></div>' +
      '<div class="c-card"><div class="eyebrow">' + esc(T('tabScoring')) + ' · <span id="scoreCount">' + r.length + ' / ' + S.delegates.length + '</span> ' + esc(T('scored')) + '</div>' +
        (S.delegates.length ? head + rows : '<p class="empty">' + esc(T('noDelegates')) + '</p>') +
        '<div class="btn-row"><button type="button" class="button button-ghost button-small" data-act="clearScores">' + esc(T('clearScores')) + '</button></div></div>';
  }
  function refreshScores() {
    var r = ranked(), byId = {};
    r.forEach(function (x) { byId[x.id] = x; });
    S.delegates.forEach(function (d) {
      var t = totalOf(d.id), rk = byId[d.id];
      var tot = document.querySelector('[data-total="' + d.id + '"]');
      if (tot) tot.textContent = t.sum;
      var lab = document.querySelector('[data-rank="' + d.id + '"]');
      if (lab) lab.textContent = rk ? '#' + rk.rank : '';
      var row = document.querySelector('[data-row="' + d.id + '"]');
      if (row) row.classList.toggle('top3', !!(rk && rk.rank <= 3));
    });
    var body = $('shortlistBody');
    if (body) body.innerHTML = shortlistHtml(r);
    var cnt = $('scoreCount');
    if (cnt) cnt.textContent = r.length + ' / ' + S.delegates.length;
  }

  /* ---------- export ---------- */
  function renderExport() {
    var el = $('p-export');
    var items = [
      [T('eRoll'), S.delegates.length],
      [T('eSpeeches'), S.speeches.length],
      [T('eMotions'), S.motions.length],
      [T('ePoints'), S.points.length],
      [T('eVotes'), S.votes.length],
      [T('eDocs'), S.docs.length],
      [T('eScores'), ranked().length],
      [T('eNotes'), Object.keys(S.notes).filter(function (k) { return S.notes[k]; }).length]
    ];
    el.innerHTML =
      '<div class="c-card"><div class="eyebrow">' + esc(T('exportTitle')) + '</div>' +
        '<p class="c-note">' + esc(T('exportNote')) + '</p>' +
        '<div class="btn-row"><button type="button" class="button button-primary" data-act="export">' + esc(T('download')) + '</button></div></div>' +
      '<div class="c-card"><div class="eyebrow">' + esc(T('exportSummary')) + '</div><ul class="c-list">' +
        items.map(function (i) { return '<li><span>' + esc(i[0]) + '</span><b>' + i[1] + '</b></li>'; }).join('') + '</ul></div>' +
      '<div class="c-card"><div class="eyebrow">' + esc(T('shortlist')) + '</div>' + shortlistHtml(ranked()) + '</div>' +
      '<div class="c-card"><div class="eyebrow">' + esc(T('clearSession')) + '</div>' +
        '<div class="btn-row"><button type="button" class="button button-ghost button-small" data-act="clearSession">' + esc(clearArm ? T('confirmClear') : T('clearSession')) + '</button></div></div>';
  }
  function csvCell(v) { v = v == null ? '' : String(v); return /[",\n\r]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
  function buildCsv() {
    var rows = [['section', 'time', 'delegate', 'item', 'detail', 'value']];
    S.delegates.forEach(function (d) {
      rows.push(['roll', '', d.name, 'status', '', d.st === 'pv' ? T('presentVoting') : (d.st === 'absent' ? T('absent') : T('present'))]);
    });
    var c = counts();
    rows.push(['roll', '', '', 'present', '', c.present]);
    rows.push(['roll', '', '', 'present_and_voting', '', c.pv]);
    rows.push(['roll', '', '', 'half_plus_one', '', c.half]);
    rows.push(['roll', '', '', 'two_thirds', '', c.two]);
    S.speeches.forEach(function (s) {
      rows.push(['speech', clock(s.ts), nameOf(s.delegate) || s.delegate, 'speech', s.note || '', fmt(s.len)]);
    });
    if (S.floor && (S.floor.spoken || S.floor.note)) {
      rows.push(['speech', clock(Date.now()), nameOf(S.floor.id), 'speech_on_floor', S.floor.note || '', fmt(S.floor.spoken)]);
    }
    S.motions.forEach(function (m) {
      rows.push(['motion', clock(m.ts), m.by ? nameOf(m.by) : T('chair'), T(m.type), m.detail || '', m.result === 'pass' ? T('passed') : T('failed')]);
    });
    S.points.forEach(function (p) {
      rows.push(['point', clock(p.ts), p.by ? nameOf(p.by) : T('chair'), T(p.type), p.detail || '', '']);
    });
    S.votes.forEach(function (v) {
      rows.push(['vote', clock(v.ts), '', v.title || T('voteTitle'), v.kind === 'procedural' ? T('procedural') : T('substantive'), v.result === 'pass' ? T('carries') : T('doesNotCarry')]);
      rows.push(['vote_tally', clock(v.ts), '', v.title || T('voteTitle'), 'for/against/abstain', v.tally.f + '/' + v.tally.a + '/' + v.tally.x]);
      rows.push(['vote_tally', clock(v.ts), '', v.title || T('voteTitle'), 'threshold', v.threshold + ' / ' + v.base]);
      if (v.votes) Object.keys(v.votes).forEach(function (id) {
        var lab = { f: T('forVote'), a: T('against'), x: T('abstain'), p: T('passVote') }[v.votes[id]] || v.votes[id];
        rows.push(['vote_by_delegation', clock(v.ts), nameOf(id), v.title || T('voteTitle'), '', lab]);
      });
    });
    S.docs.forEach(function (d) {
      var st = { draft: T('sDraft'), intro: T('sIntro'), debate: T('sDebate'), voted: T('sVoted') }[d.status] || d.status;
      rows.push(['document', clock(d.ts), '', d.title, d.kind === 'resolution' ? T('draftResolution') : T('workingPaper'), st + (d.result ? ' · ' + T(d.result) : '')]);
    });
    var r = ranked();
    r.forEach(function (x) {
      var s = scoreOf(x.id);
      CRIT.forEach(function (k) {
        var lab = { r: T('research'), s: T('speaking'), d: T('diplomacy'), x: T('resolution') }[k];
        rows.push(['score', '', x.name, lab, '', s[k] != null ? s[k] : '']);
      });
      rows.push(['score', '', x.name, T('total'), T('rank') + ' ' + x.rank, x.total]);
    });
    S.delegates.forEach(function (d) {
      if (S.notes[d.id]) rows.push(['note', '', d.name, T('delegateNotes'), S.notes[d.id], '']);
    });
    return rows.map(function (row) { return row.map(csvCell).join(','); }).join('\r\n');
  }
  function downloadCsv() {
    var blob = new Blob(['\ufeff' + buildCsv()], { type: 'text/csv;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'moon-session-' + day(Date.now()) + '.csv';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(url); if (a.parentNode) a.parentNode.removeChild(a); }, 1500);
    toast(T('csvDone'));
  }

  /* ---------- actions ---------- */
  var clearArm = false, seedArm = false;
  /* Security Council as seated for 2026-27: the five permanent members, the five elected for 2025-26
     (Denmark, Greece, Pakistan, Panama, Somalia) and the five elected for 2026-27
     (Bahrain, Colombia, DR Congo, Latvia, Liberia). Update when the General Assembly elects a new group each June. */
  var UNSC = ['Bahrain', 'China', 'Colombia', 'DR Congo', 'Denmark', 'France', 'Greece',
    'Latvia', 'Liberia', 'Pakistan', 'Panama', 'Russian Federation', 'Somalia', 'United Kingdom', 'United States'];

  function onClick(e) {
    var b = e.target.closest ? e.target.closest('[data-act]') : null;
    if (!b) return;
    var act = b.getAttribute('data-act'), id = b.getAttribute('data-id'), v = b.getAttribute('data-v');
    var d, i, t;
    switch (act) {
      case 'addDelegate':
        t = $('fDelegate'); if (!t) return;
        var nm = t.value.trim(); if (!nm) { t.focus(); return; }
        S.delegates.push({ id: uid('d'), name: nm, st: 'present' });
        t.value = ''; save(); render(); t.focus();
        break;
      case 'delDelegate':
        S.delegates = drop(S.delegates, id); S.gsl = drop(S.gsl, id);
        delete S.scores[id]; delete S.notes[id];
        if (S.floor && S.floor.id === id) S.floor = null;
        if (S.vote) delete S.vote.votes[id];
        save(); render(); break;
      case 'setStatus':
        d = find(S.delegates, id); if (d) { d.st = v; save(); render(); }
        break;
      case 'allPresent': S.delegates.forEach(function (x) { x.st = 'present'; }); save(); render(); break;
      case 'allPV': S.delegates.forEach(function (x) { x.st = 'pv'; }); save(); render(); break;
      case 'allAbsent': S.delegates.forEach(function (x) { x.st = 'absent'; }); save(); render(); break;
      case 'qtab': S.qtab = v; save(); render(); break;
      case 'addGsl':
        t = $('fGslAdd'); if (!t || !t.value) { if (t) t.focus(); return; }
        S.gsl.push(t.value); save(); render(); break;
      case 'rmGsl': S.gsl = drop(S.gsl, id); save(); render(); break;
      case 'up':
        i = S.gsl.indexOf(id); if (i > 0) { S.gsl.splice(i, 1); S.gsl.splice(i - 1, 0, id); save(); render(); }
        break;
      case 'down':
        i = S.gsl.indexOf(id); if (i > -1 && i < S.gsl.length - 1) { S.gsl.splice(i, 1); S.gsl.splice(i + 1, 0, id); save(); render(); }
        break;
      case 'speakNow': speakNow(id); break;
      case 'speechLen': S.speechLen = Number(v) || 90; save(); render(); break;
      case 'start': startPause(); break;
      case 'resetT': resetTimer(); break;
      case 'next': nextSpeaker(); break;
      case 'endSpeech':
        if (S.floor) { fileSpeech(); save(); render(); }
        break;
      case 'setMod':
        var tm = Math.max(1, Number(($('fModTotal') || {}).value) || 10);
        var per = Math.max(5, Number(($('fModPer') || {}).value) || 45);
        S.mod = { total: tm * 60, remaining: tm * 60, per: per, perRemaining: per, running: false };
        save(); render(); break;
      case 'modStart': if (S.mod) { S.mod.running = !S.mod.running; save(); render(); } break;
      case 'modNext': if (S.mod) { S.mod.perRemaining = S.mod.per; save(); render(); } break;
      case 'modReset': if (S.mod) { S.mod.remaining = S.mod.total; S.mod.perRemaining = S.mod.per; S.mod.running = false; save(); render(); } break;
      case 'endMod': S.mod = null; save(); render(); break;
      case 'setUnmod':
        var um = Math.max(1, Number(($('fUnmod') || {}).value) || 10);
        S.unmod = { total: um * 60, remaining: um * 60, running: false };
        save(); render(); break;
      case 'unStart': if (S.unmod) { S.unmod.running = !S.unmod.running; save(); render(); } break;
      case 'unReset': if (S.unmod) { S.unmod.remaining = S.unmod.total; S.unmod.running = false; save(); render(); } break;
      case 'endUnmod': S.unmod = null; save(); render(); break;
      case 'logMotion':
        S.motions.unshift({
          id: uid('m'), type: ($('fMotionType') || {}).value || 'mMod', by: ($('fMotionBy') || {}).value || '',
          detail: (($('fMotionDetail') || {}).value || '').trim(), result: v === 'fail' ? 'fail' : 'pass', ts: Date.now()
        });
        if ($('fMotionDetail')) $('fMotionDetail').value = '';
        save(); render(); break;
      case 'rmMotion': S.motions = drop(S.motions, id); save(); render(); break;
      case 'logPoint':
        S.points.unshift({
          id: uid('p'), type: ($('fPointType') || {}).value || 'pOrder', by: ($('fPointBy') || {}).value || '',
          detail: (($('fPointDetail') || {}).value || '').trim(), ts: Date.now()
        });
        if ($('fPointDetail')) $('fPointDetail').value = '';
        save(); render(); break;
      case 'rmPoint': S.points = drop(S.points, id); save(); render(); break;
      case 'openVote':
        var title = (($('fVoteTitle') || {}).value || '').trim() || T('voteTitle');
        S.vote = { id: uid('v'), title: title, kind: ($('fVoteKind') || {}).value || 'substantive', rule: ($('fVoteRule') || {}).value || 'half', votes: {}, docId: null };
        save(); render(); break;
      case 'cast':
        if (S.vote) { S.vote.votes[id] = v; save(); render(); }
        break;
      case 'finalizeVote':
        if (S.vote) {
          var vv = S.vote, th = voteThreshold(vv), base = voteBase(vv), tl = voteTally(vv);
          var ok = th > 0 && tl.f >= th;
          S.votes.unshift({
            id: vv.id, title: vv.title, kind: vv.kind, rule: vv.rule, tally: tl, base: base, threshold: th,
            result: ok ? 'pass' : 'fail', votes: Object.assign({}, vv.votes), ts: Date.now()
          });
          if (vv.docId) {
            var doc = find(S.docs, vv.docId);
            if (doc) { doc.status = 'voted'; doc.result = ok ? 'carries' : 'doesNotCarry'; }
          }
          S.vote = null; save(); render();
        }
        break;
      case 'discardVote': S.vote = null; save(); render(); break;
      case 'addDoc':
        var dt = (($('fDocTitle') || {}).value || '').trim(); if (!dt) { if ($('fDocTitle')) $('fDocTitle').focus(); return; }
        S.docs.unshift({ id: uid('doc'), title: dt, kind: ($('fDocKind') || {}).value || 'paper', status: 'draft', result: null, ts: Date.now() });
        if ($('fDocTitle')) $('fDocTitle').value = '';
        save(); render(); break;
      case 'docVote':
        var dd = find(S.docs, id); if (!dd) return;
        S.vote = { id: uid('v'), title: dd.title, kind: 'substantive', rule: 'half', votes: {}, docId: dd.id };
        save(); setTab('voting'); break;
      case 'rmDoc': S.docs = drop(S.docs, id); save(); render(); break;
      case 'clearScores': S.scores = {}; save(); render(); toast(T('scoresCleared')); break;
      case 'export': downloadCsv(); break;
      case 'clearSession':
        if (!clearArm) { clearArm = true; render(); setTimeout(function () { clearArm = false; if (S.tab === 'export') render(); }, 4000); return; }
        S = blank(); clearArm = false; save(); applyStatic(); setTab('roll'); toast(T('resetDone')); break;
    }
  }

  function onInput(e) {
    var t = e.target, act = t.getAttribute ? t.getAttribute('data-act') : null;
    if (t.id === 'cCommittee') { S.committee = t.value; save(); return; }
    if (t.id === 'cAgenda') { S.agenda = t.value; save(); return; }
    if (act === 'rename') { var d = find(S.delegates, t.getAttribute('data-id')); if (d) { d.name = t.value; save(); } return; }
    if (act === 'dnote') { S.notes[t.getAttribute('data-id')] = t.value; save(); return; }
    if (act === 'score') {
      var id = t.getAttribute('data-id'), k = t.getAttribute('data-k'), raw = t.value.trim();
      S.scores[id] = S.scores[id] || {};
      S.scores[id][k] = raw === '' ? null : Math.min(10, Math.max(1, Number(raw) || 0)) || null;
      save(); refreshScores(); return;
    }
    if (t.id === 'speechNote' && S.floor) { S.floor.note = t.value; save(); }
  }

  function onChange(e) {
    var t = e.target;
    if (t.id === 'fSpeechLen') {
      S.speechLen = Math.min(1800, Math.max(15, Number(t.value) || 90));
      if (!S.floor) save();
      save(); tickUI(); return;
    }
    if (t.getAttribute && t.getAttribute('data-act') === 'docStatus') {
      var d = find(S.docs, t.getAttribute('data-id'));
      if (d) { d.status = t.value; save(); render(); }
    }
  }

  function onKey(e) {
    var t = e.target, tag = (t.tagName || '').toLowerCase();
    if (e.key === 'Enter') {
      var map = { fDelegate: 'addDelegate', fMotionDetail: 'logMotion', fPointDetail: 'logPoint', fDocTitle: 'addDoc', fVoteTitle: 'openVote' };
      var act = map[t.id];
      if (act) {
        e.preventDefault();
        var btn = document.querySelector('[data-act="' + act + '"][data-v="pass"]') || document.querySelector('[data-act="' + act + '"]');
        if (btn) btn.click();
        return;
      }
    }
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (tag === 'input' || tag === 'textarea' || tag === 'select' || t.isContentEditable) return;
    if (e.key === ' ') { e.preventDefault(); if (S.tab !== 'speakers') setTab('speakers'); startPause(); return; }
    if (e.key === 'n' || e.key === 'N') { e.preventDefault(); if (S.tab !== 'speakers') setTab('speakers'); nextSpeaker(); return; }
    if (e.key === 'r' || e.key === 'R') { e.preventDefault(); if (S.tab !== 'speakers') setTab('speakers'); resetTimer(); return; }
    var tabs = ['roll', 'speakers', 'motions', 'points', 'voting', 'docs', 'scoring', 'export'];
    if (e.key >= '1' && e.key <= '8') { setTab(tabs[Number(e.key) - 1]); }
  }

  function seed() {
    if (S.delegates.length && !seedArm) {
      seedArm = true; var b = $('bSeed'); if (b) b.textContent = T('confirmClear');
      setTimeout(function () { seedArm = false; var x = $('bSeed'); if (x) x.textContent = T('barSeed'); }, 4000);
      return;
    }
    seedArm = false;
    S.delegates = UNSC.map(function (n) { return { id: uid('d'), name: n, st: 'present' }; });
    S.committee = LANG === 'ar' ? 'مجلس الأمن الدولي' : (LANG === 'fr' ? 'Conseil de sécurité' : 'United Nations Security Council');
    S.agenda = LANG === 'ar' ? 'الوضع في الشرق الأوسط' : (LANG === 'fr' ? 'La situation au Moyen-Orient' : 'The situation in the Middle East');
    S.gsl = []; S.scores = {}; S.notes = {};
    save(); applyStatic(); render();
  }

  function boot() {
    applyStatic();
    var tabs = ['roll', 'speakers', 'motions', 'points', 'voting', 'docs', 'scoring', 'export'];
    if (tabs.indexOf(S.tab) < 0) S.tab = 'roll';
    setTab(S.tab);
    document.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('.tab-btn') : null;
      if (b) setTab(b.getAttribute('data-tab'));
    });
    var root = $('console');
    if (root) {
      root.addEventListener('click', onClick);
      root.addEventListener('input', onInput);
      root.addEventListener('change', onChange);
    }
    document.addEventListener('keydown', onKey);
    var lb = $('langBtn');
    if (lb) lb.addEventListener('click', function () { setLang(LANG === 'en' ? 'fr' : (LANG === 'fr' ? 'ar' : 'en')); });
    var sb = $('bSeed'); if (sb) sb.addEventListener('click', seed);
    var eb = $('bExport'); if (eb) eb.addEventListener('click', downloadCsv);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
