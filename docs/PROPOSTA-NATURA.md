# Proposta: il gioco diventa un viaggio nella natura magica

_Bozza del 2026-12-10, da approvare prima di toccare il codice._

**Stato (2026-12-10): realizzata.** (Più tardi lo stesso giorno quattro luoghi sono diventati zone di un mondo solo, collegato: vedi [PROPOSTA-MONDO.md](PROPOSTA-MONDO.md).) Il gioco ha ora gli 11 livelli, i poteri, i boss e la mappa a percorso descritti qui; lo stato
attuale (e dove si discosta da questa bozza) è in [DESIGN.md](DESIGN.md). Differenze note rispetto alla bozza: gli animali
liberabili effettivi sono quelli della tabella "Stato nel codice" qui sotto; i **Ricordi** (indizi nascosti) non risultano
realizzati; gli effetti grafici per ambiente e la musica a due strati non sono stati verificati in questo aggiornamento; non sono stati provati una partita continua di ogni livello, i comandi touch su dispositivo, i testi
inglesi in gioco e gli umori della musica.

## Il messaggio

**La natura è magica, per davvero.** I Custodi non portano una magia dall'esterno: ti prestano quella della Terra
(pioggia, alberi, api, ghiaccio, correnti, luce degli abissi). Ogni ambiente minacciato dall'uomo mostra
anche quanto è meraviglioso, e il viaggio finisce dove l'uomo è arrivato per ultimo: lo spazio.

Restano le regole di sempre: niente muore, i nemici non sono mai animali né natura, ciò che si purifica si
trasforma; luce da in alto a sinistra, vento verso sinistra.

## La storia

### I Custodi

Al posto della stella che cade, la magia viene da **tre Custodi del mondo naturale**, grandi e antichi, e da
una creatura piccolissima:

- **Il Cervo di Muschio**: una collina che si alza in piedi, con un bosco intero sulle corna. Custodisce foreste e terra.
- **La Balena delle Maree**: nuota nell'aria come nell'acqua, con alghe di luce che le scendono dai fianchi. Custodisce mari, fiumi e ghiacci.
- **Il Gufo delle Stelle**: fatto di costellazioni che si radunano. Custodisce il cielo, fino allo spazio.
- **Lumi, la lucciola**: la più piccola. È lei che ti trova, ed è lei che ti accompagna.

I Custodi si stanno spegnendo. Non per colpa di un mostro: si spengono quando nessuno li guarda più.
Dove la natura viene dimenticata, la loro luce cala e cresce **l'Ombra**, una nebbia grigia che non combatte:
sussurra. Dice "tanto non serve", "è troppo tardi", "da solo non conti". I mostri dei livelli (ruspe, pompe,
fumi, rottami) sono le forme che prende quando l'uomo smette di guardare.

### L'inizio (un prologo giocabile)

1. **La camera, di sera.** Il telegiornale parla di foreste abbattute e mari pieni di plastica. Il protagonista
   spegne la TV: "Se avessi dei poteri magici, lo salverei io il mondo." Spegne la luce. Nella stanza, per chi
   guarda bene: una balena di peluche, il poster di un cervo, una lampada da notte a forma di gufo, una foto da
   piccolo con la nonna in un prato pieno di lucciole. La sveglia segna 23:59.
2. **Una lucciola entra dalla finestra.** La segui (si gioca da qui): il pavimento diventa muschio, i muri
   diventano tronchi, il soffitto si apre su un cielo pieno di stelle. Nessuno dice che stai sognando; la sveglia,
   rimasta su un ramo, è ferma a 23:59.
3. **L'apparizione.** Il sentiero sale verso una radura. La terra trema e la collina davanti a te si alza: è il
   Cervo. Il lago si solleva in cielo: è la Balena. Le stelle si radunano in due grandi occhi: è il Gufo.
   La musica cresce fino a esplodere.
4. **Il patto.** Le loro luci tremano; all'orizzonte sale la nebbia grigia.
   Cervo: "Ci hai chiamato tu. Pochi lo fanno ancora."
   Balena: "Ti presteremo la nostra magia. Ma solo fino all'alba."
   Gufo: "Prima dell'alba cerca le nostre parole. Le abbiamo nascoste nel mondo, perché l'Ombra non le cancellasse."
   Ognuno ti tocca le mani: in ogni luogo ti presteranno i poteri del loro regno. Lumi resta: "Io sono la più piccola. Per questo vengo con te."
5. **Il viaggio.** Sali sul dorso della Balena, che ti porta al primo livello. La mappa del mondo è vista da lassù.

### La ricerca delle parole (il filo di tutto il gioco)

In ogni livello sono nascoste le **Piume di luce**: ognuna porta una frase dei Custodi. Sono messe nei posti più
difficili e belli (dietro una cascata, in cima all'albero gigante, nel buio degli abissi), e servono a finire il
gioco: senza abbastanza piume l'alba non arriva.

Insieme alle piume si trovano anche le **frasi dell'Ombra**: somigliano alle vere, ma sono storte. Così il
giocatore impara, livello dopo livello, a distinguere la speranza dalla rassegnazione.

Ci sono poi i **Ricordi**, indizi della verità per chi è attento: un adesivo del tucano identico a quello sulla
porta di camera, una sveglia ferma a 23:59 nella città del silenzio, la stessa foto della nonna trovata in una casa
abbandonata. Chi li raccoglie capisce prima degli altri dove si trova davvero.

### Il finale: la soglia dell'alba

Dopo lo spazio, il cielo comincia a schiarire. Sulla **soglia dell'alba** le piume galleggiano davanti a te, e
l'Ombra pronuncia la sua versione di ogni frase. Per ogni coppia bisogna scegliere quella vera: si può fare solo
leggendo con attenzione. Una scelta sbagliata non fa perdere: l'alba si oscura un poco, Lumi ti invita a rileggere,
e si riprova. Quando tutte le frasi sono giuste, i Custodi le leggono insieme, una per voce.

**La lettera dei Custodi**: una frase per livello (11), ognuna con la sua versione dell'Ombra, che le somiglia ma
toglie speranza. Il testo è in `src/i18n.ts` (`word0`…`word10`, `shadow0`…`shadow10`, più `wordBonus` per chi le trova
tutte). Un esempio:

- Custodi: «Non serve sentirsi abbastanza forti. Serve non voltarsi dall'altra parte.»
- Ombra: «Non serve voltarsi dall'altra parte. Serve sentirsi abbastanza forti, prima di fare qualcosa.»

Nei livelli, oltre alla piuma, c'è un **sussurro dell'Ombra** (una nube grigia): toccandolo si sente la versione storta
e Lumi avverte che qualcosa non torna. All'alba servono almeno il 60% delle piume.

### Il risveglio

La sveglia suona: sono le 6:00. La stanza è quella di sempre, e si capisce tutto: la balena di peluche, il poster
del cervo, la lampada a forma di gufo. I Custodi erano lì da sempre. Sulla scrivania, la foto con la nonna tra le
lucciole: la frase 6 era vera. Il protagonista prende il telefono e scrive a un'amica o un amico: "Stasera vieni
con me al fiume? Ti devo far vedere una cosa."

Poi la schermata **"Cosa puoi fare tu, senza magia"**, con piccole azioni concrete legate ai luoghi del viaggio,
e un'ultima riga: **"Guarda. Poi fai vedere."**

### Perché sia divertente da giocare

- Le piume sono una sfida in più, mai obbligatoria tutta insieme: ne servono abbastanza, non tutte. Chi le trova
  tutte scopre una frase in più e un piccolo epilogo.
- Ogni livello ha una meccanica sua (le ruspe che abbattono alberi mentre corri, il ghiaccio che si spezza, il
  nuoto, la gravità ridotta) e un passaggio segreto.
- Gli animali liberati hanno ognuno un piccolo aiuto (il pappagallo trova le piume vicine, il delfino ti spinge
  più veloce sott'acqua, il castoro chiude una falla).
- Boss con fasi diverse, mai solo "colpiscilo tante volte": la Gran Ruspa va attirata nel fango dove affonda,
  la Nube di Rottami va spinta verso l'atmosfera, dove diventa una pioggia di stelle cadenti.
- Niente game over e controlli semplici restano: difficile da completare al 100%, facile da finire.

## Animali e persone

- **Animali alleati.** In ogni livello ci sono animali in pericolo: un bradipo su l'ultimo albero rimasto, una
  tartaruga in una rete, un airone senza più acqua. Liberati, ti seguono avvolti da un alone di luce, rafforzano
  la magia (come oggi le persone) e aprono i passaggi naturali (es. i castori alzano una diga, gli uccelli
  formano un ponte di ali).
- **Persone.** Poche per livello, legate al luogo (guardaparco, pescatrice, ricercatore, bambini). Si convincono
  ancora parlando, e servono per le barriere fatte dall'uomo (il cancello del cantiere, la diga della palude).
- **Insieme** resta: animali e persone con te formano scala o ponte.

## I livelli (11)

L'ordine segue causa ed effetto: prima ciò che l'uomo fa alla natura (petrolio, ruspe, pompe, fumo), poi ciò che il
clima che cambia restituisce, e a chi (siccità, ghiacci, maree), poi il mare, la rinascita e lo spazio.

| # | Titolo | Ambiente | Problema | Animali da aiutare | Nemici | Poteri del luogo |
|---|---|---|---|---|---|---|
| 1 | Il fiume nero | Foresta tropicale | Petrolio nel fiume | tartaruga, airone | Melmoso | Pioggia |
| 2 | La foresta delle ruspe | Foresta pluviale | Deforestazione | bradipo, orango, pappagallo | **Ruspa**, boss **Gran Ruspa** | Germoglio, Liana |
| 3 | La palude prosciugata | Zona umida | Acqua drenata dalle pompe | airone, fenicottero, castoro | Pompa | Ninfea, Sciame |
| 4 | La città di fumo | Città costiera | Smog e traffico: il fumo che scalda il mondo | rondoni, api sui tetti | Fumarola, boss **Re Catrame** | Germoglio, Brezza |
| 5 | La terra assetata | Villaggio nella savana secca (luogo inventato) | **Siccità**: la pioggia non arriva più quando serve, i pozzi si svuotano | fennec, giraffa, uccello tessitore | Caldana (onda di calore) | Pioggia (rara), Radice |
| 6 | I ghiacci che piangono | Artico | Il ghiaccio si scioglie | orso polare, volpe artica, tricheco | Caldana | Brina |
| 7 | Il villaggio delle maree | Isola tropicale con case su palafitte (luogo inventato) | **Tempeste più forti e alte maree**: il mare sale e si mangia le case | granchio, tartaruga marina, martin pescatore | **Vortice di fumo**, boss **Occhio della Tempesta** | Mangrovia |
| 8 | Il mare di plastica | Oceano aperto | Plastica e reti fantasma | tartaruga, delfino, balena | Sacchetto, Rete fantasma | Corrente |
| 9 | La barriera senza colori | Barriera corallina e abissi | Coralli sbiancati dal caldo | pesce pagliaccio, polpo, manta | Caldana | Corrente, Lanterna |
| 10 | La città del silenzio | Città abbandonata con centrale spenta (luogo inventato) | — la natura si è ripresa tutto | lupi, cavalli selvatici, cervi, cicogne | quasi nessuno: poche nebbie grigie | nessuno: sono gli animali a guidarti |
| 11 | Il cielo affollato | Orbita intorno alla Terra | Satelliti e rottami spaziali | — (le stelle, la Terra vista da lassù) | Rottame, boss **Nube di Rottami** | Insieme |

### Le comunità più fragili (livelli 5 e 7)

Il clima cambia per tutti, ma colpisce di più chi ha meno: villaggi che vivono di ciò che cresce e di ciò che si pesca,
con case leggere e pochi mezzi per ripararsi, spesso in paesi che hanno inquinato pochissimo. Questi due livelli
lo mostrano senza pietismo:

- **Le persone non sono vittime da salvare, ma chi conosce le soluzioni.** Il protagonista le aiuta a realizzarle:
  - *La terra assetata*: si scavano mezzelune nel terreno che trattengono la poca pioggia, si piantano alberi in fila
    contro il deserto che avanza, si accende un pozzo a energia solare. La Pioggia qui è rara e costa cara: va usata
    dove la terra può trattenerla.
  - *Il villaggio delle maree*: si piantano mangrovie (Germoglio) che frenano le onde, si rialzano le palafitte, si
    porta tutti sull'altura prima che arrivi la marea. Durante la tempesta il vento spinge forte (come già oggi nel
    gioco) e l'acqua sale nel livello: bisogna salire e mettere in salvo persone e animali.
- **La tempesta in sé non è il nemico**: il nemico è il fumo che l'ha resa così forte. Il Vortice di fumo, purificato,
  diventa una pioggia leggera; l'Occhio della Tempesta, alla fine, si apre su un cielo sereno.
- **Luoghi inventati**, ispirati a regioni reali ma senza nominare paesi, senza stereotipi e senza simboli religiosi o
  di una cultura precisa: case, vestiti e strumenti nascono dal clima e dai materiali del posto.
- Consiglio "Senza magia" a fine livello: informarsi su chi subisce di più il clima che cambia, ridurre ciò che lo
  peggiora, sostenere chi aiuta queste comunità a adattarsi.

Il livello 10 è il momento di calma e meraviglia: niente boss, pochissimi pericoli, il messaggio è che la
natura sa guarire anche dopo la distruzione, se la si lascia in pace.

### Stato nel codice (2026-12-10)

| # | Animali da liberare (con quale potere) | Nemici |
|---|---|---|
| 1 | tartaruga, airone (Pioggia) | Melmoso |
| 2 | orango, pappagallo (Germoglio); il bradipo insegna la Liana | Ruspa, boss Gran Ruspa (da attirare nel fango) |
| 3 | fenicottero, castoro (pompe purificate); l'airone insegna la Ninfea | Pompa; paludi profonde |
| 4 | api, rondone (Brezza); il gufo insegna la Brezza | Fumarola, boss Re Catrame |
| 5 | fennec, giraffa (Radice); il cervo insegna la Radice | Caldana |
| 6 | orso polare, volpe artica (Brina); la beluga insegna la Brina | Caldana, ghiaccio sottile |
| 7 | granchio, tartaruga (Mangrovia); il martin pescatore insegna la Mangrovia | Vortice di fumo, boss Occhio della Tempesta; marea e onde |
| 8 | tartaruga, foca monaca (Corrente); il delfino insegna la Corrente | Sacchetto |
| 9 | pesce pagliaccio (Lanterna), manta (Corrente); il polpo insegna la Lanterna | Caldana; fondale buio |
| 10 | quattro guide: lupo, cavallo, cervo, cicogna | nebbie grigie |
| 11 | i compagni del viaggio (tartaruga, pappagallo, castoro, fennec, volpe artica, lupo) | Rottame, boss Nube di Rottami |

## Come si trasformano i nemici

| Nemico | Diventa |
|---|---|
| Melmoso (petrolio) | goccia d'acqua pulita, poi fiori |
| Ruspa | collinetta di terra con alberelli |
| Pompa | sorgente da cui sgorga acqua |
| Fumarola | nuvola bianca |
| Caldana | brezza fresca / neve |
| Vortice di fumo | pioggia leggera che fa germogliare |
| Occhio della Tempesta | si apre su un cielo sereno, con l'arcobaleno |
| Sacchetto di plastica | bolla d'aria che sale |
| Rete fantasma | si scioglie in fili di luce e libera l'animale |
| Rottame spaziale | stella cadente (nella realtà i satelliti dismessi rientrano e bruciano in atmosfera) |

## Magie: pochi poteri, nati dal luogo

- **Scintilla** è l'unico potere che resta sempre: la luce di Lumi.
- Ogni livello ha **uno o due poteri del luogo**, presi dalla sua natura. Non si ricevono gratis: **si imparano**
  nel livello stesso (vedi sotto), dal Custode di quel regno (Cervo per terra e piante, Balena per acque e ghiacci,
  Gufo per aria e cielo) o da un animale del posto, e si restituiscono uscendo.
  Così ogni livello si gioca in modo diverso, e i comandi restano semplici: Scintilla più al massimo due poteri, che
  sul touch stanno esattamente nei due pulsanti magia.

| Potere | Livelli | Cosa fa |
|---|---|---|
| Pioggia | 1, 5 | Lava il petrolio, disseta la terra; nella terra assetata è rara e costa cara |
| Germoglio | 2, 4 | Fa crescere un albero: piattaforma, ombra, aria pulita |
| Liana | 2 | Una liana scende dai rami: ci si arrampica |
| Ninfea | 3 | Sull'acqua nascono foglie di ninfea su cui saltare |
| Sciame | 3 | Api e libellule di luce cercano i mostri e impollinano |
| Brezza | 4 | Un soffio verso sinistra (come il vento del gioco) che spazza lo smog e ti solleva come una foglia |
| Radice | 5 | Un albero del deserto che trattiene l'acqua: dove cresce, la terra torna verde |
| Brina | 6 | L'acqua diventa ghiaccio su cui saltare; rinfresca le Caldane |
| Mangrovia | 7 | Mangrovie che spuntano nell'acqua bassa e frenano le onde della marea |
| Corrente | 8, 9 | Si nuota più veloci e si spinge via la plastica |
| Lanterna | 9 | La luce degli abissi rivela piattaforme luminose |
| Insieme | 11 | Tutti gli animali e le persone incontrati ti aiutano: scala, ponte, spinta finale |

**Parla** resta un'azione, non una magia. Escono Trasforma, Equilibrio e Voce (vecchi temi sociali) ed esce anche
il **Tappeto volante**: non nasce dalla natura e viene da un racconto di una cultura precisa. Dove serviva volare,
oggi ci sono la Brezza, la Balena o gli animali (gli uccelli che fanno ponte con le ali).

## Imparare: incantesimi e pozioni

Ogni livello comincia con una **parte di apprendimento**, prima dei passaggi che la richiedono: senza aver imparato,
quei passaggi restano chiusi. È anche un modo per conoscere davvero piante, alghe e animali del luogo.

- **Incantesimi** (si imparano una volta per livello, poi si lanciano consumando magia): un Custode o un animale
  mostra un gesto, una breve sequenza di tasti da ripetere a ritmo, accompagnata dalla musica. Esempi: la rana insegna
  la Pioggia, il bradipo la Liana, l'airone la Ninfea.
- **Pozioni** (effetto a tempo, si preparano con ciò che si raccoglie): nel livello si trovano gli ingredienti, piante e
  elementi naturali veri, e in un luogo adatto (un sasso cavo pieno d'acqua di sorgente, una grande conchiglia) si
  segue una **ricetta**. La ricetta è scritta come un piccolo indovinello: va letta con attenzione per mettere gli
  ingredienti giusti nell'ordine giusto, come le parole dei Custodi. Sbagliare non costa nulla: la pozione fa solo
  una nuvoletta grigia e si riprova. Gli ingredienti ricrescono, così una pozione finita si può rifare.

| Livello | Incantesimo | Pozione (ingredienti → effetto) |
|---|---|---|
| 1 Il fiume nero | Pioggia (dalla rana) | — |
| 2 La foresta delle ruspe | Germoglio (dal Cervo), Liana (dal bradipo) | — |
| 3 La palude prosciugata | Ninfea (dall'airone) | Pozione del ronzio: polline, menta d'acqua, rugiada → chiama lo Sciame |
| 4 La città di fumo | Brezza (dal Gufo) | Pozione della frescura: fiori di tiglio, menta, acqua piovana → si cammina sull'asfalto rovente (già provata nel gioco) |
| 5 La terra assetata | Radice (dal Cervo) | Pozione dell'ombra fresca: aloe, foglie di baobab, argilla → si resiste alla terra rovente |
| 6 I ghiacci che piangono | Brina (dalla Balena) | Pozione del calore: licheni, bacche, pelo caduto di bue muschiato → si nuota nell'acqua gelida |
| 7 Il villaggio delle maree | Mangrovia (dal martin pescatore) | — |
| 8 Il mare di plastica | Corrente (dal delfino) | **Pozione del respiro**: alga bruna, posidonia, sale marino e un'erba della riva → si respira sott'acqua per un tempo, una bolla d'aria intorno al viso |
| 9 La barriera senza colori | Lanterna (dal polpo) | Pozione del respiro (si rifà con le alghe del reef) |
| 10 La città del silenzio | — | — (qui si osserva: gli animali ti guidano) |
| 11 Il cielo affollato | Insieme | Pozione delle stelle: polvere di cometa, l'ultima lucciola, un respiro della Terra → si respira e si fluttua nello spazio |

Sotto la barra della magia compare il **timer della pozione** (per esempio l'aria che resta, come una fila di bolle).
Prima che finisca, Lumi avverte; se finisce sott'acqua si torna in superficie, senza perdere nulla.

## Più magia nella grafica

- Ogni animale liberato ha un alone, scie di lucciole e un piccolo suono proprio.
- Effetti per ambiente: aurora boreale (6), plancton luminoso (8–9), meduse di luce che sono solo luci, non
  animali nemici (9), pollini e spore che brillano (2–3), lampi lontani e poi l'arcobaleno (7), il cielo
  stellato del deserto (5), polvere di stelle e la Terra che respira (11).
- Quando un livello torna pulito, il colore esplode a ondate e gli animali "cantano" insieme.

## Musica: due anime che si contendono il livello

Oggi la musica è un piccolo giro generato dal codice per ogni ambiente (arpeggio, basso, qualche nota sopra).
La proposta è dare a ogni livello **due strati che suonano insieme** e si mescolano a seconda di cosa succede:

- **Lo strato della magia**: scale luminose e sospese (pentatonica, lidia), timbri morbidi come campanelle,
  celesta, arpa e cori lontani, un tappeto d'archi con riverbero ampio. Mai suoni stridenti o volumi alti.
  Ogni ambiente ha il suo colore: gocce e marimba nella foresta, campanelle di cristallo nell'Artico, suoni
  "subacquei" filtrati nell'oceano, pad lenti e sognanti nello spazio.
- **Lo strato dell'ombra**: un bordone grave, accordi minori e dissonanze lente, pulsazioni sorde come
  macchine lontane (le ruspe, le pompe). Inquietante, ma senza rumori forti né spaventi improvvisi.
- **Come si mescolano**: quando un mostro si avvicina o compare un boss, l'ombra sale e la magia si abbassa;
  ogni mostro purificato, animale liberato o persona convinta riporta su la magia. A livello pulito resta solo
  la magia, più ricca di quando si è entrati (si aggiungono strumenti man mano che torna il colore).
- **Piccoli motivi**: un tema di Lumi che ritorna; una frase di poche note quando si libera un animale (ogni
  specie la sua); un accordo che si apre quando un mostro si trasforma; una cadenza calda a fine livello.
- **La città del silenzio (10)**: quasi solo magia, molto rarefatta, con i versi degli animali nel mix.

Resta generata dal codice, come ora, così il gioco non pesa e la musica può reagire in tempo reale; va però
migliorata la sintesi (riverbero, timbri a campana, filtri morbidi) perché suoni piacevole e non "da chiptune".

## Ordine di lavoro proposto

1. Riscrivere storia, dialoghi, magie e documento di design (questo testo diventa DESIGN.md); prologo con i Custodi.
   Poi il sistema di apprendimento: incantesimi da imparare e pozioni da preparare con gli ingredienti del luogo.
2. Un livello alla volta, ciascuno provato nel browser e installato sui dispositivi:
   2 (ruspe) → 8 (oceano, introduce il nuoto) → 11 (spazio, gravità ridotta) → gli altri.
3. Prima gli animali alleati, la nuova grafica magica e la musica a due strati, perché servono a tutti i livelli.

Il nuoto (8–9), la marea che sale (7) e la gravità ridotta (11) sono meccaniche nuove: sono la parte più lunga del lavoro.
