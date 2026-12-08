# NGMA LTD website

Company website for NGMA LTD, a digitalization partner in Somalia. Static multi-page site:
no build step, no framework, no dependencies. Open `index.html` in a browser.

The design system is a copy of MK's portfolio (Portfolio-website), with the accent changed to
Somali flag blue (`#4189DD`, darker `#1F5FAF` for text on light backgrounds).

## Before launch: replace the placeholders

Contact details are placeholders. Search for `PLACEHOLDER` and replace on every page:

- Email `info@ngma.so`
- Phone `+252 61 000 0000` (`tel:+252610000000`)
- Office hours on `contact.html`

Also update `canonical`, `og:url`, `sitemap.xml` and `robots.txt` if the site moves from
`ngma-website-vtrx.onrender.com` to its own domain.

## Pages

| File | What |
|---|---|
| `index.html` | Home. Also the template for header and footer. |
| `services.html` | Tailored systems, e-services, development resources, hosting and support. |
| `work.html` | All case studies. |
| `work/*.html` | One case study per project. |
| `lab.html` | Index of the Lab prototypes. |
| `lab/*.html` | Four working client-side prototypes (reconcile, sms-meter, status-preview, field-notes). Each has its own `.js` and `.css`, no network calls, demo data only. |
| `trust.html` | Principles, data handling and what NGMA does not claim. |
| `websites.html` | Gallery of company websites (the sites themselves live in `demo/`). |
| `about.html` | Company, values, privacy. |
| `contact.html` | Contact details. |

`platform`, `solutions`, `coming-up`, `work`, `lab`, `trust`, `services`, `about` and `contact` are assembled from
`tools/pages/*.main.html` plus the header and footer in `index.html`:

```powershell
cd "C:\Users\Eshdi\Desktop\All my Folders\Projekt\NGMA-website"
node tools/build-pages.js
```

If you change the header or footer in `index.html`, run that command and copy the same change
into `websites.html`, `work/*.html` and `lab/*.html` with `node tools/sync-chrome.js`.

## Logo and icons

The mark is an N with a blue forward chevron. `images/logo.svg` and `images/favicon.svg` are edited
by hand; the PNG and ICO icons are generated with `python tools/ngma_icon.py` (needs Pillow).

## Hosting

Render static site, configured by `render.yaml` (security headers included).

## Somali layer

The site text is English only for now. Somali identity is decorative CSS in the last block of `styles.css`: the arch band (aqal frame, under page titles and at the top of the footer), a faint woven lattice on the dark contact bands, the flag star in the home eyebrow, and the sand tone `--sand`.

Somali words were removed until a Somali translator has written the copy. To add them back, wrap each one as `<span class="so" lang="so">Word</span>`: the `.so` style (sand colour, mono font, smaller inside labels and buttons) is already in `styles.css`. `lab/reconcile.js` still recognises a CSV column called "lacag" as an amount column.
