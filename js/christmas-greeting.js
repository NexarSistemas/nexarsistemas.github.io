(() => {
    "use strict";
    const expiresAt = Date.parse("2027-01-07T03:00:00Z"); // Medianoche en Argentina.
    let timer;
    let decoration;
    function update() {
        clearTimeout(timer);
        const remaining = expiresAt - Date.now();
        if (remaining <= 0) {
            if (decoration) decoration.remove();
            decoration = null;
            return;
        }
        if (!decoration) {
            decoration = document.createElement("aside");
            decoration.className = "christmas-greeting";
            decoration.setAttribute("aria-label", "Saludo de Navidad");
            decoration.innerHTML = '<svg class="christmas-greeting__scene" viewBox="0 0 180 112" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg"><g fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M34 95V52L90 20l56 32v43M28 95h124"/><path d="M90 3v17M83 11h14M85 6l10 10M95 6L85 16"/><circle cx="59" cy="62" r="7"/><path d="M53 70q-10 8-9 22h31q-3-13-16-18"/><circle cx="121" cy="59" r="7"/><path d="M115 67q-10 10-10 25h31q0-14-15-23M132 56l8 36"/><circle cx="90" cy="78" r="5"/><path d="M80 84q10 6 20 0l-4 10H84zM76 96h28"/></g></svg><p><strong>Feliz Navidad.</strong> Que el nacimiento de Jesús renueve nuestra esperanza.</p>';
            const footer = document.querySelector("footer");
            if (footer) footer.before(decoration);
            else document.body.appendChild(decoration);
        }
        timer = setTimeout(update, Math.min(remaining, 2147483647));
    }
    document.addEventListener("visibilitychange", () => {
        if (!document.hidden) update();
    });
    update();
})();
