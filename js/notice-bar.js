// Carga automática de la última noticia publicada en la barra superior de aviso
(() => {
    function parseDMY(dateStr = "") {
        const parts = String(dateStr).split("/");
        if (parts.length !== 3) return 0;
        const [d, m, y] = parts.map(Number);
        if (!d || !m || !y) return 0;
        return new Date(y, m - 1, d).getTime();
    }

    async function loadTopNotice() {
        const badgeEl = document.getElementById("top-notice-badge");
        const textEl = document.getElementById("top-notice-text");
        const linkEl = document.getElementById("top-notice-link");
        if (!badgeEl || !textEl || !linkEl) return;

        try {
            const res = await fetch("data/noticias.json");
            if (!res.ok) return;
            const json = await res.json();
            const items = Array.isArray(json) ? json : (json.items || []);
            if (!items.length) return;

            const latest = [...items].sort((a, b) => parseDMY(b.fecha) - parseDMY(a.fecha))[0];
            if (!latest) return;

            const firstTag = Array.isArray(latest.etiquetas) && latest.etiquetas.length
                ? String(latest.etiquetas[0]).toUpperCase()
                : "ÚLTIMA NOTICIA";

            badgeEl.textContent = firstTag;
            textEl.textContent = `📢 ${latest.titulo}`;

            const isNoticiasPage = window.location.pathname.endsWith("noticias.html");
            linkEl.href = isNoticiasPage ? `#${latest.id}` : `noticias.html#${latest.id}`;
        } catch (_) {
            // Si falla el fetch (p. ej. en file://), conserva el texto por defecto del HTML
        }
    }

    document.addEventListener("DOMContentLoaded", loadTopNotice);
})();
