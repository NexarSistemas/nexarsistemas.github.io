const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const { execFileSync, spawnSync } = require("node:child_process");
const { fiscalText, render, pages, legend, pending } = require("../scripts/fiscal-prices");
const config = require("../data/fiscal-prices.json");
const root = path.resolve(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const counts = [4, 3, 6, 31, 12, 6];

test("el inventario incluye todas las superficies HTML con precios", () => {
  const pricedPages = fs.readdirSync(root, { recursive: true })
    .filter((file) => file.endsWith(".html") && !file.startsWith(".git") && /\$\s*\d|(?:ARS|USD)\s*\d|priceCurrency/.test(read(file)))
    .map((file) => file.replaceAll("\\", "/")).sort();
  assert.deepEqual(pricedPages, [...pages].sort());
});

test("cada precio comercial tiene leyenda estática, también sin JavaScript", () => {
  pages.forEach((page, i) => {
    const html = read(page);
    const blocks = [...html.matchAll(/<span class="fiscal-price"><span class="fiscal-final">([^<]+)<\/span><small class="fiscal-note" data-fiscal-key="([\w-]+)">([^<]+)<\/small><\/span>/g)];
    assert.equal(blocks.length, counts[i], page);
    assert.equal((html.replace(/<small class="fiscal-note"[^>]*>[^<]*<\/small>/g, "").match(/\$\d/g) || []).length, blocks.length, `precio descubierto en ${page}`);
    for (const [, final, key, note] of blocks) {
      const cents = Number(final.match(/\$([\d.]+)/)[1].replaceAll(".", "")) * 100;
      assert.equal(cents, config.prices[key].finalCents, key);
      assert.equal(note, `${legend}: ${fiscalText(config, key)}`);
    }
    assert.match(html, /href="(?:\.\/|\.\.\/)css\/fiscal-prices\.css"/);
    assert.equal(render(html, config), html, page);
  });
});

test("el criterio confirmado conserva los netos iguales a los finales", () => {
  assert.equal(config.status, "confirmed");
  assert.ok(config.evidence);
  assert.equal(Object.keys(config.prices).length, 19);
  for (const [key, price] of Object.entries(config.prices)) {
    assert.equal(price.netCents, price.finalCents, key);
    assert.notEqual(fiscalText(config, key), pending);
  }
  assert.equal(spawnSync(process.execPath, ["scripts/fiscal-prices.js", "--check", "--release"], { cwd: root }).status, 0);
});

test("SEO muestra seis precios orientativos y aplica Desde a todos los importes", () => {
  const html = read("seo.html");
  assert.deepEqual([...html.matchAll(/class="fiscal-final">(Desde \$[\d.]+)</g)].map((match) => match[1]), [
    "Desde $149.900", "Desde $79.900", "Desde $249.900", "Desde $149.900", "Desde $399.900", "Desde $249.900"
  ]);
  assert.equal((html.match(/Desde \$\d/g) || []).length, 12);
  assert.doesNotMatch(html, /(?<!Desde )\$\d/);
});

test("solo se muestran centavos confirmados con evidencia, sin presumir alícuota", () => {
  const example = { status: "confirmed", evidence: "Fixture de prueba; no es criterio fiscal real", prices: { example: { finalCents: 100000, netCents: 92345 } } };
  assert.equal(fiscalText(example, "example"), "$923,45 ARS");
  example.prices.example.netCents = 100000;
  assert.equal(fiscalText(example, "example"), "$1.000,00 ARS");
  for (const value of [null, -1, 100001, 100.2, NaN]) {
    example.prices.example.netCents = value;
    assert.throws(() => fiscalText(example, "example"), /Neto sin confirmar/);
  }
  assert.throws(() => fiscalText(example, "missing"), /sin inventariar/);
});

test("el generador verifica las páginas versionadas", () => {
  execFileSync(process.execPath, ["scripts/fiscal-prices.js", "--check"], { cwd: root });
});
