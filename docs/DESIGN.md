# Terra Incantata (Enchanted Earth) — Documento di design (prototipo v0.3)

_Ultimo aggiornamento: 2026-12-11_

## 1. Visione

Un platform d'azione 2D in pixel art moderno, per tutte le età. Dal 2026-12-10 il gioco è un **viaggio in 14 luoghi
della natura** (ambiente, animali, ecosistemi), nato da [docs/PROPOSTA-NATURA.md](PROPOSTA-NATURA.md): il protagonista
riceve in prestito dai Custodi la magia della Terra (pioggia, alberi, api, ghiaccio, fuoco, correnti, luce degli abissi).
Quattro luoghi sono **zone di un mondo solo**, collegate a piedi (vedi *Il mondo solo*, nel §5; la proposta è in
[docs/PROPOSTA-MONDO.md](PROPOSTA-MONDO.md), fase 1 fatta il 2026-12-10).
La magia rende tutto più facile, ma il gioco mostra passo dopo passo che i problemi del mondo si
affrontano **insieme**, e che si può fare qualcosa **anche senza magia**: parlarne, diffondere
consapevolezza, non restare indifferenti.

### Pilastri

| Pilastro | Come si vede nel gioco |
|---|---|
| **La magia aiuta, le persone cambiano le cose** | La magia trasforma i mostri in un colpo. Le barriere "strutturali" (dighe di melma, porte chiuse, ponti rotti) si superano solo con abbastanza persone coinvolte. |
| **Parlare è un potere** | L'azione **Parla** convince le persone indifferenti: diventano alleate, ti seguono e ti aiutano. Anche gli animali liberati, dopo che gli hai portato 3 volte il cibo che vogliono, ti seguono e contano come alleati. |
| **Colore contro buio** | Il mondo inquinato è grigio e scuro. Ogni mostro purificato e ogni alleato coinvolto riporta il colore. Protagonista, magia e alleati sono sempre luminosi. |
| **Per tutti** | Niente game over: si riparte dall'ultimo checkpoint (a Difficile non ce ne sono: si riparte dall'ingresso del luogo). Comandi semplici: tocco, tastiera o joystick. La **difficoltà** (Facile, Normale, Difficile) si cambia in ogni momento dal menu di pausa. Testi brevi, italiano e inglese. |

## 2. Storia (inizio)

Il prologo (`Story.ts`, arte della stanza in `src/gfx/home.ts`, testi in `src/i18n.ts` chiave `intro`, 10 righe) è stato riscritto il 2026-12-10: deve far sentire un incubo, un temporale, e collegarsi al livello che segue. Il clima estremo si **mostra, non si dice**: il messaggio sul clima resta tra le righe.

1. **La camera, di notte, in città, con la tempesta fuori.** La TV mostra una tempesta vista dal cielo, poi un'allerta, poi "nessun segnale". Salta la corrente: si spengono TV, lampada e tutte le finestre della città.
2. **Il vento spalanca la finestra**: tende e pioggia, tutto soffiato verso sinistra; le righe di raffica nascono dentro l'apertura della finestra (`windIn` in `Story.ts`), non dalla parete a destra (corretto 2026-12-10, non verificato a occhio). Dalla build 22 non ci sono più i fogli di carta che comparivano dal nulla: restano le folate. Entra la lucciola Lumi.
3. **Il vento porta via la stanza pezzo per pezzo** (la texture della stanza è tagliata in tessere 16×9) e dietro compare lo sfondo grigio del primo luogo.
4. La luce di Lumi diventa un lampo bianco e il gioco passa direttamente al livello 0 (`{ level: 0, flash: true }`).

La stanza è 320×180 mostrata a 3× (a schermo intero), con un buco dove c'è il vetro della finestra; dietro c'è la città (`city_night`, `city_lights`, `city_day`), con i fotogrammi della TV (`tv_news`), i vetri e le tende. Il finale usa la stessa stanza di giorno. La seconda metà del vecchio prologo (la riva, l'Ombra, la prima scintilla) ora è dentro il primo livello: `LevelScene.opening()` recita il dialogo `l1_arrive` (9 righe: dove siamo, l'Ombra, la tempesta sulla città viene da qui, Lumi presta la Scintilla, ogni luogo ha un Custode) la prima volta nel fiume (flag del mondo `arrived`; i salvataggi con progressi lo saltano). Alla riga 7 `firstSpark()` fa crescere erba e fiori ai piedi dell'eroe. `UIScene.dialog()` accetta una funzione opzionale per ogni riga. Il passaggio è dalla casa in città a un mondo spento e cupo che si illumina man mano che lo liberi.

I Custodi non sono nel prologo: **ogni luogo ha il suo Custode**, l'animale maestro del luogo che si presenta come tale (rana/fiume, bradipo/foresta, airone/palude, civetta/città, cerbiatto/savana, beluga/ghiacci, martin pescatore/isola, delfino/mare, polpo/barriera, gufo delle stelle/cielo, aquila/montagna, salamandra/grotta). La riga finale sui Custodi è stata ritoccata. **I Custodi sono più epici** (2026-12-10, `addTeacher`/`updateKeepers` in `Level.ts`): disegnati al doppio, con una ruota di luce lenta e scintille che salgono; la prima volta che ti avvicini compaiono anelli di luce, un lampo e la scritta `keeper`. Non vale per il beluga in mare. Cambiano solo dimensione ed effetti: la grafica non è ridisegnata. L'inglese è tenuto allineato dal traduttore.

Il finale (10 righe) è stato riscritto il 2026-12-10 per chiarezza. Anche le spiegazioni di Lumi nel fiume e nella foresta e i messaggi dell'alba sono più chiari. Il 2026-12-10 sono state riscritte per chiarezza altre 36 righe in italiano (frasi semplici, senza gergo come "pack", "reef", "gola"), con l'inglese allineato; il sottotitolo della mappa dice che Lumi riporta nei luoghi già visti.

### Imparare: lezioni, pozioni, animali

- **Poteri del luogo.** Le magie si imparano dove le insegna un animale o Lumi, e **restano per sempre** (`world().spells`,
  vedi *Il mondo solo*): in ogni luogo, anche nei livelli classici, si hanno quelle già imparate; un nuovo salvataggio parte dalla sola Scintilla. Un animale (`T`, `teachers`)
  parla, poi canta un richiamo di frecce; il giocatore lo ripete (frecce, WASD, d-pad o i quattro pulsanti). Una nota
  sbagliata non costa nulla: il canto ricomincia. Riuscito, arriva la carta dell'incantesimo. Alcuni poteri arrivano
  invece da un dialogo di Lumi (`learn` in `LevelDef`): Germoglio nei livelli 2 e 4, Pioggia nel 5, Corrente nel 9.
- **La lezione "Impara il canto"** (`lesson` in `UI.ts`). Overlay a schermo intero oscurato: titolo e invito in alto, al
  centro l'icona dell'incantesimo dentro un cerchio magico che ruota lento (due anelli di rune e un alone), sotto una
  fila di pietre-nota. Ogni nota cantata dall'animale accende la sua pietra con un lampo e scintille; ogni nota giusta
  del giocatore vola come ♪ nel cerchio, che si illumina passo dopo passo. Una nota sbagliata spegne il cerchio, sparge
  cenere grigia e il richiamo viene cantato di nuovo. Alla riuscita il cerchio avvampa, l'icona cresce, pioggia di
  scintille e lampo. Solo su dispositivi touch ci sono quattro grandi frecce in fila in basso; con tastiera o joystick
  niente frecce cliccabili, solo il suggerimento "Canta con ← ↑ ↓ →" (il d-pad arriva come tasti freccia; testi
  `lessonYouTouch` e `lessonKeys`, it ed en).
- **Difficoltà del canto.** I richiami (in `levels/data.ts`) si allungano lungo il viaggio: livelli 1-2 quattro note,
  3-5 cinque, 6-8 sei, 9 sette, 11 otto. Più sono lunghi, più veloce è il canto: passo = max(340, 560 − 28·lunghezza) ms.
  Dalle 6 note in su le pietre si spengono mentre il giocatore canta, così le ripete a memoria.
- **Animali da liberare** (`A`, `animals`): ognuno è trattenuto da qualcosa e lo libera un potere preciso (`FreeBy`):
  la Pioggia lava il petrolio (L1), il Germoglio dà l'albero su cui salire dall'ultimo ceppo (L2), la pompa purificata
  ferma il fango (L3), la Brezza spazza lo smog (L4), la Radice disseta (L5), la Brina ferma il ghiaccio che si scioglie
  (L6), la Mangrovia frena le onde (L7), la Corrente scioglie la rete fantasma (L8, e la manta al L9), la Lanterna
  ravviva il corallo (L9). Liberati camminano con te come le persone e contano per aprire le barriere. Nell'HUD il
  contatore si chiama **Alleati** (a fine livello: "Amici coinvolti").
- **Guide** (`V`, `guides`, livello 10): quattro animali (lupo, cavallo, cervo, cicogna) ti mostrano la strada. Quando ti
  avvicini vanno alla tappa seguente del loro percorso; all'ultima si uniscono a te. La porta ne chiede 4.
- **Pozioni.** Gli ingredienti (`I`) si raccolgono e ricrescono dopo 20 secondi. Alla vasca (`Q`, tasto parla) la
  ricetta è un indovinello: si mettono gli ingredienti nell'ordine giusto; se sbagli, una nuvoletta grigia e nessuna
  perdita. La pozione dura `seconds` (barra verde sotto l'HUD, Lumi avverte a 5 secondi). Effetti (`effect`):
  `cool` (la terra rovente non brucia: pozioni della frescura L4 e dell'ombra fresca L5), `breath` (si respira sott'acqua
  o nel vuoto: pozione del respiro L8 e L9, pozione delle stelle L11), `warm` (l'acqua gelida non raffredda: pozione del
  calore L6), `swarm` (risveglia le api: pozione del ronzio L3, e lo Sciame si chiama solo vicino a un alveare). Dove un livello offre una pozione `cool`, la
  terra rovente (`heat`, classe `Heat` in `Level.ts`) non respinge più (dalla build 18, prima respingeva anche chi saltava): si può attraversare ma costa un cuore, una sola volta per attraversamento (campo `burnt`, azzerato all'uscita). Non costa nulla con la pozione `cool`, con l'ombra di un albero (Germoglio, Radice), con la Brina o in volo. Testo `tooHot` in `src/i18n.ts` (IT e EN).
- **Il nuoto** (`sea: [prima colonna, ultima colonna, riga della superficie]`, livelli 6, 7, 8 e 9):
  si nuota: fermi si galleggia con la testa fuori, salto per salire, giù per scendere, salto in superficie per
  uscire sulla riva. Sott'acqua il fiato dura 2,5 secondi (`AIR`; bolle in alto) e si ricarica a 1,2/s in superficie; senza la forma che nuota (o la pozione del respiro) si scende a metà velocità (55 invece di 110), quindi l'esplorazione in profondità è più limitata. Finito il fiato, Lumi riporta dove si è
  respirato l'ultima volta, senza danni. Nel mare artico (`cold`) è il freddo a cacciarti fuori (circa 4 s: solo il fiato sott'acqua è stato accorciato a 2,5 s), a meno di avere la
  pozione del calore. Il mare resta blu anche quando il mondo è grigio.
- **Livello 8, Il mare di plastica**: il Delfino insegna la **Corrente**: un'onda che spazza i muri di plastica (al loro posto
  cresce posidonia), strappa le reti fantasma e trasforma i Sacchetti in acqua pulita. La tartaruga è impigliata nelle
  secche; la foca monaca sta in fondo a una grotta troppo lunga per un respiro: serve la **Pozione del respiro** (alga
  bruna, posidonia, sale marino, salicornia; la lattuga di mare è l'esca). Tartaruga e foca aprono il muro di rifiuti
  sulla spiaggia d'arrivo.

### Le parole dei Custodi e la soglia dell'alba

- In ogni livello c'è una **piuma di luce** (`feather` in `LevelDef`, in un posto difficile) e un **sussurro dell'Ombra**
  (`whisper`). La piuma fa parlare un Custode con la frase del livello (`word<id>`) e resta nel salvataggio
  (`save.feathers`); il sussurro dice la versione storta (`shadow<id>`) e Lumi avverte. La prima volta Lumi spiega in due battute (`whisperFirst0/1`) che la voce era l'Ombra, che i Custodi parlano solo dalle piume di luce e che all'alba bisognerà distinguerli; dopo, una di quattro brevi osservazioni (`whisperNext0..3`).
- Sulla mappa il pulsante **Piume** apre il diario con le frasi trovate. Finito l'ultimo livello (Il cielo affollato) si va (o si torna con
  **Verso l'alba**) alla scena `Dawn`. Le frasi `word0`…`word10` seguono l'ordine degli 11 livelli con una piuma (le due zone nuove, montagna e grotta, non ne hanno).
- **Dawn**: le piume possibili sono `FEATHERS` (i livelli con una `feather`: 11, non il numero dei livelli, ora 13); servono almeno il 60% (`ceil(11 × 0,6)` = 7). Per ogni piuma due carte, la frase vera e quella dell'Ombra in ordine
  casuale; si sceglie con tocco, frecce + invio o pad. L'errore non penalizza: Lumi invita a rileggere e la coppia
  si ripresenta. Ogni scelta giusta fa salire il sole; poi i Custodi leggono la lettera intera (con la frase in più
  se le piume sono tutte) e "Guarda. Poi fai vedere."
- **Il risveglio** (`Story`, `ending`): la stessa camera di `home.ts`, di giorno, alle 6:00; si illuminano la balena di peluche, il poster del cervo,
  la lampada a gufo e la foto con le lucciole; una lucciola esce dalla finestra; il messaggio all'amica; poi
  "Cosa puoi fare tu, senza magia".

### Musica

Due strati generati dal codice (`src/audio.ts`): la **magia** e l'**ombra**. Nel livello l'ombra sale quando un mostro è
vicino o c'è il boss; tutto passa da un riverbero e un limitatore, senza suoni aspri. Anche gli effetti usano solo onde
morbide e campanelle.

Dalla build 21 (2026-12-11) ogni luogo ha **una sua melodia fissa**, scritta una sola volta a partire dal nome del luogo
(`tuneOf`): 16 battute in forma A B A C, 4 battute di pausa, poi A C ripresa un'ottava sopra da una celesta. La canta lo
strumento `flute` (flauto con vibrato). Sotto: archi (pad), basso su fondamentale e quinta, arpa in arpeggio (più fitta
quando il colore torna). Non ci sono più note a caso. Lo strato dell'**ombra** usa terza minore e quinta (non più seconda
minore e tritono), niente campana stonata, bordone con onde triangolari invece che a dente di sega. 'mountain', 'cave' e
'sewer' hanno un umore proprio (prima usavano quello del titolo). **Non provato**: nessuno ha ascoltato la musica nuova,
va giudicata a orecchio.

### Arco del viaggio

L'ordine segue causa ed effetto (dettagli nella tabella del §5): prima ciò che l'uomo fa alla natura (petrolio, ruspe, pompe,
fumo), poi ciò che il clima che cambia restituisce e a chi (siccità, ghiacci, maree), poi il mare e la barriera, la
città dove la natura si è ripresa tutto (L10, senza nemici: ti guidano gli animali) e infine l'orbita (L11), dove
tutti i compagni del viaggio ti aiutano. Tre boss nuovi si aggiungono a Re Catrame (dal 2026-12-11 ogni luogo ha il suo boss: vedi *I Grandi*): la **Gran Ruspa** (L2), l'**Occhio della
Tempesta** (L7) e la **Nube di Rottami** (L11). Nessun livello spegne la magia: le meccaniche sociali dei primi
prototipi (Voce, Ombre dell'indifferenza, Trasforma, Equilibrio) non sono più raggiungibili (vedi *Codice non più
usato*). Finito l'ultimo livello si va alla soglia dell'alba e poi alla schermata **"Cosa puoi fare tu, senza magia"**.

## 3. Personaggio

Creazione in **una sola schermata**, sotto i 30 secondi:

- **4 personaggi predefiniti** (cambiano corporatura, capelli e vestiti di partenza).
- Personalizzazione parziale: **pelle** (12 toni: 6 umani e 6 fantasiosi), **acconciatura** (12, tra cui calvo, treccine, cresta e velo), **colore capelli** (16, anche colori strani), **vestiti** (6 colori), **accessorio** (5).
- **Nome** facoltativo (max 14 caratteri): appare nei dialoghi al posto di "Tu".
- **Corporatura** (snella, robusta) e **segni sulla pelle** (lentiggini, vitiligine, voglia).
- **Ausilio**: nessuno, sedia a rotelle, protesi alla gamba, apparecchio acustico, bastone bianco, protesi al braccio. La sedia a rotelle ha le ruote che girano mentre si corre; il gameplay è identico per tutti. Uno dei 4 personaggi predefiniti usa la sedia a rotelle, e circa una persona su cinque incontrata nei livelli ha un ausilio.
- I colori con più di 6 opzioni si sfogliano a pagine con ‹ ›.
- **Linguaggio inclusivo**: il gioco non chiede il genere. Si rivolge sempre a chi gioca in forma neutra,
  in italiano con la schwa (es. "Sei prontə?", "eroə"), così ogni aspetto va bene per chiunque.
- Pulsante **Casuale** e pulsante **Inizia**. Tutto è salvato nel dispositivo.

Gli sprite sono **generati dal codice** a partire da questi parametri (cambio palette + livelli sovrapposti),
quindi ogni combinazione costa zero lavoro grafico in più.

## 4. Gameplay

### Comandi

| Azione | Tastiera | Joystick | Touch |
|---|---|---|---|
| Muoversi | ← → / A D | croce / levetta sinistra | frecce a sinistra |
| Saltare | ↑ / W / Spazio | A | pulsante ⤒ |
| Lancia una magia | il suo numero 1…9 e 0 (decima): sceglie e lancia subito | X / RT lancia la magia scelta, Y e B due altre (tasti sintetici V e B: anche da tastiera); levetta destra su / destra / giù / sinistra = magie 4-7 della barra, L3 / R3 = 8 e 9 (`gamepad.ts` li traduce nei tasti 4-9); LB / LT sceglie | le prime due magie lanciabili sul pulsante grande e su quello piccolo; ⟳ sceglie, ✦ lancia |
| Ruota delle magie | tieni premuto Q: frecce o mouse per puntare, lascia per scegliere | tieni premuto LB: levetta per puntare, lascia | tieni premuto ⟳ e trascina il dito, stacca |

La **ruota delle magie** (come le ruote delle armi di molti giochi d'azione) mostra tutte le magie in cerchio con nome e costo, e rallenta il gioco al 20% mentre è aperta. Per chi non può tenere premuto un tasto: un tocco breve la lascia aperta, poi si conferma con X, con lo stesso tasto o toccando la magia. La barra in basso e i numeri 1–9 e 0 restano come scorciatoia.
| Rilancia l'ultima magia (o la Voce) | X / J (V e B: magie su Y e B) | X / RT (Y e B: le loro magie) | pulsante ✦ |
| Sciame (solo vicino a un alveare) | anche: tieni premuto X ≥ 0,6 s, poi lascia | idem con X | idem con ✦ |
| Unisciti a un animale (animali liberati): tocco = alterna te stessə e l'ultima unione; tenendo premuto 0,22 s si apre la **ruota delle unioni** | F (tieni premuto: frecce o mouse, lascia per scegliere) | RB (tieni premuto: levetta, lascia) | pulsante zampa (tieni premuto, trascina il dito dal punto premuto, stacca) |
| Giù sul touch | ↓ / S | croce / levetta in giù | pulsante ▼ (`downBtn`), visibile solo se `LevelScene.wantsDown`: da talpa che scava, in acqua, su una liana o una parete, e col tappeto |
| Mira (Scintilla, Gran Scintilla, Voce) | tieni premuto Maiusc mentre lanci (in alto) | levetta spinta in su | trascina il dito dal pulsante magia in qualsiasi direzione, stacca per lanciare; un tocco rapido lancia dritto |
| Tappeto volante | C o 4 (↑ ↓ per salire e scendere) | nessun pulsante proprio: dalla ruota o su X / Y / B | pulsante ≋ |
| Parla | Z / K / E | A, solo se il joystick è l'ultimo dispositivo e compare il fumetto (anche per aprire la vasca) | pulsante 💬 (appare vicino a una persona) |
| Comandi | H | Select | pulsante ? |
| Pausa (con il pulsante **Magie e tasti**) | Esc / P | Start | pulsante ⏸ |

Le frecce servono solo a muoversi: nessuna magia usa le frecce. I suggerimenti nei dialoghi usano segnaposto
(`{k:fire}`) che diventano l'icona del tasto del dispositivo in uso, disegnata dentro la frase. La finestra **Comandi** mette in pausa e si può aprire
in ogni momento.

**Tre pulsanti magia sul joystick** (build 25, 2026-12-11, richiesta del proprietario). X (o RT) lancia la magia scelta; Y e B sono un secondo e un terzo pulsante magia (tasti sintetici V e B in `gamepad.ts`, quindi sulla tastiera V e B lanciano le magie di Y e B). Per scegliere cosa c'è su Y e B: aprire la ruota (LB / LT), puntare la magia e premere X, Y o B; se la magia era sull'altro pulsante i due si scambiano (`padSpell`, `padButtonOf`, `assignPad`, `padCast` in `Level.ts`; salvato in `save.padSpells`). Di base Y e B prendono le magie che seguono quella di X nell'ordine del giocatore. Il tappeto volante non ha più un pulsante: si sceglie dalla ruota o si mette su X / Y / B. A salta e conferma e, se l'ultimo dispositivo è il joystick e compare il fumetto, parla o apre la vasca. La levetta destra (su / destra / giù / sinistra) lancia le magie 4-7 della barra, L3 / R3 le magie 8 e 9 (prima 1-4 e 5-6, ora occupate da X / Y / B). Le etichette X / Y / B compaiono nella barra (`keyFor` in `UI.ts`), nella ruota ("Mettila su X Y B") e in Magie e tasti. Tastiera e touch non cambiano (C è ancora il tappeto, Z / K / E parlano). **Non provato con un joystick vero.**

**Pulsanti touch e vibrazione** (build 24, 2026-12-11). Su uno schermo touch i pulsanti virtuali esistono sempre (`makeTouch` in `UI.ts`) e sono mostrati secondo `touchControls()` (`src/input.ts`), che legge `save.touchUi`: *auto* (predefinito) li nasconde appena `lastDevice` diventa joystick o tastiera e li rimette al primo tocco sullo schermo; *on* sempre; *off* mai (⏸ e ? restano, così il giocatore può riattivarli). Nascondendoli si rilasciano i tasti virtuali premuti. Posizione e paginazione della barra delle magie e lo scostamento della camera in `Level.ts` seguono `touchControls()`, non più "esiste il livello touch" o `lastDevice`. La riga **Touch: auto/sì/no** è nel menu di pausa solo su schermi touch.

La **vibrazione** (`rumbleNow(forza 0..1, ms)` in `src/haptics.ts`, `save.rumbleOff`, riga **Vibrazione: sì/no** del menu di pausa) segue `lastDevice`: joystick = `vibrationActuator` `dual-rumble` della Gamepad API; touch = Capacitor Haptics (`impact` leggero/medio/forte, oppure `vibrate` per i colpi forti e lunghi); tastiera = niente. Un colpo più debole durante uno più forte viene saltato. Scatta a ogni nuovo aumento di `shake` della camera di `Level.ts` (tremori, colpi, Grandi guariti; gancio `shakeFelt` in `updateCamera`), con danno e caduta fuori dalla mappa (0,8 per 220 ms), alla rivelazione di un Grande (`UI.ts`), per la nota sbagliata nella lezione del canto (leggera) e per tuono, vento e orologio in `Story.ts`. Il supporto al joystick in sé (`gamepad.ts`) non è cambiato. **Non provato** su iPhone, Android o joystick veri; non si sa se la WebView Android espone la Gamepad API.

### Magie

Ogni magia ha un nome, si impara in un luogo preciso e richiama una forza reale della natura. Quando se ne
impara una, una scheda spiega cosa fa e come si lancia. Le magie apprese restano nei livelli successivi.
La barra in basso a sinistra (sul touch in basso al centro, tra le frecce e i pulsanti) mostra le magie conosciute (ordine iniziale in `SPELL_ORDER`, poi quello scelto dal giocatore in `save.spellOrder`/`spellOrder()` in `state.ts`, usato da `usableSpells()` in `Level.ts`: Scintilla, Pioggia, Germoglio, Liana, Ninfea, Brezza, Radice, Brina, Mangrovia, Brace, Corrente, Tappeto, Sciame, Lanterna, Trasforma, Equilibrio, Insieme, Voce), quella scelta, i suoi tasti e la **✦ Forza ×N** attuale. Lo Sciame è nella barra solo vicino a un alveare.

**Ordine e tasti** (build 20, 2026-12-11). Il posto di una magia nella barra decide il suo tasto: tastiera 1-9 e 0 (decima), joystick X/RT, Y e B = tre pulsanti magia, levetta destra su/destra/giù/sinistra = magie 4-7 e L3/R3 = 8 e 9 (dalla build 25, vedi *Comandi*), touch: le prime due magie lanciabili stanno sul pulsante grande e su quello piccolo. `slotKey(i, device)` in `src/input.ts` dà l'etichetta del tasto, mostrata nella barra, nella ruota e nella schermata Comandi. Il pulsante **Magie e tasti** del menu di pausa (`showSpellKeys` in `UI.ts`; testi `spellKeys`, `spellKeysHow`, `spellKeysSwap`, `spellKeysOne`) elenca le magie conosciute con il tasto: si sceglie una magia e poi un'altra e si scambiano di posto, con salvataggio immediato; i pulsanti sono navigabili anche da tastiera e joystick e il pannello di pausa è più lungo per ospitarlo. Su touch, una magia scelta apposta (`pickSpell`/`picked` in `Level.ts`, `syncSlots` in `UI.ts`) va sul pulsante grande, e se era sul piccolo le due si scambiano (correzione: con due sole magie prima non si poteva cambiare); lanciare con il pulsante piccolo non scambia. Con tante magie (`refreshSpellBar` in `UI.ts`) la barra mostra una pagina (6 caselle su touch, 13 altrimenti) quando le magie sono più di 7 su touch o più di 14 su tastiera/joystick, con una freccia a ogni estremità; la pagina segue la magia scelta.

**Animazioni dei personaggi** (build 20, `src/gfx/character.ts`, stesso foglio per protagonista, persone e Ombra; gli animali non sono cambiati): corsa a 6 fotogrammi a 13 fps (con i passi intermedi, corpo che si abbassa), respiro da fermo a 4 fotogrammi con la sciarpa sempre in movimento, salto in tre pose (spinta, culmine con ginocchia raccolte, caduta), breve posa di atterraggio dopo una caduta vera (`airT`/`landT` in `Level.ts`), arrampicata con due pose alternate che si ferma quando si sta fermi (prima usava le pose di salto).

**Mirare.** La Scintilla (e la Gran Scintilla e la Voce) mirando sale a 45° invece di andare dritta, per colpire bersagli più in alto (`aimUp`, `aimShot`, `bolt` in `Level.ts`). Sul touch si mira in qualsiasi direzione (`mkMagic` in `UI.ts`; `setAim`, `updateAim`, `aimAngle` in `Level.ts`): trascinando il dito da un pulsante magia una linea di punti di luce mostra la direzione e staccando si lancia; un tocco rapido lancia dritto avanti; tenendo fermo il dito la magia carica come prima. Si sceglie la magia toccando l'icona nella barra o con la ruota. Tastiera e joystick mirano come prima. Un suggerimento compare una sola volta quando c'è un nemico sopra e davanti.
Nessuna magia usa simboli religiosi o legati a una cultura precisa.

| Magia | Dove si impara | Costo | Cosa fa | Nella realtà |
|---|---|---|---|---|
| **Scintilla** | dall'inizio, in ogni livello | 9 | Lampo di luce che purifica i mostri | — |
| **Pioggia** | L1 (rana); L5 (Lumi) | 26 (doppio nella terra assetata, `dry`) | Nuvola di acqua pulita: lava le pozze di petrolio (la Scintilla non basta), danneggia i mostri sotto, fa nascere fiori; libera gli animali nel petrolio | La pioggia porta vita e pulisce |
| **Germoglio** | L2 e L4 (Lumi) | 24 | Fa crescere un albero: aria pulita, ombra che rinfresca la terra rovente, la chioma è una piattaforma (max 6 alberi); dall'ultimo ceppo dà l'albero su cui salire | Alberi in città: aria più pulita, strade più fresche |
| **Liana** | L2 (bradipo) | 14 | Una liana cresce nella colonna libera davanti a te (o nella tua se davanti c'è un muro), parte sopra la testa e si ferma alla prima casella solida sotto; se c'è meno di due caselle per pendere è rifiutata (`noBranch`). Ci si arrampica (su/giù, di lato per lasciarla, in cima sul ramo) | Le foreste hanno un piano alto |
| **Ninfea** | L3 (airone) | 14 | Sull'acqua si aprono foglie di ninfea su cui stare: servono sulle paludi profonde (`bog`) | Le zone umide sono vive |
| **Sciame** | non si impara: compare tra le magie solo entro circa 12 caselle da un alveare selvatico (`a`, `swarmHere()`) e sparisce se ti allontani. Nella palude serve anche la pozione del ronzio (L3, due alveari vicino alle pompe); nella radura della foresta ce ne sono due e lo Sciame è disponibile a tutti | 32 | 6 api di luce cercano i mostri da sole e impollinano fiori | Gli impollinatori fanno nascere la vita |
| **Brezza** | L4 (gufo); montagna (aquila, nascosta: la si può avere prima del L4) | 14 | Un soffio verso sinistra: ti solleva come una foglia (cadi piano), spazza lo smog e libera gli uccelli intrappolati | L'aria pulita porta via il fumo |
| **Radice** | L5 (cervo) | 26 | Un albero del deserto che trattiene l'acqua: raffredda la terra rovente, più ampio del Germoglio; libera gli animali assetati | Alberi contro il deserto che avanza |
| **Brina** | L6 (beluga) | 16 | L'acqua davanti a te diventa un sentiero di ghiaccio su cui camminare, le Caldane tornano neve, il ghiaccio sottile regge di nuovo | Il ghiaccio tiene fresco il pianeta |
| **Mangrovia** | L7 (martin pescatore) | 22 | Una mangrovia spunta sul fondo dell'acqua bassa, cresce al doppio (la chioma resta sopra l'acqua anche con l'alta marea), frena le onde | Le mangrovie proteggono le coste |
| **Brace** | grotta (salamandra), serve l'oggetto **pietra focaia** | 16 | Lascia a terra una brace che fa luce per qualche secondo: accende i bracieri di pietra, scioglie il ghiaccio antico (`z`), scalda gli animali intirizziti (marmotta, stambecco), fa crescere le piante sotto un tetto. Non si accende in acqua, nel vento forte né senza terra su cui posarsi. Non brucia nulla di vivo | Calore e luce, mai distruzione |
| **Corrente** | L8 (delfino); L9 (Lumi) | 16 | Un'onda: si nuota più veloci, si spinge via la plastica, si strappano le reti fantasma | Il mare porta e pulisce |
| **Lanterna** | L9 (polpo) | 18 | Una luce (max 2): rivela ciò che è nascosto e illumina il fondale buio (`dark`), che solo la luce rompe | La luce degli abissi |
| **Insieme** | L11 (gufo) | 20 | Gli alleati con te si tengono per mano: scala contro un muro (22 px per persona) o ponte su un vuoto | Chi sta insieme arriva più in alto |
| Tappeto volante, Trasforma, Equilibrio, Voce | nessun livello | 11/s, 30, 30, 0 | Ancora nel codice ma non si imparano più (vedi *Codice non più usato*) | — |

### Forza e alleati

- **Persone con te rendono la magia più forte**: forza = 1 + 0,2 per persona (massimo ×2, con 5 persone), mostrata come "✦ Forza ×N". La Scintilla si divide in un ventaglio di raggi, la nuvola di Pioggia è più larga e dura di più, il Germoglio fa un prato più largo, lo Sciame chiama più api.
- Dalla build 25 (2026-12-11) persone e animali con te **non sparano più** scintille ai mostri (tolti raggi alleati, gruppo `allyShots`, sprite `allyBolt`): solo il protagonista ha la magia; gli alleati restano la forza (`power()`) e il conto per barriere e idee.
- **Tappeto volante**: si allunga per ogni persona che ti segue (fino a 8 posti) e loro viaggiano sopra con te.

### Crescita e doni

- **Livello** (`src/growth.ts`): `world.xp` cresce con gli stessi punti mostrati a schermo; livello = 1 + floor(√(xp/400)), massimo 12. Ogni livello dà una ricarica della magia più rapida (+6% per livello; dalla build 25 non c'è più un cuore ogni due livelli: tolto `lvHeart`, ogni salita dice `lvFlow`); i livelli 5 e 9 rendono la Scintilla più forte. L'HUD mostra "Liv. n"; il Grimorio mostra livello, luce e doni.
- **Cuori** (`heroHearts` in `growth.ts`, build 25, 2026-12-11): si parte con 3 (erano 5), +1 per ogni Grande guarito (flag `greatok:<kind>`, testo `placeHeart`), +1 per ogni **cuore di luce** trovato (oggetti `heart<n>`), +2 dalla Stella, massimo 12. Ogni luogo nasconde anche un cuore di luce automatico (`hideHeart` in `Level.ts`, oggetto `heart<100+id del luogo>`): sul terreno calpestabile più alto tra il 25% e l'85% della larghezza, fuori dalle prove, ad almeno 40 caselle dagli altri oggetti. Provato solo nel luogo 0 (x 2440, terreno raggiungibile); **non provato** negli altri 13.
- **Doni dei boss** (`GIFTS`, `world.gifts`): dopo la guarigione del boss parte il dialogo `gift_<id>`. Gran Ruspa: Ghianda antica (secondo salto a mezz'aria). Re Catrame: Goccia limpida (la magia si ricarica 1,6×). Occhio della Tempesta: Penna di tempesta (le grandi magie si caricano in metà tempo). Nube di Rottami: Stella ritrovata (+2 cuori).
- **Forme animali** (`src/forms.ts`; `askFood`, `spawnFood`, `addFood`, `eatFood`, `learnForm`, `setForm`, `updateForm`, `updateFormWheel`, `aimFormWheel` in `Level.ts`): un animale liberato (celle `A`) non insegna subito la sua forma. Parla (`formAsk1-3`) e chiede 3 volte il suo cibo (`FOOD_N`). Il cibo cambia con l'animale (2026-12-11, dal riscontro del proprietario): `FOODS` e `foodOf(animale)` in `forms.ts` danno bacche di luce (predefinito), foglie, alghe, nettare, radici o semi, sempre qualcosa che cresce, mai una preda; nomi `food_*`, immagini nella texture `food` (`src/gfx/animals.ts`, sostituisce l'immagine `berry`). Ogni cibo a terra appartiene a un animale (dato `for`): mangiarlo sfama quell'animale (o chi ancora aspetta, se quello ha finito) e quando un animale è sfamato sparisce solo il suo cibo. `spawnFood(x, key)` non mette cibo entro 5 caselle dal cibo di un altro animale, prova più punti e, se non bastano, ripiega su punti vicini all'animale così ne compaiono sempre 3. Compaiono a terra intorno a lui e ogni creatura dell'Ombra trasformata ne lascia uno finché la richiesta è aperta; i progressi stanno in `world().asks`. Alla terza spiega in un dialogo a cosa serve la sua abilità (`formTeach1-4`, con i testi `way_*`, più una riga `use_<modo>` che dice a cosa serve nel livello) e la forma è appresa. Dalla build 13 gli animali già uniti a te ti seguono tra i luoghi solo dove è il loro habitat (vedi *Animali che seguono tra i luoghi*). La spiegazione si può rileggere: l'ultima riga (`formTeach4`) rimanda al menu di pausa, pulsante **Bestiario** (`showAnimals()` in `src/scenes/UI.ts`, accanto a Comandi, apre `showBestiary`; "Indietro" torna alla pausa con `openPause(true)`); vedi *Il Bestiario*. L'idea di design (2026-12-10, dal riscontro sul telefono): le forme devono servire nel livello, alcune **essenziali** e trovate fuori dalla strada principale, altre **extra** per i segreti. Nel fiume è fatto a mano (vedi *Il fiume nero*); negli altri luoghi lo fa `stretch` con le **prove** (vedi *Allungamento dei luoghi*). Prendere una forma costa 20 di magia (`FORM_COST`); tornare te stessə è gratis. Insegna un solo animale per modo di muoversi: gli altri di un modo già noto o già chiesto non insegnano niente, si uniscono e basta. **Dalla build 25 (2026-12-11, decisione del proprietario, che sostituisce la regola "gli animali con un'abilità già nota si uniscono senza cibo")** ogni animale liberato resta dove è stato liberato, a colori, con sopra il cibo che vuole (`addWaiting`/`Waiting` in `Level.ts`) e viene con te solo dopo che gli hai portato 3 volte quel cibo; il primo di ogni modo di muoversi insegna la forma, gli altri si uniscono (avviso `animalJoins`, dialogo `formAskFollow`). Gli animali sfamati sono ricordati dal flag `af<i>`; nei salvataggi vecchi gli animali liberati con forma già appresa e nessuna richiesta aperta contano come sfamati. I testi `freed_*` non dicono più "ora cammina con te". **Cuccioli (build 26, 2026-12-11, richiesta del proprietario)**: alla liberazione di un animale, ogni altro per indice nell'elenco animali del luogo (indice dispari) chiede il suo cucciolo invece del cibo (`askHelp` in `Level.ts`). Il cucciolo è lo stesso sprite dell'animale, scala 0,6, grigio, tenuto (`holdCub`) dal mostro più vicino entro 900 px che cammina o fluttua (`cubHolder`: esclusi i Grandi e cannone, goccia, rovi, pompa, ombra); quel mostro ha vita doppia (almeno 4) e il genitore mostra il segnale rosso d'aiuto (`makeHelpMark`) invece dell'icona del cibo. Trasformato il mostro (`updateCubs`) il cucciolo corre dal genitore, poi il genitore e quelli della sua specie che aspettano lì vengono con te; il primo di ogni modo di muoversi insegna ancora la forma (prima riga `cubTeach1` al posto di `formTeach1`). Senza un mostro adatto vicino chiede il cibo come prima. I cuccioli in attesa stanno in `world().cubs` (per specie): al ritorno nel luogo il cucciolo viene rimesso sul mostro più vicino, o l'animale passa al cibo se non ne resta. Testi `cubAsk1`, `cubAsk2`, `cubFind`, `cubSaved`, `cubTeach1`; il Bestiario mostra `bestCub` ("Aspetta il suo cucciolo…"). La logica del cibo è stata riorganizzata in `helped(key, thanks)`, usata da cibo e cucciolo. **Non provato**: aspetto a schermo, dispositivi reali, altri luoghi, due animali della stessa specie in attesa. I salvataggi che avevano già forme le tengono. Il pulsante forma (F / RB / zampa; `setForm` sostituisce il vecchio `nextForm`): un **tocco** alterna te stessə e l'ultima forma indossata (`lastForm`, altrimenti la prima nota); **tenendo premuto 0,22 s** si apre la **ruota delle forme** (`formWheel`, disegnata da `refreshFormWheel` in `UI.ts`): te stessə in alto, una fetta per ogni scelta di `formChoices()`, tempo rallentato; si punta scivolando col dito o il mouse dal punto premuto, o con levetta/frecce, e si sceglie lasciando. Al centro: nome, costo (20, gratis per te stessə) e modo di muoversi. Modi: **scavare** (attraversa la terra morbida, cella `d`, e passa nei cunicoli bassi), **balzare** (salto ×1,3), **volare** (fino a 5 battiti d'ala a mezz'aria, planata), **nuotare** (non serve aria, veloce), **arrampicare** (si aggrappa alle pareti). **Concetto (2026-12-11, decisione del proprietario)**: non si "diventa un animale", ci si **unisce** a quello salvato, quindi si è esattamente quell'animale; i testi (`formNew`, `formNow`, `formBack`, `formSelf`, `aMorph`…) parlano di unirsi, "una cosa sola" e separarsi, e `formNow`/`formNew` usano il nome dell'animale. I nomi nel codice (`form`, `morph`) non sono cambiati. Dalla build 13 `formChoices()` offre solo "Solo tu" più gli animali presenti in quel momento (alleati la cui specie è in `world().forms`); la ruota usa questa lista (prima aggiungeva una forma per ogni modo di muoversi conosciuto da altrove). In `setForm` l'alleato a cui ti unisci sparisce dentro di te (`Ally.merged`, scintille) e riappare accanto a te quando vi separate. Da unito non si lanciano magie; gli altri compagni (`updateAllies`) continuano a seguirti anche mentre sei unito (prima aspettavano dov'erano). Chi segue (`updateAllies`): la scia è campionata a distanza (spaziatura uniforme), recuperano più in fretta, e chi resta a più di 150 px dal suo posto (dopo che hai volato, scavato o nuotato da animale) torna con uno scoppio di luce invece di scivolare nella roccia. `world.forms` conserva le specie liberate. La talpa (fiume) è tenuta nella melma; la sua tana sotto la riva nasconde un cuore di luce (`heart1`), raggiungibile solo scavando.

### Combinazioni di magie

Non vengono spiegate: si scoprono provando e un indovinello le suggerisce (testi `combo_<id>_riddle`). Sono in `COMBOS`
(`src/spells.ts`); quelle trovate restano in `world().combos` e il **Grimorio** le elenca.

| Id | Combinazione | Effetto | A cosa serve |
|---|---|---|---|
| `giant` | Germoglio + Pioggia | La pioggia su un albero appena cresciuto lo fa diventare gigante, con una seconda chioma più in alto (+150 punti) | Arrivare in alto |
| `steam` | Brace + Pioggia | Pioggia sulla brace: una nuvola di vapore che sale e ti porta su | Salire |
| `thermal` | Brace + Brezza | Brezza vicino alla brace: una colonna d'aria calda che solleva | Salire planando |
| `seeds` | Germoglio + Brezza | Brezza vicino all'albero: i semi volano a sinistra, oltre il vuoto, e lì nasce un altro albero | Far nascere un albero oltre un vuoto |

Le altre combinazioni della proposta (Pioggia + Brina, Lanterna + Pioggia) non ci sono ancora (fase 2).

### Dove le magie funzionano

Le regole dei luoghi si dichiarano nella configurazione del livello (vedi la legenda del §7):

- **Sotto un tetto** (`roof`, la grotta): Pioggia e Brezza non funzionano; le piante crescono solo vicino a una luce (una brace o un braciere acceso).
- **Sopra il limite degli alberi** (`treeline`, la montagna): gli alberi non crescono.
- **Cresta ventosa** (`wind` con una riga più bassa, la montagna): la Brace non si accende e i salti vengono respinti.
- **Brace**: non si accende in acqua, nel vento forte o senza terra (messaggi `braceWater`, `braceWind`, `braceNoGround`).

### Passaggi che richiedono una magia

| Livello | Passaggio | Cosa serve |
|---|---|---|
| L1 | Pozze di petrolio | Pioggia (la Scintilla non le pulisce) |
| L2 | Rami e chiome alte, ultimo ceppo con gli animali | Liana, Germoglio |
| L2 | Gran Ruspa: la lama la rende immune | Attirarla nella buca di fango dove affonda, poi colpirla |
| L3 | Paludi profonde (non si guada) | Ninfea; le pompe si purificano per liberare fenicottero e castoro |
| L4 | Smog che tiene prigionieri api e rondone; asfalto rovente | Brezza; Germoglio o pozione della frescura |
| L5 | Terra rovente, animali assetati | Radice, pozione dell'ombra fresca, la scoperta del pozzo (3 alleati) |
| L6 | Mare gelato, ghiaccio sottile che si spezza e si riforma | Brina, pozione del calore |
| L7 | Onde e marea che sale (dopo un dialogo con Lumi) | Mangrovia; l'Occhio della Tempesta si colpisce solo quando è aperto |
| L8 | Muri di plastica, reti fantasma, grotta lunga | Corrente, pozione del respiro |
| L9 | Fondale buio, corallo sbiancato | Lanterna, Corrente, pozione del respiro |
| L10 | La porta | 4 guide animali |
| L11 | Vuoti senza aria tra le rocce | Pozione delle stelle (non svanisce finché si resta in orbita), Insieme (scala) |
| L1–L6, L8–L10 | Barriere (`gates`, fino al cielo) | Alleati coinvolti (persone e animali) |
| Fiume (L1) | Alcova dietro la cascata, verso la grotta | Germoglio o Liana per arrivarci |
| Fiume (L1) | Passaggio sigillato verso la foresta (porta 1) | 30% di colore ritrovato nel fiume |
| Foresta (L2) | Passaggio sigillato verso la montagna (porta 2) | 30% di colore ritrovato nella foresta |
| Fiume (L1) | Gola larga 14 caselle (colonne 248-261, prima dell'allungamento) | Forma con le ali (cadere costa cuori e riporta indietro); Lumi lo dice (`rv_gorge`) |
| Fiume (L1) | Stagno profondo con luci sul fondo e cavità sotto la riva lontana | Forma della tartaruga (nuoto): extra |
| Altri luoghi | **Prova essenziale** generata da `stretch`: gola, muro con cunicoli di terra morbida, parete (vedi *Allungamento dei luoghi*) | La forma dell'animale del luogo (volare, scavare, balzare, arrampicare); una lanterna per lato |
| Grotta | Porta di pietra (cancello con `by: 'fire'`) | 3 bracieri accesi con la Brace |
| Grotta | Pareti di ghiaccio antico | Brace |
| Montagna | Animali intirizziti (marmotta, stambecco) | Brace |
| Montagna | Cresta ventosa, oltre il limite degli alberi | Niente Brace né alberi: si sale a mano

Lumi avvisa prima di ogni passaggio nuovo e spiega i tasti.

**Passaggi sigillati** (`doors[chiave].seal`, in percentuale, `src/levels/data.ts`): un passaggio con `seal` mostra un velo scuro e dice quanto colore serve (`doorSealed`, con la percentuale attuale); quando il luogo raggiunge quella percentuale si apre con un effetto (`doorOpen`, flag `o<chiave>`); se ci arrivi dall'altro lato è già aperto. Oggi sigillati, al 30%: porta 1 del fiume (verso la foresta) e porta 2 della foresta (verso la montagna). Così all'inizio non si può andare a sinistra nella foresta senza aver fatto nulla. Non provato: l'apertura al 30% in una partita vera e se il 30% si raggiunge comodamente.

### Punti

Ogni problema risolto vale punti, di più se il problema è più grande; il numero compare dove lo risolvi
e il totale è nell'HUD.

| Problema risolto | Punti |
|---|---|
| Mostro purificato | 50 (boss 500) |
| Pozza di petrolio pulita | 150 |
| Strada rinfrescata | 200 |
| Albero gigante (combinazione) | 150 |
| Persona coinvolta | 200 |
| Ombra convinta | 250 |
| Barriera aperta insieme | 300 |
| Trasforma (cannone o filo) · Equilibrio (posto riempito) | 250 · 250 |
| Insieme (scala o ponte) | 150 |
| Pagina di luce rivelata | 20 |
| Libro salvato · sfera di luce | 100 · 10 |

Le righe Trasforma, Equilibrio, Pagina di luce e Libro riguardano meccaniche oggi non raggiungibili. A fine livello si aggiunge un bonus (50 per cuore rimasto + 5 per ogni % di colore ritrovato). Il miglior
punteggio di ogni livello resta salvato; la mappa mostra il totale e la scheda finale segnala i record.

### Livelli più dinamici

- **Terra rovente** (L4 città, L5 terra assetata): una striscia ondeggiante che consuma magia mentre la si
  attraversa. Un albero piantato lì (Germoglio, Radice) o la Brina la trasforma in prato fresco con fiori (conta per il colore del mondo). Le **Caldane** (L5, L6, L9) la fanno sentire anche in volo.
- **Verticalità**: i livelli possono essere più alti dello schermo; la camera segue anche in verticale e l'orizzonte dello sfondo scende man mano che si sale. L1, L2 e L3 hanno percorsi alti facoltativi; i livelli nuovi sono alti.
- **Effetti di magia**: cerchio di luce sotto i piedi a ogni lancio, polvere di stelle quando si corre o si atterra, due scintille che orbitano attorno al protagonista, pulviscolo luminoso che aumenta con il colore ritrovato, lucciole che salgono dai luoghi purificati.
- **Sfere in alto**: raggiungibili con la Liana, la Brezza o saltando sulla chioma di un albero.

Tutti i menu (titolo, creazione personaggio, mappa, pausa, fine livello) si usano anche senza mouse: frecce o croce per scegliere, Invio/Spazio o A per confermare.

**Nuova partita**: nella creazione del personaggio, "‹ Indietro" (in alto a sinistra) torna alla pagina iniziale. "Nuova partita" non cancella più subito i progressi: `resetProgress()` viene eseguito solo quando il nuovo eroe è confermato con "Inizia!" (la scena riceve `{ fresh: true }`), quindi premerla per sbaglio non fa perdere nulla.

**Nome sul dispositivo**: iOS mostra "Enchanted Earth" (`CFBundleDisplayName`) e, per lingua, il nome da `en.lproj`/`it.lproj` (`InfoPlist.strings`); `appName` in Capacitor è "Terra Incantata". Bundle id e chiave di salvataggio restano quelli di prima. Su Android il nome viene da `res/values` ("Enchanted Earth") e `res/values-it` ("Terra Incantata").

### Elementi

- **Magia**: vedi la tabella *Magie*. Consuma energia (barra viola), che si ricarica da sola **lentamente** (`REGEN` in `Level.ts`: 4 / 1,5 / 0,8 al secondo a difficoltà Facile / Normale / Difficile, moltiplicato dal livello e dal dono della Goccia) e in fretta con le buone azioni (`award()`): una sfera di luce dà +40, aiutare o salvare qualcuno (150 punti o più) +30, trasformare una creatura (50 punti o più) +8. Le magie colpiscono le creature dell'Ombra al 100% / 70% / 50% della forza (`SPELL_HIT`).
- **Difficoltà** (`save.difficulty`, `difficulty()` in `state.ts`: 0 facile, 1 normale se manca, 2 difficile): cambia ricarica della magia e forza contro le creature; a Difficile il contatto con una creatura toglie un cuore in più. Il tasto è nel menu di pausa (`openPause`) e si può cambiare in ogni momento.
- **Persone** (grigie, con "…" sopra, `N`): avvicinati e premi **Parla**. Dopo un breve dialogo diventano
  colorate e ti seguono (dalla build 25 non lanciano più scintille: rendono più forte la tua magia).
- **Barriere** con contatore 👥 (es. 0/3): si aprono quando hai abbastanza alleati. La magia ci rimbalza contro:
  "La magia non basta. Servono persone."
- **Dialoghi con Lumi**: dopo la prima battuta di ogni persona, Lumi suggerisce al protagonista cosa prova
  quella persona e come parlarle (ascoltare, non accusare, proporre un primo passo). Poi risponde il protagonista.
- **Consigli da rileggere** (build 28): dove Lumi o un animale ha detto un consiglio resta un fumetto giallo-verde luminoso; vicino, il tasto parlare ripete il dialogo. Non vale per persone, maestri, cancelli, oggetti, parole e piume.
- **Scoperte** (`i`, `ideas`): dove non ci sono libri servono gli alleati con te (`need`). *Pozzo solare* (`well`): raffredda il
  terreno rovente vicino, fa fiorire il suolo e ricarica la magia. Oggi c'è solo nel livello 5 (3 alleati); la *ventola
  solare* (`lift`) esiste nel codice ma nessun livello la usa.
- **Pozze di petrolio**: fanno danno; la **Pioggia** le purifica.
- **Checkpoint** (lanterne): punto di ripartenza (cuori: vedi *Cuori*), nessun game over. Dalla build 14 sono diradati in gioco (vedi *Lampioni di ripartenza*).
- **Colore del mondo**: ogni luogo è diviso in **tratti** di 40 colonne (`SECT`, `sect()`, `healedAt()`, `updateColor` in `Level.ts`). Mostri e pozze guariti in un tratto ne riportano il colore (65% locale, 35% su tutto il luogo) e al ritorno resta. La **percentuale salvata** `pct` = punteggio / totale in centesimi, conservata come massimo raggiunto in `world.pct[id]`, è nell'HUD (🌍 n%) e sotto ogni luogo sulla mappa.

### Nemici

**Nel gioco non si uccide niente e nessuno: tutto, al massimo, si trasforma.** I nemici non sono animali né
elementi naturali, ma l'inquinamento e i problemi resi visibili. Quando la magia li raggiunge cambiano forma in un
lampo di luce e tornano a ciò che erano: il Melmoso diventa una goccia d'acqua pulita che entra nella terra e fa
spuntare fiori, la Fumarola una nuvola bianca che sale, il Foglio muto una pagina luminosa, Re Catrame un albero,
l'Ombra una persona alleata, il cannone una fioriera. Anche le api di luce, finito il lavoro, volano via verso i fiori.

| Nemico | Livelli | Comportamento e trasformazione |
|---|---|---|
| **Melmoso** (blob di petrolio) | 1, 2, 3, 4, 5 | Pattuglia a terra, si gira ai bordi; veloce, salta verso di te se sei vicino/a sulla stessa sporgenza (in ogni livello). |
| **Fumarola** (fantasma di smog) | 4 | Vola a onda e si avvicina lentamente. |
| **Re Catrame** (boss) | 4 | Salta, lancia gocce di catrame, evoca Melmosi. Gli alleati aiutano a colpirlo. |
| **Ruspa** (`R`) | 2 | Va verso il gigante della foresta più vicino e lo abbatte (resta un ceppo); senza alberi viene da te. Non cade dalle sporgenze: aspetta sul bordo. Purificata diventa una collinetta di terra con alberelli. |
| **Gran Ruspa** (`U`, boss) | 2 | La lama la rende immune: va attirata nella buca di fango (`u`) dove resta bloccata, e solo allora si purifica; diventa una collina con un albero. |
| **Pompa** (`p`) | 3 | Prosciuga la palude e lancia fango a chi si avvicina. Purificata torna sorgente e libera gli animali che teneva. |
| **Caldana** (`q`) | 5, 6, 9 | Onda di calore: fluttua, segue lentamente e vicino a lei la magia si prosciuga. Purificata diventa neve. |
| **Vortice di fumo** (`v`) | 7 | Si lancia sul giocatore; purificato diventa pioggia leggera. |
| **Occhio della Tempesta** (`O`, boss) | 7 | Chiuso manda vortici e raffiche; per pochi secondi si apre e solo allora la luce lo raggiunge. Diventa un arcobaleno. |
| **Sacchetto** (`s`) | 8 | Plastica alla deriva che scatta verso di te; la Corrente lo trasforma in acqua pulita. |
| **Nebbia grigia** (`n`) | 10 | Non attacca: sussurra e si dirada; chiarita diventa luce calda. |
| **Melmone** (`J`) | tutti i luoghi (tratti aggiunti) | Grande blob di petrolio, 12 PV (×1,25 / ×1,5 / ×2 a Facile / Normale / Difficile, `STURDY` in `Level.ts`, build 25): batte a terra e schizza olio da entrambi i lati; al contatto toglie 2 cuori; pesa 3 nel colore. |
| **Fumone** (`K`) | idem | Grande nube di smog, 9 PV (stessa moltiplicazione): soffia sbuffi mirati. |
| **Goccia** (`y`) | idem | Petrolio che cola dal soffitto e gocciola. |
| **Rovi** (`X`) | idem | Cespugli secchi, fermi, fanno male al contatto; guariti fioriscono. |
| **Rottame** (`r`) | 11 | Ruota intorno al suo punto, che lentamente si avvicina; purificato diventa stella cadente. |
| **Nube di Rottami** (`Z`, boss) | 11 | Ogni colpo la spinge più in basso; dove comincia l'aria brucia in una pioggia di stelle cadenti. |

**Più vita ai grandi (build 25, 2026-12-11, richiesta del proprietario: gioco più difficile).** Melmone, Fumone, Ruspa e tutti i 13 Grandi hanno i PV moltiplicati per la difficoltà: ×1,25 Facile, ×1,5 Normale, ×2 Difficile (`STURDY` e `TOUGH` in `Level.ts`; i PV delle tabelle qui sopra e in *I Grandi* sono quelli base; la Nube di Rottami scende meno a ogni colpo dello stesso fattore). I Grandi si preparano al colpo successivo prima: i timer corrono ×1,1 / ×1,25 / ×1,4 (`BOSS_PACE`). Provato solo: Grande Chiazza 36 PV a Normale (24 × 1,5) e 600 fotogrammi di combattimento senza errori; **il bilanciamento non è provato**.

**Più sfida.** `harden()` (`src/levels/vary.ts`) gira su ogni livello e zona: ogni Melmoso a terra riceve un compagno più avanti sulla stessa sporgenza, ogni nemico volante (Fumarola, Tarma, Caldana, Sacchetto) un altro vicino; niente entro circa 9 caselle dalla partenza o da un passaggio. Nelle zone usa un seme fisso per zona, quindi la disposizione resta uguale. Anche le Ruspe vanno più veloci. Il salvataggio `world.v` segna la disposizione (2 per `harden()`, 3 per l'allungamento, 4 per i nuovi nemici: mostri, pozze e lanterne ricontati una volta): al primo caricamento con una versione vecchia i nemici già guariti e le lanterne accese nelle zone (`flags` con `:e<n>` e `:c<n>`) e i checkpoint salvati (`cp`) vengono azzerati una volta sola (`world()` in `state.ts`), perché gli indici sono cambiati. L'allungamento aggiunge altri nemici, ma con probabilità basse (con il raddoppio di `harden()` la foresta era arrivata a 50). Il bilanciamento non è ancora provato con un bambino o una bambina.

`stretch()` colloca i nuovi nemici e ostacoli nei tratti aggiunti: un grande ogni due tratti, rovi, gocce sotto i soffitti bassi. Il bilanciamento resta da provare.

Foglio muto, Ombra dell'indifferenza e cannone sono ancora nel codice ma nessun livello li usa (vedi *Codice non più usato*).

### I Grandi: un boss in ogni luogo (2026-12-11, build 13)

Richiesta del proprietario: "ogni livello deve prevedere un boss, grande e impegnativo, con effetti speciali epici". Prima solo 4 luoghi su 13 avevano un boss (Re Catrame, Gran Ruspa, Occhio della Tempesta, Nube di Rottami). Ora ci sono nove **Grandi** nuovi, definiti nella tabella `GREATS` (tipi `GreatDef`, `GreatAttack`) in `src/scenes/Level.ts`. `placeGreat(def)` in `src/levels/greats.ts` (mappa `GREAT_OF`, applicata in `LEVELS = PLACES.map(l => placeGreat(stretch(...)))`) cerca il terreno piano e libero più vicino all'uscita (o acqua aperta per quelli di mare) e scrive il campo `great = { kind, x, y, wet }` del `LevelDef` (`src/levels/data.ts`). Gli sprite sono procedurali (`src/gfx/greats.ts`, `makeGreats(scene)` chiamato da `src/gfx/animals.ts`), con 3 fotogrammi: normale, mentre raccoglie le forze, aperto con il cuore di luce.

| Grande | Luogo (id) | PV | Trasformazione |
|---|---|---|---|
| **Grande Chiazza** (`chiazza`) | fiume (0) | 24 | sorgente e ninfee |
| **Grande Idrovora** (`idrovora`) | palude (2) | 16 | sorgente e alberi |
| **Grande Arsura** (`arsura`) | savana (4) | 18 | nuvola di pioggia ed erba |
| **Grande Trivella** (`trivella`) | artico (5) | 18 | cristalli di ghiaccio e aurora |
| **Isola di Plastica** (`isola`) | mare di plastica (7) | 30 | praterie marine e coralli |
| **Grande Pallore** (`pallore`) | barriera (8) | 18 | coralli colorati (sta appena sotto la superficie) |
| **Grande Silenzio** (`silenzio`) | città del silenzio (9) | 18 | luce d'alba e alberi |
| **Grande Frana** (`frana`) | montagna (11) | 16 | tumulo erboso e alberi |
| **Grande Groviglio** (`groviglio`) | grotta (12) | 18 | albero di radici e funghi |

- **Combattimento** (`updateGreat`): stati 0 attesa, 1 preavviso, 2 colpo, 3 stanco/aperto. Movimento `hover`, `stand` o `hang`. Difesa `shell` (la luce non lo raggiunge finché non si stanca), `court` (lo proteggono i piccoli che ha chiamato: prima vanno guariti loro) oppure `open`. Attacchi: `fan`, `ring`, `rain`, `wave`, `summon`, `court`, `pull`, `dash`, più `slam` per la frana. A metà vita si infuria (`bossRage`). I colpi degli animali amici valgono 0,34 contro un Grande: aiutano, ma il lavoro è del giocatore. Quando un Grande guarisce, guariscono con lui i piccoli che aveva chiamato.
- **Niente muore**: ogni Grande si trasforma in qualcosa di vivo (`transformGreat`, colonna "Trasformazione").
- **Effetti speciali per tutti i 13 boss** (anche i 4 vecchi): `bossEnter` (dalla build 21: la terra trema e cadono i fulmini, poi il gioco si ferma e parte la presentazione `presentGreat` in `src/scenes/UI.ts`, che ha sostituito `announce`, rimosso: calano due bande nere, la sagoma del Grande esce dal buio in primo piano, un lampo la rivela e accanto compaiono "Si risveglia un Grande", il nome, la frase `bossSub_*` e che cos'è davvero nel mondo reale `bossDesc_*`; si prosegue con un tocco o un tasto dopo 1,5 s, o da solo dopo 9 s), `bossRage`, `bossWeather` (fulmini durante lo scontro) e `finale` (rallentatore, colonna di luce, raggi, anelli, germogli che si allargano). Per la coerenza fisica i fulmini (`lightning`, `skyOpen`) cadono solo a cielo aperto: mai sotto un tetto, in mare o nello spazio. Nelle grotte buie c'è una luce attorno al boss, larga quanto lui.
- **Testi** (`src/i18n.ts`, IT ed EN): `boss_<kind>`, `bossSub_<kind>` e `bossDesc_<kind>` (dal 2026-12-11, build 21) per tutti e 13, più `greatShell`, `greatCourt`, `greatOpen`, `greatRage`, `greatPull`.
- **Limiti noti**: i nuovi boss **non danno ancora un dono** o una ricompensa propria (`GIFTS` copre solo i boss precedenti); la trasformazione del boss guarito non viene ridisegnata se si torna nel luogo; i 4 boss vecchi hanno ricevuto solo effetti d'ingresso, furia e finale, non nuovi attacchi; la difficoltà non è stata bilanciata giocando a mano.
- **Provato** (browser, server di sviluppo, 2026-12-11): tutti e nove compaiono, si svegliano, mostrano il banner, eseguono tutti gli attacchi, guariscono, riaprono l'uscita e salvano il flag, senza errori in console; provata anche la disposizione da telefono a tocco per la savana. **Non provato**: uno scontro giocato a mano da capo a fondo (i test tenevano la vita piena e chiudevano lo scontro con un colpo forzato), il bilanciamento, i dispositivi reali (iPhone e iPad risultavano non disponibili), l'inglese riletto da una persona.

### Lampioni di ripartenza (2026-12-11, build 14)

Richiesta del proprietario: "i lampioni spesso appaiono super ravvicinati; non hanno senso se i livelli sono brevi; servono se occorre molto per rifare il livello e magari alla massima difficoltà non ci sono proprio". I lampioni sono i punti di ripartenza (carattere `C` nelle mappe, classe `Checkpoint` in `src/scenes/Level.ts`). I dati dei livelli (anche quelli di `stretch`) non cambiano: il diradamento avviene in `Level.ts` durante la lettura della mappa. Resta un lampione solo se dista almeno `cpGap` colonne dall'inizio o dal lampione precedente tenuto; `cpGap = [45, 90, Infinity][difficulty()]`: Facile 45 colonne, Normale 90, Difficile nessun lampione (si riparte dall'ingresso del luogo). Lampioni nella stessa colonna (su piani diversi) restano insieme. Ogni boss di terra ha un lampione al bordo del suo terreno: `placeGreat` (`src/levels/greats.ts`) scrive una `C` sei colonne prima del boss (non per i boss di mare); resta sempre a Facile e Normale e i lampioni nelle 50 colonne che lo precedono vengono tolti. `Checkpoint` ha un campo `id`, posto tra tutti i lampioni disegnati (tenuti o no): il salvataggio (`world().cp[luogo]` e il flag `c<id>`) usa questo id, che quindi non cambia con la difficoltà. Un salvataggio vecchio può puntare a un lampione ora tolto: si riparte dall'ingresso. Risultato a Normale: 2-3 lampioni per luogo (fiume colonne 156 e 345, palude 168 e 317, artico 134 e 283); a Facile 3-5; a Difficile zero. Provato nel browser: conteggi a Facile/Normale/Difficile in più luoghi, accensione di un lampione e punto di ripartenza salvato con l'id giusto, nessun errore in console; `tsc` e build passano. **Non provati**: una sconfitta reale con ripartenza dal lampione giocata a mano, i dispositivi reali.

### Animali che seguono tra i luoghi (2026-12-11, build 13)

Richiesta del proprietario: gli animali non devono continuare a seguirci da un luogo all'altro se l'habitat non è il loro. In `src/forms.ts` la mappa `HABITAT` e la funzione `visitors(theme, local)` decidono chi ti segue: gli animali già uniti a te vengono solo nei luoghi che sono il loro habitat (al massimo 3, preferendo abilità diverse). In `Level.ts` sono alleati con `guest = true`; `get crew()` (alleati non ospiti) vale per cancelli, idee e statistiche di fine luogo, e la HUD mostra `crew`. La ruota delle forme (`formChoices()`) offre solo "Solo tu" più gli animali presenti in quel momento. Provati i visitatori in fiume, foresta, savana, mare e grotta (ospiti corretti). **Non provato** sui dispositivi.

**Correzione dell'unione (build 13)**: la ruota delle forme si apre sulla scelta che farebbe un tocco breve (prima un tocco un po' lento la apriva su "Solo tu" e non cambiava nulla), e la mira della ruota segue solo il dito che sta sul pulsante.

## 5. Livelli del prototipo

Il prototipo contiene **14 luoghi** (ids 0–13 in `LEVELS`), dal fiume allo spazio, più le fogne sotto la città. Ogni luogo è
ambientato in un **habitat diverso**. Sono di due tipi:

- **Zone del mondo solo**: da 2026-12-11 sono **tutti i 14 luoghi**; ricordano ciò che hai fatto. Le prime quattro (ids 0, 1, 11, 12) sono collegate da passaggi nella mappa; gli altri da `WAYS_ON` (vedi *Il mondo solo*).
- Le mappe dei livelli 2–10 restano quelle classiche, ma si percorrono come zone. Il livello 10 (`last: true`) porta all'alba.

Il sottotitolo del cartello a inizio livello è solo "Livello N". La tabella usa la numerazione "umana" (id + 1) per i primi 11;
le due zone nuove vengono dopo.

| # | Habitat | Titolo | Problema | Animali da liberare (con) | Nemici | Poteri del luogo |
|---|---|---|---|---|---|---|
| 1 | Foresta tropicale (fiume) | Il fiume nero | Petrolio nel fiume | tartaruga, airone (Pioggia) | Melmoso | Pioggia |
| 2 | Foresta pluviale | La foresta delle ruspe | Deforestazione | orango, pappagallo (Germoglio) | Ruspa, boss Gran Ruspa | Germoglio, Liana |
| 3 | Palude | La palude prosciugata | Acqua drenata dalle pompe | fenicottero, castoro (pompe purificate) | Pompa, Melmoso | Ninfea, Sciame (pozione) |
| 4 | Città costiera | La città di fumo | Smog e traffico; boss Re Catrame | api, rondone (Brezza) | Fumarola, Melmoso | Germoglio, Brezza |
| 5 | Savana secca | La terra assetata | Siccità | fennec, giraffa (Radice) | Caldana | Pioggia, Radice |
| 6 | Artico | I ghiacci che piangono | Il ghiaccio si scioglie | orso polare, volpe artica (Brina) | Caldana | Brina |
| 7 | Isola con case su palafitte | Il villaggio delle maree | Tempeste e maree più alte | granchio, tartaruga (Mangrovia) | Vortice di fumo, boss Occhio della Tempesta | Mangrovia |
| 8 | Oceano aperto | Il mare di plastica | Plastica e reti fantasma | tartaruga, foca (Corrente) | Sacchetto | Corrente |
| 9 | Barriera corallina e abissi | La barriera senza colori | Coralli sbiancati | pesce pagliaccio (Lanterna), manta (Corrente) | Caldana | Lanterna, Corrente |
| 10 | Città abbandonata | La città del silenzio | La natura si è ripresa tutto | 4 guide: lupo, cavallo, cervo, cicogna | Nebbia grigia | nessuno: ti guidano gli animali |
| 11 | Orbita | Il cielo affollato | Satelliti e rottami | i compagni del viaggio | Rottame, boss Nube di Rottami | Insieme |
| 12 (id 11) | Montagna | La montagna che si scalda | Neve e ghiaccio si sciolgono troppo in fretta: a valle mancherà l’acqua | marmotta, stambecco (Brace) | Melmosi, Caldane | Brezza (aquila) |
| 13 (id 12) | Grotta | La grotta sotto le radici | Il buio sotto terra, con una porta di pietra | nessuno (la salamandra insegna) | Melmosi, Fumarola | Brace (salamandra) |
| 14 (id 13) | Fogne | Le fogne della città | Quello che finisce nello scarico arriva al mare | nessuno | pozze d'olio, smog, sacchetti | nessuno (Lumi spiega) |

Le righe 1 e 2 (Il fiume nero, La foresta delle ruspe) sono oggi zone del mondo solo, ingrandite (prima dell'allungamento: fiume 300×44, foresta 300×50, montagna 260×68, grotta 240×54; dopo `stretch`, larghezze fiume 420, foresta 420, montagna 380, grotta 360). Anche i livelli classici sono allungati, da circa 150–176 a 238–264 caselle di larghezza. I numeri di colonna nei commenti di `zones.ts` e `data.ts` sono quelli PRIMA dell'allungamento.
Melmosi più veloci e saltatori e Ruspe più veloci valgono ora in tutti i livelli (vedi *Nemici*). Ruspe in scala: la Ruspa è disegnata ×2 (64×48 px), la Gran Ruspa ×1,5 (96×72).

Dettagli per livello:

- **L2** la Ruspa abbatte i giganti della foresta; la Liana si impara dal bradipo, il Germoglio da Lumi. La Gran Ruspa va attirata
  nella buca di fango.
- **L3** le paludi profonde (`bog`) non si guadano e riportano a riva; si attraversano con le ninfee. Le pompe purificate
  liberano fenicottero e castoro; la pozione del ronzio chiama lo Sciame.
- **L5** la pioggia è rara (costa il doppio) e va usata dove la terra può trattenerla; le Caldane stanno sulle zone roventi;
  tre alleati accendono il pozzo.
- **L6** mare freddo: serve la pozione del calore. Il ghiaccio sottile (`x`) si spezza al passaggio e si ricongela.
- **L7** dopo un dialogo con Lumi la marea sale (`tide`) e dal mare a destra arrivano onde che spingono a sinistra, senza ferire;
  le case su palafitte sono scenografia (`props`); la tempesta finita, le onde svaniscono. L'Occhio della Tempesta è
  vulnerabile solo quando è aperto e diventa un arcobaleno.
- **L8** vedi §2, *Il nuoto*.
- **L9** il fondale (`dark`) è buio e lo illuminano solo la Lanterna, la tua luce e gli animali; la pozione del respiro nasce
  da un indovinello.
- **L14** (id 13, `sewer`, build 19, `l14Title`/`l14Tip`): fogne sotto la città di fumo; tema nuovo (indice 16, key/kind `sewer` in `src/gfx/sprites.ts`: mattoni umidi, stesso sfondo della grotta), `roof: true`, `fixed` su tutta la lunghezza (non viene allungato), nessun Grande. Percorso: sala d'ingresso, tunnel alto con pozze d'olio e smog, pozzo con due mensole, tunnel basso con un sacchetto, sala allagata (`sea: [101, 128, 14]`) con sacchetti alla deriva e, sul fondo, il tubo di scarico. Tre dialoghi di Lumi (`sw_lumi0`..`sw_lumi2`): ciò che finisce nello scarico arriva al mare e agli animali marini. Passaggi, validi nei due sensi: città di fumo (id 3), bocca di scarico sotto il ponticello del canale (cella `1`, si apre sotto le assi mancanti; pozza sinistra accorciata a 49-50 e colonna 51 come gradino per risalire) ↔ fogne passaggio `1`; fogne passaggio `2` (fondo della sala allagata) ↔ mare di plastica (id 7) passaggio `1`, sul fondale delle secche (colonna 22). **Scelta nota, da tenere d'occhio**: è una seconda via verso il mare che salta il villaggio delle maree (dove si impara la Mangrovia). Sulla mappa del mondo (`src/scenes/Map.ts`) c'è la casella 13 (icona 💧) sotto la città, collegata a città e mare.
- **L10** quattro animali ti guidano lungo un sentiero e si uniscono; la porta ne chiede 4. Non ci sono boss (la numerazione è quella dei primi prototipi: nel gioco attuale ogni luogo ha un boss, vedi *I Grandi*).
- **L11** in orbita (`space`) si salta più in alto e si cade piano; tra le rocce il vuoto non ha aria: serve la pozione delle
  stelle, che qui non svanisce finché si resta in orbita (altrimenti nella roccia di mezzo, dove i due vuoti sono troppo
  lunghi per un solo respiro, ci si bloccava), oppure l'Insieme. I compagni del viaggio (`company`) sono con te dall'inizio.

**Il fiume nero (livello 1)** è stato ridisegnato come esempio di level design più ricco: si parte da un argine
alto e si scende alla riva, si attraversa una galleria sotto le radici (con un sentiero sul tetto pieno di sfere),
si salta il torrente su un sasso, si sale accanto a una cascata fino a un altopiano, si scende alla diga di melma
e, per chi guarda in alto, c'è la salita nella volta degli alberi.

Revisione del 2026-12-10 (riscontro dal telefono): l'**airone** sta ora sulla roccia alta (cella `A` a colonna 173, riga -1), fuori dalla strada principale. Oltre la diga c'è una **gola** larga 14 caselle (colonne 248-261) che attraversano solo le ali, poi uno **stagno profondo** (`sea: [267, 283, 14]`) con luci sul fondo e una cavità sotto la riva lontana, per la forma della tartaruga; tra i due una lanterna. Nel fiume quindi le **ali sono essenziali** e si trovano fuori strada, mentre **scavare** (tana della talpa) e **nuotare** sono extra. Le colonne sono quelle prima dell'allungamento. Gli altri luoghi hanno prove generate da `stretch` (vedi *Allungamento dei luoghi*).

Al termine di ogni livello una scheda mostra **amici coinvolti**, **colore ritrovato** e un consiglio
**"Senza magia"** concreto.

### Il mondo solo

Le quattro zone si collegano con **passaggi** a piedi (celle `1`–`9` nella mappa; `doors` in `LevelDef`: `{ to, at }` porta al passaggio `at` del livello `to`).

| Da | A | Dove |
|---|---|---|
| Fiume nero (id 0, il centro) | Foresta (id 1) | a ovest del fiume ↔ a est della foresta |
| Foresta (id 1), alla quota della volta degli alberi | Montagna (id 11) | passo di montagna a ovest della foresta ↔ est della montagna |
| Fiume nero, alcova dietro la cascata (si arriva con Germoglio o Liana) | Grotta (id 12), sala alta | ↔ |
| Grotta, porta di pietra | Montagna, alto pascolo | ↔ |

- **Verticalità che porta da qualche parte**: la foresta ha una strada nella volta degli alberi fino al passo; la montagna si sale
  (ghiaione, parete di liane, guglia dell'aquila, cresta ventosa, scalini della cima, gola di ghiaccio, pascolo in quota); la grotta si scende
  (pozzi percorribili in entrambi i versi, lago con pietre) e si prosegue in quota.
- **Zone ricordate**: lo stato di ogni zona (`world().flags`, chiavi come `"0:e3"`) conserva nemici purificati, pozze pulite, persone convinte,
  animali liberati, cancelli aperti, bracieri accesi, ghiaccio sciolto, lezioni e dialoghi di Lumi, e `"<id>:done"` per la zona finita.
  Al ritorno la zona è come l'hai lasciata. Il checkpoint di ogni zona è in `world().cp`.
  **Ricomincia livello** (pausa; `LevelScene.restartLevel`, con secondo tocco di conferma `restartSure`): azzera i flag `<id>:*`, l'ultima lanterna (`cp`) e la percentuale salvata (`pct`) di quel luogo e riparte dall'inizio; magie, forme, oggetti ed esperienza restano. Prima i luoghi del mondo unico mantenevano tutto e si riappariva all'ultima lanterna (2026-12-10).
  Le zone non sono casuali: usano un seme fisso (`world().seed`), a differenza dei livelli classici (vedi *Variabilità*).
- **Percorsi a catena** (`WAYS_ON` in `src/levels/data.ts`, 2026-12-11): fiume→palude→città→isola→mare→barriera→ghiacci e montagna→savana→città del silenzio→cielo. `LevelDef.next` dice dove porta l'uscita (`E`); il luogo successivo ha all'inizio un passaggio `9` che torna all'uscita del precedente. Un luogo già finito lascia passare dall'uscita senza la scheda finale. Le aperture sulla mappa seguono questi collegamenti (i vecchi salvataggi tengono ciò che `save.unlocked` aveva aperto).
- **Oggetti** (`items` in `LevelDef`, cella `j`): per ora la **pietra focaia**, nel punto più profondo della grotta; serve alla Brace.

### Il Grimorio

Pulsante 📖 **Grimorio** sulla mappa (accanto a Piume): elenca le magie imparate, gli oggetti trovati, le combinazioni (indovinello finché non sono scoperte). Non ha più la sezione Animali (2026-12-11, dal proprietario: il "Pokédex" è separato).

### Il Bestiario

`showBestiary(scene, onClose)` in `src/scenes/bestiary.ts` (2026-12-11, richiesta del proprietario). Si apre dal pulsante **Bestiario** della mappa (accanto al Grimorio, `Map.ts`) e dal menu di pausa (`UI.ts`). Elenca ogni animale del viaggio, 29 oggi, ricavati da `animals` e `teachers` di `LEVELS` (quelli da liberare e i Custodi), in ordine di luogo, in una griglia numerata. È **incontrato** se la specie è in `world().forms` o `world().asks`; un Custode se la sua magia è nota. Gli altri sono sagome scure con "???". La scheda di quello scelto mostra immagine grande, nome, luogo, se può unirsi a te o aspetta il cibo (n su 3), per i Custodi la magia insegnata, l'abilità da unito (`way_*`, `use_*`) e il cibo preferito (`foodOf`) con la sua icona; in cima "Incontrati n su m". Chiavi i18n `bestiary`, `best*`; `animals` e `formWaits` non servono più.

**Tre capitoli (build 21, 2026-12-11)**: pulsanti in alto *Animali* (come sopra), *Grandi* e *Luoghi*. *Grandi*: griglia dei 13, sagoma scura finché non lo incontri; la scheda ha immagine, nome, luogo, stato (guarito / ancora sveglio), la frase del Grande e "Che cos'è davvero". *Luoghi*: griglia dei 14 con una veduta (cielo e sfondi del tema); la scheda ha nome, colore tornato in %, chi ci vive (??? per gli animali non incontrati), il Grande del posto e "Cosa puoi fare tu" (il consiglio del livello). Nel mondo salvato i flag `great:<kind>` (incontrato) e `greatok:<kind>` (guarito) stanno in `world().flags`: i Grandi incontrati o guariti prima della build 21 non risultano finché non li si rivede. Chiavi i18n nuove: `greatWakes`, `tapToGo`, `bookAnimals`, `bookGreats`, `bookPlaces`, `bookGreatUnknown`, `bookPlaceUnknown`, `bookHealed`, `bookAwake`, `bookSaved`, `bookLivesHere`, `bookGreatHere`, `bookWhatToDo`, `bookWhatItIs`. Provato nel browser: pagine Grandi e Luoghi, nessun errore. Provato nel browser desktop in formato telefono (dalla pausa, cambio di animale, mappa col pulsante, nessun errore in console). **Non provati**: apertura dalla mappa con un tocco, inglese, dispositivi.

### Schermi piccoli (telefono)

`PHONE` in `src/ui.ts` è vero su uno schermo touch con lato corto sotto i 600 px CSS, oppure con `?phone` all'indirizzo (per provare sul desktop, di solito con `?touch&res=2`). `scrollBody(scene, owner, body, top, height, contentH)` crea un corpo mascherato che scorre col trascinamento del dito o con la rotella, con una ▼ lampeggiante finché sotto c'è altro. Usi: `closeable` in `Map.ts` (Grimorio e parole delle piume) non rimpicciolisce più la pagina; sul telefono la disegna ×1,3 in un pannello quasi largo come lo schermo, ciò che non entra scorre e il tasto Indietro resta fisso in basso; sottotitolo e nomi dei luoghi della mappa sono un po' più grandi. In `UI.ts` l'aiuto Comandi mostra solo la colonna Touch con testo più grande. Provato nel browser desktop con `?res=2&touch&phone` (Grimorio con rotella, mappa, aiuto Comandi, HUD; nessun errore in console). **Non provati**: scorrimento col dito, telefono o tablet reali. **Non rivisti** per il telefono: finestra dei dialoghi, carta di fine livello, carte di cucina/ricette, titolo e creazione del personaggio.

### La mappa del mondo

Un solo mondo (`src/scenes/Map.ts`, tabella `PLACES`) che segue la geografia del fiume, con collegamenti (`LINKS`) tra i luoghi: in alto la città
del silenzio e l'orbita, a monte (ovest) savana, montagna e foresta, al centro il fiume nero, a valle palude, villaggio, ghiacci e mare; la grotta
sta sotto la foresta. Ogni carta ha icona, numero, titolo, lucchetto se bloccata, stella se completata e segno della piuma. Una **zona** si apre
quando ci hai messo piede (il fiume è sempre aperto); i luoghi a catena (`WAYS_ON`) si aprono come l'uscita del precedente. Sotto ogni luogo c'è la percentuale salvata. Lumi segna l'ultimo luogo visitato.

## 6. Direzione artistica

- **Pixel art moderno**: risoluzione logica 480×270 (mondo) con zoom 2×; personaggi 24×32 px con
  contorno, ombre e luci su 3 toni. **Risoluzione adattiva**: il canvas è 960×540 × `RES` (da 1 a 4, ricavato dalla densità di pixel dello schermo in `src/ui.ts`; `?res=n` lo forza). Tutte le scene lavorano in unità 960×540 tramite lo zoom della camera (`fitCamera`; il livello usa `ZOOM * RES`), i testi sono disegnati a `RES`, e il canvas è scalato allo schermo in modo morbido, così ogni pixel di gioco ha la stessa dimensione. Le posizioni del tocco in `UI.ts` sono divise per `RES`. **Protezione dai blocchi** (2026-12-10): sull'iPhone la build 1.1 (2) non disegnava nulla e si ricaricava in ciclo (circa 1,1 s); la causa **non è confermata** (nessun dispositivo raggiungibile), il sospetto è la risoluzione adattiva. Con `RES` > 1, `src/ui.ts` ricorda i fallimenti in `localStorage` (`terra-res`: `{max, trying}`): `resTrying()` segna i momenti pesanti (avvio, inizio di ogni scena tranne UI), `resOk()` toglie il segno dopo 120 fotogrammi o a chiusura/nascondimento volontario; se all'avvio il segno c'è ancora, `RES` scende di uno e diventa il massimo del dispositivo (collegato in `src/main.ts`, che imposta anche `antialiasGL: false` e `powerPreference: 'high-performance'`). Il titolo mostra versione e altezza, es. "v1.1 (18) · 1620p". Provato solo nel browser desktop (avvio normale e fallimento simulato, `RES` da 4 a 3); non provato sull'iPhone.
- **Due mondi in un'immagine**: Il mondo è disegnato da una camera con filtro di desaturazione/oscuramento/contrasto ridotto
  legato al progresso (un luogo parte al 2% di colore: quasi del tutto grigio e slavato, e il colore torna con la guarigione); protagonista, magia, alleati e particelle sono disegnati da una seconda camera sempre a
  colori. L'effetto "il colore torna" costa una sola matrice colore.
- **Effetti luminosi**: aloni additivi (texture radiale + blend ADD), scie di particelle, esplosioni di scintille,
  crescite che spuntano dove un mostro è stato purificato (`sprout` in `Level.ts`, secondo il luogo, 2026-12-11: cristalli di ghiaccio e muschio pallido nei ghiacci (tema 9), funghi luminosi e cristalli nella grotta (15), corallo e alghe sott'acqua (temi 6 e 11 o ogni punto sotto la superficie del mare; sheet `growth`, 7 fotogrammi), una stellina nello spazio (13), fiori altrove; le trasformazioni per nemico di `transformFx` non cambiano; provato a occhio nel browser solo ghiaccio e grotta, non sott'acqua né nello spazio), leggero tremolio della camera, flash al completamento.
- **Palette**: mostri neri lucidi con occhi arancio incandescente; magia ciano/viola/oro; sfondi a parallasse
  su 3 piani generati dal codice.
- **Atmosfera** (`src/gfx/atmosphere.ts`), in stile metroidvania ma in pixel art: banchi di nebbia che scorrono
  dietro e davanti al terreno, raggi di luce obliqui che pulsano piano, sagome scure in primo piano che scorrono
  più veloci del mondo (liane, pali del molo, ringhiere, erba alta), vignettatura, meteo per habitat (foglie,
  petali, pioggia, carta, sabbia). Dove il cielo è aperto (palude, costa, artico) il primo piano non ha elementi appesi al bordo alto (2026-12-11: tolti salici, catena, ghiaccioli e barra, che sembravano appesi al nulla; provato a occhio solo la palude); giungla/valle, foresta pluviale, città vecchia e isola tengono chioma, arco e palma. Dalla build 18 nell'isola in primo piano (strato `near`) c'è una palma vicina (tronco inclinato che attraversa la vista, chioma che entra dall'alto) al posto delle fronde nere a scarabocchio; nello sfondo `bentPalm` (`src/gfx/sprites.ts`) ha un parametro `v` di variazione (curvatura, numero e lunghezza delle fronde, noci di cocco, tronco ad anelli più spesso alla base, foglioline pendenti, fronde piegate a sinistra dal vento) e ci sono sei palme diverse. Sul terreno crescono ciuffi, felci e sassi; sotto le sporgenze pendono radici e
  muschio. La **flora luminosa** (funghi, fiori, bulbi) è spenta nel mondo grigio e si accende e pulsa man mano
  che il colore torna; le **cascate** scorrono nere di petrolio e diventano limpide quando il livello guarisce.
  Le grotte hanno una parete di roccia scura sullo sfondo.
- **Tempesta dell'Ombra** (`updateStorm` in `Level.ts`): in ogni luogo all'aperto nuvole basse e scure, lampi con tuono e pioggia spinta dal vento (a sinistra). Dalla build 15 il lampo (`skyFlash`) e la saetta (`skyBolt`) stanno davanti alle nuvole (profondità -96.3/-96.2; prima erano dietro e non si vedevano mai): la saetta c'è sempre, ha alone azzurro e anima bianca, lampeggia due volte, esce sotto le nuvole ed è disegnata con `glowy()` per non essere ingrigita dal filtro del luogo; il tuono arriva 0,35-0,85 s dopo ed è più forte. Finché il luogo è grigio, ogni 9-18 secondi una **raffica** strappa polvere e foglie morte attraverso la vista verso sinistra, con il suo suono. L'intensità segue quanto il luogo è grigio e sparisce quando torna il colore. Non c'è nello spazio, nelle grotte e nei luoghi coperti; niente pioggia in deserto, savana, ghiacci, costa (ha la sua), mare e barriera.
- **Effetti di scena** (`updateScene(dt)` in `Level.ts`, chiamato dopo `updateStorm`; build 18, resi ostacoli nella 19): eventi ogni 13-25 secondi, solo all'aperto e finché il luogo è grigio (stessa misura `g` della tempesta); si fermano quando il luogo guarisce e si possono sempre evitare. Dalla build 19 non sono più solo visivi (richiesta dell'utente: "gli effetti devono talvolta rappresentare un ostacolo"). **Onda gigante** (dove c'è il mare in vista; texture `swell` generata al volo, cresta di schiuma da destra con il vento): travolge chi è in acqua o in basso sulla riva e lo spinge indietro verso sinistra (anche chi nuota, campo `sweepT`); da più in alto la si guarda passare. Messaggio `swellHit`. **Allagamento** in città (`coast`, `ruins`, `oldtown`): l'acqua sale un po' di più (46 px) e finché ci stai dentro la corrente ti trascina a sinistra e rallenta la corsa; un punto più alto è asciutto; poi defluisce (8 s). Messaggio `floodHit`. **Mulinello di polvere** (savana, deserto): attraversa la piana verso sinistra; se ti prende ti fa girare all'indietro e disperde 20 di magia; si salta. Messaggio `dustHit`. **Artico**: oltre alle gocce di ghiaccio che si scioglie, che cadono di continuo (più fitte quanto più il luogo è grigio), ogni tanto una scheggia si stacca davanti a te: gocce fitte avvisano per circa un secondo, poi cade e costa un cuore se ti colpisce. Messaggio `iceHit`. I testi (`swellHit`, `floodHit`, `dustHit`, `iceHit`) sono in `src/i18n.ts`, IT e EN. Onda, allagamento e polvere usano `glowy()`, perché il filtro grigio del luogo li rendeva invisibili. Provati nel browser: allagamento (trascina), mulinello (spinge e toglie magia), onda (trascina chi nuota), nessun errore; **non provati**: la scheggia di ghiaccio che colpisce (nel test non ha colpito), i dispositivi, il bilanciamento.
- **Tratto guarito** (`stretchHealed()`): quando muore l'ultima cosa scura di un tratto (40 colonne): anelli di luce, un'onda morbida, petali che salgono, un lampo e il messaggio `stretchHealed`.
- **Altri effetti**: Lumi lascia un filo di luce quando vola veloce; un anello al salto a mezz'aria.
- **Sostenibilità**: nessun asset bitmap esterno, tutto è generato all'avvio in pochi millisecondi. Funziona in
  WebGL (con effetti di colore) e ripiega su Canvas (senza filtro colore) sui dispositivi deboli.

### Audio, carica e inquadratura

- **Audio**: effetti e musica sono sintetizzati (`src/audio.ts`), senza file. Ogni ambiente ha il suo giro di note
  (arpeggio, basso, melodia rada); la pagina iniziale e la mappa hanno il loro. Su iPhone l'audio si sblocca al primo
  tocco concluso e suona anche con l'interruttore su silenzioso (`navigator.audioSession.type = 'playback'`).
  **Recupero dopo un'interruzione** (notifica, chiamata, assistente su iPhone/iPad): ogni 100 ms lo scheduler della
  musica controlla l'orologio dell'AudioContext; se il contesto non è in esecuzione o l'orologio è fermo mentre la
  pagina è visibile, annota da quando (`stuckSince`) e chiede di riprendere. Al ritorno (`visibilitychange`, `pageshow`,
  `focus`) l'audio viene richiesto di nuovo. Se resta bloccato per più di 1,5 s, il tocco o il tasto successivo chiama
  `rebuild()`: chiude il contesto vecchio, ne crea uno nuovo con un nuovo mixer e riavvia bordone e musica del luogo.
  Provato solo in simulazione sul browser desktop (contesto sospeso, `resume()` neutralizzato); non ancora provato su
  un iPhone/iPad reale con un'interruzione vera (2026-12-10).
- **Non provato** (2026-12-10): su iPhone se la protezione ferma il ciclo di riavvii; su dispositivi reali frame rate a `RES` 3 con il filtro colore, suono di pioggia e tuono, tocco dopo il cambio di risoluzione; in gioco l'inglese e la leggibilità durante la tempesta. Provato nel browser a `RES` 2 e 3: prologo, passaggio nel fiume, tempesta, tratto guarito, titolo, creazione, mappa, finale, i 13 luoghi senza errori in console.
- **Suoni del temporale**: `sfx.thunder(near)`, `sfx.gust()` e `sfx.rain(volume)` (un ciclo di rumore). Dalla build 15 il tuono aveva tre parti; **dalla build 21 è rifatto** (`thunder(near)`): da vicino è uno strappo (4-6 crepitii brevi e chiari), un botto grave e un lungo rotolio di rumore marrone che si gonfia e cala 3-4 volte; da lontano è solo il rotolio. Dura 3-6 s e vale anche per i fulmini dei boss. **Dalla build 23 il tuono è una registrazione vera** (`public/sfx/thunder.mp3`, 3 s, dell'utente; `loadThunder` in `src/audio.ts` la scarica e decodifica alla creazione del banco audio): `thunder(near)` la suona con volume, velocità e filtro passa-basso che dipendono dalla distanza (lontano = più piano, più grave, più sordo); la versione sintetica descritta sopra resta solo come riserva finché il file non è pronto. Pioggia, raffica e onde sono ancora sintetiche: da sostituire con registrazioni vere (l'utente indica elevenlabs.io). Non ascoltato da nessuno: da giudicare a orecchio.
- **Luci morbide** (build 21, 2026-12-11): `soften(scene, ...keys)` in `src/gfx/pixel.ts` mette il filtro LINEAR sulle texture di luce `glow`, `fog`, `ray`, `vignette` (`src/gfx/sprites.ts`, `src/gfx/atmosphere.ts`) e sulla texture del buio (`darkRT` in `src/scenes/Level.ts`), così non sono più ingrandite a pixel. Regola: la luce (aloni, nebbia, raggi, ombre) è sfumata; tutto ciò che è disegnato (persone, terreno, oggetti) resta a pixel netti. Vale in tutte le scene, anche prologo e titolo, perché la texture `glow` è condivisa. Non provato su telefono.
- **Lancio caricato**: tenendo premuto il tasto magia per 0,6 s e lasciando, *Scintilla* diventa la Grande Scintilla
  (danno 6 invece di 2, attraversa i mostri, costa il triplo) e *Pioggia* un temporale (più largo e più lungo, costa
  una volta e mezza). Lo *Sciame* si chiama tenendo premuto, ma solo quando è la magia scelta.
- **Touch**: un tocco su un'icona della barra sceglie subito la magia; la ruota resta sul tasto ⟳.
- **Inquadratura**: su touch il personaggio sta a metà altezza (non al 62%), la vista guarda più avanti e può scendere
  48 px sotto il livello, così il terreno resta sopra i pulsanti. In una caduta lunga la vista scende per mostrare
  dove si atterra. Le buche sfumano nel buio.

### Effetti e cielo

- **Cielo vivo**: alone che respira su sole e luna, nuvole pixel su due piani che scorrono.
- **Terreno**: si scurisce con la profondità; cristalli luminosi nella roccia profonda; isole volanti in ogni livello.
- **Magie**: anello d'urto, colonna di luce e scintille a raggiera quando lanci; doppio anello quando qualcosa si trasforma.
- **Elementi inquinati**: fumo scuro e bagliore di brace sui mostri, fumi sulle pozze di petrolio e sulle barriere chiuse.
- **Pagina iniziale** (`Title.ts`): cielo notturno con stelle e piume di luce che scendono; la Terra con alone, il protagonista e Lumi. La metà destra è il mondo ancora inquinato e sfuma nel buio da circa metà schermo (x≈380 px): `gloom(key, color, max, down)` genera una texture-velo scura che cresce dolcemente verso il bordo destro, una dietro la Terra (`gloom_sky`, tutta l'altezza) e una sopra colline ed erba (`gloom_land`, da y≈250 in giù), quindi non c'è più un bordo netto tra le due metà. Nel cielo di destra: nuvole di smog che scorrono, un bagliore rosso opaco all'orizzonte che pulsa e tre paia di occhi rossi che si aprono e si chiudono nel buio. Mostri a destra: tre Melmosi, un'Ombra e una Ruspa a terra; due Fumarole, una Tarma e un Sacchetto in aria. Ci sono i tre Custodi: il Cervo di muschio sulla collina a sinistra, la Balena che attraversa lentamente il cielo, il Gufo che guarda tra le stelle. Niente isole volanti. Titolo "Terra Incantata" / "Enchanted Earth", sottotitolo "Una notte per salvare il mondo" / "One night to save the world" (`title`, `subtitle` in `src/i18n.ts`); `document.title` segue la lingua.
- **Schermate d'apertura** (2026-12-10, `src/scenes/Splash.ts`, avviata da `Boot` prima di `Title`): due cartelle che sfumano in entrata e in uscita, circa 3,6 s ciascuna; un tocco o un tasto qualsiasi passa oltre. (1) Lumi che vola, "Ideato e sviluppato da" / "Created and developed by", il nome dell'autore e una riga di nota; (2) due righe che danno il tono ("Il mondo sta perdendo i suoi colori." / "Stanotte qualcuno viene a cercarti."). Testi in `src/i18n.ts`: `splashBy`, `splashNote`, `splash1`, `splash2` (IT ed EN). Il nome è la costante `AUTHOR` in `Splash.ts` ed è **provvisorio**: il proprietario non ha ancora confermato come deve comparire. Provato solo nel browser desktop (le due cartelle compaiono e poi viene il titolo); non provato sui dispositivi.
- **Sfondo dei menu**: `nightWorld(scene, dim)` in `src/ui.ts` (cielo notturno, stelle, colline) per mappa e creazione del personaggio, al posto della vecchia skyline di città.

## 7. Architettura tecnica

- **Phaser 3 + TypeScript + Vite**. Un solo codice per web, mobile (Capacitor: iOS/Android) e desktop
  (Electron o Tauri).
- Font: VT323 per tutti i testi, titolo compreso (`TITLE_FONT` = `FONT`; Pixelify Sans, provato il 2026-12-10, è stato tolto nella build 23 perché l'utente preferiva il carattere di prima); le dimensioni sono scalate ×1,3 in `txt()` (`src/ui.ts`). Nei dialoghi non c'è più il suono di battitura.
- `src/gfx/` genera tutte le texture (personaggi, nemici, tile, sfondi, effetti). `home.ts` ha la stanza del prologo e del finale (sostituisce `makeRoom` di `sprites.ts`); `prologue.ts` ha ora la radura e i Custodi usati da pagina iniziale e finale.
- `src/levels/data.ts` descrive i livelli in ASCII + configurazione (dialoghi, barriere, consigli, passaggi). Le mappe delle quattro zone sono in `src/levels/zones.ts`, costruite con l'helper `Grid` di `src/levels/grid.ts` (`Grid(larghezza, righeCielo, riempimento)`, `fill`, `stairs`, `at`…); i livelli classici restano mappe ASCII in `data.ts`.
- **Allungamento dei luoghi** (`stretch(def, tagli, lunghezza)` in `src/levels/stretch.ts`): `data.ts` tiene l'elenco scritto a mano in `PLACES` e `LEVELS = PLACES.map(l => stretch(l, l.doors ? 5 : 4, l.doors ? 24 : 22))`; poiché ora tutti i luoghi hanno `doors`, ogni luogo riceve 5 tratti da 24 colonne (i livelli classici arrivano a circa 270–296 colonne). Avviene al caricamento del modulo, con un seme fisso per id del livello: il risultato è sempre lo stesso. Dove il terreno corre piano (due colonne identiche di sola roccia/aria) taglia e inserisce colonne che continuano lo stesso terreno a ogni altezza; su ogni piano percorribile mette tre cose da superare (roccia alta 2–3 con una luce sopra, fossa larga 3 e profonda 2–3 a volte con un Melmoso, pozza larga 4 — 3 dove c'è vento —, oppure un Melmoso), a volte un nemico volante del tipo già presente e una lanterna-checkpoint ogni due tratti (dalla build 14 poi diradata in gioco, vedi *Lampioni di ripartenza*). Ogni ostacolo si supera in entrambi i sensi con un salto semplice. Non taglia: entro 7 colonne da partenza, uscita, passaggio, porta, maestro o conca; entro 40 da un boss; dentro tratti di palude, calore o spazio; dove il taglio staccherebbe due sporgenze (vuoto tra piattaforme, pozzo, cavità). Tutto ciò che un `LevelDef` indica per colonna (piuma, sussurro, props, cascate, mare, spazio, palude, buio, calore, vento, grotte) viene spostato o allargato. Aggiunge anche Melmoni, Fumoni, rovi e gocce (una grande ogni due tratti, gocce sotto i soffitti bassi). Gli indici di nemici e lanterne cambiano, per questo `world.v` è 4.
  **Prove** (2026-12-11): oltre ai tagli, `stretch` inserisce "prove" di 22 colonne, per dare un uso alle forme animali in ogni luogo (alcune essenziali, altre extra per i segreti). Saltate per il fiume (id 0, fatto a mano) e per il luogo nello spazio. Una prova **essenziale** per luogo, se possibile: dopo il primo animale incontrato (nel verso di viaggio, da P verso E) la cui forma è volare/scavare/balzare/arrampicare, la strada si chiude per chi non ha quella forma: una gola larga 14 per tutte le righe (volare), un muro di roccia fino in cima con un cunicolo di terra morbida a ogni livello percorribile (scavare), una parete alta 5 (balzare) o 8 (arrampicare); una lanterna per lato (nei dati; in gioco diradata, vedi *Lampioni di ripartenza*). Fino a due prove **extra**: una tana sotto una lastra con luci (scavare), un pilastro alto 5 o 8 con luci in cima (balzare, arrampicare), una piccola piattaforma a 8 di altezza con luci (volare). Mai dentro il mare. Gli intervalli delle prove essenziali vanno nel campo `trials` del `LevelDef`: `spawnFood` non mette cibo oltre una prova e Lumi dà un suggerimento (`trialHint`) quando una persona ci sta dentro. Risultato (colonne prima dell'allungamento): foresta, essenziale arrampicare + extra volare e balzare; palude (id 2) volare + extra scavare, arrampicare; id 3 volare + extra arrampicare, scavare; id 4 scavare + extra balzare, volare; id 5 extra balzare; id 6 extra volare; id 9 extra balzare, volare; montagna (11) extra balzare, arrampicare; nessuna negli id 7, 8 (mare), 10 (spazio), 12 (grotta). I salvataggi fatti prima possono mostrare lanterne e terra morbida un po' spostate. Dalla build 13 (2026-12-11) le rocce facoltative delle prove di salto e arrampicata restano sospese (non toccano terra), così la strada non è mai bloccata.
- `src/growth.ts` (livello, cuori, doni dei boss) e `src/forms.ts` (forme animali e modi di muoversi).
- `src/spells.ts` ha le magie (`SPELLS`, `SPELL_ORDER`, solo l'ordine iniziale della barra: quello vero è `spellOrder()` in `src/state.ts`) e le combinazioni (`COMBOS`).
- `src/i18n.ts` contiene i testi IT/EN sempre in forma neutra (schwa in italiano).
- `src/state.ts` salva personaggio, lingua e progressi in `localStorage` (chiave `stpwm-save-v1`), compreso il **mondo** (`save.world`, letto con `world()`): `spells` (magie imparate, per sempre), `items` (oggetti), `seen` (luoghi in cui sei stato/a), `flags` (cosa è guarito, aperto, incontrato, per zona), `combos` (combinazioni scoperte), `cp` (ultimo checkpoint per zona), `seed` (fisso) e `at` (ultimo luogo visitato), `xp` (luce raccolta, per il livello), `gifts` (doni dei boss), `forms` (specie liberate, per le forme), `asks` (cibo portato a ogni animale che lo ha chiesto), `pct` (percentuale salvata per luogo, il massimo raggiunto) e `v` (versione della disposizione dei nemici e dei tratti, oggi 4). Un nuovo salvataggio parte vuoto (`resetProgress` lo azzera).
- Scene: `Boot → Splash → Title → CharacterCreate → Story(intro) → Level 0 (+UI) → Map → Level (+UI) → … → Dawn → Story(ending)`.

### Legenda dei livelli ASCII

I livelli sono una `Grid(larghezza, righeCielo)`: le righe con numero negativo stanno sopra la fascia abituale, per le zone alte. Tile particolari: 7 pagina, 8 foglia-gradino, 9 cassa, 10 filo (oggi senza celle che li usino).

| Carattere | Significato |
|---|---|
| `#` | terreno solido | 
| `=` | piattaforma attraversabile dal basso |
| `P` | partenza |
| `m` `f` `t` `o` `B` | Melmoso, Fumarola, Foglio muto, Ombra, Re Catrame (`t` e `o` oggi non usati) |
| `N` | persona indifferente (dialoghi in ordine dalla configurazione) |
| `G` | barriera (requisiti dalla configurazione) |
| `_` | pezzo di ponte che compare quando la barriera si apre |
| `~` | pozza di petrolio |
| `h` | pagina nascosta (Lanterna) · `c` cannone · `w` filo spinato |
| `H` | cassa ammassata · `+` posto che ne ha bisogno (buco, gradino, asse) |
| `*` | sfera di luce (energia) · `k` libro |
| `i` | scoperta (pezzi sparsi; requisiti da `ideas` nella configurazione) |
| `C` | checkpoint · `L` messaggio di Lumi · `M` la magia si spegne · `E` uscita |
| `F` | piuma di luce · `W` sussurro dell'Ombra |
| `T` | animale che insegna un incantesimo (`teachers`) · `A` animale intrappolato nel petrolio (`animals`); dalla build 22 gli animali in difficoltà (`addStuck`, `updateStuck` in `Level.ts`) hanno alone che pulsa, segnale rimbalzante `helpmark` (disegnato con `glowy()`) e, la prima volta che ci si avvicina a 80 px, un avviso (`stuckSee`, `stuck_<by>`) con la magia necessaria; segnale e alone spariscono a liberazione avvenuta; l'animale sporco (`by` 'rain') è 0xb09ad0 |
| `I` | ingrediente di pozione (`ingredients`) · `Q` vasca di pietra dove si prepara la pozione (`potion`) |
| `s` | Sacchetto (busta di plastica alla deriva) · `D` rifiuti di plastica ammassati a muro (li sposta solo la Corrente) |
| `R` `U` | Ruspa · Gran Ruspa (boss) |
| `p` `q` `v` | Pompa · Caldana · Vortice di fumo |
| `O` `Z` | Occhio della Tempesta (boss) · Nube di Rottami (boss) |
| `r` `n` | Rottame · nebbia grigia |
| `Y` | grande albero della foresta (la chioma è una piattaforma; la Ruspa lo abbatte) |
| `u` | fango (rallenta; la Gran Ruspa vi affonda) · `x` ghiaccio sottile (si spezza e si ricongela) |
| `V` | animale guida (`guides`) |
| `a` | alveare selvatico (sprite `hive`): rende disponibile lo Sciame nei dintorni |
| `1`–`9` | passaggio verso un'altra zona (`doors`; la cifra è la chiave) |
| `J` `K` | Melmone · Fumone (grandi) |
| `y` `X` | Goccia (petrolio dal soffitto) · Rovi secchi |
| `d` | terra morbida: la attraversa chi ha la forma che scava |
| `9` | (vedi `1`–`9`) anche passaggio a ritroso del luogo precedente, aggiunto da `WAYS_ON` |
| `j` | oggetto da trovare (`items`, ora la pietra focaia) · `b` braciere di pietra (si accende con la Brace) · `z` ghiaccio antico (la Brace lo scioglie) |

`Grid.island(a, b, riga)` disegna un'isola volante. Il salto supera 3 caselle in altezza.

Nella configurazione di un livello, oltre a `heat` e `wind`, si possono indicare `sea` (mare), `cold`, `waves`, `tide`, `space`, `burn`, `bog` (paludi profonde), `dark` (fondale buio), `dry` (pioggia rara), `company`, `props` (immagini di scena), `guides`, `animals` (con `FreeBy`), `teachers`, `potion`, e anche `doors`, `unlocks`, `last`, `items`, `roof` (nessun cielo: Pioggia e Brezza non funzionano, le piante vogliono una luce), `treeline` (riga sopra cui non crescono alberi), `wind` (ora con una terza voce facoltativa: la riga più bassa che il vento raggiunge), e anche `falls` (cascate:
`[colonna, riga in alto, riga in basso]`) e `caves` (grotte: `[prima colonna, ultima colonna, riga in alto, riga in basso]`), `fixed` (intervalli di colonne `[da, a]` che l'allungamento di `stretch` non taglia mai; `stretch` li sposta con il resto; oggi nel fiume, 244-285), `trials` (intervalli `[da, a]` delle prove essenziali, riempito da `stretch`, non scritto a mano), e in `doors` il campo `seal` (percentuale di colore per aprire il passaggio, vedi *Passaggi che richiedono una magia*),
con le righe contate come nella `Grid`.

## 8. Prossimi passi

0n. **Build 1.1 (28), 2026-12-11** (richieste del proprietario: i consigli detti nei dialoghi si perdevano se saltati per sbaglio; gli uccelli in volo devono battere le ali): fatto, fumetti giallo-verdi che ripetono i consigli (Lumi e `say()` del livello; vedi README, build 28) e uccelli con 6 fotogrammi e animazione `-fly`. Provato: `tsc`, browser (fumetto nel fiume nero, fotogrammi degli 8 uccelli, animazioni). **Non provato**: pulsante 💬 su touch con un fumetto, animazione in movimento su dispositivo, i punti di Lumi degli altri luoghi.
0m. **Build 1.1 (26), 2026-12-11** (richiesta del proprietario: nuovo tipo di richiesta degli animali): fatto, cucciolo tenuto da un mostro, vedi *Forme animali* (*Cuccioli*). Provato: `tsc`, build, build iOS con installazione su iPhone e iPad; nel browser (fotogrammi a mano) nel fiume nero l'airone (indice 1) chiede il cucciolo, un melmoso a 48 px lo tiene con 4 PV, nessun cibo compare, il cucciolo segue il mostro, purificandolo il cucciolo torna e l'airone si unisce e insegna (flag a1, af1, `cubs` svuotato), e ricaricando il luogo con un cucciolo in attesa viene rimesso su un mostro. **Non provato**: aspetto a schermo (scena troppo buia), dispositivi reali giocati a mano, altri luoghi, due animali della stessa specie in attesa.
0l. **Build 1.1 (25), 2026-12-11** (richiesta del proprietario: tre pulsanti magia sul joystick e un gioco più difficile): fatto, vedi §Comandi (*Tre pulsanti magia sul joystick*), *Forme animali* (animali che aspettano il cibo, `af<i>`), *Forza e alleati* (alleati che non sparano), *Cuori* e *Più vita ai grandi*. Provato: `tsc`, build, build iOS Debug; nel browser (fotogrammi a mano) cuori iniziali, Chiazza a 36 PV, cuore nascosto del luogo 0, airone che aspetta e dopo 3 cibi segue e insegna, X / Y / B (V) e ruota + Y con salvataggio, A che parla invece di saltare, 600 fotogrammi di combattimento senza errori. **Non provato**: joystick vero, dispositivi reali oltre all'installazione, cuore nascosto negli altri 13 luoghi, bilanciamento, touch, un livello intero a mano. Il nuovo tipo di richiesta degli animali è stato fatto nella build 26 (0m).
0k. **Build 1.1 (24), 2026-12-11** (richiesta dell'utente: nascondere i comandi touch, joystick, vibrazione nei momenti giusti): fatto, vedi §Comandi (*Pulsanti touch e vibrazione*). Provato: `tsc`, build, browser desktop con `?touch` (auto, sì, no; menu di pausa; `hurt()` che vibra). **Non provato**: dispositivi reali, vibrazione del joystick, Gamepad API nella WebView Android.
0j. **Build 1.1 (23), 2026-12-11** (riscontro dell'utente: tuono finto, icona Android piccola in una forma bianca, font del titolo): fatto, vedi §Suoni del temporale e l'elenco dei font. Icona Android adattiva (`mipmap-anydpi-v26/ic_launcher.xml`, `ic_launcher_round.xml`, `ic_launcher_foreground.png` all'80% su tela 108 dp, sfondo #291969). Provato: `tsc`, build, file audio nel pacchetto. **Non provato**: browser, ascolto, icona sul telefono, titolo col vecchio font. **Ancora aperta**: suoni reali per pioggia, vento e onde (richiesta (1) della 0i, ora solo per questi).
0i. **Build 1.1 (22), 2026-12-11** (riscontro dell'utente: animali in difficoltà poco visibili, fogli di carta nell'intro): fatto, vedi la tabella dei caratteri di mappa (`A`) e §Prologo. Provato nel browser: segnale e avviso nel fiume nero, scomparsa a animale liberato, `tsc` e build. **Non provato**: il nuovo colore dell'animale sporco, gli altri tipi di animale in difficoltà, i dispositivi reali. **Richieste ancora aperte**: (1) suoni realistici (tuono e natura) con registrazioni vere; (2) due luoghi nuovi: la valle del carbone (villaggio pieno di fuliggine, centrale e miniera) e le miniere d'oro e pietre preziose (la guerra e i suoi danni ad ambiente e persone, mostrati dalle conseguenze, senza nessuno che muore).
0h. **Build 1.1 (21), 2026-12-11** (riscontro dell'utente: luci a pixel, tuono e musica poco convincenti, ingresso dei Grandi, libro più ricco): fatto, vedi §Musica, *I Grandi*, *Suoni del temporale*, Bestiario e *Luci morbide* (§5). Provato nel browser: scheda di presentazione di Re Catrame (si apre, mette in pausa, si chiude e il gioco riprende), pagine Grandi e Luoghi del libro, nessun errore, `tsc` e build. **Non provato**: tuono e musica all'ascolto, le luci morbide su telefono, la presentazione degli altri 12 Grandi, i dispositivi reali.
0g. **Build 1.1 (20), 2026-12-11** (richieste dell'utente: ordine e tasti delle magie scelti dal giocatore, animazioni più fluide): fatto, vedi §Magie e Comandi. Provato nel browser (scambio con due magie su touch emulato, menu Magie e tasti, barra a pagine su desktop e touch, foglio dei fotogrammi, `tsc` e build); **non fatto**: prova con un joystick vero (levetta destra, L3/R3), tasto 0, animazioni viste in movimento, dispositivi reali.
0f. **Build 1.1 (19), 2026-12-11** (richiesta: "gli effetti devono talvolta rappresentare un ostacolo"; fogne sotto la città di fumo che sbucano nel mare): effetti di scena come ostacoli evitabili e nuovo luogo "Le fogne della città" (vedi *Effetti di scena* e *L14*, §5). Provato nel browser: allagamento, mulinello, onda, caricamento delle fogne e i quattro passaggi nei due sensi, nessun errore, `tsc` e build passano. **Non provato**: la scheggia di ghiaccio che colpisce, la risalita dalla bocca di scarico, l'intero percorso delle fogne con i comandi veri, la casella 13 sulla mappa a schermo, i dispositivi reali, il bilanciamento. **Da tenere d'occhio**: la scorciatoia verso il mare che salta il villaggio delle maree.
0e. **Build 1.1 (18), 2026-12-11** (riscontro dal telefono, villaggio delle maree): palme diverse e palma in primo piano nell'isola, barriere di calore attraversabili al costo di un cuore, effetti di scena (vedi *Atmosfera*, *Effetti di scena*, *Pozioni*). Provato nel browser: palme, onda, allagamento, polvere, attraversamento dell'asfalto (un cuore perso entrando, nessun altro restando dentro), nessun errore, `tsc` e build passano. **Non provato**: gocce dell'artico a schermo, dispositivi reali, bilanciamento del costo in cuori. **Richieste fatte poi nella build 19**: livello sotterraneo (fogne) ed effetti di scena che cambiano il gioco (vedi 0f). **Ancora da fare**: caldo che scioglie piattaforme, altra varietà di esplorazione.
0c. **Build 1.1 (15), 2026-12-11** (dalla segnalazione sul telefono: "effetto strano nel cielo", tuono senza lampo visibile e poco chiaro): fulmine della tempesta portato davanti alle nuvole e reso ben visibile, tuono in tre parti, e nel cielo dell'isola (tema `island` in `src/gfx/sprites.ts`) la grande nuvola del temporale con bordi chiari attenuati e senza la "pioggia lontana" a puntini (cielo e strato lontano). Provato nel browser: saetta visibile in fiume, palude e isola, nessun errore, `tsc` e build passano. **Non provato**: il suono del tuono a orecchio, se il cielo dell'isola ora sul telefono sembra a posto, i dispositivi.
0d. **Build 1.1 (16) e (17), 2026-12-11** (dalla segnalazione: "i cuori sovrastano la stella e i punti"): in `UI.ts` i cuori occupano solo lo spazio a sinistra del testo dei punti; se una riga non basta vanno su due righe più piccole. Provato nel browser con 5, 8 e 12 cuori e fino a 12500 punti; **non provato** sui dispositivi. Nella 17 anche la riga in basso (compagni, mondo, livello) si rimpicciolisce se supera il riquadro (sui telefoni gli emoji sono più larghi): non provato su un telefono.
0b. **Build 1.1 (14), 2026-12-11** (lampioni diradati per difficoltà): **non fatto**: sconfitta reale con ripartenza dal lampione giocata a mano, prova su dispositivi, bilanciamento a Difficile senza lampioni con un bambino o una bambina. Vedi *Lampioni di ripartenza*.
0a. **Build 1.1 (13), 2026-12-11** (boss in ogni luogo, animali che seguono per habitat): **non fatto**: dono o ricompensa propria per i nove nuovi Grandi, ridisegno della trasformazione del boss guarito al ritorno nel luogo, nuovi attacchi per i 4 boss vecchi, bilanciamento giocato a mano, prova di uno scontro intero a mano, prova su iPhone e iPad, rilettura dell'inglese. Vedi *I Grandi*.
0. **Dal riscontro sul telefono (2026-12-10)**: usi delle forme animali nei luoghi: fatto il 2026-12-11 con le prove di `stretch` (build 1.1 (12)); **non fatto**: prove nei luoghi di mare, nello spazio e nella grotta (nessuna colonna adatta); grafica dei Custodi ridisegnata (finora solo dimensione ed effetti di luce). Provato nel browser desktop (script): in foresta e negli id 2, 3, 4 una persona non attraversa la prova essenziale (cade o è fermata) e la forma dell'animale del luogo sì; dialogo e scheda di fine livello sul telefono a posto. **Non provati**: le prove extra (se le luci si raggiungono con la forma e non senza), se ogni luogo si completa da capo a fondo, magie che aggirano una prova (tappeto volante), l'aspetto del cunicolo di terra morbida, le schede delle ricette sul telefono, compagni e liana a occhio, i dispositivi. Non provati: la correzione della pioggia orizzontale nella stanza e quella della liana a occhio, l'apertura del sigillo al 30% in partita, il 30% raggiungibile con comodità, tutto su dispositivo. Build 1.1 (8), dal riscontro sul telefono (2026-12-10): pulsante forma a tocco/ruota, pulsante giù sul touch, fiato più corto, compagni che seguono meglio. Provati nel browser desktop con la tastiera: alternanza col tocco, apertura e scelta dalla ruota, pulsante giù che compare da talpa e sparisce da te stessə, nessun errore in console. **Non provati**: trascinamento del dito sulla ruota, i nuovi limiti del fiato in partita (se un luogo richiede un'immersione lunga senza la forma che nuota), i compagni a occhio, i dispositivi. Provati nel browser desktop: sigillo che rifiuta il viaggio al 4%, entrata del Custode, caduta nella gola con la forma dell'airone che la attraversa, nuoto nello stagno, nessun errore in console.
1. Prova continua di ogni livello da parte di una persona (finora provati a pezzi con script), comandi touch su dispositivo, testi inglesi in gioco e umori della musica.
2. Musica e audio campionato (ora effetti sintetizzati).
3. Test su dispositivi reali (il pacchetto Capacitor per iOS esiste già) e vibrazione.
4. Editor di livelli (es. Tiled) al posto delle mappe ASCII.
5. Revisione dei testi con educatori e una persona esperta di linguaggio inclusivo.

## Touch: magic buttons

- Two magic buttons, each showing the icon of its own spell. Tap casts, hold charges (spark, rain, swarm).
- Dragging a finger from a magic button aims in any direction: a line of light dots shows it and lifting the finger casts. A quick tap casts straight ahead. There is no swipe to change a button's spell: spells are chosen from the bar or the wheel.
- A spell chosen from the bar or the wheel goes on the first button. The carpet keeps its own button.
- On the carpet the jump button is replaced by up and down.
- The pause menu has Music and Effects switches, saved with the game.

## Coerenza fisica (2026-12-09)

- La luce viene sempre da in alto a sinistra: sole e luna stanno a sinistra, i raggi scendono verso destra, i pendii delle colline rivolti a sinistra sono chiari. Gli sprite sono ombreggiati allo stesso modo.
- Il vento soffia verso sinistra: nuvole, nebbie, polvere e pioggia vanno tutte in quella direzione. Nelle zone di vento forte chi è in aria viene trascinato a sinistra (40 px/s): i salti controvento sono più corti, quelli a favore più lunghi.
- La scoperta `lift` è una ventola solare con le pale orizzontali: la colonna d'aria sale dritta sopra le pale (non di lato).

## Luoghi dei livelli

Ogni livello è diviso in luoghi, come il livello 1 (i commenti in `src/levels/data.ts` li elencano). Ogni livello ha un commento in testa
con i suoi luoghi: per i livelli 2–11 si veda lì, perché cambiano con il level design.

Mostri e oggetti sono disegnati in `src/gfx/things.ts`.

## Variabilità tra le partite (2026-12-09)

A ogni avvio di un livello si estrae un seme (`runSeed` in `Level.init`):

- **Persone**: aspetto estratto a caso; restano fissi i tratti di cui parla il dialogo (`look` in `NpcDef`). Anche il nome è estratto a caso (`NAMES`, senza ripetizioni nel livello) e sostituito nel dialogo; lo tengono solo Noor e chi ha un titolo (Nonno Pino, Maestra Elena, Signor Wu, Signora Ines, Signora Olga). I vestiti vengono da una tavolozza per ambiente (`WEAR` in `Level.ts`). Aspetto, nome e dialogo restano coerenti: ogni persona ha in `NpcDef` il genere con cui il dialogo ne parla (`gender`: `f`, `m`, `x` per Sam, di cui si parla solo per nome) e, se il dialogo parla di età, `old`. Il nome viene dalla lista di quel genere, la pettinatura da quelle che lo rendono leggibile (`HAIR`; il fiore tra i capelli solo per le donne); chi è anziano ha capelli grigi e un taglio sobrio. Chi nel dialogo guarda lontano (Noor, Leila) non estrae il bastone bianco o la sedia a rotelle (`look: { aid: 0 }`).
- **Mostri e pozze** (`src/levels/vary.ts`): Melmosi, Fumarole e Fogli muti si spostano di 1–2 caselle, circa uno su otto manca, e dove l'aria è inquinata (foresta, costa, valle) un Melmoso su quattro diventa una Fumarola. Le pozze si spostano o si allargano di una casella.
- `harden()` aggiunge poi i compagni dei nemici (vedi *Nemici*, *Più sfida*).
- Non cambiano mai: terreno, persone da coinvolgere, cancelli, sfere, animali, i nemici nuovi (Ruspe, Pompe, Caldane, Vortici, Rottami…), boss.

## Codice non più usato

Il rifacimento del 2026-12-10 ha lasciato nel codice parti dei primi prototipi sociali che nessun livello raggiunge più
(nessuna cella o configurazione le usa); non sono state tolte. Se confermate inutili, si possono eliminare:

- **Magie** Tappeto volante, Trasforma, Equilibrio e Voce: restano in `src/spells.ts`, nei `case` di `castPressed` e nei testi
  `sp_carpet_*`, `sp_transform_*`, `sp_balance_*`, `sp_voice_*` (anche il pulsante touch del tappeto e la zona `wind` per il tappeto).
- **Meccaniche di Trasforma/Equilibrio**: cannoni (`c`), filo spinato (`w`), casse ammassate (`H`) e posti da riempire (`+`).
- **Libri e Lanterna di Istruzione**: libri (`k`, contatore 📘) e pagine nascoste (`h`); la Lanterna oggi serve solo al fondale buio.
- **Fogli muti** (`t`), **Ombre dell'indifferenza** (`o`), il ponte che compare (`_`) e la magia che si spegne (`M`, `fade`, `loseMagic`).
- **Ventola solare** (`lift` in `IdeaDef`).
- Il campo `group` di `LevelDef` (resta sempre `'climate'`): i temi sociali (`themeClimate`, `themeEducation`, `themeWar`,
  `themePoverty`, `themeInequality`) e i vecchi nomi dei gruppi sono stati tolti da `src/i18n.ts`.
