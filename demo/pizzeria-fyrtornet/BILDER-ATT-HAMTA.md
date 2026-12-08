# Bildplan för Pizzeria Fyrtornet

Sajten är färdig att använda utan foton. Menytavlan och den handskrivna typografin bär layouten. Inga bildplatshållare visas.

## Valfritt foto på startsidan

- Pexels-sökord: `pizza dough hands flour preparation`.
- Lokal fil: `img/pizzadeg.webp`, 720 x 540 px, högst 90 kB.
- Sida och plats: index.html, i sidokolumnen efter vägvisarens lista. Ersätt SVG-pilen och texten "Din pizza, dina regler" med fotot.
- Alt-text, om motivet stämmer: "Händer formar en pizzabotten på ett mjölat bakbord."
- Layoutjustering: bilden får width: 100%, height: auto och aspect-ratio: 4 / 3 i style.css. Behåll sidokolumnens befintliga bredd. På mobil ska bilden begränsas till 350 px bredd och hamna efter vägvisaren. Ge bilden width och height, loading="lazy" och decoding="async".
- Presentera inte stockfotot som ett foto av den påhittade restaurangen. Lägg till en synlig bildtext: "Inspirationsbild."

## Källor

När foton finns skapas bildkallor.html i denna mapp, med fotografens namn, exakt Pexels-fotosida och licenslänk. Lägg då en länk i sidfoten på alla fyra sidor. Kontrollera motiv och alt-text mot den hämtade bilden. Håll mappen under cirka 500 kB. Hämta inga bilder från externa adresser i sidans HTML.
