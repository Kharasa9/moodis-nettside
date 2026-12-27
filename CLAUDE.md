# Moodis.no

Tospråklig (norsk og engelsk) statisk nettside for Moodis, et taktilt samtaleverktøy.
Eieren skriver norsk og er ikke utvikler: svar på norsk, kort og uten fagspråk.

## Slik jobber vi
1. Gjør endringen i `nettside/` på en egen gren, aldri rett på `main`.
2. Kjør `node verktoy/sjekk.mjs`, og test siden (se Testing).
3. Lag en pull request. Cloudflare lager da en forhåndsvisning. Gi eieren lenken og si kort hva som er endret.
4. Juster på samme gren til eieren er fornøyd.
5. Slå sammen til `main` **bare når eieren uttrykkelig sier at det skal publiseres**.
6. Publiseringen stopper og venter på eierens godkjenning på GitHub. **Godkjenn den aldri selv**, og ikke be om eller håndter FTP-passordet.

- Skal noe forkastes: lukk pull requesten uten å slå sammen.
- Skal noe gjenopprettes: hver publisering har et merke, `publisert-ÅÅÅÅ-MM-DD-TTMMSS`. Eieren kan kjøre «Publiser til moodis.no» med merket. Legg også innholdet tilbake i `main`, ellers kommer endringen tilbake ved neste publisering.
- Endre ikke `.github/` eller `verktoy/` uten at eieren har bedt om det.
- Prosjektet kan være offentlig: legg aldri inn passord, nøkler, private opplysninger eller interne notater.
- Publiseringen sletter ikke filer på webhotellet. Si fra hvis en fjernet fil må slettes der.

## Filer (`nettside/`, ingen undermapper)
- `index.html`: forsiden. Lasteskjerm, hero, Møt Moodis, Om Moodis, spørsmål og svar, kontakt.
- `fungerer.html`: «Utforsk Moodis». Intro, tre steg, lekeplassen, avslutning, i den rekkefølgen.
- `styles.css`, `script.js`: felles for begge sidene.
- `lekeplass.css`, `lekeplass.js`: den magnetiske lekeplassen, med egne tekster på begge språk.
- `moodis-spill.js`: spillet «Moodis-løpet», åpnes med dobbeltklikk på lasteskjermen. Skal beholdes.
- `*.webp`: de åtte figurene. `logo.png`: logoen.
- `_headers`: bare for forhåndsvisningen.

Ingen byggesteg og ingen rammeverk. Hold det slik.

## Regler
- **Språk:** norsk tekst står i HTML med `data-i18n`, engelsk i `EN` i `script.js`. Endre alltid begge.
- **Hurtigbuffer:** øk tallet i `?v=` på begge sidene når en CSS- eller JS-fil endres.
- **Filnavn:** små bokstaver uten æ, ø, å. Webhotellet skiller på store og små bokstaver.
- **Store bilder:** gjør nye bilder om til WebP i passende størrelse før de legges inn.

## Valg eieren har tatt
- Åtte figurer i fast rekkefølge: Lunis, Solstråle, Snusle, Slafs, Dråpe, Skjelvis, Fres, Knugg. Bildene skal ikke tegnes om eller endres.
- Figurene skal ikke knyttes til bestemte følelser. Tekstene beskriver bare form og uttrykk. Lunis og Knugg har ingen slik tekst ennå: vent til eieren gir den.
- Finn ikke på priser, materialer, rengjøringsråd eller påstander om effekt.
- Hver del av forsiden skal få plass på én skjerm på PC, kompakt.
- Lekeplassen: hver figur flyttes alene, også fra midten av en stabel. Figurer kan festes over, under og mellom andre. Lekeplassen skal også få plass på én skjerm.
- Piltastene opp og ned går mellom delene av forsiden, bare på PC.
- Topplinjen krymper og menyen skjules når man ruller ned, og kommer tilbake når man ruller opp.
- Forkastet, ikke legg inn igjen uten at eieren ber om det: scroll-snapping, små overtitler over seksjonene, kortere intro, figurer i kontaktdelen, siden «Slik kan det brukes», «For helsepersonell», «Bestill Moodis».
- Kontaktskjemaet åpner e-postprogrammet. Det er ingen skjematjeneste.

## Testing
Start en lokal server, for eksempel `python3 -m http.server 5173 --directory nettside`.
Se på begge sider, på begge språk, i disse størrelsene: 1280×580 (eierens skjerm), 1280×720, 552×529, 768×1024 og 390×844.
Sjekk at ingenting flyter ut til siden, at det ikke er feil i konsollen, og at endringen virker med både mus og berøring.
Si tydelig fra om noe ikke er testet.
