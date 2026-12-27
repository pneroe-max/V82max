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
| 19_modello–24 | le figure in movimento: il corpo (dati), lo scheletro e le pose, la pelle coi muscoli, gli attrezzi, il disegno WebGL, i 31 movimenti, il palco che le porta dove servono |
| 30–34 | icone, pezzi comuni, conferme, schermo e tasti della seduta, pillola/card/tabellone. In 31_pezzi anche lo schermo che si stringe, la barra che si raccoglie, i cambi di pagina e la regola del doppio tocco |
| 35 | la rotella di carico, ripetizioni e RIR |
| 36 | la figura in «Come si fa», da girare col dito, e quella piccola accanto ai numeri della seduta |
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
- **Lo schermo in alto resta sempre in vista** (`.vivo`, uno per pagina, figlio diretto di `.pagina`). `useSchermoVivo` misura partenza e arrivo e, mentre scorri, scrive solo `--p` (0 intero, 1 stretto) e `--giu`; il movimento sta tutto in `style.css`. React non ridisegna niente mentre il dito si muove.
- Lasciato a metà si assesta da solo, tranne con la tastiera aperta. Stretto resta stretto anche se cambi sezione o se cambia altezza: di solito i contenuti li tiene fermi il browser (scroll anchoring), ci si sposta noi solo se non l'ha fatto lui, altrimenti la pagina cammina il doppio.
- **La barra in basso** è intera in cima alla pagina e diventa due tondi quando scorri: si cambia solo la classe `raccolta`. Con la card della seduta aperta resta intera (`barra.tieni`). Dove non ci sono le pagine (seduta, dieta, riepilogo, editor) non si raccoglie.
- **I cambi di pagina passano da `passaggio.vai`.** La pagina nuova si disegna un attimo dopo: chi arriva in quell'attimo (il tasto indietro, un altro tasto) chiama prima `passaggio.subito()`.
- **Doppio tocco**: se al primo colpo sotto il dito è cambiato qualcosa, il secondo (entro 400 ms, stesso posto) non conta. Sullo stesso tasto i colpi contano tutti. Nelle prove, fra due clic allo stesso posto si aspetta.
- **Rotelle** (`35_rotella`). La scelta è il numero dentro la cornice; `onGira(n, fine)` arriva a ogni scatto (scrive nel registro senza salvare) e quando si ferma (`fine`, salva). Le facce si spostano direttamente: React non ridisegna la ruota mentre gira.
  - Il movimento è fatto a mano: con lo scorrimento del telefono un colpetto saltava dieci numeri. `SLANCIO` è quanta corsa resta dopo aver alzato il dito.
  - `di` dice di quale serie sono i numeri: se cambia mentre gira, quello che resta da girare non si scrive sulla serie dopo.
  - Il `touchmove` di lato va fermato (`preventDefault`): se no il telefono crede che la pagina stia scorrendo e per quasi un secondo ingoia i tocchi, anche quello su «Serie fatta».
  - Il RIR parte dall'obiettivo con la cornice chiara e si salva solo se lo tocchi.
- **Figure in movimento.** Niente filmati: il corpo si calcola sul telefono la prima volta, poi ogni esercizio sono 17 pose della pelle e la scheda grafica disegna quello che sta fra due.
  - I conti stanno in un filo a parte (Worker) fatto col testo delle funzioni `fai…3` e `moti…`: dentro quelle funzioni si usa solo quello che ricevono, mai un nome di fuori. Se una nuova funzione serve ai conti va aggiunta all'elenco in `24_palco`.
  - Un movimento (`23_moti_*`) è la posa a un punto della corsa, `s` da 0 a 1, più gli attrezzi in quel punto. Si parte da ciò che non si muove (piedi, panca, barra). `primi` si accendono in arancio, `aiuti` e `tengono` color carne; `spento` spegne la gamba o il braccio che non lavora; `vista` è da dove si guarda all'inizio.
  - Un attrezzo (`22_attrezzi`) è una forma, quanto spazio prende (`INGOMBRO`) e le sue parti piene (`SOLIDI`), in cui il corpo non deve entrare. Le misure stanno nel nome: `panca:30`, `colonna:1.86:2`. `davanti: true` = si fa trasparente quando sta fra chi guarda e il corpo.
  - Per aggiungerne uno: il movimento, la riga in `MOTO_DI` (`24_palco`), poi `prova_moti`. Chi non ce l'ha tiene la foto; se il telefono non può disegnare, tornano le foto per tutti.
  - Sullo schermo della seduta c'è sempre: l'esercizio che stai facendo, nel recupero quello che viene dopo; in una superserie si danno il cambio ogni due ripetizioni. Occupa la destra di numeri e fascia insieme: con o senza, lo schermo è alto uguale (`.con-figura`; `--em` è quanto è largo il numero, che così ci sta sempre).
  - Una sola tela per tutta l'app: la prende l'ultimo che la chiede, la finestra vince sempre sulla seduta. Ferma o fuori vista non disegna. Si tengono pronti cinque esercizi, dieci MB l'uno.
  - Il corpo viene da MakeHuman e i pesi delle ossa dal pacchetto Anny, tutti e due dati CC0. `19_modello.js` lo scrivono gli strumenti Python in `attrezzi/corpo3d/` (`corpo_e`, `carte`, `atlante`, `tratti`, `esporta`, `tratti_js`), che vogliono quei dati scaricati a parte: per cambiare un movimento o un attrezzo non servono.
- Un arancio pieno per schermata. Giallo = attenzione, rosso = pericolo, righe diagonali = spento, scelto = grigio più carico.
- Focus blur: 280 ms, parte solo quando cambiano i tasti, mai per una cifra.
- I file della cartella `consegne/` sono pubblici: niente dati personali.

## Prove (`test/`)

Servono sei cartelle che non stanno nel repo: `sito/`, con le icone e i collegamenti a `exercises`, `img` e `consegne` della radice; `test/vecchia/`, `test/vecchia29/`, `test/vecchia28/`, `test/vecchia27/` e `test/vecchia26/`, con `index.html`, `sw.js` e `manifest.json` della v30, della v29, della v28, della v27 e della v26 (per provare il passaggio; le pagine stanno in `backup/`, gli altri due nella storia di git).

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
| prova_vivo | schermo che si stringe e barra che si raccoglie: ogni pagina, 5 telefoni e misure di testo, col dito |
| prova_rotelle | rotelle col dito vero: trascina, lancia, tocca, scrivi a mano, tasti, mouse; serie e sedute che cambiano mentre gira |
| prova_moti | senza schermo, i 31 movimenti in 17 punti: mani sull'attrezzo, piedi fermi, equilibrio, niente dentro panche, manubri, corde e cavi (`node test/prova_moti.js squat,stacco` per provarne alcuni) |
| prova_figure | la pelle e i tre posti dove si vedono: girarla, fermarla, recupero, database, telefoni che non possono |
| prova_schermo | lo schermo della seduta con la figura accanto: ogni esercizio, in ogni momento, a quattro larghezze (niente esce, niente si copre, alto sempre uguale), superserie dispari, ruota con la pagina occupata |
| prova_cambi | cambio di sezione con lo schermo stretto, doppio tocco, indietro due volte, card dalla barra raccolta, tastiera |
| prova_sw | passaggio dalla versione prima coi dati, senza rete, avviso e suoi tasti |
| pip, tasti_veri, prova_dietro | la finestrella in Chrome vero, coi tasti premuti davvero, anche con l'app dietro |
| prova_finestra | le strade storte: rifiutata, senza risposta, chiusa dal sistema, scheda sparita |
| prova_doc | la finestra vera del computer |
| prova_origine | un'altra app sullo stesso indirizzo non viene toccata |
| prova_esempio | `esempio.js`: la stessa app in una pagina sola coi dati finti, per far vedere una novità prima di pubblicarla |

Android non si può provare da qui: quello che riguarda il telefono si prova sul telefono.
