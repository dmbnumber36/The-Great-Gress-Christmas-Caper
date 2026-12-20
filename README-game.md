# The Great Gress Christmas Caper — game implementation
This static game uses mobile-friendly clue pages and individual QR routes. The existing printed card destinations are preserved. Game assets reside under `assets/photos/`.

## Hosting
Use GitHub Pages, deploy from the `main` branch at the repository root. HTTPS is required for Web Crypto. The app will also work on a local HTTP loopback server (for example, `python -m http.server 8000`).

## Gameplay
* Five distinct six-checkpoint adventures; the first QR comes from the printed card and the other 25 are placed by the host.
* Seven Christmas-character detective roles, including the Chief. Field reports from the adventurers unlock the detective evidence and report stamps. A rotating series of helpers supports the youngest adventurer.
* The Chief collects the reports and numbered letters, makes a deduction and then unlocks a printed-card seal puzzle. The final photo is released after the puzzle.
* Two separate eight-panel branching stories for players who cannot attend. There is an optional guest welcome.
* Photo hints, optional tap-to-read speech synthesis, sound effect toggle, and recovery codes. No server, accounts, or cross-device tracking. Participants relay evidence in person; browser progress is local to each browser.

## Privacy
The private host placement map, actual codes, card art and names are not included. Individual payloads are encrypted using the corresponding QR link as a key; hidden links have high-entropy tokens, and are printed only on the private placement sheet. This discourages casual browsing but is not authentication or a guarantee of secrecy. Anyone with a QR can open its page, and the public repository and approved photos are publicly accessible. The actual finale payload is additionally gated by the game inputs. Do not commit private host materials.

## Testing
The JavaScript runtime interaction suite exercised all thirty checkpoint pages, matching and mismatching evidence codes, helper codes, recovery, six-report Chief validation, the twelve-card finale, both solo endings, invalid QR handling, and the guest riddle. All referenced clue photo filenames were checked against the approved files. Real-device scanning and live GitHub Pages validation remain required. The host should test the printed labels, the mobile layout and optional speech audio before the event.
