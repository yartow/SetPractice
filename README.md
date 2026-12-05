# Set oefenen

Solo Set oefenen als PWA. Geen dependencies, geen build-stap.

## Lokaal
    npm start        # http://127.0.0.1:8321
    npm test

Voeg `?debug` toe aan de URL voor `window.__game` in de console.

## Op de telefoon (Android)
De app heeft HTTPS nodig voor installeren en offline gebruik, bijvoorbeeld via GitHub Pages:
1. Zet deze map in een GitHub-repository.
2. Repository → Settings → Pages → Deploy from a branch → `main` / root.
3. Open de Pages-URL in Chrome op je telefoon → menu ⋮ → **App installeren**.

Na een wijziging: verhoog het nummer in `version.js` en open de app twee keer.

## Spelregels in de app
- Tik drie kaarten aan; de app controleert meteen en legt uit wat er niet klopt.
- **Geen set** als je denkt dat er niets ligt. Heb je gelijk, dan komen er drie kaarten bij.
- **Toon antwoorden** geeft één knop per aanwezige set.
- Timer en antwoordweergave stel je in via ⚙︎.
