/* =============================================================================
   Hegemony Taxes Helper — motore di calcolo (nessuna dipendenza dalla UI)

   Tutti i valori provengono dal regolamento ufficiale "Hegemony: Lead Your Class
   to Victory" v1.2 (cartella `rulebook/`) e sono verificati contro il
   "Phases & Actions Aid" v1.0.  Ogni tabella riporta la pagina di riferimento.
   ========================================================================== */
(function (global) {
  'use strict';

  /* ---------------------------------------------------------------------------
     TABELLA INCOME TAX — Rulebook p.17 (Working Class) e p.25 (Middle Class)

     E' la stessa identica tabella per entrambe le classi.
     Riga    = Labor Market   (Policy 2)
     Colonna = Taxation       (Policy 3)

     Working Class : importo x Popolazione
     Middle Class  : importo x n. di aziende ALTRUI in cui ha Worker
     --------------------------------------------------------------------------- */
  var INCOME_TAX = {
    A: { A: 7, B: 6, C: 5 },
    B: { A: 4, B: 4, C: 4 },
    C: { A: 1, B: 2, C: 3 }
  };

  /* ---------------------------------------------------------------------------
     TABELLA CORPORATE TAX — Rulebook p.20 (Capitalist Class)

     Si applica al Revenue RIMASTO dopo aver pagato l'Employment Tax.
     La tabella ufficiale parte dallo scaglione 5-9: sotto 5 non si paga nulla,
     quindi il primo scaglione (0-4) vale 0 in tutte e tre le sezioni.
     --------------------------------------------------------------------------- */
  var CORPORATE_TAX = [
    { min:   0, max:      4, label: '0-4',     A:   0, B:   0, C:  0 },
    { min:   5, max:      9, label: '5-9',     A:   1, B:   2, C:  2 },
    { min:  10, max:     24, label: '10-24',   A:   5, B:   5, C:  4 },
    { min:  25, max:     49, label: '25-49',   A:  12, B:  10, C:  7 },
    { min:  50, max:     99, label: '50-99',   A:  24, B:  15, C: 10 },
    { min: 100, max:    199, label: '100-199', A:  40, B:  30, C: 20 },
    { min: 200, max:    299, label: '200-299', A: 100, B:  70, C: 40 },
    { min: 300, max: Infinity, label: '300+',  A: 160, B: 120, C: 60 }
  ];

  /* ---------------------------------------------------------------------------
     TAX MULTIPLIER — Rulebook p.31

     Policy 3 (Taxation) fissa il valore base E decide come pesano i modificatori
     delle Policy 4 (Welfare: Sanita') e 5 (Welfare: Istruzione):
        Taxation A -> base 3, modificatori RADDOPPIATI  (fattore x2)
        Taxation B -> base 2, modificatori NORMALI      (fattore x1)
        Taxation C -> base 1, modificatori IGNORATI     (fattore x0)

     Ciascuna Welfare Policy contribuisce +2 in sezione A, +1 in B, +0 in C.

     Verifica sul regolamento:
       setup iniziale 3A/4B/5C  ->  3 + 2*(1+0) = 5   (p.8: "Tax Multiplier marker on 5")
       esempio 2      3B/4A/5A  ->  2 + 1*(2+2) = 6   (p.31)
     --------------------------------------------------------------------------- */
  var TM_BASE   = { A: 3, B: 2, C: 1 };
  var TM_FACTOR = { A: 2, B: 1, C: 0 };
  var TM_MOD    = { A: 2, B: 1, C: 0 };

  /** Scompone il calcolo del Tax Multiplier, per poterlo mostrare passo passo. */
  function tmBreakdown(taxation, health, education) {
    var base   = TM_BASE[taxation];
    var factor = TM_FACTOR[taxation];
    var modH   = TM_MOD[health];
    var modE   = TM_MOD[education];
    return {
      base: base,
      factor: factor,
      modHealth: modH,
      modEducation: modE,
      appliedHealth: modH * factor,
      appliedEducation: modE * factor,
      ignored: factor === 0,   // Taxation in C: i modificatori non contano
      doubled: factor === 2,   // Taxation in A: i modificatori valgono il doppio
      total: base + factor * (modH + modE)
    };
  }

  function taxMultiplier(taxation, health, education) {
    return tmBreakdown(taxation, health, education).total;
  }

  /** Importo unitario di Income Tax per la coppia di Policy correnti. */
  function incomeRate(labor, taxation) {
    return INCOME_TAX[labor][taxation];
  }

  /** Scaglione di Corporate Tax in cui cade un dato Revenue. */
  function corporateBracket(revenue) {
    var v = Math.max(0, Math.floor(revenue || 0));
    for (var i = 0; i < CORPORATE_TAX.length; i++) {
      if (v >= CORPORATE_TAX[i].min && v <= CORPORATE_TAX[i].max) return CORPORATE_TAX[i];
    }
    return CORPORATE_TAX[CORPORATE_TAX.length - 1];
  }

  function corporateTax(revenue, taxation) {
    return corporateBracket(revenue)[taxation];
  }

  /* ---------------------------------------------------------------------------
     CAMPI DI INPUT RICHIESTI DA CIASCUNA CLASSE

     `step` e' l'incremento dei pulsanti +/-: 1 per i conteggi, 5 per il Revenue
     (al tavolo il Revenue si muove a decine, non a unita').
     --------------------------------------------------------------------------- */
  var CLASSES = {
    working: {
      id: 'working',
      color: '#E30614',                       // rosso Working Class (player aid)
      fields: [
        { id: 'population', step: 1 }
      ]
    },
    middle: {
      id: 'middle',
      color: '#FDC300',                       // giallo Middle Class (player aid)
      fields: [
        { id: 'externalCompanies', step: 1 },
        { id: 'ownCompanies',      step: 1 }
      ]
    },
    capitalist: {
      id: 'capitalist',
      color: '#0081C9',                       // blu Capitalist Class (player aid)
      fields: [
        { id: 'ownCompanies', step: 1 },
        { id: 'revenue',      step: 5 }
      ]
    }
  };

  /* ---------------------------------------------------------------------------
     CALCOLO COMPLETO

     Ritorna una struttura neutra rispetto alla lingua:
       { tm, lines: [{ id, expr, amount, notes: [...] }], total }
     La UI traduce le etichette a partire da `id`; i `tokens` sono pura matematica,
     con l'indicazione di quali operandi arrivano dall'utente e quali dall'app.
     --------------------------------------------------------------------------- */
  /* Ogni operando della formula porta con se' la propria provenienza:
     'user' = valore digitato dall'utente, 'calc' = valore letto dalle tabelle o
     derivato dalle politiche. La UI li colora di conseguenza, cosi' a colpo
     d'occhio si vede quale parte del conto viene da te e quale dall'app. */
  function tok(src, value) { return { kind: 'value', src: src, text: String(value) }; }
  function op(symbol)      { return { kind: 'op', text: symbol }; }

  function compute(classId, policies, inputs) {
    var tm    = taxMultiplier(policies.taxation, policies.health, policies.education);
    var lines = [];

    var n = function (x) { return Math.max(0, Math.floor(Number(x) || 0)); };

    if (classId === 'working') {
      /* Rulebook p.17 — l'unica tassa della Working Class.
         Importo da tabella x Popolazione. */
      var rate = incomeRate(policies.labor, policies.taxation);
      var pop  = n(inputs.population);
      lines.push({
        id: 'incomeTax',
        tokens: [tok('calc', rate), op('×'), tok('user', pop)],
        amount: rate * pop,
        notes: [{ id: 'rateFrom', data: { rate: rate, labor: policies.labor, taxation: policies.taxation } }]
      });
    }

    if (classId === 'middle') {
      /* Rulebook p.25 — due tasse distinte.
         1) Income Tax : importo da tabella x aziende ALTRUI in cui hai Worker
            (aziende della Capitalist Class e Public Companies, non le tue). */
      var mRate = incomeRate(policies.labor, policies.taxation);
      var ext   = n(inputs.externalCompanies);
      lines.push({
        id: 'incomeTax',
        tokens: [tok('calc', mRate), op('×'), tok('user', ext)],
        amount: mRate * ext,
        notes: [{ id: 'rateFrom', data: { rate: mRate, labor: policies.labor, taxation: policies.taxation } }]
      });
      /* 2) Employment Tax : aziende PROPRIE operative x Tax Multiplier. */
      var mOwn = n(inputs.ownCompanies);
      lines.push({
        id: 'employmentTax',
        tokens: [tok('user', mOwn), op('×'), tok('calc', tm)],
        amount: mOwn * tm,
        notes: []
      });
    }

    if (classId === 'capitalist') {
      /* Rulebook p.20 — due tasse, e l'ORDINE conta.
         1) Employment Tax : aziende operative x Tax Multiplier.
            Le aziende automated contano anche senza Worker; quelle normali
            senza Worker non sono operative e non contano. */
      var cOwn = n(inputs.ownCompanies);
      var employment = cOwn * tm;
      lines.push({
        id: 'employmentTax',
        tokens: [tok('user', cOwn), op('×'), tok('calc', tm)],
        amount: employment,
        notes: []
      });
      /* 2) Corporate Tax : si guarda il Revenue RIMASTO dopo aver pagato
            l'Employment Tax, poi si legge lo scaglione nella tabella. */
      var revenue = n(inputs.revenue);
      var after   = Math.max(0, revenue - employment);
      var bracket = corporateBracket(after);
      lines.push({
        id: 'corporateTax',
        tokens: [tok('calc', bracket.label), op('→'), tok('user', policies.taxation)],
        amount: bracket[policies.taxation],
        notes: [
          { id: 'revenueAfter', data: { revenue: revenue, employment: employment, after: after } },
          { id: 'bracket',      data: { bracket: bracket.label, taxation: policies.taxation } }
        ]
      });
    }

    var total = lines.reduce(function (s, l) { return s + l.amount; }, 0);
    return { tm: tm, lines: lines, total: total };
  }

  global.HTRules = {
    INCOME_TAX: INCOME_TAX,
    CORPORATE_TAX: CORPORATE_TAX,
    CLASSES: CLASSES,
    TM_BASE: TM_BASE,
    TM_FACTOR: TM_FACTOR,
    TM_MOD: TM_MOD,
    tmBreakdown: tmBreakdown,
    taxMultiplier: taxMultiplier,
    incomeRate: incomeRate,
    corporateBracket: corporateBracket,
    corporateTax: corporateTax,
    compute: compute
  };

})(window);
