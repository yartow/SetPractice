# Set oefenen

Solo Set oefenen als PWA. Geen dependencies, geen build-stap.

## Lokaal
    npm start        # http://127.0.0.1:8321
    npm test

Voeg `?debug` toe aan de URL voor `window.__game` in de console.

## Op de telefoon
De app heeft HTTPS nodig voor installeren en offline gebruik, bijvoorbeeld via GitHub Pages:
1. Zet deze map in een GitHub-repository.
2. Repository → Settings → Pages → Deploy from a branch → `main` / root.

Na een wijziging: verhoog het nummer in `version.js`. Open de app daarna twee keer en sluit hem tussendoor
helemaal af (wegvegen uit de recente apps); alleen wegwisselen is niet genoeg.

### Android
Open de Pages-URL in Chrome → menu ⋮ → **App installeren**.

### iPhone
Safari toont geen installatieknop; je voegt de app zelf toe:
1. Open de Pages-URL in **Safari**.
2. Tik op de deelknop (vierkant met pijl omhoog). Zie je die niet, tik dan eerst op **⋯**.
3. Kies **Zet op beginscherm**.
4. Staat er een schakelaar **Open als webapp**, laat die aan.
5. Tik op **Voeg toe**.

Open de app de eerste keer met internet, daarna werkt hij ook offline. Trillen werkt niet op de iPhone.
De app op het beginscherm kan een eigen opslag hebben, los van Safari.

## Spelregels in de app
- Tik drie kaarten aan; de app controleert meteen en legt uit wat er niet klopt.
- **Geen set** als je denkt dat er niets ligt. Heb je gelijk, dan komen er drie kaarten bij.
- **Toon antwoorden** geeft één knop per aanwezige set.
- Timer en antwoordweergave stel je in via ⚙︎.
