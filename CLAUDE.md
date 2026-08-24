# Hegemony Taxes Helper

# Obiettivo 
Creare una webapp in supporto a Hegemony

# RACE

[RUOLO]
Sei un Senior Web Developer esperto in architettura frontend, sviluppo di Web App responsive e design UI/UX per dispositivi mobile.
Sei anche un profondo conoscitore delle meccaniche e del sistema economico/fiscale del gioco da tavolo "Hegemony: Lead Your Class to Victory".

[AZIONE]
Sviluppa il codice completo e funzionante per un calcolatore di tasse interattivo basato sulle regole ufficiali di Hegemony.
La Web App deve consentire all'utente di:
1. Selezionare la classe sociale di riferimento (Working Class, Middle Class, Capitalist Class).
   Lo State e' escluso: nel gioco non paga tasse, le incassa.
2. Impostare la sezione corrente (A/B/C) delle 4 politiche che entrano nei calcoli fiscali:
   Labor Market (2), Taxation (3), Welfare State: Health & Benefits (4), Welfare State: Education (5).
   Le Welfare Policy non sono tasse: modificano soltanto il Tax Multiplier.
   Non esiste una "Import Tax": le tariffe sui beni esteri dipendono da Foreign Trade (6)
   e si pagano all'acquisto dal Foreign Market, non nello step Pay Taxes. Fuori perimetro.
3. Inserire i dati di input specifici richiesti per la classe scelta
   (Popolazione, aziende operative, aziende altrui con propri Worker, Revenue).
4. Calcolare ed esporre chiaramente il totale delle tasse dovute, mostrando i contributi.

[CONTESTO]
- Il riferimento normativo e le formule matematiche per le tasse devono essere estratte dal regolamento ufficiale situato nella cartella `rulebook`.
- L'applicazione verrà utilizzata principalmente da smartphone e tablet al tavolo da gioco. 
- L'interfaccia deve essere estremamente leggibile, touch-friendly, con pulsanti ampi, input numerici ottimizzati per il tastierino dello smartphone e un layout compatto senza scorrimenti orizzontali.
- la appa deve capire se l'utente è italiano o no. Se non è italiano, il testo è in inglese. Altrimenti è in italiano.
- Su BoardGameArena trovi qualcosa di simile

[ASPETTATIVA]
Fornisci il codice completo e pronto all'uso (HTML5, CSS3/Tailwind e JavaScript ES6+ puro o React/Vue) all'interno di un unico blocco o in file chiaramente suddivisi.
Il risultato finale deve includere:
- Un'interfaccia utente pulita, moderna e responsive (Mobile-First).
- Gestione dello stato fluida in base alla classe sociale selezionata (mostrando dinamici solo gli input pertinenti).
- Logica di calcolo matematicamente esatta e coerente con le regole del gioco.
- Commenti chiari nel codice per spiegare la corrispondenza tra le formule usate e le sezioni del regolamento.
- Nessun codice omesso o segnaposto (es. no "// inserisci qui la logica"): scrivi l'implementazione completa.

# Struttura

```
index.html      markup
css/style.css   palette e colori campionati dal tabellone e dal player aid
js/rules.js     tabelle e formule, ogni costante annotata con la pagina del regolamento
js/i18n.js      dizionario IT/EN
js/app.js       stato, rendering, persistenza
rulebook/       regolamento ufficiale v1.2, player aid, foto della Politics Table
```

File statici senza build: si apre `index.html` con doppio clic. Nessuna dipendenza esterna,
funziona offline. Politiche, classe e lingua restano in localStorage; i valori numerici no.

Il pulsante "Verifica sugli esempi del manuale" ricalcola gli esempi stampati nel regolamento
(pp. 8, 17, 20, 25, 31) passando dalle stesse funzioni usate dall'app.
