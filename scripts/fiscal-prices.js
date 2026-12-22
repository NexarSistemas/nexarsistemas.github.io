// Genera HTML estático: funciona sin JavaScript y se conserva al imprimir/copiar.
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const legend = "PRECIO SIN IMPUESTOS NACIONALES";
const pending = "Importe pendiente de confirmación fiscal";
const pages = ["nexar-comercio.html", "nexar-finanzas.html", "desarrollo-web.html", "nexar-kit.html", "vendedores/material-comercial.html", "seo.html"];

function fiscalText(config, key) {
  const price = config.prices[key];
  if (!price) throw new Error(`Precio sin inventariar: ${key}`);
  if (config.status !== "confirmed" || !config.evidence) return pending;
  if (!Number.isSafeInteger(price.netCents) || price.netCents < 0 || price.netCents > price.finalCents) {
    throw new Error(`Neto sin confirmar o inválido: ${key}`);
  }
  const qualifier = price.from ? "Desde " : "";
  return `${qualifier}$${(price.netCents / 100).toLocaleString("es-AR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ARS`;
}

function render(html, config) {
  return html.replace(/(<small class="fiscal-note" data-fiscal-key="([\w-]+)">)[\s\S]*?<\/small>/g,
    (_, start, key) => `${start}${legend}: ${fiscalText(config, key)}</small>`);
}

if (require.main === module) {
  const config = JSON.parse(fs.readFileSync(path.join(root, "data/fiscal-prices.json"), "utf8"));
  const check = process.argv.includes("--check");
  for (const page of pages) {
    const file = path.join(root, page);
    const original = fs.readFileSync(file, "utf8");
    const result = render(original, config);
    if (check && result !== original) throw new Error(`Leyendas desactualizadas: ${page}`);
    if (!check && result !== original) fs.writeFileSync(file, result);
  }
  if (process.argv.includes("--release") && (config.status !== "confirmed" || !config.evidence)) {
    throw new Error("Publicación fiscal bloqueada: falta confirmación del titular/contador.");
  }
}

module.exports = { fiscalText, render, pages, legend, pending };
