// Ce fichier affiche le contenu de contenu.json. Pour changer les textes, modifiez contenu.json (ou passez par admin.html).
const $ = id => document.getElementById(id);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// **gras** et ==couleur==
const riche = v => esc(v)
    .replace(/\*\*(.+?)\*\*/g, '<strong class="font-semibold">$1</strong>')
    .replace(/==(.+?)==/g, '<strong class="text-bio-600 dark:text-bio-400 font-semibold">$1</strong>');
const icone = v => 'fa-solid fa-' + (String(v || '').replace(/^.*fa-/, '').replace(/[^a-z0-9-]/gi, '') || 'circle');
const liste = v => Array.isArray(v) ? v : [];
const idDrive = v => { const m = String(v || '').match(/\/d\/([\w-]+)|[?&]id=([\w-]+)|^([\w-]{20,})$/); return m ? (m[1] || m[2] || m[3]) : ''; };
const lienWeb = v => /^https?:\/\//i.test(v || '') ? v : '';

const stock = {
    lire(k) { try { return localStorage.getItem(k); } catch { return null; } },
    ecrire(k, v) { try { localStorage.setItem(k, v); } catch { } }
};

/* ---------- Thème, menu, fenêtres ---------- */
function applyTheme(isDark) {
    document.documentElement.classList.toggle('dark', isDark);
    $('theme-icon-dark').classList.toggle('hidden', isDark);
    $('theme-icon-light').classList.toggle('hidden', !isDark);
}
const savedTheme = stock.lire('theme');
applyTheme(savedTheme === 'dark' || (!savedTheme && matchMedia('(prefers-color-scheme: dark)').matches));
$('theme-toggle').addEventListener('click', () => {
    const next = !document.documentElement.classList.contains('dark');
    applyTheme(next);
    stock.ecrire('theme', next ? 'dark' : 'light');
});
$('mobile-menu-btn').addEventListener('click', () => $('mobile-menu').classList.toggle('hidden'));
document.querySelectorAll('.mobile-link').forEach(l => l.addEventListener('click', () => $('mobile-menu').classList.add('hidden')));

function basculer(id, ouvert) { $(id).classList.toggle('hidden', !ouvert); $(id).classList.toggle('flex', ouvert); }
const openCVModal = () => basculer('cv-modal', true);
const closeCVModal = () => basculer('cv-modal', false);
const closeProjectModal = () => basculer('project-modal', false);
['cv-modal', 'project-modal'].forEach(id => $(id).addEventListener('click', e => { if (e.target === $(id)) basculer(id, false); }));
document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeCVModal(); closeProjectModal(); } });

/* ---------- Affichage du contenu ---------- */
let C;
const PASTILLES = [
    'bg-teal-100 dark:bg-teal-950 text-teal-800 dark:text-bio-400',
    'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-400',
    'bg-blue-100 dark:bg-blue-950 text-navy-800 dark:text-blue-300',
    'bg-indigo-100 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-300',
    'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300'
];
const ICONES = [
    'bg-bio-600/15 dark:bg-bio-500/20 text-bio-600 dark:text-bio-400',
    'bg-navy-800/10 dark:bg-blue-500/20 text-navy-800 dark:text-blue-400',
    'bg-amber-500/15 text-amber-600 dark:text-amber-400',
    'bg-indigo-500/15 text-indigo-600 dark:text-indigo-400',
    'bg-emerald-600/15 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400'
];
const CARTE = 'p-6 sm:p-7 rounded-2xl bg-white dark:bg-slate-800/90 border border-slate-200/90 dark:border-slate-700/80 shadow-sm hover:shadow-md transition';
const enTeteCarte = (ic, coul, titre, sous) => `
    <div class="flex items-center gap-3.5 mb-5">
        <div class="w-11 h-11 rounded-xl ${coul} flex items-center justify-center text-lg shrink-0"><i class="${icone(ic)}"></i></div>
        <div><h3 class="text-lg font-bold text-navy-900 dark:text-white">${riche(titre)}</h3>
        <p class="text-xs text-slate-500 dark:text-slate-400">${riche(sous)}</p></div>
    </div>`;

function afficher(contenu) {
    C = contenu;
    const projets = liste(C.projets?.liste);
    document.title = C.general?.titre_onglet || C.general?.nom || 'Portfolio';

    document.querySelectorAll('[data-t]').forEach(el => {
        const v = el.dataset.t.split('.').reduce((o, k) => o?.[k], C);
        el.innerHTML = riche(v);
    });
    $('photo').src = C.general?.photo || 'photo.jpg';
    $('photo').alt = 'Portrait de ' + (C.general?.nom || '');
    $('email-text').href = 'mailto:' + (C.contact?.email || '');
    $('tel-lien').href = 'tel:' + String(C.contact?.telephone || '').replace(/[^\d+]/g, '');

    $('apropos-texte').innerHTML = liste(C.a_propos?.paragraphes).map(p => `<p>${riche(p)}</p>`).join('');
    const coulPF = [ICONES[1], ICONES[0], ICONES[4]];
    $('points-forts').innerHTML = liste(C.a_propos?.points_forts).map((p, i) => `
        <div class="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 flex items-center gap-4">
            <div class="w-12 h-12 rounded-xl ${coulPF[i % 3]} flex items-center justify-center text-xl shrink-0"><i class="${icone(p.icone)}"></i></div>
            <div><div class="text-xl font-bold text-navy-900 dark:text-white">${riche(String(p.titre || '').replace('{nb_projets}', projets.length))}</div>
            <div class="text-sm text-slate-500 dark:text-slate-400">${riche(p.texte)}</div></div>
        </div>`).join('');

    // Compétences
    const tag = 'px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium ';
    const cartes = liste(C.competences?.cartes).map((c, i) => `<div class="${CARTE}">
        ${enTeteCarte(c.icone, ICONES[i % 3], c.titre, c.sous_titre)}
        <div class="flex flex-wrap gap-2">
            ${liste(c.principales).map(t => `<span class="${tag}${i % 3 === 1 ? 'bg-blue-50 dark:bg-blue-950/60 text-navy-800 dark:text-blue-300 border border-blue-200/70 dark:border-blue-800/70' : 'bg-teal-50 dark:bg-teal-950/70 text-teal-800 dark:text-bio-400 border border-teal-200/70 dark:border-teal-800/70'}">${riche(t)}</span>`).join('')}
            ${liste(c.autres).map(t => `<span class="${tag}bg-slate-100 dark:bg-slate-700/70 text-slate-700 dark:text-slate-200">${riche(t)}</span>`).join('')}
        </div></div>`).join('');
    const langues = liste(C.competences?.langues);
    $('cartes-competences').innerHTML = cartes + (langues.length ? `<div class="${CARTE}">
        ${enTeteCarte('language', ICONES[3], C.competences.langues_titre, C.competences.langues_sous_titre)}
        <div class="space-y-3.5">${langues.map(l => {
            const n = Math.max(0, Math.min(100, Number(l.pourcentage) || 0)), fort = n >= 90;
            return `<div><div class="flex justify-between gap-3 text-sm font-medium mb-1">
                <span class="text-slate-800 dark:text-slate-200">${riche(l.nom)}</span>
                <span class="text-right ${fort ? 'text-bio-600 dark:text-bio-400 font-semibold' : 'text-slate-500 dark:text-slate-400'}">${riche(l.niveau)}</span></div>
                <div class="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-700 overflow-hidden"><div class="h-full rounded-full ${fort ? 'bg-bio-600 dark:bg-bio-500' : 'bg-navy-800 dark:bg-blue-400'}" style="width:${n}%"></div></div></div>`;
        }).join('')}</div></div>` : '');

    afficherProjets(projets);

    // Parcours
    const etape = (e, i, vert) => `<div class="relative pl-7">
        <span class="absolute -left-[9px] top-1.5 w-4 h-4 rounded-full ${i === 0 ? 'bg-bio-600 dark:bg-bio-400' : vert} ring-4 ring-white dark:ring-navy-900"></span>
        <span class="inline-block text-xs font-mono font-semibold px-2.5 py-0.5 rounded mb-1.5 ${i === 0 ? 'bg-teal-50 dark:bg-teal-950 text-bio-600 dark:text-bio-400' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'}">${riche(e.periode)}</span>
        <h4 class="text-lg font-bold text-navy-900 dark:text-white">${riche(e.titre)}</h4>
        <p class="text-sm font-medium text-slate-600 dark:text-slate-300 mt-0.5">${riche(e.lieu)}</p>
        <p class="text-sm text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">${riche(e.description)}</p></div>`;
    $('liste-formation').innerHTML = liste(C.parcours?.formation).map((e, i) => etape(e, i, 'bg-navy-800 dark:bg-blue-400')).join('');
    $('liste-experiences').innerHTML = liste(C.parcours?.experiences).map((e, i) => etape(e, i, 'bg-slate-400 dark:bg-slate-500')).join('');

    afficherCV(projets);
}

function afficherProjets(projets) {
    const cats = [...new Set(projets.map(p => p.categorie).filter(Boolean))];
    const etiquettes = [...new Set(projets.map(p => p.etiquette || p.categorie))];
    const petit = 'px-2 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700';

    $('projects-grid').innerHTML = projets.map((p, i) => {
        const et = p.etiquette || p.categorie, id = idDrive(p.rapport_drive), lien = id ? `https://drive.google.com/file/d/${id}/view` : lienWeb(p.rapport_drive);
        return `<article data-i="${i}" class="project-card flex flex-col justify-between p-6 sm:p-7 rounded-2xl bg-slate-50 dark:bg-slate-800/90 border border-slate-200/90 dark:border-slate-700/80 shadow-sm hover:shadow-lg transition-all duration-300">
            <div>
                <div class="flex items-center justify-between gap-2 mb-4">
                    <span class="px-3 py-1 rounded-full text-xs font-mono font-semibold ${PASTILLES[etiquettes.indexOf(et) % PASTILLES.length]}">${riche(et)}</span>
                    <span class="text-xs font-mono text-slate-500 dark:text-slate-400">${riche(p.date)}</span>
                </div>
                <h3 class="text-xl font-bold text-navy-900 dark:text-white mb-2">${riche(p.titre)}</h3>
                <p class="text-xs font-medium text-bio-600 dark:text-bio-400 mb-3"><i class="fa-solid fa-building-columns mr-1"></i> ${riche(p.etablissement)}</p>
                <p class="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-5">${riche(p.description)}</p>
            </div>
            <div>
                ${id ? `<iframe loading="lazy" title="Rapport : ${esc(p.titre)}" src="https://drive.google.com/file/d/${id}/preview" class="w-full h-[480px] md:h-[620px] rounded-lg border border-slate-300 dark:border-slate-600 bg-white"></iframe>` : ''}
                <div class="flex flex-wrap justify-end gap-2 mt-4 mb-5">
                    ${p.contexte || liste(p.etapes).length ? `<button data-details="${i}" class="px-4 py-2.5 rounded-lg text-sm font-semibold bg-white dark:bg-slate-700 text-slate-800 dark:text-white border border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-600 transition">Voir la méthodologie</button>` : ''}
                    ${lien ? `<a href="${esc(lien)}" target="_blank" rel="noopener noreferrer" class="px-4 py-2.5 rounded-lg text-sm font-semibold bg-navy-900 dark:bg-bio-600 text-white hover:opacity-90 transition">Ouvrir le rapport en plein écran ↗</a>` : ''}
                </div>
                <div class="pt-4 border-t border-slate-200/80 dark:border-slate-700/80 flex flex-wrap gap-1.5 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                    ${liste(p.outils).map(o => `<span class="${petit}">${riche(o)}</span>`).join('')}
                </div>
            </div></article>`;
    }).join('');
    document.querySelectorAll('[data-details]').forEach(b => b.addEventListener('click', () => ouvrirProjet(projets[b.dataset.details])));

    const base = 'px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition ';
    const actif = 'bg-navy-800 text-white dark:bg-bio-600', inactif = 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700';
    const zone = $('project-filters');
    zone.innerHTML = `<button>Tous (${projets.length})</button>` + cats.map(c => `<button>${riche(c)}</button>`).join('');
    const boutons = [...zone.children];
    const choisir = n => {
        boutons.forEach((b, k) => { b.className = base + (k === n ? actif : inactif); b.setAttribute('aria-pressed', k === n); });
        document.querySelectorAll('#projects-grid > article').forEach(a => a.classList.toggle('hidden', n > 0 && projets[a.dataset.i].categorie !== cats[n - 1]));
    };
    boutons.forEach((b, n) => b.addEventListener('click', () => choisir(n)));
    choisir(0);
}

function ouvrirProjet(p) {
    $('modal-project-badge').innerHTML = riche(p.etiquette || p.categorie);
    $('modal-project-title').innerHTML = riche(p.titre);
    $('modal-project-meta').innerHTML = riche([p.etablissement, p.date].filter(Boolean).join(' • '));
    $('modal-project-context').innerHTML = riche(p.contexte);
    $('modal-project-steps').innerHTML = liste(p.etapes).map(e => `<li>${riche(e)}</li>`).join('');
    $('modal-project-tools').innerHTML = liste(p.outils).map(o => `<span class="px-2.5 py-1 rounded-lg text-xs font-mono bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200">${riche(o)}</span>`).join('');
    $('modal-project-context').parentElement.classList.toggle('hidden', !p.contexte);
    $('modal-project-steps').parentElement.classList.toggle('hidden', !liste(p.etapes).length);
    $('modal-project-tools').parentElement.classList.toggle('hidden', !liste(p.outils).length);
    basculer('project-modal', true);
}

function afficherCV(projets) {
    const cv = C.cv || {}, ct = C.contact || {}, h = 'font-bold uppercase tracking-wider text-teal-700 border-b border-slate-200 pb-1 mb-2';
    const ligne = (t, d) => `<div class="flex justify-between gap-3 font-bold text-slate-900"><span>${riche(t)}</span><span class="text-teal-700 shrink-0">${riche(d)}</span></div>`;
    const info = (ic, t) => `<div><i class="fa-solid fa-${ic} text-teal-600 mr-1.5"></i>${riche(t)}</div>`;
    $('cv-printable-area').innerHTML = `
        <div class="border-b-2 border-teal-600 pb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div><h2 class="text-3xl font-extrabold text-slate-900 tracking-tight uppercase">${riche(C.general?.nom)}</h2>
            <p class="text-base font-semibold text-teal-700 mt-1">${riche(cv.titre)}</p></div>
            <div class="text-xs sm:text-sm text-slate-600 space-y-1 sm:text-right shrink-0">${info('location-dot', cv.localisation)}${info('phone', ct.telephone)}${info('envelope', ct.email)}</div>
        </div>
        <p class="text-sm text-slate-700 leading-relaxed bg-slate-50 p-3.5 rounded-lg border-l-4 border-teal-600">${riche(cv.accroche)}</p>
        <div class="grid grid-cols-1 md:grid-cols-3 print:grid-cols-3 gap-6">
            <div class="space-y-5 text-xs sm:text-sm">${liste(cv.rubriques).map(r => `<div><h3 class="${h}">${riche(r.titre)}</h3><ul class="space-y-1 text-slate-700">${liste(r.lignes).map(l => `<li>• ${riche(l)}</li>`).join('')}</ul></div>`).join('')}</div>
            <div class="md:col-span-2 print:col-span-2 space-y-5 text-xs sm:text-sm">
                <div><h3 class="${h}">Formation</h3><div class="space-y-2">${liste(C.parcours?.formation).map(f => `<div>${ligne(f.titre, f.periode)}<div class="text-slate-600">${riche(f.lieu)}</div></div>`).join('')}</div></div>
                <div><h3 class="${h}">Projets Universitaires</h3><div class="space-y-2.5">${projets.filter(p => p.resume_cv).map(p => `<div>${ligne(p.titre, p.date)}<p class="text-slate-700 mt-0.5">${riche(p.resume_cv)}</p></div>`).join('')}</div></div>
                <div><h3 class="${h}">Expériences Professionnelles</h3><div class="space-y-1.5 text-slate-700">${liste(C.parcours?.experiences).map(e => `<div><strong>${riche(e.titre)}</strong> — ${riche(e.lieu)} (${riche(String(e.periode || '').split('•')[0].trim())})</div>`).join('')}</div></div>
            </div>
        </div>`;
}

/* ---------- Contact ---------- */
function copyEmail() {
    const t = document.createElement('input');
    t.value = C.contact?.email || '';
    document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove();
    $('copy-btn-label').textContent = 'Copié !';
    setTimeout(() => $('copy-btn-label').textContent = 'Copier', 2500);
}
function message(ok, html) {
    const f = $('form-feedback');
    f.className = 'p-4 rounded-xl border text-sm ' + (ok ? 'bg-emerald-50 dark:bg-emerald-950/80 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300' : 'bg-amber-50 dark:bg-amber-950/80 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300');
    f.innerHTML = html;
}
$('contact-form').addEventListener('submit', async e => {
    e.preventDefault();
    const mail = C.contact?.email || '', v = id => $(id).value.trim();
    const code = String(C.contact?.formspree || '').trim().split('/').pop();
    if (code) {
        try {
            const r = await fetch('https://formspree.io/f/' + encodeURIComponent(code), {
                method: 'POST', headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
                body: JSON.stringify({ nom: v('sender-name'), email: v('sender-email'), organisme: v('sender-org'), message: v('sender-message') })
            });
            if (!r.ok) throw 0;
            $('contact-form').reset();
            message(true, '<strong>Message envoyé.</strong> Merci, je vous réponds rapidement.');
        } catch { message(false, `<strong>Le message n'a pas pu être envoyé.</strong> Écrivez-moi directement à ${esc(mail)}.`); }
        return;
    }
    const corps = `${v('sender-message')}\n\n${v('sender-name')}\n${v('sender-org')}\n${v('sender-email')}`;
    const url = `mailto:${mail}?subject=${encodeURIComponent('Proposition de stage — ' + (v('sender-org') || v('sender-name')))}&body=${encodeURIComponent(corps)}`;
    message(false, `<strong>Dernière étape :</strong> votre messagerie s'ouvre avec le message prêt, il reste à cliquer sur « Envoyer ». Si rien ne s'ouvre, <a class="underline font-semibold" target="_blank" href="${esc(url)}">cliquez ici</a> ou écrivez à ${esc(mail)}.`);
    window.open(url, '_blank');
});

/* ---------- Chargement ---------- */
(async () => {
    try {
        if (new URLSearchParams(location.search).has('apercu')) {
            const b = stock.lire('brouillon-portfolio');
            if (b) {
                afficher(JSON.parse(b));
                document.body.insertAdjacentHTML('beforeend', '<div id="apercu-bandeau" class="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 px-4 py-2 rounded-full bg-amber-500 text-slate-900 text-sm font-semibold shadow-lg whitespace-nowrap">Aperçu : pas encore publié</div>');
                return;
            }
        }
        const r = await fetch('contenu.json?v=' + Date.now(), { cache: 'no-store' });
        if (!r.ok) throw new Error('Le fichier contenu.json est introuvable.');
        const texte = await r.text();
        try { C = JSON.parse(texte); } catch (e) { throw new Error('contenu.json contient une erreur d\'écriture (souvent une virgule ou un guillemet) : ' + e.message); }
        afficher(C);
    } catch (e) {
        const local = location.protocol === 'file:';
        document.body.insertAdjacentHTML('afterbegin', `<div class="fixed inset-x-0 top-16 z-50 p-4 bg-amber-100 text-amber-900 text-sm text-center"><strong>Le contenu n'a pas pu être chargé.</strong> ${local ? 'Le site fonctionne une fois en ligne, pas en ouvrant le fichier sur l\'ordinateur.' : esc(e.message)}</div>`);
    }
})();
