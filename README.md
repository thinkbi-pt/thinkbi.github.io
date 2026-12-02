# ThinkBI website

Static Portuguese and English product website for https://www.thinkbi.pt/, hosted on GitHub Pages.

## Content and positioning

ThinkBI is the application and main brand. The four specialisations are Retail, Distribution, Industry and Hotels. The public copy covers analytics, a personalised AI chat, document OCR, automated management controls and alerts. Scope varies by implementation.

Retail module descriptions were checked against implementation documentation. Other sector descriptions express their business focus, without asserting an identical set of deployed modules. OCR and personalised management automation are included at the product owner's request. Do not copy client data, internal configurations or documents into this repository.

## Structure

- `index.html` / `index-en.html`: product home pages.
- `diagnostico.html` / `diagnostic.html`: demo request pages; existing URLs retained.
- `business-intelligence-portugal.html`: application overview.
- `ia-business-intelligence.html`: personalised chat, OCR and controls.
- `consultoria-power-bi.html`: transition to ThinkBI; legacy URL retained.
- `assets/site.css` / `assets/site.js`: shared presentation and interactions.

There is no build step or runtime dependency. Serve the repository with a local static HTTP server.

## Demonstrations and contact

All dashboard values and the chat conversation are fictional illustrations, not screenshots of a live client application. There is no live AI model, document processing endpoint or business data connected to this marketing site.

The demo form prepares a message in email or WhatsApp. The visitor reviews and completes sending in that application. It does not submit to a backend, store data or confirm delivery. Sector links preselect a known option. Direct contact links remain available without JavaScript.

## Validation

Run `node scripts/check-site.cjs` and `node --check assets/site.js`.
Check desktop/mobile layouts, keyboard navigation, report tabs, FAQs, the legal dialog, sector selection and contact flows. Keep both languages aligned.

The existing domain configuration and production-only Google Analytics property are preserved.
