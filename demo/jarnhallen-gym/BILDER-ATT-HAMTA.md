# Bilder att hämta, Järnhallen Gym

Sidan är byggd för att fungera utan foton. All grafik som syns i dag är
typografi, färgfält, tjocka linjer och en ritad SVG-karta. Det finns alltså
inga tomma grå platshållarrutor att fylla, och ingenting går sönder om inga
bilder någonsin läggs in.

Fotona nedan är önskemål, inte krav. Läggs de in ska de ligga lokalt i
`demo/jarnhallen-gym/img/`, aldrig länkas från ett bildbibliotek, eftersom
CSP:n bara tillåter `img-src 'self' data:`.

## Budget

Hela mappen ska vara under cirka 500 kB. HTML, CSS, JS och den här filen
ligger i dag på 105 kB, så bilderna får tillsammans högst ta cirka 390 kB.
Håll varje fil under gränsen i tabellen, mät efteråt med:

```powershell
Get-ChildItem -Recurse "demo\jarnhallen-gym" | Measure-Object Length -Sum
```

Blir summan för hög: sänk kvaliteten i WebP-kodningen först, och hoppa över
bild 5 (entrén) sist. Entrén är den minst viktiga, kartan och texten bär
den sidan redan.

## Översikt

| Nr | Filnamn | Mått | Max kB | Sida | Var |
|---|---|---|---|---|---|
| 1 | `img/hallen-golv.webp` | 1600x1000 | 80 | index.html | I hjälten, till höger om texten |
| 2 | `img/vikter.webp` | 1200x800 | 65 | index.html | I block 01, Fri vikter |
| 3 | `img/maskiner.webp` | 1200x800 | 65 | index.html | I block 02, Maskiner |
| 4 | `img/gruppass.webp` | 1400x900 | 70 | schema.html | Bandet under sidhuvudet |
| 5 | `img/entre.webp` | 1400x900 | 70 | hitta-hit.html | Under den ritade kartan |

## 1. hallen-golv.webp

- Pexels-sökord: `empty gym squat rack concrete floor`, `gym interior barbell racks`, `industrial gym hall wide`
- Fil: `img/hallen-golv.webp`, 1600x1000, max 80 kB
- Sida och plats: `index.html`, i hjälten. Just nu ligger ett mörkt kort med
  veckostrimman i hjältens högra kolumn. Bilden ska ligga i en `figure` under
  kortet, i samma kolumn, med 3 px svart ram och ingen rundning.
- Alt-text: `Träningshall med squatracket, skivställningar och viktskivor mot en betongvägg.`
- Bildtext: `Genrebild från ett bildbibliotek. Hallen på bilden är inte Järnhallen.`
- Så justeras layouten: kolumnen blir högre, vilket är okej, hjälten är redan
  asymmetrisk. På 390 px staplas kolumnerna som i dag. Lägg på
  `loading="lazy" decoding="async"`, inte `fetchpriority`, eftersom bilden
  ligger under texten.

## 2. vikter.webp

- Pexels-sökord: `barbell weight plates close up`, `olympic barbell on rack gym`, `bumper plates gym floor`
- Fil: `img/vikter.webp`, 1200x800, max 65 kB
- Sida och plats: `index.html`, i rutnätet under "Fem ytor, inga köer", i
  blocket med nummer 01, Fri vikter. Bilden läggs efter texten i blocket, i en
  `figure` som fyller blockets bredd.
- Alt-text: `Skivstång med viktskivor i ett ställ på ett gummigolv.`
- Bildtext: `Genrebild. Utrustningen på bilden är inte den som står i hallen.`
- Så justeras layouten: blocket är `rutnat__bred` och blir högre än sina
  grannar. Rutnätet använder `align-items: stretch`, så grannblocket i samma
  rad fyller ut höjden automatiskt. Ingen annan ändring behövs.

## 3. maskiner.webp

- Pexels-sökord: `gym machines row cable machine`, `weight training machines empty gym`, `selectorized machines gym`
- Fil: `img/maskiner.webp`, 1200x800, max 65 kB
- Sida och plats: `index.html`, i blocket med nummer 02, Maskiner, efter texten.
- Alt-text: `Rad av styrkemaskiner med kabelstationer i en träningslokal.`
- Bildtext: `Genrebild. Maskinerna på bilden är inte desamma som i hallen.`
- Så justeras layouten: blocket är `rutnat__smal`. Bilden blir smal, så
  beskär den hårt och kontrollera att motivet syns redan vid 390 px. Blir den
  grötig, hoppa över just den här bilden, blocket fungerar utan.

## 4. gruppass.webp

- Pexels-sökord: `group fitness class barbell training`, `people training with barbells gym`, `group training class from behind`
- Fil: `img/gruppass.webp`, 1400x900, max 70 kB
- Sida och plats: `schema.html`, i ett eget band direkt under sidhuvudet och
  före filtret. Lägg bandet som `<section class="band band--utan-linje">` med
  en `figure` i `.shell`, ram 3 px svart, ingen rundning.
- Alt-text: `Grupp som tränar med skivstänger i en träningshall, sedda bakifrån.`
- Bildtext: `Genrebild från ett bildbibliotek. Personerna är modeller och tränar inte på Järnhallen.`
- Så justeras layouten: bandet lägger till höjd överst på sidan. Filtret och
  tabellen flyttas ner, ingenting annat påverkas. På 390 px blir bilden
  liggande, sätt `aspect-ratio` på figuren om du vill hålla höjden nere.

## 5. entre.webp

- Pexels-sökord: `industrial concrete building entrance door`, `warehouse entrance concrete facade`, `concrete wall doorway daylight`
- Fil: `img/entre.webp`, 1400x900, max 70 kB
- Sida och plats: `hitta-hit.html`, i den högra kolumnen, i en `figure` under
  den ritade kartan och ovanför rutan om tillgänglighet.
- Alt-text: `Betongfasad med en bred entrédörr i markplan.`
- Bildtext: `Genrebild. Byggnaden på bilden är inte Järnhallen.`
- Så justeras layouten: högerkolumnen blir högre än vänsterkolumnen. Det är
  redan tänkt så, kolumnerna är asymmetriska och har `align-items: start`.
  Kontrollera att sidan fortfarande inte får horisontell överflödning på 390 px.

## Efter att bilderna är inlagda

1. Lägg på `loading="lazy" decoding="async"` på alla bilder utom den i hjälten.
   Sätt `width` och `height` på varje `img` så att layouten inte hoppar.
2. Skapa `bildkallor.html` i mappen, med en rad per bild: fotografens namn,
   länk till fotots sida på Pexels och vilken licens som gäller. Länka den
   från sidfoten på alla fyra sidor.
3. Skapa `credits.txt` med samma uppgifter i textform.
4. Skriv i sidfoten att bilderna är genrebilder och att personerna på dem är
   modeller, samma formulering som i bildtexterna.
5. Kör om kontrollen: inga konsolfel, ingen horisontell överflödning på 390,
   768 och 1440, och mät mappens totala storlek en gång till.
6. `bildkallor.html` ska inte skapas innan bilderna finns. Den skapas i samma
   veva som fotona läggs in.
