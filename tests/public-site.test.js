const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..");
const publicPages = [
  "404.html",
  "index.html",
  "soluciones.html",
  "nexar-comercio.html",
  "nexar-finanzas.html",
  "nexar-fidelizacion.html",
  "fidelizacion/descargar/index.html",
  "desarrollo-web.html",
  "juegos/index.html",
  "nexar-tienda.html",
  "nexar-almacen.html",
  "mercadopago-exito.html",
  "mercadopago-pendiente.html",
  "mercadopago-fallo.html",
  "mercadopago-suscripcion.html",
  "confirmar-novedades.html",
  "vendedores/index.html",
  "vendedores/login.html",
  "vendedores/recuperar.html",
  "vendedores/dashboard.html",
  "vendedores/perfil.html",
  "vendedores/material-comercial.html"
];

function read(relativePath) {
  return fs.readFileSync(path.join(root, relativePath), "utf8");
}

test("las superficies públicas principales existen y usan el sistema visual compartido", () => {
  for (const page of publicPages) {
    assert.equal(fs.existsSync(path.join(root, page)), true, page);
    assert.match(read(page), /css\/site\.css/, page);
  }
});

test("los enlaces internos esenciales apuntan a archivos existentes", () => {
  const pagesToCheck = [
    "404.html",
    "index.html",
    "soluciones.html",
    "nexar-comercio.html",
    "nexar-finanzas.html",
    "nexar-fidelizacion.html",
    "fidelizacion/descargar/index.html",
    "desarrollo-web.html",
    "juegos/index.html",
    "nexar-tienda.html",
    "nexar-almacen.html",
    "mercadopago-exito.html",
    "mercadopago-pendiente.html",
    "mercadopago-fallo.html",
    "mercadopago-suscripcion.html",
    "confirmar-novedades.html"
  ];
  for (const page of pagesToCheck) {
    const html = read(page);
    const linkPattern = /href="([^"#?]+(?:\.html|\.css|\.png))[^"]*"/g;
    for (const match of html.matchAll(linkPattern)) {
      if (/^(?:https?:|mailto:|tel:)/.test(match[1])) {
        continue;
      }
      const target = match[1].startsWith("/")
        ? path.join(root, match[1].slice(1))
        : path.resolve(path.dirname(path.join(root, page)), match[1]);
      assert.equal(fs.existsSync(target), true, `${page} -> ${match[1]}`);
    }
  }
});

test("los fragmentos de rubros de Nexar Comercio siguen disponibles", () => {
  const commerce = read("nexar-comercio.html");
  assert.match(commerce, /id="modo-almacen"/);
  assert.match(commerce, /id="rubros"/);
  assert.match(read("nexar-almacen.html"), /href="\.\/nexar-comercio\.html#modo-almacen"/);
});

test("las páginas legacy redirigen a Nexar Comercio sin indexarse", () => {
  const tienda = read("nexar-tienda.html");
  assert.match(tienda, /<meta name="robots" content="noindex,follow">/);
  assert.match(tienda, /<link rel="canonical" href="https:\/\/nexarsistemas\.com\.ar\/nexar-comercio\.html">/);
  assert.match(tienda, /<meta http-equiv="refresh" content="2; url=\.\/nexar-comercio\.html">/);
  assert.match(tienda, /href="\.\/nexar-comercio\.html"/);

  const almacen = read("nexar-almacen.html");
  assert.match(almacen, /<meta name="robots" content="noindex,follow">/);
  assert.match(almacen, /<link rel="canonical" href="https:\/\/nexarsistemas\.com\.ar\/nexar-comercio\.html">/);
  assert.match(almacen, /<meta http-equiv="refresh" content="2; url=\.\/nexar-comercio\.html#modo-almacen">/);
  assert.match(almacen, /href="\.\/nexar-comercio\.html#modo-almacen"/);
});

test("los logos oficiales usan rutas existentes y mayúsculas exactas", () => {
  const expectedLogos = {
    "Nexar Sistemas": "assets/nexar_sistemas.png",
    "Nexar Comercio": "assets/nexar-tienda.png",
    "Nexar Finanzas": "assets/nexar-finanzas.png"
  };

  for (const [alt, asset] of Object.entries(expectedLogos)) {
    assert.equal(fs.existsSync(path.join(root, asset)), true, asset);
    const pages = publicPages.map(read).join("\n");
    assert.match(pages, new RegExp(`src="(?:\\.\\.?\\/)?${asset.replace("assets/", "assets\\/")}" alt="${alt}"`));
  }

  for (const page of publicPages) {
    const html = read(page);
    for (const match of html.matchAll(/<img[^>]+src="([^"]+)"/g)) {
      const target = match[1].startsWith("/")
        ? path.join(root, match[1].slice(1))
        : path.resolve(path.dirname(path.join(root, page)), match[1]);
      assert.equal(fs.existsSync(target), true, `${page} -> ${match[1]}`);
    }
  }
});

test("la página 404 es una superficie de error sin redirecciones automáticas", () => {
  const errorPage = read("404.html");

  assert.match(errorPage, /<title>Página no encontrada \| Nexar Sistemas<\/title>/);
  assert.match(errorPage, /src="\/assets\/nexar_sistemas\.png" alt="Nexar Sistemas"/);
  assert.match(errorPage, /href="\/">Volver al inicio<\/a>/);
  assert.match(errorPage, /href="\/#contacto">Contactar a Nexar/);
  assert.match(errorPage, /© 2026 Nexar Sistemas\. Todos los derechos reservados\./);
  assert.match(errorPage, /<details class="mobile-nav">[\s\S]*?href="\/#productos">Productos[\s\S]*?href="\/#servicios-web">Servicios web[\s\S]*?href="\/#planes">Planes[\s\S]*?href="\/#contacto">Contacto[\s\S]*?href="\/vendedores\/login\.html">Acceso vendedores/);
  assert.doesNotMatch(errorPage, /(?:href|src)="\.\/(?:assets|css|index\.html|vendedores\/|nexar-)/);
  assert.doesNotMatch(errorPage, /<meta[^>]+http-equiv=["']refresh/i);
  assert.doesNotMatch(errorPage, /<script\b|window\.location|location\.replace|location\.assign/i);
  assert.doesNotMatch(errorPage, /(?:\.\/|https?:\/\/)[^"']*(?:Tetris|tetris\/|sudoku\/|ruta\/)/);
  assert.equal(fs.existsSync(path.join(root, "assets/nexar_sistemas.png")), true);
  assert.equal(fs.existsSync(path.join(root, "css/site.css")), true);
});

test("las páginas comerciales comparten footer y accesos flotantes oficiales", () => {
  const commercialPages = [
    ["index.html", "./"],
    ["soluciones.html", "./"],
    ["nexar-comercio.html", "./"],
    ["nexar-finanzas.html", "./"],
    ["vendedores/index.html", "../"]
  ];

  for (const [page, rootPath] of commercialPages) {
    const html = read(page);
    assert.equal((html.match(/class="social-actions-float"/g) || []).length, 1, page);
    assert.match(html, /class="social-action social-action-whatsapp" href="https:\/\/wa\.me\/5492646616948\?text=Hola%20/);
    assert.match(html, /class="social-action social-action-instagram" href="https:\/\/www\.instagram\.com\/nexarsistemas\//);
    assert.match(html, new RegExp(`href="${rootPath}index\\.html"[^>]*>Inicio<\\/a>`), page);
    assert.match(html, new RegExp(`href="${rootPath}nexar-comercio\\.html"[^>]*>Nexar Comercio<\\/a>`), page);
    assert.match(html, new RegExp(`href="${rootPath}nexar-finanzas\\.html"[^>]*>Nexar Finanzas<\\/a>`), page);
    assert.match(html, new RegExp(`href="${rootPath}soluciones\\.html"[^>]*>Soluciones<\\/a>`), page);
    assert.match(html, new RegExp(`href="${rootPath}index\\.html#casos"|href="#casos"`), page);
    if (page !== "vendedores/index.html") {
      assert.match(html, new RegExp(`href="${rootPath}vendedores/index\\.html"[^>]*>Vendedores<\\/a>`), page);
    } else {
      assert.doesNotMatch(html, /href="\.\/"[^>]*>Vendedores<\/a>/, page);
    }
    if (page === "index.html") {
      assert.match(html, /<footer[\s\S]*?href="\.\/juegos\/" id="nexar-play">Nexar Play<\/a>/);
    } else {
      assert.match(html, new RegExp(`href="${rootPath}index\\.html#nexar-play"|href="#nexar-play"`), page);
    }
  }

  assert.doesNotMatch(read("404.html"), /class="social-actions-float"/);
  assert.doesNotMatch(read("mercadopago-exito.html"), /class="social-actions-float"/);
  assert.match(read("404.html"), /<footer class="site-footer site-footer-compact error-footer">[\s\S]*?href="\/">Inicio<\/a>/);
});

function footerCommercialModel(html) {
  const footer = html.match(/<footer class="site-footer">([\s\S]*?)<\/footer>/)?.[1] || "";
  const columns = [...footer.matchAll(/<div class="footer-column">([\s\S]*?)<\/div>/g)];

  return columns.map((column) => ({
    title: column[1].match(/<strong>([^<]+)<\/strong>/)?.[1] || "",
    links: [...column[1].matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)].map((link) => ({
      href: link[1] === "./juegos/" ? "./index.html#nexar-play" : link[1].startsWith("#") ? `./index.html${link[1]}` : link[1],
      label: link[2].replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim()
    }))
  }));
}

test("las nuevas landings mantienen el contrato del footer comercial de la home", () => {
  const homeFooter = footerCommercialModel(read("index.html"));
  assert.equal(homeFooter.length, 5);

  for (const page of ["nexar-fidelizacion.html", "desarrollo-web.html"]) {
    const html = read(page);
    assert.match(html, /<footer class="site-footer">/);
    assert.match(html, /<div class="container footer-grid">/);
    assert.match(html, /<img class="brand-logo" src="\.\/assets\/nexar_sistemas\.png" alt="Nexar Sistemas" width="610" height="190" loading="lazy" decoding="async">/);
    assert.match(html, /<div class="container footer-bottom">© 2026 Nexar Sistemas\. Todos los derechos reservados\.<\/div>/);
    assert.deepEqual(footerCommercialModel(html), homeFooter, page);
  }
});

test("las landings de fidelización y desarrollo web exponen sus contratos públicos", () => {
  const pages = {
    "nexar-fidelizacion.html": {
      title: "Nexar Fidelización | Nexar Sistemas",
      canonical: "https://nexarsistemas.com.ar/nexar-fidelizacion.html",
      required: ["Producto propio de Nexar Sistemas", "puntos", "beneficios", "canjes", "INÉDITA SAN JUAN", "fidelización personalizada en desarrollo"]
    },
    "desarrollo-web.html": {
      title: "Desarrollo web | Nexar Sistemas",
      canonical: "https://nexarsistemas.com.ar/desarrollo-web.html",
      required: ["profesionales", "empresas", "organizaciones", "formularios", "automatización", "TeCMA SAN JUAN"]
    }
  };

  for (const [page, contract] of Object.entries(pages)) {
    const html = read(page);
    assert.match(html, new RegExp(`<title>${contract.title.replace("|", "\\|")}<\\/title>`), page);
    assert.match(html, /<meta name="description" content="[^"]+">/, page);
    assert.match(html, new RegExp(`<link rel="canonical" href="${contract.canonical.replace(/\./g, "\\.")}">`), page);
    assert.match(html, /<meta property="og:title" content="[^"]+">/, page);
    assert.match(html, /<meta property="og:url" content="https:\/\/nexarsistemas\.com\.ar\/[^"]+">/, page);
    assert.match(html, /<meta name="twitter:title" content="[^"]+">/, page);
    assert.equal((html.match(/<h1\b/g) || []).length, 1, page);
    for (const text of contract.required) {
      assert.match(html, new RegExp(text, "i"), `${page}: ${text}`);
    }
  }

  const home = read("index.html");
  const solutions = read("soluciones.html");
  assert.match(home, /href="\.\/nexar-fidelizacion\.html">Consultar por Nexar Fidelización/);
  assert.match(home, /href="\.\/desarrollo-web\.html#precios">Ver precios de desarrollo web/);
  assert.match(solutions, /href="\.\/desarrollo-web\.html">Ver desarrollo web/);
  assert.match(read("sitemap.xml"), /https:\/\/nexarsistemas\.com\.ar\/nexar-fidelizacion\.html/);
  assert.match(read("sitemap.xml"), /https:\/\/nexarsistemas\.com\.ar\/desarrollo-web\.html/);
});

test("fidelización distingue modalidades, flujos y contactos", () => {
  const html = read("nexar-fidelizacion.html");
  assert.match(html, /Nexar Fidelización — Multicomercio/);
  assert.match(html, /Fidelización personalizada — Aplicación exclusiva/);
  assert.match(html, /Se prevé una modalidad por suscripción, con una inversión inicial menor frente a un desarrollo a medida/);
  assert.match(html, /class="feature-grid modalidades-grid"/);
  const css = read("css/site.css");
  assert.match(css, /\.modalidades-grid\s*\{\s*grid-template-columns: repeat\(2, minmax\(0, 1fr\)\)/);
  assert.match(css, /\.modalidades-grid \.feature-card p \+ p\s*\{\s*margin-top: 12px/);
  assert.match(css, /@media \(max-width: 700px\)[\s\S]*?\.modalidades-grid\s*\{\s*grid-template-columns: 1fr/);
  assert.match(html, /Proyecto sujeto a análisis, disponibilidad y desarrollo/);
  assert.match(html, /códigos QR para asociarse al comercio/);
  assert.match(html, /El comercio acredita puntos/);
  assert.match(html, /el comercio confirma el canje/);
  assert.match(html, /puntos y recompensas permanecen separados/);
  assert.match(html, /migración no es automática ni está incluida por defecto/);
  assert.match(html, /ninguna función adicional está garantizada por defecto/);
  assert.match(html, /href="#modalidades">Conocer las modalidades/);
  assert.match(html, /href="\.\/index\.html#contacto">Solicitar información/);
  assert.match(html, /href="https:\/\/wa\.me\/5492646616948\?text=[^"]+" target="_blank" rel="noopener">Hablar por WhatsApp/);
  assert.doesNotMatch(html, /implementación de Nexar Fidelización/);
});

test("la navegación autenticada del portal permanece visible hasta 960 px", () => {
  const portalCss = read("vendedores/css/portal-vendedor.css");
  assert.match(portalCss, /@media \(max-width: 960px\)[\s\S]*?\.portal-page \.header-nav[\s\S]*?display: flex/);

  for (const page of ["vendedores/dashboard.html", "vendedores/perfil.html", "vendedores/material-comercial.html"]) {
    const html = read(page);
    assert.match(html, />Dashboard</);
    assert.match(html, />Material comercial</);
    assert.match(html, />Perfil</);
    assert.match(html, /id="portal-logout-link">Salir</);
  }
});

test("el footer comercial distribuye sus secciones en dos columnas en tablet", () => {
  const siteCss = read("css/site.css");
  const tabletMedia = siteCss.match(/@media \(max-width: 960px\) \{([\s\S]*?)(?=\n@media )/)?.[1] || "";

  assert.match(tabletMedia, /\.site-footer:not\(\.site-footer-compact\) \.footer-grid\s*\{[\s\S]*?grid-template-columns: repeat\(2, 1fr\);/);
  assert.match(tabletMedia, /\.site-footer:not\(\.site-footer-compact\) \.footer-grid > \.footer-column:first-child\s*\{[\s\S]*?grid-column: 1 \/ -1;/);
});

test("los footers compactos mantienen la marca a ancho completo", () => {
  const siteCss = read("css/site.css");
  const compactPages = [
    "404.html",
    "confirmar-novedades.html",
    "mercadopago-exito.html",
    "mercadopago-pendiente.html",
    "mercadopago-fallo.html",
    "mercadopago-suscripcion.html"
  ];

  for (const page of compactPages) {
    const html = read(page);
    assert.match(html, /<footer class="site-footer site-footer-compact[^"]*">/, page);
    assert.match(html, /<div class="container footer-grid">\s*<a class="brand brand-footer"/, page);
  }

  assert.doesNotMatch(read("index.html"), /<footer class="site-footer site-footer-compact/);

  const desktopGrid = siteCss.match(/\.site-footer-compact \.footer-grid\s*\{([\s\S]*?)\n\}/)?.[1] || "";
  assert.match(desktopGrid, /grid-template-columns: 1\.5fr 1fr 1fr;/);

  const tabletMedia = siteCss.match(/@media \(max-width: 960px\) \{([\s\S]*?)(?=\n@media )/)?.[1] || "";
  assert.match(tabletMedia, /\.site-footer-compact \.footer-grid\s*\{[\s\S]*?grid-template-columns: 1fr 1fr;/);
  assert.match(tabletMedia, /\.site-footer-compact \.brand-footer\s*\{[\s\S]*?grid-column: 1 \/ -1;/);

  const mobileMedia = siteCss.match(/@media \(max-width: 700px\) \{([\s\S]*?)(?=\n@media )/)?.[1] || "";
  assert.match(mobileMedia, /\.site-footer-compact \.footer-grid\s*\{[\s\S]*?grid-template-columns: 1fr;/);
  assert.match(mobileMedia, /\.site-footer-compact \.brand-footer\s*\{[\s\S]*?grid-column: auto;/);

});

test("el material comercial del portal no se publica ni se indexa", () => {
  const material = read("vendedores/material-comercial.html");
  const portalScript = read("vendedores/js/portal-vendedor.js");
  const portalCss = read("vendedores/css/portal-vendedor.css");
  assert.match(material, /<meta name="robots" content="noindex,nofollow">/);
  assert.match(material, /data-portal-page="material"/);
  assert.doesNotMatch(material, /data-portal-page="(?:dashboard|profile)"/);
  assert.match(portalScript, /page === "material"/);
  assert.doesNotMatch(portalScript, /function initMaterialPage\(\)/);
  assert.match(portalScript, /if \(page === "material"\) bindLogout\(getClient\(\)\);/);
  assert.match(material, /id="commercial-sheet-comercio"/);
  assert.match(material, /id="commercial-sheet-finanzas"/);
  assert.match(material, /data-print-sheet="commercial-sheet-comercio"/);
  assert.match(material, /data-print-sheet="commercial-sheet-finanzas"/);
  assert.match(portalScript, /function bindPrintSheets\(\)/);
  assert.match(portalScript, /document\.querySelectorAll\("\[data-print-sheet\]"\)/);
  assert.match(portalScript, /window\.print\(\)/);
  assert.match(portalScript, /afterprint/);
  assert.match(portalCss, /@media print/);
  assert.match(portalCss, /@page[\s\S]*?size: A4/);
  assert.match(portalCss, /body\.portal-page\.is-printing-sheet > \*[\s\S]*?display: none !important/);
  assert.match(portalCss, /\.commercial-sheet\.is-print-target/);
  assert.match(portalCss, /\.portal-material-grid > :not\(\.is-print-target\)[\s\S]*?display: none !important/);
  assert.match(portalCss, /\.commercial-sheet-actions[\s\S]*?display: none !important/);
  assert.match(portalCss, /position: static/);
  assert.match(portalCss, /inset: auto/);
  assert.match(portalCss, /min-height: 0/);
  assert.match(portalCss, /overflow: visible/);
  assert.match(portalCss, /transform: none/);
  assert.doesNotMatch(portalCss.match(/@media print[\s\S]*/)[0], /visibility: hidden|100vh|min-height: calc/);
  for (const scriptId of [
    "sales-script-general",
    "sales-script-comercio",
    "sales-script-finanzas",
    "sales-script-seguimiento"
  ]) {
    assert.match(material, new RegExp(`id="${scriptId}"`), scriptId);
    assert.match(material, new RegExp(`data-copy-target="${scriptId}"`), scriptId);
  }
  assert.equal((material.match(/data-copy-target=/g) || []).length, 4);
  assert.match(portalScript, /function bindCopyTargets\(\)/);
  assert.match(portalScript, /navigator\.clipboard\.writeText/);
  assert.match(portalScript, /function copyTextFallback\(text\)/);
  assert.match(portalScript, /document\.execCommand\("copy"\)/);
  assert.match(material, /aria-live="polite"/);
  assert.match(portalScript, /Mensaje copiado/);
  assert.match(portalScript, /No se pudo copiar/);
  assert.match(portalCss, /\.portal-sales-scripts/);
  assert.doesNotMatch(material, /wa\.me|api\.whatsapp\.com|send\?phone/i);
  assert.doesNotMatch(material + portalScript, /jspdf|html2pdf|html2canvas/i);
  assert.match(read("robots.txt"), /Disallow: \/vendedores\/material-comercial\.html/);
  assert.doesNotMatch(read("sitemap.xml"), /material-comercial\.html/);
  assert.doesNotMatch(read("index.html"), /material-comercial\.html/);
});

test("solo se publican los contactos oficiales", () => {
  const scannedFiles = publicPages.concat([
    "js/main.js",
    "js/mercadopago-success.js",
    "js/mercadopago-subscription.js"
  ]);
  const combined = scannedFiles.map(read).join("\n");
  const emails = new Set(combined.match(/[A-Z0-9._%+-]+@(?:[A-Z0-9-]+\.)+[A-Z]{2,}/gi) || []);
  const allowedEmails = new Set([
    "ventas@nexarsistemas.com.ar",
    "soporte@nexarsistemas.com.ar",
    "vendedores@nexarsistemas.com.ar"
  ]);
  for (const email of emails) {
    assert.equal(allowedEmails.has(email.toLowerCase()), true, email);
  }
  assert.doesNotMatch(combined, /549264(?:4123456|5858874)/);
  assert.match(combined, /5492646616948/);
});

test("los parámetros contractuales de Mercado Pago se preservan", () => {
  const script = read("js/mercadopago-success.js");
  for (const parameter of [
    "status",
    "collection_status",
    "payment_id",
    "collection_id",
    "merchant_order_id",
    "external_reference",
    "preference_id"
  ]) {
    assert.match(script, new RegExp(`"${parameter}"`), parameter);
  }
});

test("los retornos de Mercado Pago vuelven al inicio sin enlaces a Nexar Comercio", () => {
  const script = read("js/mercadopago-success.js");
  assert.match(script, /window\.location\.href = "\.\/index\.html"/);

  for (const page of ["mercadopago-exito.html", "mercadopago-pendiente.html", "mercadopago-fallo.html"]) {
    const html = read(page);
    assert.match(html, /Nexar Sistemas/);
    assert.match(html, /id="payment-countdown">20</);
    assert.match(html, /Volver a Nexar Sistemas/);
    assert.doesNotMatch(html, /href="\.\/nexar-comercio\.html/);
  }
});

test("el retorno de suscripción agradece la adhesión y vuelve al inicio", () => {
  const html = read("mercadopago-suscripcion.html");
  const script = read("js/mercadopago-subscription.js");

  assert.match(html, /¡Gracias por suscribirte!/);
  assert.match(html, /id="subscription-countdown">15</);
  assert.match(html, /src="\.\/js\/mercadopago-subscription\.js"/);
  assert.match(html, /Volver a Nexar Sistemas/);
  assert.doesNotMatch(html, /href="\.\/nexar-comercio\.html/);
  assert.match(script, /let remainingSeconds = 15/);
  assert.match(script, /window\.location\.href = "\.\/index\.html"/);
});

test("la confirmación de novedades requiere una acción explícita y no expone secretos", () => {
  const html = read("confirmar-novedades.html");
  const script = read("js/confirmar-novedades.js");

  assert.match(html, /<meta name="referrer" content="no-referrer">/);
  assert.match(html, /<link rel="stylesheet" href="\.\/css\/site\.css">/);
  assert.match(html, /<article class="payment-panel" aria-live="polite" aria-atomic="true">/);
  assert.match(html, /<form[^>]+method="post"[^>]+action="https:\/\/qwlngclrhpezelqddlsp\.supabase\.co\/functions\/v1\/newsletter-preference"/);
  assert.match(html, /<input type="hidden" name="confirm_token" id="confirm-token">/);
  assert.match(html, /id="newsletter-close-note" hidden>Ya podés cerrar esta pestaña o ventana\.<\/p>/);
  assert.match(html, /id="newsletter-email" hidden/);
  assert.match(html, />Confirmar</);
  assert.match(html, /src="\.\/js\/confirmar-novedades\.js"/);
  assert.match(script, /\^\[A-Za-z0-9_-\]\{1,100\}\$/);
  assert.match(script, /window\.history\.replaceState/);
  assert.match(script, /const previewEndpoint = "https:\/\/qwlngclrhpezelqddlsp\.supabase\.co\/functions\/v1\/newsletter-preference-preview"/);
  assert.match(script, /fetch\(`\$\{previewEndpoint\}\?token=\$\{encodeURIComponent\(token\)\}`/);
  assert.match(script, /method: "GET"/);
  assert.match(script, /const confirmationEndpoint = "https:\/\/qwlngclrhpezelqddlsp\.supabase\.co\/functions\/v1\/newsletter-preference"/);
  assert.match(script, /method: "POST"/);
  assert.match(script, /confirm_token: confirmToken\.value/);
  assert.match(script, /!response\.ok \|\| !result \|\| \(Object\.prototype\.hasOwnProperty\.call\(result, "ok"\) && result\.ok !== true\)/);
  assert.doesNotMatch(script, /Object\.hasOwn\(/);
  assert.doesNotMatch(script, /params\.get\("status"\)|params\.get\("action"\)/);
  assert.doesNotMatch(script, /XMLHttpRequest|\.submit\s*\(/);
  assert.doesNotMatch(html + script, /service_role|SUPABASE_ANON_KEY|RESEND_API_KEY|api[_-]?key/i);
});

test("la confirmación de novedades verifica la solicitud antes de habilitar el formulario", async () => {
  const script = read("js/confirmar-novedades.js");
  const runPage = async ({ search = "", state = null, fetchImpl } = {}) => {
    const elements = new Map();
    const panelClasses = new Set();
    const panel = {
      classList: {
        toggle(name, enabled) {
          if (enabled) panelClasses.add(name);
          else panelClasses.delete(name);
        }
      }
    };
    for (const id of [
      "newsletter-badge",
      "newsletter-icon",
      "newsletter-title",
      "newsletter-message",
      "newsletter-email",
      "newsletter-confirmation-form",
      "confirm-token",
      "newsletter-close-note"
    ]) {
      const listeners = {};
      elements.set(id, {
        hidden: true,
        setAttribute() {},
        addEventListener(event, callback) {
          listeners[event] = callback;
        },
        closest() {
          return panel;
        },
        listeners,
        textContent: "",
        value: ""
      });
    }

    let onDOMContentLoaded;
    let replacedState;
    let replacedUrl;
    const fetchCalls = [];
    const body = { dataset: {} };
    vm.runInNewContext(script, {
      URLSearchParams,
      fetch: async (...args) => {
        fetchCalls.push(args);
        return fetchImpl(...args);
      },
      document: {
        body,
        addEventListener(event, callback) {
          assert.equal(event, "DOMContentLoaded");
          onDOMContentLoaded = callback;
        },
        getElementById(id) {
          return elements.get(id);
        }
      },
      window: {
        history: {
          state,
          replaceState(nextState, unused, nextUrl) {
            replacedState = nextState;
            replacedUrl = nextUrl;
          }
        },
        location: {
          search,
          pathname: "/confirmar-novedades.html",
          hash: ""
        }
      }
    });
    await onDOMContentLoaded();
    return { body, elements, fetchCalls, panelClasses, replacedState, replacedUrl };
  };

  const token = "valid_base64url-token";
  const preview = (payload, ok = true) => async () => ({ ok, json: async () => payload });
  const firstLoad = await runPage({
    search: `?token=${token}`,
    fetchImpl: preview({ ok: true, status: "pending", action: "opt_in", email_masked: "m***@ejemplo.com" })
  });
  assert.equal(firstLoad.replacedState.newsletterConfirmationToken, token);
  assert.equal(firstLoad.replacedUrl, "/confirmar-novedades.html");
  assert.equal(firstLoad.elements.get("newsletter-confirmation-form").hidden, false);
  assert.equal(firstLoad.elements.get("confirm-token").value, token);
  assert.equal(firstLoad.elements.get("newsletter-title").textContent, "Confirmar suscripción");
  assert.equal(firstLoad.elements.get("newsletter-email").textContent, "m***@ejemplo.com");
  assert.equal(firstLoad.fetchCalls[0][0], "https://qwlngclrhpezelqddlsp.supabase.co/functions/v1/newsletter-preference-preview?token=valid_base64url-token");
  assert.equal(firstLoad.fetchCalls[0][1].method, "GET");

  const submit = async (page) => {
    let prevented = false;
    await page.elements.get("newsletter-confirmation-form").listeners.submit({
      preventDefault() { prevented = true; }
    });
    assert.equal(prevented, true);
  };
  const plainTextResponse = (ok, text) => ({
    ok,
    headers: { get: () => "text/plain; charset=utf-8" },
    text: async () => text
  });

  const confirmedOptIn = await runPage({
    search: `?token=${token}`,
    fetchImpl: async (url) => url.startsWith("https://qwlngclrhpezelqddlsp.supabase.co/functions/v1/newsletter-preference-preview")
      ? { ok: true, json: async () => ({ ok: true, status: "pending", action: "opt_in", email_masked: "m***@ejemplo.com" }) }
      : plainTextResponse(true, "Suscripción confirmada. Ya podés recibir Novedades Nexar.")
  });
  await submit(confirmedOptIn);
  assert.equal(confirmedOptIn.fetchCalls.length, 2);
  assert.equal(confirmedOptIn.fetchCalls[1][0], "https://qwlngclrhpezelqddlsp.supabase.co/functions/v1/newsletter-preference");
  assert.equal(confirmedOptIn.fetchCalls[1][1].method, "POST");
  assert.equal(confirmedOptIn.fetchCalls[1][1].body, `confirm_token=${token}`);
  assert.equal(confirmedOptIn.elements.get("newsletter-title").textContent, "Suscripción confirmada");
  assert.equal(confirmedOptIn.elements.get("newsletter-confirmation-form").hidden, true);
  assert.equal(confirmedOptIn.elements.get("newsletter-close-note").hidden, false);
  assert.equal(confirmedOptIn.panelClasses.has("newsletter-confirmation-complete"), true);

  const confirmedOptOut = await runPage({
    search: `?token=${token}`,
    fetchImpl: async (url) => url.includes("-preview")
      ? { ok: true, json: async () => ({ ok: true, status: "pending", action: "opt_out", email_masked: "m***@ejemplo.com" }) }
      : plainTextResponse(true, "Baja confirmada. Dejaste de recibir Novedades Nexar.")
  });
  await submit(confirmedOptOut);
  assert.equal(confirmedOptOut.elements.get("newsletter-title").textContent, "Baja confirmada");

  const alreadyConfirmed = await runPage({
    search: `?token=${token}`,
    fetchImpl: async (url) => url.includes("-preview")
      ? { ok: true, json: async () => ({ ok: true, status: "pending", action: "opt_in", email_masked: "m***@ejemplo.com" }) }
      : plainTextResponse(true, "Esta solicitud ya fue confirmada.")
  });
  await submit(alreadyConfirmed);
  assert.equal(alreadyConfirmed.elements.get("newsletter-title").textContent, "Solicitud ya confirmada");

  for (const postResponse of [
    plainTextResponse(true, "Respuesta no reconocida."),
    plainTextResponse(false, "Suscripción confirmada. Ya podés recibir Novedades Nexar.")
  ]) {
    const failedConfirmation = await runPage({
      search: `?token=${token}`,
      fetchImpl: async (url) => {
        if (url.includes("-preview")) {
          return { ok: true, json: async () => ({ ok: true, status: "pending", action: "opt_in", email_masked: "m***@ejemplo.com" }) };
        }
        return postResponse;
      }
    });
    await submit(failedConfirmation);
    assert.equal(failedConfirmation.elements.get("newsletter-title").textContent, "No se pudo confirmar la solicitud");
    assert.equal(failedConfirmation.elements.get("newsletter-confirmation-form").hidden, true);
    assert.equal(failedConfirmation.elements.get("newsletter-close-note").hidden, true);
    assert.equal(failedConfirmation.body.dataset.statusDefault, "rejected");
  }

  const optOut = await runPage({
    search: `?token=${token}`,
    fetchImpl: preview({ ok: true, status: "pending", action: "opt_out", email_masked: "m***@ejemplo.com" })
  });
  assert.equal(optOut.elements.get("newsletter-confirmation-form").hidden, false);
  assert.equal(optOut.elements.get("newsletter-title").textContent, "Confirmar baja");
  assert.equal(optOut.elements.get("newsletter-email").textContent, "m***@ejemplo.com");

  const refresh = await runPage({
    state: firstLoad.replacedState,
    fetchImpl: preview({ ok: true, status: "pending", action: "opt_in", email_masked: "m***@ejemplo.com" })
  });
  assert.equal(refresh.elements.get("newsletter-confirmation-form").hidden, false);
  assert.equal(refresh.elements.get("confirm-token").value, token);
  assert.equal(refresh.fetchCalls.length, 1);

  const confirmedLoad = await runPage({
    search: `?token=${token}`,
    fetchImpl: preview({ ok: true, status: "confirmed" })
  });
  assert.equal(confirmedLoad.elements.get("newsletter-title").textContent, "Solicitud ya confirmada");
  assert.equal(confirmedLoad.elements.get("newsletter-confirmation-form").hidden, true);
  assert.notEqual(confirmedLoad.body.dataset.statusDefault, "rejected");
  assert.equal(confirmedLoad.elements.get("newsletter-icon").textContent, "✓");

  const unexpectedConfirmed = await runPage({
    search: `?token=${token}`,
    fetchImpl: preview({ ok: false, status: "confirmed" }, false)
  });
  assert.equal(unexpectedConfirmed.elements.get("newsletter-title").textContent, "No se pudo verificar la solicitud");
  assert.equal(unexpectedConfirmed.elements.get("newsletter-confirmation-form").hidden, true);
  assert.equal(unexpectedConfirmed.body.dataset.statusDefault, "rejected");

  for (const [status, title] of [
    ["expired", "Enlace vencido"],
    ["invalid", "Enlace inválido"],
    ["error", "No se pudo verificar la solicitud"]
  ]) {
    const invalidLoad = await runPage({ search: `?token=${token}`, fetchImpl: preview({ ok: false, status }, false) });
    assert.equal(invalidLoad.elements.get("newsletter-title").textContent, title, status);
    assert.equal(invalidLoad.elements.get("newsletter-confirmation-form").hidden, true, status);
    assert.equal(invalidLoad.body.dataset.statusDefault, "rejected", status);
  }

  const replacedInvalidToken = await runPage({
    search: "?token=no válido",
    state: { newsletterConfirmationToken: "old_valid_token", unrelated: "preserved" },
    fetchImpl: preview({})
  });
  assert.equal(Object.prototype.hasOwnProperty.call(replacedInvalidToken.replacedState, "newsletterConfirmationToken"), false);
  assert.equal(replacedInvalidToken.replacedState.unrelated, "preserved");
  const invalidRefresh = await runPage({ state: replacedInvalidToken.replacedState, fetchImpl: preview({}) });
  assert.equal(invalidRefresh.elements.get("newsletter-confirmation-form").hidden, true);
  assert.equal(invalidRefresh.fetchCalls.length, 0);

  for (const fetchImpl of [
    async () => { throw new Error("network"); },
    async () => ({ ok: true, json: async () => { throw new Error("invalid json"); } })
  ]) {
    const invalidLoad = await runPage({ search: `?token=${token}`, fetchImpl });
    assert.equal(invalidLoad.elements.get("newsletter-title").textContent, "No se pudo verificar la solicitud");
    assert.equal(invalidLoad.elements.get("newsletter-confirmation-form").hidden, true);
    assert.equal(invalidLoad.body.dataset.statusDefault, "rejected");
  }

  for (const search of ["", "?token=no válido"]) {
    const invalidLoad = await runPage({ search, fetchImpl: preview({}) });
    assert.equal(invalidLoad.elements.get("newsletter-title").textContent, "Enlace inválido");
    assert.equal(invalidLoad.elements.get("newsletter-message").textContent, "El enlace no es válido.");
    assert.equal(invalidLoad.elements.get("newsletter-confirmation-form").hidden, true);
    assert.equal(invalidLoad.body.dataset.statusDefault, "rejected");
  }

  const craftedStatus = await runPage({ search: "?status=confirmed&action=opt_out", fetchImpl: preview({}) });
  assert.equal(craftedStatus.elements.get("newsletter-title").textContent, "Enlace inválido");
  assert.equal(craftedStatus.body.dataset.statusDefault, "rejected");
  assert.equal(craftedStatus.fetchCalls.length, 0);
  assert.doesNotMatch(script, /params\.get\("status"\)|params\.get\("action"\)/);
});

test("los IDs funcionales del portal de vendedores se preservan", () => {
  const combined = publicPages.filter((page) => page.startsWith("vendedores/")).map(read).join("\n");
  for (const id of [
    "portal-login-form",
    "portal-recovery-form",
    "portal-summary",
    "portal-update-profile-form",
    "portal-change-password-form"
  ]) {
    assert.match(combined, new RegExp(`id="${id}"`), id);
  }
});

test("la home mantiene los accesos y formularios comerciales nuevos", () => {
  const html = read("index.html");
  const vendorLanding = read("vendedores/index.html");
  const frontendScript = read("assets/js/home-forms.js");
  const runtimeConfig = read("assets/js/runtime-config.js");
  const sql = read("docs/supabase_home_vendedores_novedades.sql");

  assert.match(html, />WhatsApp: \+5492646616948<\/a>/);
  assert.match(html, /href="\.\/vendedores\/index\.html">Vendedores/);
  assert.doesNotMatch(html, /id="vendedores"|id="sellerApplicationForm"/);
  assert.match(vendorLanding, /<title>Vendedores \| Nexar Sistemas<\/title>/);
  assert.match(vendorLanding, /<a class="skip-link" href="#contenido">Saltar al contenido<\/a>/);
  assert.match(vendorLanding, /<main id="contenido">/);
  assert.doesNotMatch(vendorLanding, /http-equiv="refresh"|noindex,nofollow/);
  assert.match(vendorLanding, /<link rel="canonical" href="https:\/\/nexarsistemas\.com\.ar\/vendedores\/">/);
  assert.match(vendorLanding, /href="\.\/login\.html">Ingresar al portal/);
  assert.match(vendorLanding, /id="sellerApplicationForm"/);
  assert.match(vendorLanding, /name="nombre"/);
  assert.match(vendorLanding, /name="email"/);
  assert.match(vendorLanding, /name="whatsapp"/);
  assert.match(vendorLanding, /name="localidad_provincia"/);
  assert.match(vendorLanding, /name="mensaje"/);
  assert.match(vendorLanding, /src="\.\.\/assets\/js\/home-forms\.js"/);
  assert.doesNotMatch(html, /href="\.\/vendedores\/login\.html">Acceso vendedores/);
  assert.match(html, /href="\.\/vendedores\/index\.html">Vendedores/);
  assert.match(html, /id="newsletterForm"/);
  assert.match(html, /id="newsletter-consent"/);
  assert.match(html, /Podés darte de baja cuando quieras\./);
  assert.match(html, /src="\.\/assets\/js\/runtime-config\.js"/);
  assert.match(html, /src="\.\/assets\/js\/home-forms\.js"/);
  assert.match(frontendScript, /https:\/\/nexarsistemas\.netlify\.app\/\.netlify\/functions\/home-form-submissions/);
  assert.doesNotMatch(frontendScript, /\/rest\/v1\//);
  assert.doesNotMatch(frontendScript, /anonKey|service_role|RESEND_API_KEY/i);
  assert.doesNotMatch(frontendScript, /result\.duplicate/);
  assert.match(frontendScript, /Tu solicitud fue recibida\. Te contactaremos pronto\./);
  assert.match(frontendScript, /¡Listo! Procesamos tu suscripción\./);
  assert.match(runtimeConfig, /backendOrigin/);
  assert.match(runtimeConfig, /functionBasePath: "\/\.netlify\/functions"/);
  assert.match(runtimeConfig, /https:\/\/api\.nexarsistemas\.com\.ar/);
  assert.match(sql, /enable row level security/);
  assert.match(sql, /create unique index if not exists solicitudes_vendedores_email_unico_idx/);
  assert.match(sql, /create unique index if not exists suscripciones_novedades_email_unico_idx/);
  assert.match(sql, /private\.notify_admin_email\(\)/);
});

test("la landing de vendedores no inventa un destino de referidos", () => {
  const vendorLanding = read("vendedores/index.html");
  assert.doesNotMatch(vendorLanding, /Referidos/);
  assert.match(vendorLanding, /Ya soy vendedor/);
  assert.match(vendorLanding, /Quiero ser vendedor/);
  assert.match(vendorLanding, /href="\.\/login\.html">Ingresar al portal/);
});

test("la home separa productos propios de soluciones Nexar Sistemas", () => {
  const html = read("index.html");
  const productsSection = html.match(/<section class="section" id="productos">([\s\S]*?)<\/section>/)?.[1] || "";
  const solutionsSection = html.match(/<section class="section section-soft" id="soluciones">([\s\S]*?)<\/section>/)?.[1] || "";

  assert.match(html, /<a href="\.\/soluciones\.html">Soluciones<\/a>/);
  const hero = html.match(/<section class="hero" id="inicio">([\s\S]*?)<\/section>/)?.[1] || "";
  assert.match(hero, /Desarrollamos soluciones digitales <em>para hacer más simple tu trabajo\.<\/em>/);
  assert.match(hero, /Productos propios/);
  assert.match(hero, /<a class="button" href="#contacto">Contanos qué necesitás<\/a>/);
  assert.match(hero, /<a class="button button-outline" href="#casos">Ver nuestros trabajos<\/a>/);
  assert.match(html, /id="soluciones"/);
  assert.match(html, /id="contacto"/);
  assert.match(html, /id="casos"/);
  assert.match(productsSection, /Productos propios/);
  assert.match(productsSection, /Nexar Comercio/);
  assert.match(productsSection, /Nexar Finanzas/);
  assert.doesNotMatch(productsSection, /Webs para tu proyecto|Desarrollo web|Sistemas a medida/);
  assert.match(solutionsSection, /Soluciones Nexar Sistemas/);
  assert.match(solutionsSection, /Desarrollo web/);
  assert.match(solutionsSection, /Sistemas a medida/);
  assert.match(solutionsSection, /Digitalización de procesos/);
  assert.match(solutionsSection, /Automatización/);
  assert.doesNotMatch(solutionsSection, /Nexar Hosting/);
});

test("la navegación principal prioriza el recorrido comercial", () => {
  const html = read("index.html");
  const desktopNav = html.match(/<nav class="header-nav"[^>]*>([\s\S]*?)<\/nav>/)?.[1] || "";
  const mobileNav = html.match(/<nav class="mobile-nav-links"[^>]*>([\s\S]*?)<\/nav>/)?.[1] || "";
  const primaryNavigation = [
    { label: "Productos", href: "#productos" },
    { label: "Soluciones", href: "./soluciones.html" },
    { label: "Casos", href: "#casos" },
    { label: "Sobre Nexar", href: "#fundador" },
    { label: "Contacto", href: "#contacto" }
  ];

  for (const nav of [desktopNav, mobileNav]) {
    const links = [...nav.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)]
      .map((match) => ({
        label: match[2].replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim(),
        href: match[1]
      }))
      .filter(({ label }) => primaryNavigation.some((item) => item.label === label));

    assert.deepEqual(links, primaryNavigation);
    assert.doesNotMatch(nav, /href="#planes">Planes<\/a>/);
  }
  const allLinks = (nav) => [...nav.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([^<]+)<\/a>/g)]
    .map((match) => ({ label: match[2].trim(), href: match[1] }));
  assert.deepEqual(allLinks(desktopNav), primaryNavigation);
  assert.deepEqual(allLinks(mobileNav), [...primaryNavigation,
    { label: "Preguntas", href: "#preguntas" },
    { label: "Nexar Play", href: "./juegos/" },
    { label: "Vendedores", href: "./vendedores/index.html" }
  ]);

  assert.match(html, /<section class="section founder-section" id="fundador"/);
  assert.match(html, /<a href="\.\/juegos\/">Nexar Play<\/a>/);
  const products = html.match(/<section class="section" id="productos">([\s\S]*?)<\/section>/)?.[1] || "";
  assert.equal((products.match(/class="product-card(?: finance-card)?"/g) || []).length, 3);
  for (const product of ["comercio", "finanzas", "fidelizacion"]) {
    assert.match(products, new RegExp(`href="\\./nexar-${product}\\.html"`));
  }
  for (const anchor of ["comparacion", "planes"]) {
    assert.equal((html.match(new RegExp(`id="${anchor}"`, "g")) || []).length, 1);
    assert.match(products, new RegExp(`id="${anchor}"`));
    assert.doesNotMatch(html, new RegExp(`<section[^>]*id="${anchor}"`));
  }
  assert.match(products, /multicomercio[\s\S]*desarrollo exclusivo[\s\S]*evaluación y disponibilidad/);
  assert.match(products, /Demo gratuita durante 30 días/);
  for (const product of ["comercio", "finanzas"]) {
    const landing = read(`nexar-${product}.html`);
    assert.match(landing, /id="planes"/);
    for (const plan of ["Básica", "Pro", "Full"]) assert.ok(landing.includes(plan));
  }
  assert.match(html, /href="\.\/juegos\/" id="nexar-play">Nexar Play<\/a>/);
  assert.match(html, /<a class="header-vendor-link" href="\.\/vendedores\/index\.html">Vendedores<\/a>/);
  assert.match(html, /<nav class="mobile-nav-links"[\s\S]*?href="\.\/vendedores\/index\.html">Vendedores<\/a>/);
  assert.match(html, /<footer class="site-footer">[\s\S]*?href="\.\/vendedores\/index\.html">Vendedores<\/a>/);
  assert.match(html, /<section class="section section-soft" id="casos">/);
  const tecmaCase = html.match(/<article class="case-card" data-case="tecma">([\s\S]*?)<\/article>/)?.[1] || "";
  const ineditaCase = html.match(/<article class="case-card" data-case="inedita">([\s\S]*?)<\/article>/)?.[1] || "";
  assert.match(tecmaCase, /TeCMA SAN JUAN/);
  assert.match(tecmaCase, /Implementado/);
  assert.match(tecmaCase, /formularios y automatización/);
  assert.match(tecmaCase, /href="https:\/\/www\.tecmasanjuan\.com\.ar\/" target="_blank" rel="noopener noreferrer"/);
  assert.doesNotMatch(tecmaCase, /En desarrollo/);
  assert.match(ineditaCase, /INÉDITA SAN JUAN/);
  assert.match(ineditaCase, /En desarrollo/);
  assert.match(ineditaCase, /app de fidelización/);
  assert.match(ineditaCase, /Nexar Sistemas está desarrollando una aplicación de fidelización personalizada/);
  assert.doesNotMatch(ineditaCase, /implementación de Nexar Fidelización/);
  assert.doesNotMatch(ineditaCase, /instagram\.com\/ineditasanjuan/);
  assert.doesNotMatch(html, /Contarnos (tu|la) necesidad/);
  assert.match(html, /Contanos qué necesitás/);

  assert.match(html, /<section class="hero" id="inicio">[\s\S]*?<\/section>\s*<section class="section section-soft" id="soluciones">[\s\S]*?<\/section>\s*<section class="section" id="productos">/);
  const sectionOrder = ["soluciones", "productos", "casos", "fundador", "contacto"];
  const sectionOffsets = sectionOrder.map((id) => html.indexOf(`id="${id}"`));
  assert.ok(sectionOffsets.every((offset) => offset >= 0));
  assert.deepEqual([...sectionOffsets].sort((a, b) => a - b), sectionOffsets);
});

test("la home conserva preguntas, consentimiento y contacto accesible", () => {
  const html = read("index.html");
  const faq = html.match(/<section class="section" id="preguntas">([\s\S]*?)<\/section>/)?.[1] || "";
  assert.deepEqual([...faq.matchAll(/<summary>([^<]+)<\/summary>/g)].map((m) => m[1]), [
    "¿Realizan webs para profesionales?", "¿Las webs tienen un precio fijo?", "¿Cómo solicito más información?"
  ]);
  for (const id of ["fundador", "preguntas", "contacto", "productos", "casos", "comparacion", "planes", "clientes", "servicios-web", "nexar-play"]) {
    assert.equal((html.match(new RegExp(`id="${id}"`, "g")) || []).length, 1, id);
  }
  assert.match(html, /<form class="newsletter-form" id="newsletterForm" novalidate>[\s\S]*?id="newsletter-status" aria-live="polite"[\s\S]*?id="newsletter-email"[^>]*required[\s\S]*?id="newsletter-consent" name="consentimiento" required/);
  assert.match(html, /href="https:\/\/wa\.me\/5492646616948"[^>]*>\s*<span[^>]*>W<\/span>WhatsApp: \+5492646616948<\/a>/);
  assert.doesNotMatch(html, /<section class="final-cta">/);
  const css = read("css/site.css");
  assert.match(css, /:focus-visible/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
  assert.match(css, /\.home-page :is\([^)]*#contacto[^)]*\)\s*\{\s*scroll-margin-top: 88px/);
});

test("la página de soluciones presenta una propuesta orientada a problemas reales", () => {
  const html = read("soluciones.html");

  assert.match(html, /<title>Soluciones digitales \| Nexar Sistemas<\/title>/);
  assert.match(html, /<meta name="description" content="[^"]+">/);
  assert.match(html, /<link rel="canonical" href="https:\/\/nexarsistemas\.com\.ar\/soluciones\.html">/);
  assert.match(html, /<meta property="og:title" content="Soluciones digitales \| Nexar Sistemas">/);
  assert.match(html, /<meta property="og:url" content="https:\/\/nexarsistemas\.com\.ar\/soluciones\.html">/);
  assert.match(html, /<meta property="og:image" content="https:\/\/nexarsistemas\.com\.ar\/assets\/nexar_sistemas\.png">/);
  assert.match(html, /Contanos cómo trabajás hoy/);
  assert.match(html, /Desarrollo web/);
  assert.match(html, /Sistemas a medida/);
  assert.match(html, /Digitalización de procesos/);
  assert.match(html, /Automatización/);
  assert.match(html, /Servicio de Nexar Sistemas/);
  assert.doesNotMatch(html, /Nexar Hosting|planes de Hosting|precio.*Hosting/i);
  assert.match(html, /<a href="\.\/soluciones\.html" aria-current="page">Soluciones<\/a>/);
  assert.match(read("index.html"), /href="\.\/soluciones\.html">Ver todas las soluciones/);
  assert.match(read("sitemap.xml"), /https:\/\/nexarsistemas\.com\.ar\/soluciones\.html/);
});

test("la home unifica los casos y conserva el ancla de clientes", () => {
  const html = read("index.html");
  const siteCss = read("css/site.css");
  const section = html.match(/<section class="section section-soft" id="casos">([\s\S]*?)<\/section>/)?.[1] || "";
  const cards = [...section.matchAll(/<article class="case-card" data-case="([^"]+)">([\s\S]*?)<\/article>/g)];

  assert.equal((html.match(/id="casos"/g) || []).length, 1);
  assert.equal((html.match(/id="clientes"/g) || []).length, 1);
  assert.match(section, /<span class="fragment-anchor" id="clientes" aria-hidden="true"><\/span>/);
  assert.doesNotMatch(html, /<section[^>]*id="clientes"|class="product-card client-card"/);
  assert.deepEqual(cards.map((card) => card[1]), ["tecma", "inedita"]);
  for (const [, , card] of cards) {
    assert.match(card, /<strong>Necesidad:<\/strong>/);
    assert.match(card, /<strong>Trabajo de Nexar:<\/strong>/);
    assert.match(card, /class="case-status/);
  }
  for (const logo of ["tecma-logo.png", "inedita_san_juan.png"]) {
    assert.equal(fs.existsSync(path.join(root, "assets/clientes", logo)), true);
    assert.equal((section.match(new RegExp(logo.replace(".", "\\."), "g")) || []).length, 1);
  }
  assert.match(cards[0][2], /alt="Logo de TeCMA SAN JUAN"/);
  assert.match(cards[1][2], /alt="Logo de INÉDITA SAN JUAN"/);
  assert.doesNotMatch(cards[1][2], /<a\s/);
  assert.match(siteCss, /\.case-card\[data-case="inedita"\] \.case-card-logo\s*\{[\s\S]*?width: 180px/);
  assert.match(siteCss, /@media \(max-width: 960px\)[\s\S]*?\.case-grid\s*\{\s*grid-template-columns: 1fr;/);
  assert.doesNotMatch(html, /Proyecto confirmado|En conversación|Próximamente/);
});

test("las páginas públicas usan el CTA argentino aprobado", () => {
  assert.doesNotMatch(read("index.html"), /Contarnos (tu|la) necesidad/);
  assert.doesNotMatch(read("soluciones.html"), /Contarnos (tu|la) necesidad/);
  assert.match(read("soluciones.html"), /Contanos (tu|la) necesidad/);
});

test("la presentación institucional refleja la definición actual de Nexar", () => {
  const html = read("index.html");

  assert.match(html, /Nexar Sistemas desarrolla software y soluciones digitales/);
  assert.match(html, /Rolando Navarta/);
  assert.match(html, /dirige el desarrollo y evolución de sus productos y proyectos/);
  assert.doesNotMatch(html, /Nexar Sistemas es un proyecto independiente/);
});

test("la home conserva el enlace limpio de LinkedIn del fundador", () => {
  const html = read("index.html");
  const profileUrl = "https://www.linkedin.com/in/rolojnb/";
  const badgeScript = "https://platform.linkedin.com/badges/js/profile.js";

  assert.match(html, new RegExp(profileUrl.replace(/[.?]/g, "\\$&")));
  assert.match(html, /class="founder-profile-fallback"/);
  assert.match(html, /Fundador y desarrollador de Nexar Sistemas/);
  assert.doesNotMatch(html, new RegExp(badgeScript.replace(/[.?]/g, "\\$&")));
  assert.doesNotMatch(html, /https:\/\/www\.linkedin\.com\/in\/rolando-navarta-b033b3428\//);
  assert.doesNotMatch(html, /ar\.linkedin\.com\/in\/rolando-navarta-b033b3428\?trk=profile-badge/);
  assert.doesNotMatch(html, /data-vanity|data-version|LI-profile-badge/);
});

test("Nexar Play centraliza los juegos publicados y el contacto de personalización", () => {
  const home = read("index.html");
  const games = read("juegos/index.html");
  const portalIndex = read("vendedores/index.html");

  assert.match(home, /href="\.\/juegos\/">Nexar Play/);
  assert.match(games, /<link rel="canonical" href="https:\/\/nexarsistemas\.com\.ar\/juegos\/">/);

  for (const [name, url] of [
    ["Tetris Deluxe", "https://tetris.nexarsistemas.com.ar/"],
    ["Sudoku Nexar", "https://sudoku.nexarsistemas.com.ar/"],
    ["Nexar Ruta", "https://ruta.nexarsistemas.com.ar/"],
    ["Crucigrama Nexar", "https://nexarsistemas.com.ar/nexar-crucigrama/"],
    ["Viborita Neón", "https://nexarsistemas.com.ar/viborita-neon/"],
    ["Pulso Neón", "https://nexarsistemas.com.ar/pulso-neon/"],
    ["Memoria Neón", "https://nexarsistemas.com.ar/memoria-neon/"],
    ["Parejas Neón", "https://nexarsistemas.com.ar/parejas-neon/"],
    ["Pasaporte San Juan", "https://pasaporte.nexarsistemas.com.ar/"]
  ]) {
    assert.match(games, new RegExp(`<h3>${name}<\\/h3>[\\s\\S]*?href="${url.replace(/[./]/g, "\\$&")}" target="_blank" rel="noopener noreferrer"`));
  }

  assert.match(games, /Demo gratuita/);
  assert.match(games, /personalización se cotiza según el alcance/);
  assert.match(games, /href="\.\.\/index\.html#contacto">Solicitar personalización<\/a>/);
  assert.match(read("sitemap.xml"), /https:\/\/nexarsistemas\.com\.ar\/juegos\//);
  assert.equal(fs.existsSync(path.join(root, "Tetris")), false);
  assert.equal(fs.existsSync(path.join(root, "sudoku")), false);
  assert.equal(fs.existsSync(path.join(root, "nexar-crucigrama")), false);
  assert.doesNotMatch(portalIndex, /http-equiv="refresh"|noindex,nofollow/);
  assert.match(portalIndex, /<title>Vendedores \| Nexar Sistemas<\/title>/);
  assert.match(portalIndex, /href="\.\/login\.html">Ingresar al portal/);
  assert.match(portalIndex, /id="sellerApplicationForm"/);
});

test("IndexNow conserva una clave pública y un workflow posterior al despliegue", () => {
  const key = read("14b6140b-84c3-4548-9b01-4d27442e8b1d.txt").trim();
  const workflow = read(".github/workflows/indexnow.yml");
  const submitter = read("scripts/indexnow-submit.js");

  assert.match(key, /^[A-Za-z0-9-]{8,128}$/);
  assert.match(workflow, /deployment_status:/);
  assert.match(workflow, /deployment_status\.state == 'success'/);
  assert.match(workflow, /deployment\.environment == 'github-pages'/);
  assert.match(submitter, /https:\/\/api\.indexnow\.org\/indexnow/);
  assert.match(workflow, /curl --fail/);
  assert.match(workflow, /scripts\/indexnow-select\.js/);
  assert.match(workflow, /INDEXNOW_DRY_RUN/);
});

test("las secciones pendientes solo se ocultan en pantalla, no al imprimir", () => {
  const css = read("css/site.css");
  const opacityRules = [...css.matchAll(/([^{}]+)\{\s*opacity:\s*0\s*;\s*}/g)]
    .filter((match) => match[1].includes(".section.reveal-pending"));

  assert.equal(opacityRules.length, 1);
  assert.match(css, /@media screen\s*\{\s*\.home-page \.section\.reveal-pending\s*\{\s*opacity:\s*0\s*;\s*}\s*}/);
});


test("la descarga de Nexar Fidelización resuelve la última APK estable desde GitHub Releases", () => {
  const page = read("fidelizacion/descargar/index.html");
  assert.ok(page.includes("https://api.github.com/repos/NexarSistemas/nexar-fidelizacion/releases/latest"));
  assert.ok(page.includes('asset.name === "app-release.apk"'));
  assert.ok(page.includes("browser_download_url"));
  assert.ok(page.includes("sha256:"));
  assert.ok(page.includes('https://nexarsistemas.com.ar/fidelizacion/descargar/'));
  assert.ok(read("nexar-fidelizacion.html").includes('href="./fidelizacion/descargar/">Descargar para Android'));
  assert.ok(read("sitemap.xml").includes("https://nexarsistemas.com.ar/fidelizacion/descargar/"));
});

async function ejecutarDescarga(fetch) {
  const page = read("fidelizacion/descargar/index.html");
  const script = page.match(/<script>([\s\S]*?)<\/script>/)[1];
  const elements = Object.fromEntries(["button", "version", "status", "integrity", "sha"].map((name) => [
    "download-" + name,
    { hidden: true, attributes: { "aria-disabled": "true" }, removeAttribute(name) { delete this.attributes[name]; if (name === "href") delete this.href; } }
  ]));
  vm.runInNewContext(script, { fetch, document: { getElementById: (id) => elements[id] } });
  await new Promise((resolve) => setImmediate(resolve));
  return elements;
}

test("la descarga selecciona el APK oficial de la última Release", async () => {
  const url = "https://github.com/NexarSistemas/nexar-fidelizacion/releases/download/v2/app-release.apk";
  const elements = await ejecutarDescarga(async (apiUrl) => {
    assert.equal(apiUrl, "https://api.github.com/repos/NexarSistemas/nexar-fidelizacion/releases/latest");
    return { ok: true, json: async () => ({ name: "2.0", assets: [
      { name: "otro.apk", browser_download_url: "https://example.com/otro.apk" },
      { name: "app-release.apk", browser_download_url: url, size: 1048576, digest: "sha256:abcd" }
    ] }) };
  });
  assert.equal(elements["download-button"].href, url);
  assert.equal(elements["download-button"].attributes["aria-disabled"], undefined);
  assert.equal(elements["download-version"].textContent, "2.0");
  assert.equal(elements["download-sha"].textContent, "ABCD");
  assert.equal(elements["download-integrity"].hidden, false);
});

test("si falla la API se ofrece la descarga dinámica sin afirmar una versión", async () => {
  for (const fetch of [async () => { throw new Error("red"); }, async () => ({ ok: false })]) {
    const elements = await ejecutarDescarga(fetch);
    assert.equal(elements["download-button"].href, "https://github.com/NexarSistemas/nexar-fidelizacion/releases/latest/download/app-release.apk");
    assert.equal(elements["download-button"].attributes["aria-disabled"], undefined);
    assert.match(elements["download-status"].textContent, /No pudimos verificar la versión.*última Release estable/);
    assert.doesNotMatch(elements["download-version"].textContent + elements["download-status"].textContent, /1\.9\.2/);
  }
  assert.doesNotMatch(read("fidelizacion/descargar/index.html"), /1\.9\.2(?:\+|%2B)12|releases\/download\/v1\.9\.2/i);
});

test("si la Release no contiene el APK oficial no ofrece otro archivo", async () => {
  for (const assets of [[], [{ name: "otro.apk", browser_download_url: "https://example.com/otro.apk" }], [{ name: "app-release.apk" }]]) {
    const elements = await ejecutarDescarga(async () => ({ ok: true, json: async () => ({ assets }) }));
    assert.equal(elements["download-button"].href, undefined);
    assert.equal(elements["download-button"].attributes["aria-disabled"], "true");
    assert.match(elements["download-status"].textContent, /no tiene un APK publicado/);
  }
});
