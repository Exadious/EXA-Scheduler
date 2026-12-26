const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');

class Element {
    children = [];
    value = '';
    hidden = true;
    get childElementCount() { return this.children.length; }
    append(...items) { this.children.push(...items); }
    replaceChildren(...items) { this.children = items; }
    showModal() { this.open = true; }
    close() { this.open = false; }
    reset() {}
}
const html = fs.readFileSync('src/www/index.html', 'utf8');
const ids = Object.fromEntries([...html.matchAll(/id="(.*?)"/g)].map(m => [m[1], new Element()]));
ids.filter.value = 'Alle';
const document = {getElementById: id => ids[id], createElement: () => new Element(), querySelectorAll: () => []};
let plans = [], requests = [];
async function fetch(url, options) {
    if (options.headers.Authentication !== 'test') return {status:401};
    if (options.method === 'POST') {
        assert.equal(options.headers['X-EXA-Scheduler'], '1');
        const change = JSON.parse(options.body);
        requests.push(change.Action);
        plans = change.After ? [{...change.After, Valid:true}] : [];
    }
    return {ok:true, json:async () => ({Success:true, Result:{Schedules:plans, ServerTime:'202612260900', Zone:'UTC'}})};
}
vm.runInNewContext(fs.readFileSync('src/www/app.js', 'utf8'), {
    document, fetch, setInterval:()=>{}, confirm:()=>true, AbortSignal
});
const tick = () => new Promise(resolve => setImmediate(resolve));
const submit = {preventDefault(){}};
const actions = () => ids.plans.children[0].children.at(-1).children;
(async () => {
    await tick();
    assert.equal(ids.login.hidden, false);
    ids.password.value = 'test';
    ids.login.onsubmit(submit);
    await tick();
    assert.equal(ids.view.hidden, false);
    ids.create.onclick();
    ids.name.value = 'Work';
    ids.bots.value = 'a, b';
    ids.editForm.onsubmit(submit);
    await tick();
    assert.equal(plans[0].BotNames, 'a,b');
    assert.equal(plans[0].Enabled, false);
    ids.query.value = 'other';
    ids.query.oninput();
    assert.equal(ids.plans.childElementCount, 0);
    ids.query.value = '';
    ids.filter.value = 'Pausiert';
    ids.filter.onchange();
    assert.equal(ids.plans.childElementCount, 1);
    ids.filter.value = 'Alle';
    actions()[1].onclick();
    await tick();
    assert.equal(plans[0].Enabled, true);
    actions()[0].onclick();
    ids.name.value = 'New';
    ids.editForm.onsubmit(submit);
    await tick();
    assert.equal(plans[0].Name, 'New');
    actions()[2].onclick();
    await tick();
    assert.deepEqual(requests, ['create','edit','edit','delete']);
    console.log('Dashboard UI flow passed');
})();
