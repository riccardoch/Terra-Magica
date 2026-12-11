# Terra Incantata — prototipo

*(in inglese "Enchanted Earth"; già "Save the Planet with Magic": il nome della cartella, il bundle id `com.savetheplanetwithmagic.game`, il pacchetto npm e la chiave del salvataggio sono rimasti invariati, così gli aggiornamenti si installano sopra l'app esistente e i salvataggi restano.)*

Platform d'azione 2D in pixel art: un viaggio in 14 luoghi della natura, tutti **zone di un mondo solo**
collegate da passaggi e uscite da percorrere a piedi (anche all'indietro): il fiume nero, la foresta delle ruspe, la
montagna che si scalda, la grotta sotto le radici e gli altri dieci. Ogni luogo è diviso in tratti: il colore torna
tratto per tratto, resta al ritorno e sulla mappa si vede la percentuale salvata. Si cresce di livello (magia più rapida), i boss lasciano un dono e il primo animale liberato per ogni abilità, dopo che gli hai portato 3 volte il cibo che chiede (bacche, foglie, alghe, nettare, radici o semi, secondo l'animale), ti insegna la sua abilità (scavare,
balzare, volare, nuotare, arrampicare). Ogni animale liberato resta dov'è, a colori, con sopra il cibo che vuole, e viene con te solo dopo che gli hai portato 3 volte quel cibo (se il suo modo di muoversi lo conosci già, si unisce e basta). Ogni due animali liberati (quelli in posizione dispari nell'elenco del luogo) chiedono invece il loro **cucciolo**, tenuto da un mostro vicino: trasforma il mostro e il cucciolo torna dal genitore, che poi si unisce a te. Solo il protagonista lancia magie: persone e animali con te non sparano, ma rendono la magia più forte e contano per le barriere. Si parte con 3 cuori e se ne guadagna uno per ogni Grande guarito, uno per ogni cuore di luce (ogni luogo ne nasconde uno in più) e due con la Stella, fino a 12; i Grandi e i nemici grandi resistono di più a Normale e Difficile. Con un animale che ti ha insegnato la forma ti **unisci** a lui e sei esattamente quell'animale (costa 20 di magia; ti separi gratis). La difficoltà si cambia dal menu di pausa, che ha anche il **Bestiario** (vedi sotto) e "Ricomincia livello" (chiede un secondo tocco e riporta il luogo com'era la prima volta, mantenendo magie, forme, oggetti ed esperienza). Le magie imparate restano per sempre e aprono strade nuove nelle zone già viste; c'è anche il
fuoco (la Brace) e alcune combinazioni di magie da scoprire provando, elencate nel Grimorio. Il **Bestiario** (pulsante sulla mappa accanto al Grimorio e nel menu di pausa) è il libro degli animali: una griglia numerata di tutti quelli del viaggio (29), sagome scure con "???" finché non li incontri; la scheda di quello scelto mostra immagine grande, nome, dove vive, se può unirsi a te o aspetta ancora il cibo (n su 3), per i Custodi la magia che insegnano, l'abilità da unito e il cibo preferito, più il conteggio "Incontrati n su m". Gli altri luoghi
(palude, città di fumo, terra assetata, ghiacci, villaggio delle maree, mare di plastica, barriera corallina, città del
silenzio, orbita) sono collegati a catena (`WAYS_ON`) ma non rifatti a mano. Le fogne della città (id 13) sono un luogo a parte, raggiunto da passaggi dalla città di fumo e dal mare di plastica.
Chi gioca presta la magia dei Custodi della Terra, libera animali, purifica ciò che l'uomo ha rovinato e scopre che
i problemi del mondo si risolvono insieme, e che si può fare qualcosa anche senza magia.

Il design completo è in [docs/DESIGN.md](docs/DESIGN.md); la proposta da cui nasce il viaggio nella natura è in
[docs/PROPOSTA-NATURA.md](docs/PROPOSTA-NATURA.md). Il passaggio a un mondo solo e collegato (con lo stato di
avanzamento: la fase 1 è fatta, la fase 2 in forma minima, la 3 no) è in [docs/PROPOSTA-MONDO.md](docs/PROPOSTA-MONDO.md).

## Avviare il gioco

Serve Node.js 20 o successivo.

```bash
npm install
```

```bash
npm run dev
```

Apri http://localhost:5188. Il server è visibile anche in rete locale, quindi puoi provarlo dal telefono
all'indirizzo che Vite stampa come "Network" (tenendo il telefono in orizzontale).

```bash
npm run build
```

Crea la versione pubblicabile in `dist/` (un sito statico).

## Comandi

| Azione | Tastiera | Joystick | Touch |
|---|---|---|---|
| Muoversi | ← → / A D | croce / levetta sinistra | ◀ ▶ |
| Saltare | ↑ / W / Spazio | A | ⤒ |
| Lancia una magia | il suo numero, 1…9 e 0 per la decima (si vede sulla barra) | tre pulsanti magia: X (o RT) lancia la magia scelta, Y e B una seconda e una terza (sulla tastiera V e B); levetta destra su / destra / giù / sinistra = magie 4-7 della barra, L3 e R3 = magie 8 e 9; scegli con la ruota (LB / LT) | le prime due magie lanciabili stanno sul pulsante grande ✦ e su quello piccolo; le altre si scelgono con la ruota (⟳) o toccando l'icona nella barra |
| Ruota delle magie | tieni premuto Q, scegli con frecce o mouse, lascia Q | tieni premuto LB, punta con la levetta, lascia | tieni premuto ⟳, trascina il dito sulla magia, stacca |
| Rilancia l'ultima magia (o la Voce) | X / J | X / RT (Y e B: le magie messe su di loro) | ✦ |
| Sciame (solo vicino a un alveare; anche) | tieni premuto X, poi lascia | tieni premuto X | tieni premuto ✦ |
| Mira in alto (Scintilla) | tieni premuto Maiusc mentre lanci | levetta in su | trascina il dito dal pulsante in qualsiasi direzione (una linea di punti mostra la mira), stacca per lanciare; un tocco rapido lancia dritto |
| Tappeto volante (su/giù; nessun livello lo insegna più) | C o 4, poi ↑ ↓ | nessun pulsante proprio: scegli dalla ruota o mettilo su X / Y / B, poi ▲ ▼ | ≋, poi ⤒ |
| Parla | Z / K / E | A (quando compare il fumetto; si apre anche la vasca) | 💬 |
| Unisciti a un animale (animali liberati): un tocco alterna te e l'ultima unione; tenendo premuto 0,22 s si apre la ruota delle unioni (prima gli animali che camminano con te nel luogo, poi uno per ogni altro modo di muoversi) | F (tieni premuto: ruota, frecce o mouse, lascia) | RB (tieni premuto: levetta, lascia) | pulsante zampa (tieni premuto, trascina il dito, stacca) |
| Giù (talpa che scava, in acqua, su liana o parete; col tappeto) | ↓ / S | croce / levetta in giù | pulsante ▼ (compare solo quando serve) |
| Comandi (anche in partita) | H | Select | ? in alto |
| Pausa (qui il pulsante **Magie e tasti** per cambiare l'ordine delle magie) | Esc / P | Start | ⏸ |
| Menu: scegliere | frecce / WASD | croce / levetta | tocco |
| Menu: confermare | Invio / Spazio | A | tocco |

Mentre la ruota delle magie è aperta il gioco rallenta al 20%. Se premi e lasci subito il tasto, la ruota resta aperta: scegli con calma e conferma con X (o di nuovo con Q / LB, o toccando la magia).

Nei dialoghi i tasti compaiono come icone dentro la frase, in base al dispositivo usato per ultimo (X su tastiera, A sul joystick, ✦ sul touch). La finestra **Comandi** si apre in qualsiasi momento con H, Select o il pulsante "?" (anche dal menu di pausa) e mostra solo le magie già imparate, ciascuna con il suo tasto.

**Magie su X, Y e B (joystick)**: apri la ruota (LB / LT), punta una magia e premi X, Y o B per metterla su quel pulsante; se era già sull'altro pulsante, i due si scambiano (salvato in `save.padSpells`). Senza scelte, Y e B prendono le magie che seguono quella di X nel tuo ordine. Le etichette X / Y / B compaiono nella barra, nella ruota ("Mettila su X Y B") e in Magie e tasti. A salta e conferma, e parla (o apre la vasca) quando c'è il fumetto, solo se l'ultimo dispositivo usato è il joystick.

**Ordine delle magie**: il posto di una magia nella barra ne decide il tasto. Dal menu di pausa, **Magie e tasti** elenca le magie conosciute con il loro tasto: si sceglie una magia e poi un'altra, e le due si scambiano di posto (salvato subito; funziona con tocco, mouse, tastiera e joystick). Su touch, una magia scelta apposta (toccando l'icona nella barra o nella ruota) va sul pulsante grande, e se era sul piccolo le due si scambiano; lanciare con il pulsante piccolo non scambia. Con tante magie la barra mostra una pagina (oltre 7 magie su touch, oltre 14 su tastiera e joystick) con una freccia a ogni estremità; la pagina segue la magia scelta.

Nei menu la prima freccia evidenzia un pulsante con un bordo bianco. Il joystick usa la mappatura standard del browser (Xbox, PlayStation, Switch Pro via USB o Bluetooth); in alcuni browser va premuto un tasto prima che venga riconosciuto.

I comandi touch compaiono sui dispositivi touch; su desktop si possono forzare aggiungendo `?touch` all'indirizzo.

**Pulsanti touch** (`save.touchUi`, riga **Touch** del menu di pausa, solo su schermi touch): *auto* (predefinito) li nasconde appena usi un joystick o la tastiera e li rimette al primo tocco sullo schermo; *sì* li tiene sempre; *no* li nasconde sempre (restano ⏸ e ?, così dal menu di pausa si possono riattivare). Quando i pulsanti si nascondono i tasti virtuali premuti vengono rilasciati; barra delle magie e inquadratura seguono lo stato dei pulsanti.

**Vibrazione** (riga **Vibrazione** del menu di pausa, `save.rumbleOff`): il joystick vibra (Gamepad API, `dual-rumble`) se è l'ultimo dispositivo usato; telefono e tablet vibrano (Capacitor Haptics, `src/haptics.ts`) se si gioca col tocco; con la tastiera niente. Scatta in tremori del terreno, colpi, danno e caduta fuori dalla mappa, rivelazione dei Grandi, nota sbagliata nella lezione del canto, tuono e vento del prologo. Non provata su dispositivi veri: su Android non è noto se la WebView offra la Gamepad API.

**Telefono**: su uno schermo touch con il lato corto sotto i 600 px CSS (`PHONE` in `src/ui.ts`; `?phone` all'indirizzo lo forza per provare sul desktop, di solito con `?touch`) i testi di Grimorio, parole delle piume, Bestiario, mappa e aiuto Comandi sono più grandi; ciò che non entra scorre col dito o con la rotella (▼ lampeggiante se sotto c'è altro) e il tasto Indietro resta fisso. L'aiuto Comandi mostra solo la colonna Touch.

## Struttura

```
src/
  main.ts            configurazione Phaser e avvio
  state.ts           salvataggio (lingua, aspetto, progressi, mondo: magie, oggetti, zone) in localStorage
  i18n.ts            testi IT/EN (forma neutra con la schwa), dialoghi
  audio.ts           effetti sonori e musica sintetizzati, tranne il tuono (registrazione `public/sfx/thunder.mp3`, `loadThunder`; sintetico solo come riserva): raffica, pioggia, onde e una melodia fissa per luogo (`tuneOf`, strumento `flute`)
  input.ts           pulsanti touch virtuali; `touchControls()` e `HAS_TOUCH` decidono quando mostrarli (impostazione Touch), `lastDevice` l'ultimo dispositivo usato
  haptics.ts         vibrazione: `rumbleNow(forza, ms)`, joystick o telefono secondo `lastDevice` (plugin `@capacitor/haptics`)
  gamepad.ts         joystick: traduce i tasti del controller nei tasti della tastiera
  ui.ts              pulsanti, pannelli, testo; `RES` e `fitCamera` (risoluzione adattiva)
  gfx/pixel.ts       buffer di pixel, contorni, palette
  gfx/character.ts   generatore dei personaggi (protagonista, persone, Ombre)
  gfx/atmosphere.ts  nebbia, raggi di luce, primo piano, vignettatura, piante, flora luminosa, cascate, grotte
  gfx/home.ts        la stanza di casa (prologo e finale), città, TV, finestra
  gfx/sprites.ts     nemici, oggetti, barriere, tile e sfondi per ogni habitat (foresta, palude, costa, savana, ghiacci, isola, mare, barriera, rovine, spazio…)
  levels/data.ts     i 14 livelli (con `WAYS_ON`, i collegamenti a catena) (ids 0–13: mappe ASCII, anche alte più dello schermo, + dialoghi, barriere, animali, maree, guide, passaggi); `PLACES` è l'elenco scritto a mano, `LEVELS` lo allunga con `stretch`
  levels/greats.ts   `placeGreat()` e mappa `GREAT_OF`: sceglie dove mettere il "Grande" (boss) di nove luoghi e scrive `def.great`
  levels/stretch.ts  `stretch()`: allunga i luoghi al caricamento, inserendo tratti nuovi con ostacoli e checkpoint (poi diradati in gioco da `Level.ts`, vedi `docs/DESIGN.md`), e "prove" per le forme animali (una essenziale per luogo, se possibile, più extra)
  levels/grid.ts     l'helper `Grid` per disegnare le mappe (terreno, scale, `at`…)
  levels/zones.ts    le mappe delle quattro zone del mondo solo (fiume, foresta, montagna, grotta)
  levels/vary.ts     variazioni tra una partita e l'altra dei livelli classici
  growth.ts          livello, cuori e doni dei boss
  forms.ts           forme animali (scavare, balzare, volare, nuotare, arrampicare); `HABITAT` e `visitors()`: quali animali ti seguono in quale luogo
  spells.ts          le magie, i loro costi e la tabella delle combinazioni (COMBOS)
  gfx/greats.ts      sprite procedurali dei nove Grandi (3 fotogrammi), `makeGreats()` chiamato da `gfx/animals.ts`
  gfx/animals.ts     animali (anche salamandra, aquila, marmotta, stambecco), braciere e pietra focaia
  scenes/            Boot, Splash (schermate d'apertura: chi ha fatto il gioco), Title, CharacterCreate, Story (prologo in casa e finale), Map (mondo con collegamenti + Grimorio + Bestiario), bestiary (il Bestiario: Animali, Grandi, Luoghi), Level, UI, Dawn (finale)
```

Build 1.1 (28, 2026-12-11): **consigli da rileggere** (`Echo`, `addEcho`, `readEcho`, campo `nearEcho` in `src/scenes/Level.ts`; `talkBtn` di `src/scenes/UI.ts` si mostra anche con `nearEcho`; testo `echoHint` in IT ed EN). Dove è stato detto un consiglio resta un piccolo fumetto giallo-verde luminoso (texture `bubbleDots` tinta 0xe8ff6a, con alone, che ondeggia). A meno di 24 px compare il fumetto del parlare e il tasto parlare (Z/K/E, A sul joystick, 💬 su touch) ripete lo stesso dialogo. Valgono i messaggi di Lumi (celle `L`, ricreati nelle visite successive dai flag `L` salvati) e ogni dialogo `say()` del livello (animale che chiede cibo o cucciolo, animale che insegna la forma: solo per la visita in corso, non salvati); un fumetto nuovo entro 40 px sostituisce il vecchio. La prima volta compare un avviso (`echoHint`, al massimo uno ogni 10 minuti). Non ne hanno: dialoghi delle persone, lezioni dei maestri, cancelli, oggetti, parole e piume, apertura. **Uccelli che battono le ali** (`BIRDS` e `flap()` in `src/gfx/animals.ts`): pappagallo, airone, rondone, aquila, martin pescatore, gufo, cicogna e fenicottero hanno 6 fotogrammi (3, 4, 5 = ali alzate, a metà, abbassate); airone e fenicottero (`WADERS`) hanno disegni nuovi in volo (collo ripiegato o teso, zampe all'indietro). `<uccello>-run` è ora il battito [3,4,5,4] a 12 fps per gli uccelli che volano sempre (prima alternava posa a terra e ali alzate), airone e fenicottero continuano a camminare; nuova animazione `<uccello>-fly` per tutti, usata da `updateForm` quando sei unito a un uccello e sei in aria. Provato: `tsc`; nel browser il fumetto compare dopo il primo consiglio di Lumi nel fiume nero, parlare vicino riapre le stesse righe, a 60 px non è vicino, ricaricando il luogo è di nuovo lì; fotogrammi degli 8 uccelli a schermo (le stelline del gufo seguono l'ala); animazioni parrot-run = 3,4,5,4, heron-run = 0,2, heron-fly esiste; nessun errore in console; **non provati**: il pulsante 💬 su touch con un fumetto, l'animazione in movimento su dispositivo, i punti di Lumi degli altri luoghi. La build 27 era un'installazione intermedia.

Build 1.1 (26, 2026-12-11): **cuccioli tenuti dai mostri**, nuovo tipo di richiesta degli animali (`askHelp`, `cubHolder`, `holdCub`, `updateCubs`, `helped`, `makeHelpMark` in `src/scenes/Level.ts`; `World.cubs` in `src/state.ts`; testi `cubAsk1`, `cubAsk2`, `cubFind`, `cubSaved`, `cubTeach1`, `bestCub`). Quando un animale è liberato, ogni altro (indice dispari nell'elenco degli animali del luogo) chiede il cucciolo invece del cibo: il cucciolo (lo stesso sprite, scala 0,6, grigio) è tenuto dal mostro più vicino entro 900 px che cammina o fluttua (non un Grande, né cannone, goccia, rovi, pompa, ombra); quel mostro ha vita doppia (almeno 4) e il genitore mostra sopra di sé il segnale rosso d'aiuto al posto del cibo. Trasformato il mostro, il cucciolo corre indietro e il genitore (con gli altri della sua specie che aspettano lì) viene con te; il primo di ogni modo di muoversi insegna ancora la forma (prima riga `cubTeach1` invece di `formTeach1`). Se non c'è un mostro adatto vicino, chiede il cibo come prima. I cuccioli in attesa sono salvati in `world().cubs` (per specie): al ritorno nel luogo il cucciolo torna sul mostro più vicino, o l'animale passa al cibo se non ne resta. Il Bestiario mostra "Aspetta il suo cucciolo…". La logica del cibo è ora in `helped(key, thanks)`, condivisa da cibo e cucciolo. Provato: `tsc`, build, build iOS con installazione su iPhone e iPad; nel browser (fotogrammi a mano) nel fiume nero l'airone (indice 1) chiede il cucciolo, un melmoso a 48 px lo tiene con 4 PV, nessun cibo compare, il cucciolo segue il mostro, purificandolo il cucciolo corre indietro e l'airone si unisce e insegna (flag a1, af1, `cubs` svuotato), e ricaricando il luogo con un cucciolo in attesa viene rimesso su un mostro; **non provati**: l'aspetto a schermo (la scena era troppo buia), dispositivi reali giocati a mano, gli altri luoghi, due animali della stessa specie in attesa.

Build 1.1 (25, 2026-12-11): **tre pulsanti magia sul joystick** (`src/gamepad.ts`, `src/input.ts`, `padSpell`/`padButtonOf`/`assignPad`/`padCast` in `src/scenes/Level.ts`, `keyFor` in `src/scenes/UI.ts`): X (o RT) lancia la magia scelta, Y e B (tasti sintetici V e B, quindi lanciano anche da tastiera) una seconda e una terza; la ruota (LB / LT) più X, Y o B mette la magia puntata su quel pulsante (scambio se era sull'altro, salvata in `save.padSpells`), senza scelte Y e B prendono le magie seguenti nell'ordine del giocatore; il tappeto volante non ha più un pulsante suo; A salta e, col fumetto e il joystick come ultimo dispositivo, parla o apre la vasca; levetta destra = magie 4-7, L3 / R3 = 8 e 9 (prima 1-4 e 5-6). Tastiera e touch invariati. **Animali** (`addWaiting`/`Waiting` in `Level.ts`): ogni animale liberato aspetta dov'è, a colori, con il cibo che vuole sopra di sé, e segue solo dopo 3 cibi (flag `af<i>`); il primo di ogni modo di muoversi insegna ancora la forma, gli altri si uniscono (testi `animalJoins`, `formAskFollow`); sostituisce la regola "senza cibo se l'abilità è già nota" (cambiata dal proprietario lo stesso giorno); nei salvataggi vecchi gli animali liberati con forma già appresa e nessuna richiesta aperta contano come sfamati; i testi `freed_*` non dicono più "ora cammina con te". Persone e animali con te **non sparano più** (tolti raggi alleati, gruppo `allyShots` e sprite `allyBolt`): restano la forza (`power()`, +20% ciascuno fino al doppio) e il conteggio per le barriere. **Più difficile**: Melmone, Fumone, Ruspa e i 13 Grandi hanno più vita (×1,25 Facile, ×1,5 Normale, ×2 Difficile: `STURDY`, `TOUGH` in `Level.ts`; la Nube di Rottami scende meno a ogni colpo), e i Grandi si preparano al colpo successivo prima (`BOSS_PACE` 1,1 / 1,25 / 1,4). **Cuori** (`heroHearts` in `src/growth.ts`): si parte con 3 (erano 5), +1 per ogni Grande guarito (flag `greatok:<kind>`, testo `placeHeart`), +1 per ogni cuore di luce, +2 la Stella, massimo 12; non c'è più un cuore ogni due livelli (tolto `lvHeart`, ogni livello dice `lvFlow`); ogni luogo nasconde un cuore di luce automatico (`hideHeart`, oggetto `heart<100+id>`: il terreno calpestabile più alto tra il 25% e l'85% della larghezza, fuori dalle prove, ad almeno 40 caselle dagli altri oggetti). Provato: `tsc`, build, build iOS Debug; nel browser (fotogrammi a mano, scheda in secondo piano) la Grande Chiazza ha 36 PV a Normale, 3 cuori all'inizio, il cuore nascosto del luogo 0 (x 2440) è su terreno raggiungibile, l'airone liberato aspetta con 3 cibi e dopo il terzo segue e insegna (flag a1 / af1), B lancia Germoglio e X torna alla Scintilla, Y (V) lancia la Pioggia al rilascio, ruota + Y mette il tappeto su Y (salvato) e Y lo accende e spegne, A vicino a una persona col joystick come ultimo dispositivo apre il dialogo invece di saltare, 600 fotogrammi del combattimento con la Chiazza senza errori, nessun errore in console; **non provati**: un joystick vero, dispositivi reali oltre all'installazione, il cuore nascosto negli altri 13 luoghi, il bilanciamento dei combattimenti, il touch, un livello giocato per intero. Il nuovo tipo di richiesta (cucciolo tenuto da un mostro) è stato fatto nella build 26.

Build 1.1 (24, 2026-12-11): impostazione **Touch** (`save.touchUi`: auto, sì, no; `touchControls()` e `HAS_TOUCH` in `src/input.ts`; i pulsanti si creano sempre su schermi touch in `makeTouch` di `src/scenes/UI.ts` e si mostrano secondo `touchControls()`; barra delle magie e scostamento della camera di `Level.ts` seguono la stessa funzione) e **vibrazione** (`src/haptics.ts`, nuova dipendenza `@capacitor/haptics` 8, `npx cap sync` eseguito; `save.rumbleOff`; ganci: ogni nuovo picco di `shake` della camera in `updateCamera` di `Level.ts`, danno e caduta, rivelazione dei Grandi in `UI.ts`, nota sbagliata nella lezione del canto, tuono, vento e orologio in `Story.ts`). Menu di pausa ridisegnato (pannello 30..528, righe ogni 50 px) con l'ultima riga Touch + Vibrazione (solo Vibrazione, a tutta larghezza, senza schermo touch); testi `touchUi`, `auto`, `rumble` in IT ed EN. Il supporto al joystick (`src/gamepad.ts`) non è cambiato. Provato: `tsc` e build; nel browser (desktop con `?touch`) auto nasconde i pulsanti con la tastiera e li mostra al tocco, sì li tiene, no li nasconde, il menu di pausa ci sta, `hurt()` chiama la vibrazione (`navigator.vibrate`) senza errori; **non provati**: iPhone e Android veri, vibrazione vera del joystick, se la WebView Android espone la Gamepad API.

Build 1.1 (23, 2026-12-11): tuono vero: registrazione fornita dall'utente `public/sfx/thunder.mp3` (3 s), scaricata e decodificata da `loadThunder` in `src/audio.ts` alla creazione del banco audio; `thunder(near)` la suona con volume, velocità e filtro passa-basso che dipendono dalla distanza (lontano = più piano, più grave, più sordo); il tuono sintetico resta solo come riserva finché il file non è pronto. Pioggia, vento e onde sono ancora sintetici: **da fare**, suoni reali anche per questi (l'utente indica elevenlabs.io come fonte). Icona Android adattiva (`android/app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml` e `ic_launcher_round.xml`, primo piano `mipmap-*/ic_launcher_foreground.png` = icona del gioco all'80% su tela 108 dp, sfondo #291969 in `values/ic_launcher_background.xml`; prima era piccola dentro una forma bianca). Tolto il font Pixelify Sans: `TITLE_FONT` in `src/ui.ts` è uguale a `FONT` (VT323), import e precaricamento rimossi da `src/main.ts`. Provato: `tsc` e build, il file audio è nel pacchetto; **non provati**: browser, ascolto del tuono, l'icona sul telefono, l'aspetto del titolo col vecchio font.

Build 1.1 (22, 2026-12-11): intro senza i fogli di carta che comparivano dal nulla (restano le folate, `src/scenes/Story.ts`); animali in difficoltà più evidenti in `src/scenes/Level.ts` (`addStuck`, nuovo `updateStuck`, campi `Stuck.mark` e `Stuck.told`): alone che pulsa, segnale che rimbalza sopra l'animale (fumetto chiaro con punto esclamativo rosso, texture `helpmark` creata al volo e disegnata con `glowy()`, quindi sempre a colori), avviso alla prima volta che ci si avvicina (80 px) che dice cosa lo trattiene e quale magia serve (testi `stuckSee` e `stuck_<by>` in IT ed EN; il nome della magia viene da `sp_<by>_name`); l'animale sporco (`by` 'rain') è più chiaro (0x5a4a6a → 0xb09ad0). Provato nel browser: segnale e avviso nel fiume nero, scomparsa di segnale e alone a animale liberato, nessun errore, `tsc` e build; **non provati**: il nuovo colore a schermo, gli altri tipi di animale in difficoltà, i dispositivi reali.

Build 1.1 (21, 2026-12-11): luci morbide (`soften()` in `src/gfx/pixel.ts`: filtro LINEAR su `glow`, `fog`, `ray`, `vignette` e sul buio `darkRT`; la luce è sfumata, il disegnato resta a pixel netti, anche in prologo e titolo); tuono rifatto (`thunder(near)` in `src/audio.ts`, 3-6 s: strappo, botto e rotolio da vicino, solo rotolio da lontano); musica con una melodia fissa per luogo (`tuneOf`, 16 battute A B A C, pausa, ripresa con celesta, strumento `flute`, archi, basso, arpa) e umori nuovi per montagna, grotta e fogne; ingresso dei Grandi con scheda di presentazione (`bossEnter` in `Level.ts`, `presentGreat` in `src/scenes/UI.ts` al posto di `announce`, testi `bossDesc_*`; si prosegue con un tocco o un tasto dopo 1,5 s, o da solo dopo 9); il libro ha tre capitoli, Animali, Grandi e Luoghi (`src/scenes/bestiary.ts`), con i flag `great:<kind>` e `greatok:<kind>` in `world().flags` (i Grandi già incontrati o guariti prima di questa build non risultano finché non li si rivede). Provato nel browser: la presentazione di Re Catrame (pausa e ripresa), le pagine Grandi e Luoghi, `tsc` e build; **non provati**: tuono e musica all'ascolto (da giudicare a orecchio), le luci morbide su telefono, la presentazione degli altri 12 Grandi, i dispositivi reali.

Build 1.1 (20, 2026-12-11): ordine delle magie scelto dal giocatore (`save.spellOrder`, `spellOrder()` in `src/state.ts`; `usableSpells()` in `src/scenes/Level.ts` lo usa al posto di `SPELL_ORDER`), tasto 0, levetta destra / L3 / R3 sul joystick (`src/gamepad.ts`), menu **Magie e tasti** (`showSpellKeys` in `src/scenes/UI.ts`), barra a pagine (`refreshSpellBar`), correzione del pulsante grande su touch con due magie (`pickSpell`/`picked` in `Level.ts`, `syncSlots`), etichetta del tasto `slotKey(i, device)` in `src/input.ts`; animazioni del protagonista, delle persone e dell'Ombra in `src/gfx/character.ts` (corsa a 6 fotogrammi a 13 fps, respiro a 4, salto in tre pose, posa di atterraggio `airT`/`landT`, arrampicata con due pose). Gli animali non sono cambiati. Provato nel browser: scambio con due magie su touch emulato, menu Magie e tasti, barra a pagine su desktop e touch, foglio dei fotogrammi, `tsc` e build; **non provati**: un joystick vero (levetta destra, L3/R3), il tasto 0, le animazioni viste in movimento, i dispositivi reali.

Build 1.1 (19, 2026-12-11): gli effetti di scena (`updateScene` in `src/scenes/Level.ts`) a volte sono ostacoli, sempre evitabili, legati a quanto il luogo è grigio; nuovo luogo "Le fogne della città" (id 13, `sewer`), vedi `docs/DESIGN.md` (*Effetti di scena*, §5). Provato nel browser: onda, allagamento, mulinello, caricamento delle fogne e i quattro passaggi; **non provati**: la scheggia di ghiaccio che colpisce, la risalita dalla bocca di scarico, il percorso intero delle fogne con i comandi veri, la casella sulla mappa a schermo, i dispositivi.

Build 1.1 (14, 2026-12-11): i lampioni (punti di ripartenza, `C` nelle mappe) vengono diradati al caricamento in `src/scenes/Level.ts`: ne resta uno solo se dista almeno `cpGap` colonne dall'inizio o dal lampione precedente tenuto, con `cpGap = [45, 90, Infinity][difficulty()]` (Facile 45, Normale 90, Difficile nessun lampione: si riparte dall'ingresso del luogo). Ogni boss di terra ha un lampione sei colonne prima (`placeGreat` in `src/levels/greats.ts`) che resta sempre a Facile e Normale, e toglie quelli nelle 50 colonne che lo precedono. A Normale restano 2-3 lampioni per luogo, a Facile 3-5. Il salvataggio usa l'`id` del lampione (uguale a ogni difficoltà); un salvataggio vecchio può puntare a un lampione tolto e allora si riparte dall'ingresso. Provato nel browser: conteggi per difficoltà, accensione e salvataggio con l'id giusto, nessun errore in console, `tsc` e build; **non provati**: una sconfitta vera con ripartenza dal lampione giocata a mano, i dispositivi reali.

Build 1.1 (13, 2026-12-11): ogni luogo ha un boss. Oltre ai 4 già presenti (Re Catrame, Gran Ruspa, Occhio della Tempesta, Nube di Rottami) ci sono nove "Grandi" nuovi (tabella `GREATS` in `src/scenes/Level.ts`, vedi `docs/DESIGN.md`, *I Grandi*). Gli animali già uniti a te ti seguono solo nei luoghi che sono il loro habitat (`src/forms.ts`). Correzioni: la ruota delle forme si apre sulla scelta di un tocco breve, e le rocce facoltative delle prove di `stretch` restano sospese. Provato nel browser (server di sviluppo) e con `tsc --noEmit` e `npm run build`; **non provati**: uno scontro giocato a mano dall'inizio alla fine, il bilanciamento, i dispositivi reali, l'inglese riletto da una persona.

I testi di gioco usano il font VT323 (cifre ben leggibili). Le dimensioni dei testi sono scalate ×1,3 dentro `txt()` in `src/ui.ts`.

**Risoluzione**: il canvas è 960×540 × `RES` (da 1 a 4, ricavato dalla densità di pixel dello schermo; aggiungi `?res=n` all'indirizzo per forzarlo). Le scene lavorano sempre in unità 960×540 tramite lo zoom della camera. Con `RES` 3 il frame rate su dispositivi reali non è ancora stato provato.

Protezione dai blocchi (2026-12-10): sull'iPhone la build 1.1 (2) non disegnava nulla e la pagina si ricaricava in ciclo ogni circa 1,1 s. **La causa non è confermata** (nessun dispositivo né simulatore raggiungibile); il sospetto è la risoluzione adattiva. Quando `RES` > 1, `src/ui.ts` salva in `localStorage` (chiave `terra-res`) un massimo e un segno "sto provando" nei momenti pesanti (avvio, inizio di ogni scena tranne UI); il segno si toglie dopo 120 fotogrammi disegnati o quando l'app viene nascosta/chiusa di proposito. Se all'avvio il segno è ancora presente, `RES` scende di uno e quel valore diventa il massimo del dispositivo. Il gioco ha anche `antialiasGL: false` e `powerPreference: 'high-performance'`. In basso a destra il titolo mostra versione e altezza di disegno (es. "v1.1 (18) · 1620p"). Provato solo nel browser desktop (avvio normale e avvio fallito simulato, `RES` da 4 a 3 ricordato); **non provato sull'iPhone**, quindi non si sa se risolve il ciclo.

Tutta la grafica è generata dal codice all'avvio: per cambiare un nemico o un personaggio si modifica il
relativo generatore in `src/gfx/`.

## Portare il gioco su mobile e desktop

Il gioco è un sito statico, quindi si impacchetta senza modificare il codice:

- **iOS e Android**: [Capacitor](https://capacitorjs.com/) (`npm i @capacitor/core @capacitor/cli`,
  `npx cap init`, `webDir: "dist"`, poi `npx cap add ios` / `npx cap add android`).
  Il progetto iOS esiste già in `ios/` (Capacitor 8.6.3, solo orizzontale, icona da `public/icon.png`).
  Per aggiornare l'app sull'iPhone: `npm run build && npx cap sync ios`, poi apri `ios/App/App.xcodeproj`
  in Xcode e premi Run (oppure `xcodebuild` + `xcrun devicectl device install app`).
  Il progetto Android esiste già in `android/` (stesso id `com.savetheplanetwithmagic.game`, solo orizzontale
  con `sensorLandscape`, schermo intero senza barre di sistema, nome "Enchanted Earth" / "Terra Incantata" per
  lingua, icona adattiva ricavata da quella iOS, primo piano all'80% su sfondo #291969). Per un APK di prova: `npm run build && npx cap sync android`, poi in
  `android/` esegui `JAVA_HOME="/Applications/Android Studio.app/Contents/jbr/Contents/Home" ./gradlew assembleDebug`
  (Capacitor 8 richiede JDK 21). Il file è `android/app/build/outputs/apk/debug/app-debug.apk`, firmato con la
  chiave di debug: va bene per installarlo a mano e provarlo, non per il Play Store (manca una keystore di release).
  Non è ancora stato provato su un dispositivo Android (tocco, audio, schermo intero).
- **Pacchetti per installare (iOS)**: l'IPA si crea con `xcodebuild archive` (Release, destinazione iOS generica,
  firma automatica con il team) e `xcodebuild -exportArchive` con metodo `debugging` (profilo di sviluppo: si
  installa solo sui dispositivi registrati nell'account sviluppatore). APK (`Terra-Incantata-debug.apk`), IPA (`Terra-Incantata-dev.ipa`; i nomi sono fissi, non versionati: con nomi con versione il manifest online puntava due volte a un file mancante; iOS 1.1 build 19, Android versionName 1.1 versionCode 19), `manifest.plist` e `install.html`
  sono nella cartella iCloud Drive "Terra Incantata build" (fuori dal progetto). Manifest e pagina puntano a un
  indirizzo web dove i file non sono ancora stati caricati: l'installazione dal browser non funziona finché non
  sono ospitati. L'IPA installato dal browser non è stato provato.
- **Desktop**: Electron o Tauri puntando a `dist/`.
- **Web**: pubblica la cartella `dist/` su qualsiasi hosting statico.

## Note

- La cartella del progetto è in iCloud Drive: `node_modules` (circa 60 MB) viene sincronizzata. Se dà fastidio,
  sposta il progetto fuori da iCloud.
- In modalità sviluppo l'oggetto `window.game` è disponibile nella console del browser per il debug.
