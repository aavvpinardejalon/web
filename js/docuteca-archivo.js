// Archivo completo de documentos (docuteca.html)

let allDocs = [];
let activeCategory = "all";
let searchQuery = "";

function escapeHtml(str = "") {
    return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

function normalizeText(str = "") {
    return String(str)
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();
}

function renderDocsList() {
    const container = document.getElementById("archive-docs-container");
    const countEl = document.getElementById("docs-results-count");
    const resetBtn = document.getElementById("reset-docs-filters-btn");
    if (!container) return;

    const normQuery = normalizeText(searchQuery.trim());
    const normCat = normalizeText(activeCategory);

    const filtered = allDocs.filter((doc) => {
        const matchCat =
            activeCategory === "all" ||
            normalizeText(doc.categoria || "") === normCat;

        if (!matchCat) return false;
        if (!normQuery) return true;

        const haystack = normalizeText(
            `${doc.titulo || ""} ${doc.descripcion || ""} ${doc.categoria || ""} ${doc.fecha || ""}`
        );
        return haystack.includes(normQuery);
    });

    if (countEl) {
        if (allDocs.length === 0) {
            countEl.textContent = "Sin documentos publicados todavía";
        } else {
            countEl.textContent = `Mostrando ${filtered.length} de ${allDocs.length} documentos`;
        }
    }

    if (resetBtn) {
        resetBtn.hidden = activeCategory === "all" && searchQuery.trim() === "";
    }

    if (filtered.length === 0) {
        container.innerHTML = `
            <li class="empty-archive-state">
                <span class="empty-icon" aria-hidden="true">📄</span>
                <h3>${allDocs.length === 0 ? "Docuteca en preparación" : "No se han encontrado documentos"}</h3>
                <p>${allDocs.length === 0
                    ? "Próximamente iremos publicando aquí actas, estatutos y documentos de interés vecinal."
                    : "Prueba con otra palabra clave o selecciona «Todos» en las categorías."}</p>
            </li>
        `;
        return;
    }

    container.innerHTML = filtered.map((doc) => {
        const fileUrl = doc.archivo ? encodeURI(doc.archivo) : "#";
        const ext = (doc.archivo || "").split(".").pop().toUpperCase();
        const badgeText = ext === "JPG" || ext === "JPEG" || ext === "PNG" ? "IMG" : "PDF";
        return `
            <li class="doc-item">
                <div class="doc-item-main">
                    <span class="doc-pdf-badge" aria-hidden="true">${escapeHtml(badgeText)}</span>
                    <div class="doc-item-info">
                        <span class="doc-item-meta">${escapeHtml(doc.categoria || "Documento")} · ${escapeHtml(doc.fecha || "")}</span>
                        <h2 class="doc-item-title">${escapeHtml(doc.titulo)}</h2>
                        ${doc.descripcion ? `<p class="doc-item-desc">${escapeHtml(doc.descripcion)}</p>` : ""}
                    </div>
                </div>
                <a href="${escapeHtml(fileUrl)}"
                   target="_blank"
                   rel="noopener noreferrer"
                   download
                   class="doc-download-btn"
                   aria-label="Descargar ${escapeHtml(doc.titulo)}">
                    Descargar &darr;
                </a>
            </li>
        `;
    }).join("");
}

async function initDocuteca() {
    try {
        const res = await fetch("data/documentos.json", { cache: "no-store" });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        allDocs = Array.isArray(json) ? json : (json.items || []);
    } catch (_) {
        allDocs = [];
    }

    renderDocsList();
}

function bindDocutecaEvents() {
    const menuBtn = document.querySelector(".mobile-menu-toggle");
    const mainNav = document.querySelector(".main-nav");
    if (menuBtn && mainNav) {
        menuBtn.addEventListener("click", () => {
            const isOpen = mainNav.classList.toggle("is-open");
            menuBtn.setAttribute("aria-expanded", String(isOpen));
        });
    }

    const searchInput = document.getElementById("docs-search-input");
    if (searchInput) {
        searchInput.addEventListener("input", (e) => {
            searchQuery = e.target.value;
            renderDocsList();
        });
    }

    const catBtns = document.querySelectorAll(".archive-filter-tags .tag-filter");
    catBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
            catBtns.forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            activeCategory = btn.getAttribute("data-category") || "all";
            renderDocsList();
        });
    });

    const resetBtn = document.getElementById("reset-docs-filters-btn");
    if (resetBtn) {
        resetBtn.addEventListener("click", () => {
            if (searchInput) searchInput.value = "";
            searchQuery = "";
            activeCategory = "all";
            catBtns.forEach((b) => {
                b.classList.toggle("active", b.getAttribute("data-category") === "all");
            });
            renderDocsList();
        });
    }
}

document.addEventListener("DOMContentLoaded", () => {
    bindDocutecaEvents();
    initDocuteca();
});
