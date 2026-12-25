# V8 Tracker · sorgenti

L'app pubblicata è un file solo (`index.html`), più `sw.js` e `manifest.json`. Qui ci sono i pezzi da cui nasce.

## Costruire

```
npm i esbuild typescript@5.6
node build.js              # unisce src/ in dist/index.html
node attrezzi/nomi.js      # nomi non definiti o doppi
```

Escono `index.html`, `sw.js` e `manifest.json`; le icone (`icon-192.png`, `icon-512.png`, `badge-96.png`) le fa `attrezzi/icone.py`. Vanno tutti nella radice del repo.

`src/lib/react.js` e `react-dom.js` non sono qui: si prendono dai primi due `<script>` di `index.html` pubblicato (`node attrezzi/librerie.js ../index.html`).

## Com'è fatta

| Moduli | Cosa fanno |
|---|---|
| 01–14 | dati (schede, esercizi, alimenti) e conti: progressione, volume, calorie, backup, consegne |
| 15_tempo | un solo orologio del recupero: avvia, +30, pausa, riprendi, fine |
| 16_seduta_viva | il motore: vista della seduta e tutte le azioni (serie fatta, annulla, carico, ripetizioni, chiudi) |
| 17_riepilogo | il «quadro», cioè cosa dice lo schermo in questo momento, e il riepilogo di fine seduta |
| 18_finestrella | la finestrella: video disegnato sul telefono, finestra vera sul computer |
| 19_avvisi | fine recupero: suono, vibrazione, avviso del telefono coi suoi tasti |
| 30–34 | icone, pezzi comuni, conferme, schermo e tasti della seduta, pillola/card/tabellone |
| 40–46 | le pagine |
| 90_app | navigazione, barra in basso, tema |
| style.css | tutti i colori e le misure: nel codice solo classi |

## Regole da non rompere

- **Una verità sola.** Le sedute si leggono con `logDi` e si scrivono con `scriviLog`. Pagina, pillola, card, tabellone, finestrella e avviso chiamano `viva.*` e `tempo.*`: niente conti rifatti altrove.
- `corrente` è la seduta che stai facendo, `guardata` quella aperta sulla pagina. Guardarne un'altra non sposta la prima; la finestrella segna sempre la `corrente`.
- **Mai suoni con la finestrella aperta**: fermerebbero la musica delle altre app.
- La tela della finestrella si disegna da `setInterval`, non da `requestAnimationFrame`: con l'app dietro il secondo non gira.
- Il battito dell'orologio sta in un Worker (`batteOgni`): con l'app dietro i timer della pagina girano una volta al minuto.
- `ts` del giorno cambia solo quando si segna una serie, `startedAt` alla prima: le correzioni non toccano la durata.
- Ogni serie dice con quale esercizio è stata fatta (`ex`). Nelle settimane passate si vede quello, non la sostituzione scelta dopo; `segnaEsercizi` lo aggiunge all'avvio alle serie scritte dalla v26.
- Il registro va per posto nell'elenco: chi salva una scheda che esiste già (editor, importa, consegna) chiama `riallineaLog(prima, dopo)`, così le serie seguono il loro esercizio. Quelle di un esercizio tolto stanno alle chiavi da 100 in su e tornano se lo rimetti.
- Sullo stesso indirizzo vivono altre app: service worker, copie e avvisi toccano solo quello che è di questa (`registration.scope`, prefisso `v8-shell-`).
- Il simbolo ▶/⏸ sopra la finestrella segue il video vero: in pausa si disegna l'ultimo fotogramma e poi si ferma il video.
- `overflow-x: hidden` e `overscroll-behavior` stanno solo su `html`: sul `body` bloccavano lo scorrimento (v25.1).
- Un arancio pieno per schermata. Giallo = attenzione, rosso = pericolo, righe diagonali = spento, scelto = grigio più carico.
- Focus blur: 280 ms, parte solo quando cambiano i tasti, mai per una cifra.
- I file della cartella `consegne/` sono pubblici: niente dati personali.

## Prove (`test/`)

Servono due cartelle che non stanno nel repo: `sito/`, con le icone e i collegamenti a `exercises`, `img` e `consegne` della radice, e `test/vecchia/`, con `index.html`, `sw.js` e `manifest.json` della versione prima (per provare il passaggio).

`NODE_PATH=… node test/prova_<nome>.js`, con Playwright. Quelle della finestrella vogliono Chrome vero e uno schermo finto: `xvfb-run -a node test/…`.

| Prova | Cosa controlla |
|---|---|
| prova_motore | orologio e carichi agli estremi, mezzanotte, doppio tocco, annulla, memoria piena, registro rovinato |
| prova_flussi | una seduta intera col dito, riepilogo, card, tabellone, tasto indietro, riapertura a metà |
| prova_correzioni | un difetto trovato, una prova: archivio, annulla, durata, seduta guardata, ora indietro, sostituzioni |
| prova_scheda | scheda modificata a caso fra una serie e l'altra: le serie seguono il loro esercizio (`SEMI=2000` per la prova lunga) |
| prova_rovinati | registro, archivio, sostituzioni o schede rovinati: l'app parte e si salva lo stesso |
| prova_strani | giorno senza esercizi, scheda cancellata a metà, nomi lunghi, tecniche, 12 serie |
| prova_aspetto | contrasto di ogni scritta nei due temi, niente che esce di lato, tasti abbastanza grandi |
| prova_sovrapposte | nessuna scritta sopra un'altra: ogni esercizio, in ogni stato, su 8 telefoni |
| prova_tocco | scorrimento, passaggio di esercizio, focus blur, tema dal primo fotogramma |
| prova_sw | passaggio dalla versione prima coi dati, senza rete, avviso e suoi tasti |
| pip, tasti_veri, prova_dietro | la finestrella in Chrome vero, coi tasti premuti davvero, anche con l'app dietro |
| prova_finestra | le strade storte: rifiutata, senza risposta, chiusa dal sistema, scheda sparita |
| prova_doc | la finestra vera del computer |
| prova_origine | un'altra app sullo stesso indirizzo non viene toccata |

Android non si può provare da qui: quello che riguarda il telefono si prova sul telefono.
