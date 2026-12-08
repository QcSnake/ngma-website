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
| `websites.html` | Gallery of company websites (the sites themselves live in `demo/`). |
| `about.html` | Company, values, privacy. |
| `contact.html` | Contact details. |

`services.html`, `about.html`, `contact.html` and `work.html` are assembled from
`tools/pages/*.main.html` plus the header and footer in `index.html`:

```powershell
cd "C:\Users\Eshdi\Desktop\All my Folders\Projekt\NGMA-website"
node tools/build-pages.js
```

If you change the header or footer in `index.html`, run that command and copy the same change
into `websites.html` and `work/*.html` by hand.

## Logo and icons

The mark is an N with a blue forward chevron. `images/logo.svg` and `images/favicon.svg` are edited
by hand; the PNG and ICO icons are generated with `python tools/ngma_icon.py` (needs Pillow).

## Hosting

Render static site, configured by `render.yaml` (security headers included).
