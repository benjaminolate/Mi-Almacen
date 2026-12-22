// El link de prueba (?demo) abre directo la tienda de ejemplo, que queda solo en el dispositivo.
// Si el dispositivo ya tiene una tienda de verdad, el link no la toca.
const test = require("node:test");
const assert = require("node:assert/strict");
const h = require("./ayuda");

test("?demo abre la tienda de ejemplo sin pasar por la pantalla de crear tienda", async () => {
  const app = await h.servirApp(), browser = await h.navegador();
  try {
    const { page } = await h.dispositivo(browser);
    await page.goto(app.url + "/?demo");
    await page.waitForSelector(".demo-banner");
    assert.equal(await page.locator("#screate").count(), 0);
    const m = await page.evaluate(async () => ({ demo:await LocalDB.getMeta("demo"), productos:S.products.length, busca:location.search }));
    assert.equal(m.demo, true);
    assert.ok(m.productos > 20, `la demo trae productos (${m.productos})`);
    assert.equal(m.busca, "", "el ?demo se quita de la dirección");
    // Los datos de ejemplo no van a ningún servidor
    assert.equal(await page.evaluate(() => LocalDB.pendingCount()), 0);
    await h.captura(page, "link-demo");
    assert.deepEqual(page.errores, []);
  } finally { await browser.close(); await app.cerrar(); }
});

test("?demo no reemplaza una tienda que ya existe", async () => {
  const app = await h.servirApp(), browser = await h.navegador();
  try {
    const { page } = await h.dispositivo(browser);
    await h.crearTienda(page, app.url, "Almacén Real");
    await page.goto(app.url + "/?demo");
    await page.waitForSelector("#tabs [data-view]");
    const m = await page.evaluate(async () => ({ demo:await LocalDB.getMeta("demo"), nombre:S.ajustes.tienda_nombre }));
    assert.equal(m.demo, false);
    assert.equal(m.nombre, "Almacén Real");
    assert.equal(await page.locator(".demo-banner").count(), 0);
    assert.deepEqual(page.errores, []);
  } finally { await browser.close(); await app.cerrar(); }
});
