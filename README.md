# Hegemony Tax Calculator

Calcolatore delle tasse per il gioco da tavolo **Hegemony: Lead Your Class to Victory**,
pensato per essere usato dallo smartphone al tavolo da gioco.

Interfaccia bilingue: italiano se il browser e' italiano, inglese altrimenti,
con selettore manuale in alto a destra.

## Uso

Apri `index.html` in un browser. Nessuna build, nessuna dipendenza, funziona offline.

## Pubblicazione

L'app e' fatta di quattro file: `index.html` piu' `css/style.css` e i tre file in `js/`.
Se ne carichi solo uno, la pagina si apre ma resta vuota e senza stile, perche' tutti i
contenuti vengono generati dal JavaScript.

Due modi per metterla online:

**Cartella completa.** Carica `index.html` insieme alle cartelle `css/` e `js/`,
mantenendo la stessa struttura.

**File singolo.** Esegui `python3 build.py`: genera `dist/index.html` con CSS e
JavaScript incorporati, senza alcuna risorsa esterna. Carichi quel file e basta.
Da rigenerare dopo ogni modifica ai sorgenti.

Su GitHub Pages (Settings → Pages → branch `main`, cartella `/`) funziona la prima
strada senza fare nulla.

## Convenzione visiva

Un solo codice colore attraversa tutta l'interfaccia:

- **oro** = valori che imposti tu (classe, numeri digitati, sezioni delle politiche);
- **verde acqua** = valori che ricava l'app (Tax Multiplier, importi di tabella, totali).

Vale anche dentro le formule: in `2 × 5` il primo operando e' verde perche' viene dalla
tabella Income Tax, il secondo e' oro perche' e' la Popolazione che hai inserito. I pannelli
di input sono numerati e in primo piano, quelli di output sono incassati e marcati
*calcolato*.

## Cosa calcola

| Classe | Tasse |
|---|---|
| Working Class | Income Tax (importo da tabella × Popolazione) |
| Middle Class | Income Tax (× aziende altrui con propri Worker) + Employment Tax (aziende proprie × Tax Multiplier) |
| Capitalist Class | Employment Tax (aziende operative × Tax Multiplier) + Corporate Tax (a scaglioni sul Revenue residuo) |

Il **Tax Multiplier** viene derivato in tempo reale dalle politiche 3, 4 e 5, comprese
le due regole che si dimenticano facilmente: con Tassazione in sezione A i modificatori
Welfare raddoppiano, con Tassazione in C non contano affatto.

Per la Capitalist Class l'ordine conta: la Corporate Tax si legge sul Revenue **rimasto
dopo** aver pagato l'Employment Tax. L'app chiede il Revenue attuale e mostra il passaggio
in chiaro.

Lo **State** non compare: nel gioco non paga tasse, le incassa. Le tariffe sui beni
importati dipendono dalla politica Foreign Trade e si pagano all'acquisto dal Foreign
Market, non nello step Pay Taxes, quindi sono fuori perimetro.

## Verifica

Il pulsante *Verifica sugli esempi del manuale* ricalcola gli esempi numerici stampati
nel regolamento (pp. 8, 17, 20, 25, 31) passando dalle stesse funzioni usate dall'app.

## Struttura

```
index.html      markup
css/style.css   palette e colori campionati dal tabellone e dal player aid ufficiale
js/rules.js     tabelle e formule, ogni costante annotata con la pagina del regolamento
js/i18n.js      dizionario IT/EN
js/app.js       stato, rendering, persistenza
```

Politiche, classe e lingua vengono ricordate in `localStorage`; i valori numerici
ripartono da zero a ogni round.

## Nota sul regolamento

Le formule sono tratte dal regolamento ufficiale v1.2. Il PDF del regolamento, il player
aid e le foto del tabellone **non** sono inclusi nel repository: sono materiale protetto
da copyright di Hegemonic Project Games. Per rifare i calcoli a partire dalle fonti,
procurati il regolamento dal sito dell'editore e mettilo in una cartella `rulebook/`.

## Licenza

MIT (vedi `LICENSE`). Progetto amatoriale, non ufficiale, non affiliato a
Hegemonic Project Games.
