// GaraChiara – demo statica. Legge le checklist pre-generate in data/*.json.

// Dove porta il pulsante "Richiedi accesso": sostituiscilo con il tuo modulo (Tally, Google Form…) o un mailto.
const LINK_ACCESSO = "mailto:ale.vanini98@gmail.com?subject=Accesso%20GaraChiara";

const $ = (sel, root = document) => root.querySelector(sel);
const home = $("#home");
const viewer = $("#viewer");

const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const MESI = ["gen", "feb", "mar", "apr", "mag", "giu", "lug", "ago", "set", "ott", "nov", "dic"];
function fmtData(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
  if (!m) return "";
  return `${+m[3]} ${MESI[+m[2] - 1]} ${m[1]}`;
}

const TIPI = { lavori: "Lavori", servizi: "Servizi", forniture: "Forniture", concessione: "Concessione", misto: "Misto" };
const CATEGORIE = {
  generale: "Requisiti generali",
  idoneita_professionale: "Idoneità professionale",
  capacita_economica: "Capacità economica e finanziaria",
  capacita_tecnica: "Capacità tecnica e professionale",
  qualificazione_SOA: "Qualificazione SOA",
  certificazioni: "Certificazioni",
  altro: "Altri requisiti",
};
const BUSTE = { amministrativa: "Busta amministrativa", tecnica: "Offerta tecnica", economica: "Offerta economica", altro: "Altri documenti" };
const LIVELLI = { esclusione: "Rischio esclusione", importante: "Importante", nota: "Da sapere" };

function groupBy(arr, key) {
  const out = new Map();
  for (const x of arr) {
    const k = x[key];
    if (!out.has(k)) out.set(k, []);
    out.get(k).push(x);
  }
  return out;
}

const OGGI = new Date().toISOString().slice(0, 10);
function badgeScadenza(data) {
  if (!data) return "";
  return data < OGGI
    ? `<span class="badge badge-ghost">Chiusa il ${esc(fmtData(data))} · esempio</span>`
    : `<span class="badge badge-warn">Offerte entro il ${esc(fmtData(data))}</span>`;
}

// ---- Stato delle spunte (solo nel browser di chi guarda) ----
function caricaSpunte(id) {
  try { return new Set(JSON.parse(localStorage.getItem(`gc:${id}`) || "[]")); } catch { return new Set(); }
}
function salvaSpunte(id, set) {
  try { localStorage.setItem(`gc:${id}`, JSON.stringify([...set])); } catch { /* storage non disponibile */ }
}

// ---- Home ----
let indice = [];
async function caricaIndice() {
  const res = await fetch("data/indice.json", { cache: "no-store" });
  indice = await res.json();
  const cards = $("#cards");
  cards.innerHTML = indice
    .map(
      (g) => `
    <a class="card" href="#gara/${esc(g.id)}">
      <div class="card-top">
        <span class="badge">${esc(TIPI[g.tipo_contratto] || g.tipo_contratto)}</span>
        ${g.n_esclusione ? `<span class="badge badge-danger">${g.n_esclusione} rischi di esclusione</span>` : ""}
        ${badgeScadenza(g.scadenza_offerte)}
      </div>
      <h3>${esc(g.titolo)}</h3>
      <p class="muted">${esc(g.stazione_appaltante)}</p>
      <dl>
        <div><dt>Importo</dt><dd>${esc(g.importo_breve)}</dd></div>
        <div><dt>Checklist</dt><dd>${g.n_requisiti} requisiti · ${g.n_documenti} documenti</dd></div>
      </dl>
    </a>`
    )
    .join("");
}

// ---- Viewer ----
function rif(id, r) {
  if (!r) return "";
  const label = [r.pagina ? `pag. ${r.pagina}` : "", r.sezione].filter(Boolean).join(" · ");
  if (!label) return "";
  const href = `pdf/${encodeURIComponent(id)}.pdf${r.pagina ? `#page=${r.pagina}` : ""}`;
  return `<a class="rif" href="${href}" target="_blank" rel="noopener" title="Apri il disciplinare a questa pagina">${esc(label)}</a>`;
}

// Testo lungo: mostra un valore sintetico e il resto in un riquadro apribile.
function lungo(testo, sintesi) {
  if (!testo) return "—";
  if (testo.length <= 90) return esc(testo);
  const titolo = sintesi || `${testo.slice(0, 70)}…`;
  return `<details class="more"><summary><strong>${esc(titolo)}</strong> <span>dettagli</span></summary><p>${esc(testo)}</p></details>`;
}

function sopralluogo(s) {
  const stato = s.previsto ? (s.obbligatorio ? "Obbligatorio" : "Facoltativo") : "Non previsto";
  if (!s.dettagli) return s.obbligatorio ? `<strong>${stato}</strong>` : stato;
  return `<details class="more"><summary><strong>${stato}</strong> <span>dettagli</span></summary><p>${esc(s.dettagli)}</p></details>`;
}

function voceSpuntabile(gid, key, spunte, inner) {
  const checked = spunte.has(key) ? "checked" : "";
  return `<li class="check ${checked ? "done" : ""}"><label><input type="checkbox" data-key="${key}" ${checked}><span class="box" aria-hidden="true"></span><div class="check-body">${inner}</div></label></li>`;
}

async function apriGara(id) {
  const res = await fetch(`data/${encodeURIComponent(id)}.json`, { cache: "no-store" });
  if (!res.ok) { location.hash = ""; return; }
  const d = await res.json();
  const meta = indice.find((g) => g.id === id) || {};
  const spunte = caricaSpunte(id);
  const g = d.gara;

  const scadenze = [...d.scadenze].sort((a, b) => (a.data || "9999").localeCompare(b.data || "9999"));
  const attenzione = [...d.attenzione].sort((a, b) => Object.keys(LIVELLI).indexOf(a.livello) - Object.keys(LIVELLI).indexOf(b.livello));
  const reqGroups = groupBy(d.requisiti.map((r, i) => ({ ...r, _k: `r${i}` })), "categoria");
  const docGroups = groupBy(d.documenti.map((x, i) => ({ ...x, _k: `d${i}` })), "busta");
  const totale = d.requisiti.length + d.documenti.length;

  const nav = [
    ["attenzione", `Attenzione <b>${attenzione.length}</b>`],
    ["scadenze", `Scadenze <b>${scadenze.length}</b>`],
    ["requisiti", `Requisiti <b>${d.requisiti.length}</b>`],
    ["documenti", `Documenti <b>${d.documenti.length}</b>`],
    ["costi", `Garanzie e costi`],
    ["valutazione", `Valutazione`],
  ];

  viewer.innerHTML = `
  <div class="wrap">
    <a href="#" class="back" data-home>← Tutte le gare</a>

    <header class="gara-head">
      <div class="card-top">
        <span class="badge">${esc(TIPI[g.tipo_contratto] || g.tipo_contratto)}</span>
        ${badgeScadenza(meta.scadenza_offerte)}
        ${g.cig.map((c) => `<span class="badge badge-ghost">CIG ${esc(c)}</span>`).join("")}
      </div>
      <h1>${esc(g.oggetto)}</h1>
      <p class="muted">${esc(meta.stazione_appaltante || g.stazione_appaltante)}</p>
      <dl class="meta">
        <div><dt>Importo a base di gara</dt><dd>${lungo(g.importo_base, meta.importo_breve)}</dd></div>
        <div><dt>Procedura</dt><dd>${lungo(g.procedura)}</dd></div>
        <div><dt>Criterio</dt><dd>${lungo(g.criterio_aggiudicazione)}</dd></div>
        <div><dt>Durata</dt><dd>${lungo(g.durata)}</dd></div>
        <div><dt>Piattaforma</dt><dd>${lungo(g.piattaforma)}</dd></div>
        <div><dt>Sopralluogo</dt><dd>${sopralluogo(g.sopralluogo)}</dd></div>
      </dl>
      ${meta.fonte ? `<p class="fonte">Fonte: <a href="${esc(meta.fonte)}" target="_blank" rel="noopener">disciplinare originale</a> · <a href="pdf/${esc(id)}.pdf" target="_blank" rel="noopener">copia locale (PDF)</a></p>` : ""}
    </header>

    <section class="riassunto">
      <h2>In breve</h2>
      <p>${esc(d.riassunto)}</p>
    </section>

    <div class="progress-bar" id="progress">
      <div class="progress-text"><strong id="prog-n">0</strong> di ${totale} voci completate</div>
      <div class="progress-track"><div class="progress-fill" id="prog-fill"></div></div>
      <button class="btn btn-small btn-ghost" id="stampa">Stampa / PDF</button>
    </div>

    <nav class="pills">${nav.map(([a, t]) => `<a href="#gara/${esc(id)}/${a}">${t}</a>`).join("")}</nav>

    <section id="sez-attenzione">
      <h2>Punti di attenzione</h2>
      <ul class="alerts">
        ${attenzione
          .map(
            (a) => `<li class="alert alert-${esc(a.livello)}">
              <span class="alert-level">${esc(LIVELLI[a.livello] || a.livello)}</span>
              <h3>${esc(a.titolo)}</h3>
              <p>${esc(a.spiegazione)}</p>
              ${rif(id, a.rif)}
            </li>`
          )
          .join("")}
      </ul>
    </section>

    <section id="sez-scadenze">
      <h2>Scadenze</h2>
      <ol class="timeline">
        ${scadenze
          .map(
            (s) => `<li>
              <div class="when">${s.data ? `<strong>${esc(fmtData(s.data))}</strong>` : "<strong>—</strong>"}${s.ora ? `<span>ore ${esc(s.ora)}</span>` : ""}</div>
              <div class="what"><h3>${esc(s.evento)}</h3>${s.note ? `<p>${esc(s.note)}</p>` : ""}${rif(id, s.rif)}</div>
            </li>`
          )
          .join("")}
      </ol>
    </section>

    <section id="sez-requisiti">
      <h2>Requisiti di partecipazione</h2>
      ${[...reqGroups]
        .map(
          ([cat, items]) => `<h3 class="group">${esc(CATEGORIE[cat] || cat)}</h3>
          <ul class="checklist">${items
            .map((r) =>
              voceSpuntabile(id, r._k, spunte, `
                <strong>${esc(r.requisito)}</strong>
                <p>${esc(r.dettaglio)}</p>
                ${r.dimostrazione ? `<p class="sub">Come si dimostra: ${esc(r.dimostrazione)}</p>` : ""}
                ${rif(id, r.rif)}`)
            )
            .join("")}</ul>`
        )
        .join("")}
    </section>

    <section id="sez-documenti">
      <h2>Documenti da presentare</h2>
      ${[...docGroups]
        .map(
          ([busta, items]) => `<h3 class="group">${esc(BUSTE[busta] || busta)}</h3>
          <ul class="checklist">${items
            .map((x) =>
              voceSpuntabile(id, x._k, spunte, `
                <strong>${esc(x.documento)}</strong>${x.obbligatorio ? "" : ` <span class="badge badge-ghost">se applicabile</span>`}
                <p>${esc(x.descrizione)}</p>
                ${x.firma ? `<p class="sub">Firma: ${esc(x.firma)}</p>` : ""}
                ${rif(id, x.rif)}`)
            )
            .join("")}</ul>`
        )
        .join("")}
    </section>

    <section id="sez-costi">
      <h2>Garanzie e costi</h2>
      <div class="table-wrap"><table>
        <thead><tr><th>Voce</th><th>Importo</th><th>Note</th></tr></thead>
        <tbody>${d.garanzie_e_costi
          .map((c) => `<tr><td><strong>${esc(c.voce)}</strong><br>${rif(id, c.rif)}</td><td>${esc(c.importo) || "—"}</td><td>${esc(c.note)}</td></tr>`)
          .join("")}</tbody>
      </table></div>
    </section>

    <section id="sez-valutazione">
      <h2>Come viene valutata l'offerta</h2>
      ${renderValutazione(id, d.valutazione)}
    </section>
  </div>`;

  // Spunte e avanzamento
  const aggiorna = () => {
    const n = spunte.size;
    $("#prog-n").textContent = n;
    $("#prog-fill").style.width = totale ? `${(n / totale) * 100}%` : "0";
  };
  viewer.addEventListener("change", onCheck);
  function onCheck(e) {
    const cb = e.target.closest("input[type=checkbox][data-key]");
    if (!cb) return;
    cb.checked ? spunte.add(cb.dataset.key) : spunte.delete(cb.dataset.key);
    cb.closest(".check").classList.toggle("done", cb.checked);
    salvaSpunte(id, spunte);
    aggiorna();
  }
  viewer._cleanup?.();
  viewer._cleanup = () => viewer.removeEventListener("change", onCheck);
  $("#stampa").addEventListener("click", () => window.print());
  aggiorna();
}

function renderValutazione(id, v) {
  if (!v.punteggio_tecnico) {
    return `<p>Aggiudicazione al <strong>minor prezzo</strong>: conta solo l'offerta economica.</p>`;
  }
  const tot = v.punteggio_tecnico + v.punteggio_economico || 100;
  const maxCrit = Math.max(1, ...v.criteri.map((c) => c.punti));
  return `
    <div class="split">
      <div class="split-tec" style="flex:${v.punteggio_tecnico}">Tecnica ${v.punteggio_tecnico}</div>
      <div class="split-eco" style="flex:${v.punteggio_economico}">Economica ${v.punteggio_economico}</div>
    </div>
    <p class="muted">Totale ${tot} punti${v.soglia_sbarramento ? ` · <strong>Soglia di sbarramento:</strong> ${esc(v.soglia_sbarramento)}` : ""}</p>
    ${v.criteri.length ? `<ul class="criteri">${v.criteri
      .map(
        (c) => `<li>
          <div class="crit-head"><span><b>${esc(c.codice)}</b> ${esc(c.criterio)}</span><span class="pts">${c.punti}</span></div>
          <div class="crit-bar"><div style="width:${(c.punti / maxCrit) * 100}%"></div></div>
          ${rif(id, c.rif)}
        </li>`
      )
      .join("")}</ul>` : ""}`;
}

// ---- Routing ----
async function route() {
  const m = /^#gara\/([\w-]+)(?:\/(\w+))?/.exec(location.hash);
  if (m) {
    if (viewer.dataset.id !== m[1]) {
      await apriGara(m[1]);
      viewer.dataset.id = m[1];
    }
    home.hidden = true;
    viewer.hidden = false;
    if (m[2]) document.getElementById(`sez-${m[2]}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
    else window.scrollTo(0, 0);
  } else {
    viewer.hidden = true;
    home.hidden = false;
    if (location.hash === "#accesso") $("#accesso").scrollIntoView({ behavior: "smooth" });
  }
}

document.addEventListener("click", (e) => {
  if (e.target.closest("[data-home]")) { e.preventDefault(); history.pushState(null, "", location.pathname); route(); window.scrollTo(0, 0); }
});
$("#cta-link").href = LINK_ACCESSO;
$("#upload").addEventListener("click", () => $(".examples").scrollIntoView({ behavior: "smooth" }));
window.addEventListener("hashchange", route);

await caricaIndice();
route();
