# Proposta: un mondo solo, collegato

_Scritta il 2026-12-10, dopo la prova su iPhone. Stato: **fase 1 realizzata il 2026-12-10**; fase 2 fatta in forma minima il 2026-12-11; fase 3 da fare. Il resto del documento è la proposta approvata, non una descrizione del gioco (per quella: [DESIGN.md](DESIGN.md))._

## Cosa cambia, in breve

Oggi il gioco è fatto di 11 livelli separati, larghi circa 170 caselle e alti al massimo 30, che si giocano in fila.
Ogni livello ricomincia con la sola Scintilla. La proposta è trasformarli in **zone di un unico mondo**, più grandi,
collegate tra loro da passaggi, dove le magie imparate restano e aprono strade nuove nelle zone già viste.

| Richiesta | Oggi | Proposta |
|---|---|---|
| Livelli più lunghi | ~170×30 caselle, 20 secondi di corsa da un capo all'altro | Zone da circa 350×70 caselle, con bivi e stanze laterali |
| Verticalità vera | Tratti rialzati, poi si torna alla quota di partenza | Si sale (montagna) o si scende (grotta) e **si prosegue a quella quota**; l'uscita è lassù o laggiù |
| Mondo collegato | Mappa a 11 carte in fila | Ogni zona ha più uscite verso le zone vicine; la mappa mostra le zone scoperte e i passaggi |
| Magie che restano | Ogni livello riparte dalla Scintilla | Le magie imparate restano per sempre e servono a tornare dove prima non si passava |
| Fuoco | Non c'è | Nuova magia **Brace**, più il **Rogo** come problema da calmare |
| Combinazioni | Solo Germoglio + Pioggia = albero gigante | Una tabella di combinazioni tra elementi, da scoprire provando |
| Magie da scoprire | Tutte insegnate lungo la strada | Alcune insegnate, altre nascoste: maestri fuori strada e combinazioni non annunciate |
| Magie legate al luogo | In parte (la Ninfea vuole l'acqua, la Liana un ramo sopra, lo Sciame una pozione) | Regole chiare per ogni magia, più alcuni oggetti da trovare |
| Più sfida | Pochi nemici, salti facili | Enigmi, segreti, salti più difficili, nemici più pericolosi (resta: nessun game over) |
| Ruspe | La ruspa normale è grande quanto il protagonista | Ruspe tutte in scala: quella normale diventa alta circa il doppio del protagonista |
| Testi | Prologo, spiegazioni di Lumi e finale poco chiari | Riscritti: chi sono i Custodi, cosa devi fare, perché entro l'alba |

## La geografia: dalla sorgente al mare

Il mondo segue un fiume, dalla montagna dove nasce fino al mare. Si parte dal Fiume nero, al centro.

```
                         Orbita
                           |
                       Cima e ghiacciaio
                           |
 Città del silenzio — Savana — Montagna — Foresta — FIUME NERO — Palude — Città di fumo — Villaggio delle maree — Mare — Artico
                                  |           |                                                                    |
                               Vulcano ——— Grotta                                                              Barriera — Abissi
```

- **Verso monte** si sale: la Foresta porta alla Montagna, la Montagna alla cima e da lì al cielo.
- **Sotto la Foresta** si scende: la Grotta porta al Vulcano, dove prevale il fuoco ma la terra è la più fertile.
- **Verso valle** si segue l'acqua: Palude, Città, Villaggio, Mare, e sotto il mare la Barriera e gli Abissi.
- Le zone nuove sono tre: **Montagna**, **Grotta**, **Vulcano**. Le altre sono i livelli di oggi, ingranditi.

Ogni zona tiene il suo equilibrio di elementi anche dove uno prevale: nel Vulcano l'acqua calda delle sorgenti fa
nascere i giardini, nell'Artico la luce nutre il mare, negli Abissi il calore viene dalla terra.

## Il fuoco

- **Brace** (magia): calore e luce, mai distruzione. Scioglie le pareti di ghiaccio, accende i bracieri che fanno luce
  nelle grotte, asciuga il fango, scalda l'acqua gelida, apre le pigne che si schiudono solo col calore.
  La insegna la salamandra, nella Grotta. Per usarla serve la **pietra focaia**, un oggetto da trovare.
- **Rogo** (problema, non animale): il fuoco fuori equilibrio nella terra assetata. La Pioggia lo calma e dalla cenere
  rinasce il prato. Nulla muore: gli animali sono già al riparo e aspettano.

## Combinazioni tra elementi

Non vengono spiegate: si scoprono provando. Un **Grimorio** (accanto alle Piume, stessa finestra) le elenca come
sagome con un indovinello finché non le trovi.

| Combinazione | Effetto | A cosa serve |
|---|---|---|
| Germoglio + Pioggia (c'è già) | Albero gigante | Arrivare in alto |
| Brace + Brezza | Colonna di aria calda | Salire planando, come un rapace |
| Brace + Pioggia | Nuvola di vapore che sale | Una piattaforma che ti porta su; nasconde ai nemici |
| Pioggia + Brina | Gradini di ghiaccio | Scalare una parete liscia |
| Brezza + Germoglio | I semi volano e fioriscono lontano | Far nascere un albero oltre un vuoto |
| Lanterna + Pioggia | Arcobaleno | Un ponte di luce su un vuoto largo |

## Dove le magie funzionano

| Magia | Funziona | Non funziona |
|---|---|---|
| Pioggia | Sotto il cielo aperto | Nelle grotte (l'acqua lì va cercata) |
| Germoglio, Radice | Sulla terra | Su roccia nuda e ghiaccio, finché non porti terra o semi |
| Brace | All'asciutto e al riparo | Sott'acqua, sotto la pioggia, nel vento forte della cima |
| Brezza | All'aperto | Nei cunicoli chiusi |
| Brina | Dove c'è acqua o umidità | Vicino al fuoco e sulla terra rovente |
| Liana, Ninfea, Mangrovia | Come oggi (ramo sopra, acqua, acqua bassa) | — |

Oggetti da trovare (pochi, uno per zona al massimo): pietra focaia, seme antico (un albero sulla roccia), cristallo
(la Lanterna illumina più lontano).

## Come procedere

### Fase 1: un pezzo di mondo da provare (fatta, 2026-12-10)

Quattro zone collegate, giocabili su iPhone e iPad dall'inizio alla fine:

1. **Fiume nero** ingrandito: il centro del mondo, con tre uscite (Foresta, Grotta chiusa finché non hai la Liana, Palude).
2. **Foresta** ingrandita: si sale fino alla volta degli alberi e si prosegue lassù fino al passo di montagna.
3. **Montagna** (nuova): salita vera, poi altopiano in quota. Un'aquila nascosta insegna la Brezza prima del previsto.
4. **Grotta** (nuova): discesa vera, poi gallerie buie. Salamandra, pietra focaia, Brace.

Dentro la Fase 1 ci sono anche: magie che restano, salvataggio del mondo (zone scoperte, passaggi aperti, oggetti),
mappa con i collegamenti, Brace, le combinazioni con la Brace e la Brina che servono in queste zone, il Grimorio, le
regole dei luoghi, ruspe in scala, prologo e spiegazioni di Lumi riscritti. Gli altri 8 livelli restano giocabili
dalla mappa così come sono oggi, finché non vengono collegati.

#### Com'è andata la fase 1

Fatto: le quattro zone (Fiume nero e Foresta ingranditi, Montagna e Grotta nuove) collegate da passaggi a piedi; magie e oggetti che restano
e stato delle zone salvato (`save.world`); la Brace con la pietra focaia (la salamandra la insegna nella Grotta); quattro combinazioni
(Germoglio + Pioggia, Brace + Pioggia, Brace + Brezza, Germoglio + Brezza); le regole dei luoghi (sotto un tetto, oltre il limite degli alberi,
cresta ventosa); il Grimorio; la mappa come mondo solo; ruspe in scala (×2 e ×1,5); nuovi animali (salamandra, aquila, marmotta, stambecco);
prologo, finale e spiegazioni di Lumi riscritti (in italiano). Gli altri 9 livelli (ids 2–10) restano classici, dalla mappa.

Differenze dalla proposta: delle combinazioni della tabella restano fuori **Pioggia + Brina** e **Lanterna + Pioggia** (la Brina e la Lanterna
non servono nelle quattro zone); le zone sono larghe 240–300 caselle e alte 34–68 (20 righe più il cielo: fiume 300×44, foresta 300×50, montagna 260×68, grotta 240×54), non 350×70; il fiume ha due
uscite a piedi (Foresta e Grotta, dietro la cascata), la Palude resta un livello classico sbloccato dal fiume; non c'è il Rogo né il Vulcano
(fase 2); l'oggetto trovato è solo la pietra focaia.

Provato il 2026-12-10 (nel browser a 480×270, con input guidato e un controllo automatico di raggiungibilità sulle quattro mappe):
passaggi nei due sensi; persistenza al rientro (alleati, cancelli, checkpoint); lezione della rana, diga del fiume con 3 amici, uscita del
fiume che sblocca la palude; grotta (salamandra, pietra focaia, Brace, tre bracieri, ghiaccio, porta di pietra, uscita al pascolo, i tre pozzi
in salita e discesa, pietre del lago); montagna (ghiaione, parete di liane, parete ovest, guglia dell'aquila, cresta ventosa, scalini
della cima, gola di ghiaccio, stambecco liberato con la Brace, limite degli alberi, Brace rifiutata nel vento); le quattro combinazioni;
foresta (Germoglio del cervo, rami con la Liana, baratro con pilastro, combinazione dei semi, ruspe in scala, cancello con 3 amici, Gran Ruspa
nel fango e guarita, fine del livello); mappa, Grimorio e schermate del prologo; i livelli classici 2–10 partono senza errori; controllo dei tipi pulito.

**Non provato**: gioco su iPhone/iPad veri con i comandi touch (l'app viene installata subito dopo); bilanciamento e difficoltà con un bambino
o una bambina; testi inglesi in gioco (traduzione in corso); il finale completo; i livelli classici giocati fino in fondo con le magie ora permanenti.

### Aggiornamento 2026-12-10 (sera): dopo la prova della Fase 1 sul telefono

- Più sfida: nemici circa raddoppiati ovunque (`harden()`), Melmosi saltatori e Ruspe veloci in tutti i livelli.
- Magie legate al luogo: lo Sciame non si porta con sé, compare solo vicino a un alveare (nuova cella `a`; due alveari nella radura della foresta, due nella palude con la pozione del ronzio).
- Mira: la Scintilla può salire a 45° (Maiusc, levetta in su, scorrimento in su sul touch).
- Sussurri dell'Ombra: la frase ripetuta di Lumi è sostituita da una spiegazione la prima volta e da quattro osservazioni brevi.
- Non provati: il gesto touch su un dispositivo vero, la pozione + alveare nella palude, il bilanciamento, i testi inglesi.
- Ancora da decidere: i livelli sono ancora troppo corti; da scegliere quali luoghi allungare.

### Aggiornamento 2026-12-10 (notte): livelli allungati

Il punto "livelli troppo corti" è risolto per tutti i 13 luoghi: `stretch()` (`src/levels/stretch.ts`) li allunga al caricamento (zone: fiume 420, foresta 420, montagna 380, grotta 360 colonne; livelli classici circa 238–264). Provato: controllo automatico di raggiungibilità e assenza di trappole sulle quattro zone (esito invariato), caricamento senza errori dei 13 livelli, un nuovo tratto visto sul fiume. Non provato: livelli classici 2–10 giocati fino in fondo, dispositivi veri, bilanciamento. Il salvataggio passa a `world.v = 3`.

### Aggiornamento 2026-12-11: luoghi collegati (fase 2, forma minima)

Fatto: tutti i 13 luoghi sono zone (ricordano ciò che è guarito) e sono collegati a catena da `WAYS_ON` (`src/levels/data.ts`): fiume→palude→città→isola→mare→barriera→ghiacci e montagna→savana→città del silenzio→cielo; l'uscita porta al luogo successivo, che ha un passaggio `9` per tornare indietro. Tutti hanno 5 tratti da 24 colonne (`stretch()`), con nuovi nemici e ostacoli (Melmone, Fumone, Goccia, Rovi), colore per tratti e percentuale salvata, livello e doni dei boss, forme animali, un Custode per luogo e un prologo nuovo (`world.v` = 4). Provato: tipi puliti, 13 luoghi caricati senza errori, viaggio città↔palude, la tana della talpa (cuore 5→6), il nuovo inizio fino al livello del fiume; controllo di raggiungibilità sulle quattro zone originali e confronto prima/dopo sui nove ex classici (che non modella le loro magie speciali: palude, città, ghiacci, barriera e cielo coperti solo in parte).

Luoghi collegati ma **non ingranditi a mano**. Ancora aperto: segreti fatti a mano in ogni luogo che richiedano una forma o il doppio salto, bilanciamento della sfida, scene del Custode per ogni luogo, Rogo, Vulcano, Artico, Abissi. Non provato: doni dei boss e salita di livello in partita, le forme volare/balzare/nuotare/arrampicare, il pulsante zampa su dispositivo, inglese in gioco, una partita completa.

### Fase 2: il resto del mondo (in parte fatta, vedi sopra)

Palude, Città di fumo, Villaggio, Mare, Barriera e Abissi, Artico, Savana (con il Rogo), Vulcano, Città del silenzio,
Cima e Orbita: ingranditi e collegati. Finale riscritto.

### Aggiornamento 2026-12-11: un boss in ogni luogo (build 13)

Ogni luogo ha ora un boss (nove "Grandi" nuovi) e gli animali ti seguono tra i luoghi solo dove è il loro habitat. Dettagli, limiti e cosa non è stato provato: [DESIGN.md](DESIGN.md), *I Grandi*. Il bilanciamento della fase 3 resta da fare.

### Fase 3: rifinitura (da fare)

Bilanciamento della sfida dopo le prove, revisione di tutti i dialoghi, segreti e piume nei posti nuovi.

## Cosa non cambia

- Nessun game over: si riparte dall'ultimo punto sicuro.
- Nulla muore, i nemici non sono animali, ciò che viene purificato si trasforma.
- Nessun simbolo religioso o culturale.
- Luce dall'alto a sinistra, vento verso sinistra.
- Le Piume, il sussurro dell'Ombra e la soglia dell'alba.
