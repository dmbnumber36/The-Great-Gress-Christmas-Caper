# The Great Gress Christmas Caper

A family Christmas adventure combining personalized QR scavenger hunts, a collaborative holiday detective mystery, and a shared finale. This repository is intended to support a handoff to any developer if needed.

## Current status

- [x] Project concept and name agreed
- [x] Five in-person child routes and one standalone remote adventure planned
- [x] Initial child card designs created privately
- [ ] Finalize mobile website routes and stable QR URLs
- [ ] Walk through house and privately map hiding locations
- [ ] Finalize original holiday mystery, evidence and crossover mechanics
- [ ] Update and print cards; generate physical QR cut sheets
- [ ] Publish to GitHub Pages and test end to end
- [ ] Remove public site after the standalone adventure is completed

## Experience design

### In-person adventurers
Five participants will each complete six checkpoints. The first QR is inside each printed card; the other five are physical QR labels hidden in approved locations (25 total). Each participant has a unique color, icon, theme and private printed checklist. One younger adventurer receives easier picture-based clues and takes turns recruiting adult helpers. Each participant receives a physical marble-maze or combination-lock prize puzzle as appropriate; exact assignments are in the private host notes.

### Standalone adventure
One participant will not attend Christmas Day. Their one printed QR opens a self-contained mobile adventure with on-screen progression, followed by a subtle hint pointing back to the printed card to solve the physical puzzle. This participant is not a dependency for the in-person finale.

### Holiday detective game
Seven core adult detective dossiers plus an optional comic-relief witness dossier. The host stays behind the scenes. Each detective starts by scanning one QR printed in their private card; the mobile dossier gives personalized instructions, evidence, and an original festive character role. The Chief Detective collects deductions and submits the group's final answer about the missing presents. The optional witness must never be required for solving the case. Children can discover evidence for the adults, and adults can unlock optional gentle hints and assist the youngest adventurer. No hard dependency should stall either group.

### Shared finale
Each of the five attending children earns one fixed-position letter or symbol, independent of completion order. Assembling all five provides a cue to combine the printed cards with the adult detective evidence and reveal the final family clue. Final mechanics and answer are private and must be confirmed by the host. Provide a manual rescue path if a participant is absent, a phone fails or a clue is misplaced.

## Technical plan

- Simple static mobile-first web app, served from GitHub Pages; no login, external API, database, or paid server required.
- Keep the start URL stable once QR codes are printed. Use opaque route/checkpoint identifiers rather than exposing answers in URLs. Validate every known route and display a friendly invalid-code page.
- Use a themed visual treatment for each adventure, readable contrast, large touch targets, responsive layouts and fast loading. Include optional sound effects and personalized welcome messages; playback requires a tap. Always provide a text equivalent.
- For remote play, use local progress storage with a reset/restart option. For physical QR routes, each QR should open the correct checkpoint independently with a clear next instruction.
- Do not imply a server-side lock or shared device state: static sites cannot securely hide solutions, sync progress across devices, or protect client-side answers. Use offline evidence exchange and host-assisted fallback rather than a mandatory real-time sync.
- Design original illustrations, mystery text and interface; do not duplicate the commercial board game's graphics, text or rules.
- Make an accessible lightweight version usable on typical phones, with no account or app install.

## QR and deployment gate

The earlier draft cards pointed to a proposed GitHub Pages repository slug that is **not** this repository's name. The expected new project-site address is:

`https://dmbnumber36.github.io/The-Great-Gress-Christmas-Caper/`

This URL is provisional until Pages is enabled and tested. Either regenerate the printed QR codes with the confirmed canonical URL, or deliberately provide a verified compatible redirect from the old URL. Do not print final cards or cut sheets until every QR destination has been tested by scanning a physical proof.

## Private production deliverables (not in public Git history)

- Personal reference photos and generated likenesses; printable greeting card PDFs
- Host plan with participant assignments, combination-lock answers and mystery solution
- Exact house hiding locations, actual room photos and private placement notes
- Color-coded cut sheet of 25 hidden labels; clear host-only placement guide; final adult cards and revised child cards
- Test checklist and backup hints

Use fictional art or non-identifying graphics on the public site. Use first names only if needed and approved; no address, identifiable interior pictures, children's reference photographs, hidden prize details, personal data or secrets in the public repo. Do not commit real combinations, private answer keys or sensitive host notes. Deleting the site later does not guarantee removal of previously copied public content.

## Developer handoff / acceptance checklist

1. Implement and locally test the static app with fictitious sample data first.
2. Confirm canonical URL and Pages hosting configuration with the host.
3. Obtain approved puzzle content and route mappings from private host notes. Keep public site content spoiler-minimal and free of identifying details; do not include the full answer key.
4. Update all printed start links and generate numbered, color-and-icon-coded physical QR codes with adequate white quiet zones.
5. Test 30 in-person checkpoint scans, all core adult dossiers, the optional witness, standalone route, hint paths and finale. Test phone layouts, audio opt-in, invalid QR, absence scenarios and offline/rescue options.
6. Review privacy and spoilers, verify final PDF duplex orientation against sample card, and print one test card and one test QR before mass printing.
7. Host performs placement and complete dry run; only then mark ready.
8. Archive or disable publication after the standalone adventure finishes.
