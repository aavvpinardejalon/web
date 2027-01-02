// Carga automática del elemento más reciente publicado (noticias, eventos, galería o documentos)
(() => {
    function parseDMY(dateStr = "") {
        const parts = String(dateStr).split("/");
        if (parts.length !== 3) return 0;
        const [d, m, y] = parts.map(Number);
        if (!d || !m || !y) return 0;
        return new Date(y, m - 1, d).getTime();
    }

    async function fetchItems(url) {
        try {
            const res = await fetch(url, { cache: "no-store" });
            if (!res.ok) return [];
            const json = await res.json();
            return Array.isArray(json) ? json : (json.items || []);
        } catch (_) {
            return [];
        }
    }

    async function loadTopNotice() {
        const badgeEl = document.getElementById("top-notice-badge");
        const textEl = document.getElementById("top-notice-text");
        const linkEl = document.getElementById("top-notice-link");
        if (!badgeEl || !textEl || !linkEl) return;

        const [noticias, eventos, galeria, documentos] = await Promise.all([
            fetchItems("data/noticias.json"),
            fetchItems("data/eventos.json"),
            fetchItems("data/galeria.json"),
            fetchItems("data/documentos.json")
        ]);

        const now = Date.now();
        const path = window.location.pathname;
        const candidates = [];

        noticias.forEach((n) => {
            const ts = parseDMY(n.fecha);
            if (!ts) return;
            const firstTag = Array.isArray(n.etiquetas) && n.etiquetas.length
                ? String(n.etiquetas[0]).toUpperCase()
                : "NOTICIA";
            candidates.push({
                ts,
                badge: firstTag,
                text: `📢 ${n.titulo}`,
                href: path.endsWith("noticias.html") ? `#${n.id}` : `noticias.html#${n.id}`,
                label: "Ver comunicado →"
            });
        });

        eventos.forEach((ev) => {
            const ts = parseDMY(ev.fecha);
            if (!ts) return;
            const isUpcoming = ts >= now && !ev.esPasado;
            candidates.push({
                ts,
                badge: isUpcoming ? "PRÓXIMO EVENTO" : "EVENTO",
                text: `📅 ${ev.titulo} (${ev.fecha})`,
                href: path.endsWith("eventos.html") ? "#archive-events-container" : "eventos.html",
                label: "Ver evento →"
            });
        });

        galeria.forEach((g) => {
            const ts = parseDMY(g.fecha);
            if (!ts) return;
            const isVideo = g.tipo === "video";
            candidates.push({
                ts,
                badge: isVideo ? "VÍDEO" : "GALERÍA",
                text: `${isVideo ? "🎬" : "📸"} ${g.titulo}`,
                href: `galeria.html#media-${g.id}`,
                label: isVideo ? "Ver vídeo →" : "Ver foto →"
            });
        });

        documentos.forEach((doc) => {
            const ts = parseDMY(doc.fecha);
            if (!ts) return;
            candidates.push({
                ts,
                badge: "DOCUMENTO",
                text: `📄 ${doc.titulo}`,
                href: doc.archivo ? encodeURI(doc.archivo) : "index.html#barrio-util",
                label: "Ver documento →",
                external: Boolean(doc.archivo)
            });
        });

        if (!candidates.length) return;

        candidates.sort((a, b) => b.ts - a.ts);
        const latest = candidates[0];

        badgeEl.textContent = latest.badge;
        textEl.textContent = latest.text;
        linkEl.href = latest.href;
        linkEl.textContent = latest.label;
        if (latest.external) {
            linkEl.target = "_blank";
            linkEl.rel = "noopener noreferrer";
        } else {
            linkEl.removeAttribute("target");
            linkEl.removeAttribute("rel");
        }
    }

    document.addEventListener("DOMContentLoaded", loadTopNotice);
})();
