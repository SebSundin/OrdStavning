# Bokstavsleken

Ett enkelt och lekfullt svenskt stavningsspel byggt för en 3-åring som gillar bokstäver och ord. Optimerat för telefon och iPad, helt utan byggsteg och redo för GitHub Pages.

## Funktioner

- **Välj ordlängd:** `3`, `4`, `5`, `6` eller `7+` bokstäver (146 svenska barnord).
- **Välj bokstavstyp:** Stora (`ABC`), små (`abc`) eller slumpat per ord (`Aa`).
- **4 bokstavsalternativ per steg:** Stora, pekvänliga knappar i 2×2-rutnät inklusive `Å`, `Ä`, `Ö`.
- **Tydlig visuell feedback:** Rätt bokstav hoppar in i sin ruta, fel bokstav skakar mjukt och tonas ner/inaktiveras, och ett färdigt ord firas med konfetti och stjärnor.
- **Ingen upprepning:** Orden blandas som en kortlek per längd och kommer ihåg senast spelade ord så omstart inte börjar med samma ord igen.
- **Nytt ord när som helst:** Enkel knapp uppe till höger för att slumpa fram ett annat ord.

## Publicera på GitHub Pages

1. Initiera git i mappen och pusha till ett nytt GitHub-repo på grenen `main`:
   ```bash
   git init -b main
   git add .
   git commit -m "Första versionen av Bokstavsleken"
   git remote add origin https://github.com/<ditt-användarnamn>/<ditt-repo>.git
   git push -u origin main
   ```
2. Gå till **Settings → Pages** i ditt GitHub-repo.
3. Under **Build and deployment → Source**, välj **GitHub Actions**.
4. Varje push till `main` publicerar nu automatiskt hemsidan till GitHub Pages.

## Lägga till egna ord eller bilder

1. Lägg din bildfil (SVG, PNG eller WebP) i `assets/images/`.
2. Lägg till en rad i `words.js`, t.ex.:
   ```js
   { word: "KATT", image: "assets/images/min-katt.png" },
   ```
3. Pusha till `main`.

## Licens för bilder

Vektorbilderna i `assets/images/` kommer från [Google Noto Color Emoji](https://github.com/googlefonts/noto-emoji) (Apache 2.0-licens).
