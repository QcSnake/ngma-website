// Assembles services/about/contact from index.html chrome + tools/pages/*.main.html.
// Run from project root: node tools/build-pages.js
const fs = require("fs");
const lf = (t) => t.replace(/\r\n?/g, "\n");
const tpl = lf(fs.readFileSync("index.html", "utf8"));
const head = tpl.slice(0, tpl.indexOf("<main id=\"content\">"));
const foot = tpl.slice(tpl.indexOf("</main>"));
const pages = [
  ["platform", "Platform", "The NGMA Platform | NGMA LTD", "A modular platform of proven building blocks for login, mobile money, SMS, cases, documents and reports. Faster delivery, fixed price, and you own the solution.", "price-page"],
  ["solutions", "Solutions", "Solutions | NGMA LTD", "Digital solutions for government, finance, health, education, logistics, NGOs, real estate and business in Somalia, plus our feature library.", "price-page"],
  ["coming-up", "Coming up", "Coming up | NGMA LTD", "What NGMA LTD is building next: the eService Kit, a mobile money connector, system leasing, our 2027 roadmap and upcoming insights.", "price-page"],
  ["work", "Work", "Work | NGMA LTD", "Case studies from NGMA LTD: digital platforms, e-services, booking, quoting and SMS systems, each with an honest status.", "work-page"],
  ["lab", "Lab", "Lab | NGMA LTD", "Working prototypes from NGMA LTD for Somali needs: mobile money reconciliation, SMS cost, e-service status and offline field data collection.", "price-page"],
  ["trust", "Trust", "Trust and security | NGMA LTD", "How NGMA LTD builds digital services: principles, data handling and what we do not claim.", "price-page"],
  ["services", "Services", "Services | NGMA LTD", "Tailored systems, e-services, development resources and hosting and support for businesses, organizations and government agencies in Somalia.", "price-page"],
  ["about", "About", "About | NGMA LTD", "NGMA LTD is a digitalization partner in Somalia building secure, user-friendly and scalable digital platforms and e-services.", "about-page"],
  ["contact", "Contact", "Contact | NGMA LTD", "Contact NGMA LTD in Mogadishu about a digital platform, e-service or website for your organization.", "price-page"],
];
for (const [slug, nav, title, desc, cls] of pages) {
  const main = lf(fs.readFileSync(`tools/pages/${slug}.main.html`, "utf8"));
  let h = head
    .replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`)
    .replace(/(<meta name="description" content=")[^"]*/, `$1${desc}`)
    .replace(/(<meta property="og:title" content=")[^"]*/, `$1${title}`)
    .replace(/(<meta property="og:description" content=")[^"]*/, `$1${desc}`)
    .replace(/https:\/\/ngma-website-vtrx\.onrender\.com\/"/g, `https://ngma-website-vtrx.onrender.com/${slug}.html"`)
    .replace(/\n<link rel="preload"[^\n]*/, "")
    .replace('<body class="home">', `<body class="inner-page ${cls}">`);
  let f = foot;
  const cur = (s) => s.replace(new RegExp(`(<a [^>]*href="${slug}\\.html")([^>]*>)`, "g"), `$1 aria-current="page"$2`);
  h = cur(h); f = cur(f);
  fs.writeFileSync(`${slug}.html`, h + `<main id="content">\n\n` + main + `\n</main>\n` + f.slice("</main>".length));
  console.log("wrote", slug + ".html");
}
