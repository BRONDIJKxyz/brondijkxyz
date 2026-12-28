// Question panel next to the opened family tree. On /family/ the login cookie gives access and the
// server has the tree (api is set); on the encrypted family.html the tree text and a token go along.
function familyChat(frame, api) {
    const API = api || 'https://stats.brondijk.xyz/stamboom/ask';
    const doc = frame.contentDocument;
    const token = doc.querySelector('meta[name="chat-token"]')?.content;
    if (!token && !api) return;

    function treeText() {
        const { P, S } = JSON.parse(doc.getElementById('db').textContent);
        const who = ids => (ids || []).filter(i => P[i]).map(i => `${P[i].n} #${i}`).join(', ');
        const line = parts => parts.filter(p => p && !/: $/.test(p)).join(' | ');
        const people = Object.values(P).map(p => line([
            `#${p.i} ${p.n}`, p.alias && `ook: ${p.alias}`,
            `geboren: ${[p.b, p.l].filter(Boolean).join(', ')}`, p.bap && `gedoopt: ${[p.bap, p.bapPlace].filter(Boolean).join(', ')}`,
            `overleden: ${[p.d, p.q].filter(Boolean).join(', ') || (p.deceased ? 'ja, datum onbekend' : '')}`, `beroep: ${p.j || ''}`,
            p.prob && 'koppeling met ouders is waarschijnlijk, niet zeker',
            `ouders: ${who(p.pa)}`, `partners: ${who(p.sp)}`, `kinderen: ${who(p.ch)}`, p.note && `notitie: ${p.note}`]));
        const sources = Object.values(S).map(s => line([s.title, s.date, s.place, s.desc, s.archive, `personen: ${(s.ids || []).map(i => '#' + i).join(' ')}`]));
        return `PERSONEN (datums zijn dag-maand-jaar)\n${people.join('\n')}\n\nBRONNEN\n${sources.join('\n')}`;
    }

    const el = (tag, props, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
    const log = el('div', { className: 'chat-log' });
    const status = el('p', { className: 'chat-status' }); status.setAttribute('role', 'status');
    const input = el('textarea', { id: 'question', rows: 2, maxLength: 2000, placeholder: 'Typ je vraag' });
    input.setAttribute('aria-label', 'Je vraag');
    const send = el('button', { className: 'button', type: 'submit', textContent: 'Vraag' });
    const form = el('form', { className: 'chat-form' }, input, send);
    const close = el('button', { className: 'chat-close', type: 'button', textContent: 'Sluiten' });
    const examples = el('div', { className: 'chat-examples' }, ...[
        'Hoe zijn de Brondijks in Michigan familie van ons?', 'Welke beroepen komen het vaakst voor?', 'Wie werd het oudst?',
    ].map(q => el('button', { type: 'button', textContent: q, onclick: () => ask(q) })));
    const intro = el('div', {}, el('p', { textContent: 'Vraag iets over de stamboom. Claude zoekt het antwoord op in de namen, notities en bronnen, en kan zich vergissen.' }), examples,
        el('p', { className: 'chat-note', textContent: 'Je vraag en de tekst van de stamboom gaan naar Anthropic, het bedrijf achter Claude. Foto’s niet.' }));
    const panel = el('aside', { className: 'chat', hidden: true }, el('div', { className: 'chat-head' }, el('h2', { textContent: 'Stel een vraag' }), close), log, status, form);
    panel.setAttribute('aria-label', 'Vragen over de stamboom');
    log.append(intro);
    const open = el('button', { className: 'chat-open', type: 'button', textContent: 'Stel een vraag' });
    const show = on => { panel.hidden = !on; open.setAttribute('aria-expanded', on); (on ? input : open).focus(); };
    open.setAttribute('aria-expanded', 'false');
    open.onclick = () => show(panel.hidden); close.onclick = () => show(false);
    panel.onkeydown = e => { if (e.key === 'Escape') show(false); };
    input.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); } };

    // Small, safe renderer: paragraphs, "- " lists, **bold** and [Name](#id). Never uses innerHTML.
    function inline(node, s) {
        for (const part of s.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\(#\d+\))/)) {
            const person = part.match(/^\[([^\]]+)\]\(#(\d+)\)$/);
            if (person) node.append(el('button', { type: 'button', className: 'chat-person', textContent: person[1], onclick: () => {
                if (matchMedia('(max-width: 900px)').matches) show(false);
                frame.contentWindow.peek7?.(+person[2]);
            } }));
            else if (/^\*\*.+\*\*$/.test(part)) { const b = el('strong'); inline(b, part.slice(2, -2)); node.append(b); }
            else node.append(part);
        }
    }
    function render(node, s) {
        node.replaceChildren(); let list;
        for (const raw of s.split('\n')) {
            const row = raw.trim(); if (!row) { list = null; continue; }
            const item = row.match(/^[-*] (.*)/);
            if (item) { if (!list) node.append(list = el('ul')); const li = el('li'); inline(li, item[1]); list.append(li); }
            else { list = null; const p = el('p'); inline(p, row); node.append(p); }
        }
    }

    let tree, busy = false; const messages = [];
    async function ask(q) {
        q = q.trim(); if (!q || busy) return;
        busy = send.disabled = true; intro.remove(); input.value = '';
        const mine = el('p', { className: 'chat-mine', textContent: q }), answer = el('div', { className: 'chat-answer' });
        log.append(mine, answer); status.textContent = 'Zoekt in de stamboom…'; mine.scrollIntoView({ block: 'start' });
        let full = '', done = false;
        try {
            if (!api) tree ??= treeText();
            const res = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(!api && { Authorization: 'Bearer ' + token }) }, body: JSON.stringify({ tree, messages: [...messages, { role: 'user', content: q }].slice(-21) }) });
            if (res.status === 401) throw new Error('Je bent uitgelogd. Ververs de pagina en log opnieuw in.');
            if (!res.ok) throw new Error(res.status === 429 ? 'Dat waren veel vragen achter elkaar. Wacht een minuut.' : 'Vragen stellen lukt nu niet. Probeer het later nog eens.');
            const reader = res.body.pipeThrough(new TextDecoderStream()).getReader(); let rest = '';
            for (;;) {
                const chunk = await reader.read(); if (chunk.done) break;
                const lines = (rest + chunk.value).split('\n'); rest = lines.pop();
                for (const l of lines.filter(Boolean)) {
                    const m = JSON.parse(l);
                    if (m.error) throw new Error(m.error);
                    if (m.text) { full += m.text; status.textContent = ''; render(answer, full); }
                    if (m.done) done = true;
                }
            }
            if (!done) throw new Error('Het antwoord is halverwege afgebroken. Vraag het nog eens.');
            if (full.trim()) messages.push({ role: 'user', content: q }, { role: 'assistant', content: full });
            status.textContent = '';
        } catch (err) {
            status.textContent = err instanceof TypeError ? 'Geen verbinding. Probeer het nog eens.' : err.message;
            if (!full) { mine.remove(); answer.remove(); input.value = q; if (!log.children.length) log.append(intro); }
        }
        busy = send.disabled = false; if (!matchMedia('(max-width: 900px)').matches) input.focus();
    }
    form.onsubmit = e => { e.preventDefault(); ask(input.value); };

    // Only show the button when the service is switched on.
    fetch(API).then(r => { if (r.ok) { document.getElementById('themeToggle').before(open); frame.after(panel); } }).catch(() => {});
}
