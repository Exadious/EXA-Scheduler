'use strict';
const byId = id => document.getElementById(id);
const login = byId('login'), reload = byId('reload'), message = byId('message');
let secret = '', schedules = [];

function element(tag, text, style) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (style) node.className = style;
    return node;
}
function group(...children) {
    const div = element('div');
    div.append(...children);
    return div;
}
function stamp(key) {
    if (!/^\d{12}$/.test(key)) return '–';
    return key.replace(/^....(..)(..)(..)(..)$/, '$2.$1. $3:$4');
}
const state = s => !s.Valid ? 'Fehler' : s.Enabled ? 'Aktiv' : 'Pausiert';

function renderPlans() {
    const list = byId('plans'), query = byId('query').value.trim().toLowerCase();
    const filter = byId('filter').value;
    list.replaceChildren();
    for (const s of schedules) {
        if (filter !== 'Alle' && filter !== state(s)) continue;
        if (!(s.Name + ' ' + s.BotNames).toLowerCase().includes(query)) continue;
        const card = element('article');
        const action = (label, cron, last) => group(element('small', label),
            element('code', cron), element('small', 'Zuletzt ' + stamp(last)));
        card.append(group(element('b', s.Name), element('small', s.BotNames)),
            action('Start', s.StartCron, s.LastStartFireKey),
            action('Stopp', s.StopCron, s.LastStopFireKey), element('b', state(s), state(s)));
        const actions = element('div', '', 'actions');
        function button(label, handler, style) {
            const control = element('button', label, style);
            control.onclick = handler;
            actions.append(control);
        }
        const original = plan(s);
        button('Bearbeiten', () => edit(original));
        button(s.Enabled ? 'Pausieren' : 'Fortsetzen', () => {
            if (s.Enabled || confirm(s.Name + ' fortsetzen? Verpasste Aktionen können sofort ausgeführt werden.'))
                save('edit', original, {...original, Enabled: !s.Enabled});
        });
        button('Löschen', () => {
            if (confirm('Zeitplan „' + s.Name + '“ endgültig löschen?')) save('delete', original, null);
        }, 'danger');
        card.append(actions);
        list.append(card);
    }
    if (!list.childElementCount) list.textContent = schedules.length ? 'Keine Treffer.' : 'Noch keine Zeitpläne angelegt.';
}
function render(data) {
    schedules = data.Schedules;
    byId('clock').textContent = 'Serverzeit · ' + stamp(data.ServerTime) + ' · ' + data.Zone;
    const metric = (name, count) => group(element('small', name), element('b', String(count)));
    const count = status => schedules.filter(s => state(s) === status).length;
    byId('metrics').replaceChildren(metric('Gesamt', schedules.length), metric('Aktiv', count('Aktiv')),
        metric('Pausiert', count('Pausiert')));
    if (count('Fehler')) message.textContent = 'Ungültige Cron-Ausdrücke in ' + count('Fehler') + ' Plänen.';
    const agenda = byId('agenda');
    const events = schedules.flatMap(s => [[s.NextStart, 'Start', s], [s.NextStop, 'Stopp', s]])
        .filter(([key]) => key).sort(([a],[b]) => a.localeCompare(b));
    agenda.replaceChildren(...events.slice(0,5).map(([key,label,s]) => group(
        element('time', stamp(key)), element('b', label, label), element('b', s.Name), element('small', s.BotNames))));
    if (!events.length) agenda.append(element('p','Keine Termine in den nächsten sieben Tagen.'));
    renderPlans();
}
let generation = 0;
async function refresh() {
    if (reload.disabled) return;
    const current = ++generation;
    reload.disabled = true;
    try {
        const response = await fetch('../Api/EXA-Scheduler/Dashboard', {
            headers: secret ? {Authentication: secret} : {}, cache:'no-store',
            redirect:'error', signal:AbortSignal.timeout(12000)
        });
        if (current !== generation) return;
        if ([401,403].includes(response.status)) {
            secret = '';
            login.hidden = false;
            byId('view').hidden = true;
            message.textContent = 'Bitte mit dem ASF-IPC-Passwort anmelden.';
            return;
        }
        if (!response.ok) throw Error();
        const data = await response.json();
        if (current !== generation) return;
        if (!data.Success) throw Error();
        message.textContent = '';
        render(data.Result);
        login.hidden = true;
        byId('view').hidden = false;
    } catch {
        message.textContent = 'Aktualisierung fehlgeschlagen. Bitte ASF-Verbindung prüfen.';
    } finally { if (current === generation) reload.disabled = false; }
}
const editor = byId('editor');
let originalPlan = null, saving = false;
function plan({Name, StartCron, StopCron, BotNames, Enabled}) {
    return {Name, StartCron, StopCron, BotNames, Enabled};
}
function edit(original) {
    originalPlan = original;
    byId('title').textContent = original ? 'Zeitplan bearbeiten' : 'Neuer Zeitplan';
    byId('name').value = original?.Name || '';
    byId('bots').value = original?.BotNames || '';
    byId('start').value = original?.StartCron || '0 8 * * 1-5';
    byId('stop').value = original?.StopCron || '0 22 * * 1-5';
    byId('enabled').checked = original?.Enabled ?? false;
    byId('error').textContent = '';
    editor.showModal();
}
byId('create').onclick = () => edit(null);
byId('cancel').onclick = () => editor.close();
editor.oncancel = event => { if (saving) event.preventDefault(); };
byId('editForm').onsubmit = event => {
    event.preventDefault();
    const after = {
        Name: byId('name').value.trim(), Enabled: byId('enabled').checked,
        StartCron: byId('start').value.trim(), StopCron: byId('stop').value.trim(),
        BotNames: byId('bots').value.trim().replace(/\s*,\s*/g, ',')
    };
    save(originalPlan ? 'edit' : 'create', originalPlan, after);
};
async function save(Action, Before, After) {
    if (saving) return;
    generation++;
    saving = true;
    const target = editor.open ? byId('error') : message;
    target.textContent = 'Speichere …';
    document.querySelectorAll('button').forEach(button => button.disabled = true);
    try {
        const headers = {'Content-Type':'application/json', 'X-EXA-Scheduler':'1'};
        if (secret) headers.Authentication = secret;
        const response = await fetch('../Api/EXA-Scheduler/Dashboard', {
            method:'POST', headers, body:JSON.stringify({Action, Before, After}),
            redirect:'error', signal:AbortSignal.timeout(15000)
        });
        if (response.status === 401) {
            editor.close();
            secret = '';
            login.hidden = false;
            byId('view').hidden = true;
            message.textContent = 'Bitte erneut anmelden.';
            return;
        }
        const data = await response.json();
        if (!response.ok || !data.Success) {
            target.textContent = data.Message || 'Änderung abgelehnt. Eingaben prüfen.';
            return;
        }
        editor.close();
        byId('query').value = '';
        byId('filter').selectedIndex = 0;
    } catch {
        target.textContent = 'Speicherstatus unbekannt. Bitte aktualisieren.';
        return;
    } finally {
        saving = false;
        document.querySelectorAll('button').forEach(button => button.disabled = false);
    }
    await refresh();
}
login.onsubmit = event => {
    event.preventDefault();
    secret = byId('password').value;
    login.reset();
    refresh();
};
reload.onclick = refresh;
byId('query').oninput = byId('filter').onchange = renderPlans;
setInterval(() => { if (!document.hidden && login.hidden && !editor.open && !saving) refresh(); }, 60000);
refresh();
