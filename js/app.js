/* =============================================================================
   Hegemony Taxes Helper — stato, rendering e interazione

   Il selettore delle politiche riproduce la Politics Table del tabellone:
   una banda colorata per policy, il numero grande sul bordo sinistro, le tre
   sezioni A/B/C come slot toccabili e un marker cilindrico nero sulla sezione
   attiva. I colori sono campionati dal tabellone e dal player aid ufficiale.
   ========================================================================== */
(function (global) {
  'use strict';

  var R  = global.HTRules;
  var I  = global.HTI18n;
  var STORE_KEY = 'htaxes.v1';
  var SECTIONS = ['A', 'B', 'C'];

  /* ---------------------------------------------------------------------------
     LE QUATTRO POLITICHE CHE INFLUENZANO LE TASSE

     Sul tabellone ce ne sono 7, ma solo queste entrano nei calcoli fiscali:
       2 Labor Market  -> riga della tabella Income Tax
       3 Taxation      -> colonna della tabella Income Tax + base moltiplicatore
       4 Welfare Sanita'    -> modificatore del moltiplicatore
       5 Welfare Istruzione -> modificatore del moltiplicatore
     Le altre (Fiscal Policy, Foreign Trade, Immigration) non producono tasse.
     --------------------------------------------------------------------------- */
  var POLICIES = [
    { key: 'labor',     num: 2, color: '#7D73A3' },   // viola   (tabellone / player aid)
    { key: 'taxation',  num: 3, color: '#B15098' },   // magenta (tabellone / player aid)
    { key: 'health',    num: 4, color: '#CE3B3B' },   // rosso   (tabellone)
    { key: 'education', num: 5, color: '#E09B33' }    // arancio (tabellone)
  ];

  /* Stato iniziale = disposizione dei marker a inizio partita (Rulebook p.8):
     Tassazione A, Sanita' B, Istruzione C, che danno moltiplicatore 5. */
  var state = {
    lang: 'it',
    cls: 'working',
    policies: { labor: 'B', taxation: 'A', health: 'B', education: 'C' },
    inputs: { population: 0, externalCompanies: 0, ownCompanies: 0, revenue: 0 }
  };

  var renderedSignature = null;   // per non ricostruire gli input mentre si digita

  /* ========================= PERSISTENZA =================================== */
  /* Vengono ricordate lingua, politiche e classe: restano stabili per tutta la
     partita. I valori numerici no: cambiano ogni round e ripartono da zero. */

  function load() {
    state.lang = I.detect();
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (!raw) return;
      var saved = JSON.parse(raw);
      if (saved.lang === 'it' || saved.lang === 'en') state.lang = saved.lang;
      if (saved.cls && R.CLASSES[saved.cls]) state.cls = saved.cls;
      if (saved.policies) {
        Object.keys(state.policies).forEach(function (k) {
          if (SECTIONS.indexOf(saved.policies[k]) !== -1) state.policies[k] = saved.policies[k];
        });
      }
    } catch (e) { /* storage non disponibile: si prosegue con i default */ }
  }

  function save() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify({
        lang: state.lang, cls: state.cls, policies: state.policies
      }));
    } catch (e) { /* modalita' privata o storage pieno: non e' un problema */ }
  }

  /* ========================= UTILITY ======================================= */

  function t(key, data) { return I.t(state.lang, key, data); }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }

  function coin() { return el('i', 'coin'); }

  /* ========================= POLITICHE ===================================== */

  /* Etichetta secondaria di ogni sezione: dice a colpo d'occhio cosa comporta
     quella sezione per le tasse, esattamente come le icone sul tabellone. */
  function sectionSub(policyKey, section) {
    if (policyKey === 'labor') {
      return { A: 'L3', B: 'L2+', C: 'L1+' }[section];      // salario minimo consentito
    }
    if (policyKey === 'taxation') {
      return t('tm.base') + ' ' + R.TM_BASE[section];        // base del moltiplicatore
    }
    // Welfare: il contributo al moltiplicatore dipende dalla Tassazione corrente
    var applied = R.TM_MOD[section] * R.TM_FACTOR[state.policies.taxation];
    return '+' + applied;
  }

  function buildPolicies() {
    var list = document.getElementById('policyList');
    list.innerHTML = '';

    POLICIES.forEach(function (p) {
      var band = el('div', 'policy');
      band.style.setProperty('--band', p.color);
      band.dataset.policy = p.key;

      band.appendChild(el('div', 'policy-num', String(p.num)));

      var head = el('div', 'policy-head');
      head.appendChild(el('span', 'policy-name', t('policy.' + p.key)));
      // Le Welfare Policy non contano quando la Tassazione e' in sezione C
      var muted = (p.key === 'health' || p.key === 'education') && state.policies.taxation === 'C';
      if (muted) head.appendChild(el('span', 'policy-badge', t('tm.ignoredBadge')));
      band.classList.toggle('is-muted', muted);
      band.appendChild(head);

      var group = el('div', 'policy-sections');
      group.setAttribute('role', 'radiogroup');
      group.setAttribute('aria-label', t('policy.' + p.key));

      SECTIONS.forEach(function (s) {
        var on = state.policies[p.key] === s;
        var btn = el('button', 'sec' + (on ? ' is-on' : ''));
        btn.type = 'button';
        btn.dataset.policy = p.key;
        btn.dataset.section = s;
        btn.setAttribute('role', 'radio');
        btn.setAttribute('aria-checked', on ? 'true' : 'false');
        btn.appendChild(el('span', 'sec-letter', s));
        btn.appendChild(el('span', 'sec-sub', sectionSub(p.key, s)));
        group.appendChild(btn);
      });

      band.appendChild(group);
      list.appendChild(band);
    });
  }

  function renderTaxMultiplier() {
    var b = R.tmBreakdown(state.policies.taxation, state.policies.health, state.policies.education);
    document.getElementById('tmValue').textContent = b.total;

    var parts = t('tm.base') + ' ' + b.base;
    if (!b.ignored) {
      parts += ' + ' + b.appliedHealth + ' + ' + b.appliedEducation;
    }
    parts += ' = ' + b.total;

    var rule = b.ignored ? t('tm.ignored') : (b.doubled ? t('tm.doubled') : t('tm.normal'));
    var box  = document.getElementById('tmFormula');
    box.innerHTML = '';
    box.appendChild(el('span', 'tm-math', parts));
    box.appendChild(el('span', 'tm-rule', rule));
  }

  /* ========================= CLASSE ======================================== */

  function buildClassPicker() {
    var box = document.getElementById('classPicker');
    box.innerHTML = '';
    ['working', 'middle', 'capitalist'].forEach(function (id) {
      var on  = state.cls === id;
      var btn = el('button', 'class-btn' + (on ? ' is-on' : ''));
      btn.type = 'button';
      btn.dataset.cls = id;
      btn.style.setProperty('--cls', R.CLASSES[id].color);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      btn.appendChild(el('span', 'class-chip'));
      btn.appendChild(el('span', 'class-name', t('class.' + id)));
      box.appendChild(btn);
    });
  }

  /* ========================= INPUT ========================================= */

  function buildInputs() {
    var box = document.getElementById('inputList');
    box.innerHTML = '';

    R.CLASSES[state.cls].fields.forEach(function (f) {
      var wrap = el('div', 'field');

      var label = el('label', 'field-label', t('field.' + f.id));
      label.setAttribute('for', 'in-' + f.id);
      wrap.appendChild(label);

      var stepper = el('div', 'stepper');

      var minus = el('button', 'step', '−');
      minus.type = 'button';
      minus.dataset.field = f.id;
      minus.dataset.delta = String(-f.step);
      minus.setAttribute('aria-label', '-' + f.step);

      var input = document.createElement('input');
      input.className = 'num';
      input.id = 'in-' + f.id;
      input.type = 'number';
      input.inputMode = 'numeric';
      input.min = '0';
      input.step = String(f.step);
      input.value = String(state.inputs[f.id]);
      input.dataset.field = f.id;

      var plus = el('button', 'step', '+');
      plus.type = 'button';
      plus.dataset.field = f.id;
      plus.dataset.delta = String(f.step);
      plus.setAttribute('aria-label', '+' + f.step);

      stepper.appendChild(minus);
      stepper.appendChild(input);
      stepper.appendChild(plus);
      wrap.appendChild(stepper);

      wrap.appendChild(el('p', 'field-hint', t('field.' + f.id + '.hint')));
      box.appendChild(wrap);
    });
  }

  function syncInputValues() {
    R.CLASSES[state.cls].fields.forEach(function (f) {
      var node = document.getElementById('in-' + f.id);
      if (node) node.value = String(state.inputs[f.id]);
    });
  }

  /* ========================= RISULTATO ===================================== */

  function renderResult() {
    var out = R.compute(state.cls, state.policies, state.inputs);
    var box = document.getElementById('resultLines');
    box.innerHTML = '';

    out.lines.forEach(function (line) {
      var row = el('div', 'rline');

      var main = el('div', 'rline-main');
      main.appendChild(el('span', 'rline-name', t('line.' + line.id)));
      var amount = el('span', 'rline-amount', String(line.amount));
      amount.appendChild(coin());
      main.appendChild(amount);
      row.appendChild(main);

      // La formula viene composta a token: ogni operando e' colorato in base
      // alla provenienza (oro se l'hai inserito tu, verde acqua se lo calcola l'app).
      var expr = el('div', 'rline-expr');
      line.tokens.forEach(function (piece) {
        var cls = piece.kind === 'op' ? 'tok-op' : 'tok tok-' + piece.src;
        expr.appendChild(el('span', cls, piece.text));
      });
      row.appendChild(expr);

      line.notes.forEach(function (note) {
        row.appendChild(el('div', 'rline-note', t('note.' + note.id, note.data)));
      });

      box.appendChild(row);
    });

    document.getElementById('totalValue').textContent = out.total;
    document.querySelector('.panel-result').style.setProperty('--cls', R.CLASSES[state.cls].color);
  }

  /* ========================= RENDER COMPLETO ============================== */

  function applyStaticText() {
    document.documentElement.lang = state.lang;
    document.title = t('appTitle');
    var nodes = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < nodes.length; i++) {
      nodes[i].textContent = t(nodes[i].getAttribute('data-i18n'));
    }
    document.getElementById('langToggle').textContent = state.lang === 'it' ? 'EN' : 'IT';
  }

  function render() {
    applyStaticText();
    buildPolicies();
    renderTaxMultiplier();
    buildClassPicker();

    // Gli input si ricostruiscono solo quando cambia classe o lingua,
    // altrimenti si perderebbe il focus mentre l'utente sta scrivendo.
    var sig = state.cls + '|' + state.lang;
    if (sig !== renderedSignature) {
      buildInputs();
      renderedSignature = sig;
    } else {
      syncInputValues();
    }

    renderResult();
  }

  /* ========================= EVENTI ======================================== */

  function setField(id, value) {
    state.inputs[id] = Math.max(0, Math.floor(Number(value) || 0));
  }

  function wire() {
    // Sezioni A/B/C delle politiche
    document.getElementById('policyList').addEventListener('click', function (ev) {
      var btn = ev.target.closest('.sec');
      if (!btn) return;
      state.policies[btn.dataset.policy] = btn.dataset.section;
      save();
      buildPolicies();          // le etichette Welfare dipendono dalla Tassazione
      renderTaxMultiplier();
      renderResult();
    });

    // Scelta della classe
    document.getElementById('classPicker').addEventListener('click', function (ev) {
      var btn = ev.target.closest('.class-btn');
      if (!btn || btn.dataset.cls === state.cls) return;
      state.cls = btn.dataset.cls;
      save();
      render();
    });

    // Pulsanti +/- e digitazione diretta
    var inputs = document.getElementById('inputList');
    inputs.addEventListener('click', function (ev) {
      var btn = ev.target.closest('.step');
      if (!btn) return;
      var id = btn.dataset.field;
      setField(id, state.inputs[id] + Number(btn.dataset.delta));
      syncInputValues();
      renderResult();
    });
    inputs.addEventListener('input', function (ev) {
      var node = ev.target.closest('.num');
      if (!node) return;
      setField(node.dataset.field, node.value);
      renderResult();
    });
    inputs.addEventListener('blur', function (ev) {
      var node = ev.target.closest('.num');
      if (node) node.value = String(state.inputs[node.dataset.field]);
    }, true);

    // Lingua
    document.getElementById('langToggle').addEventListener('click', function () {
      state.lang = state.lang === 'it' ? 'en' : 'it';
      save();
      render();
      runSelfTestIfOpen();
    });

    // Azzera i soli valori numerici, lasciando politiche e classe
    document.getElementById('resetBtn').addEventListener('click', function () {
      Object.keys(state.inputs).forEach(function (k) { state.inputs[k] = 0; });
      syncInputValues();
      renderResult();
    });

    // Verifica sugli esempi del manuale
    document.getElementById('testBtn').addEventListener('click', function () {
      var panel = document.getElementById('testPanel');
      panel.hidden = !panel.hidden;
      if (!panel.hidden) {
        runSelfTest();
        panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  }

  /* ========================= VERIFICA ======================================
     Ricalcola gli esempi numerici stampati nel regolamento passando dalle
     stesse funzioni usate dall'app. Se una riga fallisce, il motore di calcolo
     non e' d'accordo con il manuale.
     ====================================================================== */

  function lineAmount(result, id) {
    var found = result.lines.filter(function (l) { return l.id === id; })[0];
    return found ? found.amount : null;
  }

  function selfTestCases() {
    var pol = function (labor, taxation, health, education) {
      return { labor: labor, taxation: taxation, health: health, education: education };
    };
    return [
      // Rulebook p.8: a inizio partita il marker del moltiplicatore sta sul 5
      { key: 'check.setup', expected: 5, actual: R.taxMultiplier('A', 'B', 'C') },
      // Rulebook p.31, esempio 2
      { key: 'check.tmEx2', expected: 6, actual: R.taxMultiplier('B', 'A', 'A') },
      // Rulebook p.17: Jim paga 2 per Popolazione, con Popolazione 5
      { key: 'check.jim', expected: 10,
        actual: R.compute('working', pol('C', 'B', 'C', 'C'), { population: 5 }).total },
      // Rulebook p.20: Mike, 7 aziende operative, moltiplicatore 6 (3B/4A/5A)
      { key: 'check.mikeEmp', expected: 42,
        actual: lineAmount(R.compute('capitalist', pol('A', 'B', 'A', 'A'),
                 { ownCompanies: 7, revenue: 0 }), 'employmentTax') },
      // Rulebook p.20: Revenue 81 residuo, Tassazione A -> scaglione 50-99 -> 24
      { key: 'check.mikeCorp', expected: 24, actual: R.corporateTax(81, 'A') },
      // Rulebook p.25: Claire, Lavoro A + Tassazione C = 5, per 3 aziende altrui
      { key: 'check.claireInc', expected: 15,
        actual: lineAmount(R.compute('middle', pol('A', 'C', 'C', 'C'),
                 { externalCompanies: 3, ownCompanies: 0 }), 'incomeTax') },
      // Rulebook p.25: Claire, 6 aziende proprie, moltiplicatore 5 (3A/4B/5C)
      { key: 'check.claireEmp', expected: 30,
        actual: lineAmount(R.compute('middle', pol('A', 'A', 'B', 'C'),
                 { externalCompanies: 0, ownCompanies: 6 }), 'employmentTax') }
    ];
  }

  function runSelfTest() {
    var box = document.getElementById('testResults');
    box.innerHTML = '';
    var cases = selfTestCases();
    var passed = 0;

    cases.forEach(function (c) {
      var ok = c.actual === c.expected;
      if (ok) passed++;
      var row = el('div', 'test-row ' + (ok ? 'is-pass' : 'is-fail'));
      row.appendChild(el('span', 'test-flag', ok ? t('check.pass') : t('check.fail')));
      var label = el('span', 'test-label', t(c.key));
      if (!ok) label.textContent += ' — ' + c.actual;
      row.appendChild(label);
      box.appendChild(row);
    });

    box.appendChild(el('p', 'test-summary',
      t('check.summary', { passed: passed, total: cases.length })));
  }

  function runSelfTestIfOpen() {
    if (!document.getElementById('testPanel').hidden) runSelfTest();
  }

  /* ========================= AVVIO ======================================== */

  load();
  render();
  wire();

})(window);
