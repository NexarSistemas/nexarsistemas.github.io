const { readFileSync, writeFileSync } = require("node:fs");
const { resolve } = require("node:path");

const pages = [
  "index.html", "soluciones.html", "desarrollo-web.html", "seo.html",
  "nexar-comercio.html", "nexar-finanzas.html", "nexar-fidelizacion.html", "juegos/index.html"
];
const products = [
  ["nexar-comercio.html", "Nexar Comercio"],
  ["nexar-finanzas.html", "Nexar Finanzas"],
  ["nexar-fidelizacion.html", "Nexar Fidelización"]
];
const services = [
  ["desarrollo-web.html", "Desarrollo web"],
  ["seo.html", "Posicionamiento SEO"]
];
const localContact = new Set([
  "index.html", "soluciones.html", "desarrollo-web.html",
  "nexar-comercio.html", "nexar-finanzas.html", "nexar-fidelizacion.html"
]);
const root = resolve(__dirname, "..");
const check = process.argv.includes("--check");

for (const page of pages) {
  const prefix = page.includes("/") ? "../" : "./";
  const home = page === "index.html";
  const homeAnchor = (id) => home ? `#${id}` : `index.html#${id}`;
  const contact = localContact.has(page) ? "#contacto" : homeAnchor("contacto");
  const current = page === "juegos/index.html" ? "juegos/" : page;
  const link = (target, label, attrs = "") => {
    const href = /^(#|https:|mailto:|tel:)/.test(target) ? target : prefix + target;
    const active = current === target ? ' aria-current="page"' : "";
    return `<a href="${href}"${active}${attrs}>${label}</a>`;
  };
  const dropdown = (label, links) => [
    '<details class="services-nav">',
    `    <summary>${label}</summary>`,
    '    <div class="services-nav-links">',
    ...links.map(([target, text]) => `        ${link(target, text)}`),
    "    </div>",
    "</details>"
  ];
  const nav = [
    link("index.html", "Inicio"),
    ...dropdown("Productos", products),
    link("soluciones.html", "Soluciones"),
    ...dropdown("Servicios", services),
    link(homeAnchor("casos"), "Casos"),
    link(homeAnchor("fundador"), "Sobre Nexar")
  ];
  const column = (title, links) => [
    '        <div class="footer-column">',
    ...(title ? [`            <strong>${title}</strong>`] : []),
    ...links.map((html) => `            ${html}`),
    "        </div>"
  ];
  const file = resolve(root, page);
  const source = readFileSync(file, "utf8");
  const newline = source.includes("\r\n") ? "\r\n" : "\n";
  const header = source.match(/<header class="site-header(?: corporate-header)?">\s*<div class="container header-inner">\s*(<a class="brand"[\s\S]*?<\/a>)[\s\S]*?<\/header>(?:\r?\n<script defer src="[^"]+corporate-navigation\.js"><\/script>)?/);
  const footer = source.match(/<footer class="site-footer">[\s\S]*?(<a class="brand brand-footer"[\s\S]*?<\/a>)[\s\S]*?(    <div class="container footer-bottom">[^\r\n]*)[\s\S]*?<\/footer>/);
  if (!header || !footer) throw new Error(`No se encontró el encabezado o el footer de ${page}`);

  const updated = source.replace(header[0], [
    '<header class="site-header corporate-header">',
    '    <div class="container header-inner">',
    `        ${header[1]}`,
    '        <nav class="header-nav" aria-label="Navegación principal">',
    ...nav.map((line) => `            ${line}`),
    "        </nav>",
    '        <div class="header-actions">',
    `            ${link(contact, "Contacto", ' class="button button-small"')}`,
    '            <details class="mobile-nav">',
    "                <summary>Menú</summary>",
    '                <nav class="mobile-nav-links" aria-label="Navegación principal">',
    ...nav.map((line) => `                    ${line}`),
    "                </nav>",
    "            </details>",
    "        </div>",
    "    </div>",
    "</header>",
    `<script defer src="${prefix}assets/js/corporate-navigation.js"></script>`
  ].join(newline)).replace(footer[0], [
    '<footer class="site-footer">',
    '    <div class="container footer-grid">',
    ...column("", [footer[1], link("index.html", "Inicio"), link(homeAnchor("casos"), "Casos"),
      link(homeAnchor("fundador"), "Sobre Nexar"), link("juegos/", "Nexar Play", home ? ' id="nexar-play"' : "")]),
    ...column("Productos", products.map(([target, label]) => link(target, label))),
    ...column("Soluciones y servicios", [link("soluciones.html", "Soluciones"),
      ...services.map(([target, label]) => link(target, label))]),
    ...column("Legal", [link("privacy.html", "Privacidad"), link("terms.html", "Términos"),
      link("legal.html#cookies", "Cookies")]),
    ...column("Contacto", [link(contact, "Contacto"), link("mailto:ventas@nexarsistemas.com.ar", "Ventas"),
      link("mailto:soporte@nexarsistemas.com.ar", "Soporte"), link("tel:+5492646616948", "+5492646616948"),
      link("https://wa.me/5492646616948", "WhatsApp")]),
    "    </div>",
    footer[2],
    "</footer>"
  ].join(newline));

  if (updated === source) continue;
  if (check) {
    console.error(`Navegación corporativa desactualizada en ${page}`);
    process.exitCode = 1;
  } else {
    writeFileSync(file, updated);
  }
}
