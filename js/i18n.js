/* =============================================================================
   Hegemony Taxes Helper — dizionario IT / EN

   La lingua di default viene dedotta da navigator.language: se il browser e'
   italiano l'app parte in italiano, altrimenti in inglese. Il toggle in alto a
   destra sovrascrive la scelta e viene ricordato in localStorage.
   ========================================================================== */
(function (global) {
  'use strict';

  var DICT = {

    it: {
      appTitle: 'Hegemony · Tasse',
      legendYou: 'Lo imposti tu',
      legendApp: 'Lo calcola l’app',
      computed: 'calcolato',
      politicsTitle: 'Tabella Politiche',
      socialism: 'Socialismo',
      neoliberalism: 'Neoliberismo',

      'policy.labor':     'Mercato del Lavoro',
      'policy.taxation':  'Tassazione',
      'policy.health':    'Welfare: Sanità e Sussidi',
      'policy.education': 'Welfare: Istruzione',

      taxMultiplier: 'Moltiplicatore Tasse',
      'tm.base': 'base',
      'tm.doubled': 'Tassazione in A: i modificatori Welfare valgono il doppio',
      'tm.normal': 'Tassazione in B: i modificatori Welfare valgono normali',
      'tm.ignored': 'Tassazione in C: i modificatori Welfare non contano',
      'tm.ignoredBadge': 'ignorata',

      chooseClass: 'La tua classe',
      'class.working':    'Classe Lavoratrice',
      'class.middle':     'Classe Media',
      'class.capitalist': 'Classe Capitalista',

      yourSituation: 'La tua situazione',
      'field.population':        'Popolazione',
      'field.population.hint':   'I tuoi Worker totali, occupati e disoccupati.',
      'field.externalCompanies': 'Aziende altrui con tuoi Worker',
      'field.externalCompanies.hint': 'Aziende della Classe Capitalista e Public Companies. Non contare le tue.',
      'field.ownCompanies':      'Tue aziende operative',
      'field.ownCompanies.hint': 'Le automated contano anche senza Worker; quelle normali senza Worker no.',
      'field.revenue':           'Revenue sul tabellone',
      'field.revenue.hint':      'Quanto hai adesso nell’area Revenue, prima di pagare qualsiasi tassa.',

      youOwe: 'Quanto paghi',
      'line.incomeTax':     'Income Tax',
      'line.employmentTax': 'Employment Tax',
      'line.corporateTax':  'Corporate Tax',
      'note.rateFrom':      'Tabella Income Tax: Lavoro {labor} × Tassazione {taxation} = {rate} a testa',
      'note.revenueAfter':  'Revenue {revenue} − Employment Tax {employment} = {after}',
      'note.bracket':       'Scaglione {bracket}, colonna {taxation}',
      total: 'Totale',
      paidToState: 'Le tasse vanno nel Tesoro dello Stato, non nella Riserva.',

      reset: 'Azzera i valori',
      runCheck: 'Verifica sugli esempi del manuale',
      checkTitle: 'Verifica',
      'check.pass': 'OK',
      'check.fail': 'ERRORE',
      'check.summary': '{passed} su {total} verifiche superate.',
      'check.setup':    'Moltiplicatore a inizio partita (3A/4B/5C) = 5',
      'check.tmEx2':    'Esempio p.31 (3B/4A/5A) = 6',
      'check.jim':      'Jim, Classe Lavoratrice (p.17): Lavoro C, Tassazione B, Pop. 5 = 10',
      'check.mikeEmp':  'Mike, Employment Tax (p.20): 7 aziende × moltiplicatore 6 = 42',
      'check.mikeCorp': 'Mike, Corporate Tax (p.20): Revenue 81, Tassazione A = 24',
      'check.claireInc':'Claire, Income Tax (p.25): Lavoro A, Tassazione C, 3 aziende = 15',
      'check.claireEmp':'Claire, Employment Tax (p.25): 6 aziende × moltiplicatore 5 = 30',

      footer: 'Calcoli tratti dal regolamento ufficiale v1.2 (pp. 17, 20, 25, 31). App non ufficiale, non affiliata a Hegemonic Project Games.'
    },

    en: {
      appTitle: 'Hegemony · Taxes',
      legendYou: 'You set it',
      legendApp: 'The app works it out',
      computed: 'computed',
      politicsTitle: 'Politics Table',
      socialism: 'Socialism',
      neoliberalism: 'Neoliberalism',

      'policy.labor':     'Labor Market',
      'policy.taxation':  'Taxation',
      'policy.health':    'Welfare: Health & Benefits',
      'policy.education': 'Welfare: Education',

      taxMultiplier: 'Tax Multiplier',
      'tm.base': 'base',
      'tm.doubled': 'Taxation in A: Welfare modifiers are doubled',
      'tm.normal': 'Taxation in B: Welfare modifiers count as normal',
      'tm.ignored': 'Taxation in C: Welfare modifiers are ignored',
      'tm.ignoredBadge': 'ignored',

      chooseClass: 'Your class',
      'class.working':    'Working Class',
      'class.middle':     'Middle Class',
      'class.capitalist': 'Capitalist Class',

      yourSituation: 'Your situation',
      'field.population':        'Population',
      'field.population.hint':   'All your Workers, employed and unemployed.',
      'field.externalCompanies': 'Other players’ Companies with your Workers',
      'field.externalCompanies.hint': 'Capitalist Class Companies and Public Companies. Do not count your own.',
      'field.ownCompanies':      'Your operational Companies',
      'field.ownCompanies.hint': 'Automated ones count even with no Workers; regular ones without Workers do not.',
      'field.revenue':           'Revenue on your board',
      'field.revenue.hint':      'What sits in your Revenue area right now, before paying any tax.',

      youOwe: 'What you owe',
      'line.incomeTax':     'Income Tax',
      'line.employmentTax': 'Employment Tax',
      'line.corporateTax':  'Corporate Tax',
      'note.rateFrom':      'Income Tax table: Labor {labor} × Taxation {taxation} = {rate} each',
      'note.revenueAfter':  'Revenue {revenue} − Employment Tax {employment} = {after}',
      'note.bracket':       'Bracket {bracket}, column {taxation}',
      total: 'Total',
      paidToState: 'Tax money goes to the State Treasury, not back to the Supply.',

      reset: 'Clear values',
      runCheck: 'Check against rulebook examples',
      checkTitle: 'Check',
      'check.pass': 'OK',
      'check.fail': 'FAILED',
      'check.summary': '{passed} of {total} checks passed.',
      'check.setup':    'Multiplier at setup (3A/4B/5C) = 5',
      'check.tmEx2':    'Example p.31 (3B/4A/5A) = 6',
      'check.jim':      'Jim, Working Class (p.17): Labor C, Taxation B, Pop. 5 = 10',
      'check.mikeEmp':  'Mike, Employment Tax (p.20): 7 Companies × multiplier 6 = 42',
      'check.mikeCorp': 'Mike, Corporate Tax (p.20): Revenue 81, Taxation A = 24',
      'check.claireInc':'Claire, Income Tax (p.25): Labor A, Taxation C, 3 Companies = 15',
      'check.claireEmp':'Claire, Employment Tax (p.25): 6 Companies × multiplier 5 = 30',

      footer: 'Figures taken from the official rulebook v1.2 (pp. 17, 20, 25, 31). Unofficial app, not affiliated with Hegemonic Project Games.'
    }
  };

  /** Traduce una chiave, sostituendo i segnaposto {nome} con i valori passati. */
  function t(lang, key, data) {
    var table = DICT[lang] || DICT.en;
    var s = table[key];
    if (s === undefined) s = (DICT.en[key] !== undefined ? DICT.en[key] : key);
    if (!data) return s;
    return s.replace(/\{(\w+)\}/g, function (m, name) {
      return data[name] !== undefined ? data[name] : m;
    });
  }

  /** Lingua di partenza: italiano solo se il browser dichiara l'italiano. */
  function detect() {
    var langs = navigator.languages || [navigator.language || 'en'];
    for (var i = 0; i < langs.length; i++) {
      if (String(langs[i]).toLowerCase().indexOf('it') === 0) return 'it';
    }
    return 'en';
  }

  global.HTI18n = { DICT: DICT, t: t, detect: detect };

})(window);
