const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const source = fs.readFileSync("js/christmas-greeting.js", "utf8");
const styles = fs.readFileSync("css/christmas-greeting.css", "utf8");
const deadline = Date.parse("2027-01-07T03:00:00Z");

test("oculta la cabecera navideña de Nexar Kit al imprimir", () => {
    assert.match(styles, /@media\s+print\s*\{\s*\.christmas-kit-header\s*\{\s*display:\s*none\s*;\s*\}\s*\}/);
});

function setup(now) {
    let current = now, element, scheduled, visibility;
    const document = {
        hidden: false,
        createElement() {
            return { setAttribute() {}, remove() { element = null; } };
        },
        documentElement: { style: { setProperty() {}, removeProperty() {} } },
        querySelector() { return { offsetHeight: 160, prepend(node) { element = node; } }; },
        addEventListener(name, callback) { if (name === "visibilitychange") visibility = callback; }
    };
    class Clock extends Date { static now() { return current; } }
    vm.runInNewContext(source, {
        document, Date: Clock,
        setTimeout(callback, delay) { scheduled = { callback, delay }; return 1; },
        clearTimeout() { scheduled = undefined; }
    });
    return {
        get element() { return element; },
        get scheduled() { return scheduled; },
        setTime(value) { current = value; },
        visibility() { visibility(); }
    };
}

test("visible antes del vencimiento y se oculta al vencer con la página abierta", () => {
    const app = setup(deadline - 1);
    assert.ok(app.element);
    assert.equal(app.scheduled.delay, 1);
    app.setTime(deadline);
    app.scheduled.callback();
    assert.equal(app.element, null);
    assert.equal(app.scheduled, undefined);
});
test("no aparece desde la medianoche argentina", () => {
    const app = setup(deadline);
    assert.equal(app.element, undefined);
    assert.equal(app.scheduled, undefined);
});
test("reevalúa al recuperar visibilidad y limita temporizadores largos", () => {
    const app = setup(deadline - 3000000000);
    assert.equal(app.scheduled.delay, 2147483647);
    app.setTime(deadline + 1);
    app.visibility();
    assert.equal(app.element, null);
    assert.equal(app.scheduled, undefined);
});
