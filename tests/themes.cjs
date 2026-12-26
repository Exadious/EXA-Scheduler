const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const css = fs.readFileSync('src/www/themes.css', 'utf8');
const elements = {};
class Node {
    children = [];
    dataset = {};
    classList = {toggle: (name, value) => this[name] = value};
    append(...items) { this.children.push(...items); }
    setAttribute(name, value) { this[name] = value; }
}
const root = new Node();
const document = {
    documentElement: root, getElementById: id => elements[id] ??= new Node(),
    createElement: () => new Node()
};
const localStorage = {
    'am.theme':'sage', getItem(key) { return this[key]; },
    setItem(key, value) { this[key] = value; }
};
let sync;
const window = {addEventListener: (_, listener) => sync = listener};
vm.runInNewContext(fs.readFileSync('src/www/themes.js','utf8'), {window, document, localStorage});
assert.equal(root.dataset.palette, 'sage');
const buttons = elements.swatches.children;
assert.equal(buttons.length, 14);
for (const button of buttons) {
    button.onclick();
    const id = button.dataset.palette;
    assert.ok(css.includes(':root[data-palette="' + id + '"]'));
    assert.ok(css.includes('.swatches [data-palette="' + id + '"]'));
    assert.equal(root.dataset.palette, id);
    assert.equal(localStorage['am.theme'], id);
    assert.equal(root.light, ['light','apricot','sage','glacier'].includes(id));
    assert.deepEqual(buttons.filter(b => b['aria-pressed'] === 'true'), [button]);
}
sync({key:'am.theme', newValue:'polar'});
assert.equal(root.dataset.palette, 'polar');
sync({key:'am.theme', newValue:null});
assert.equal(root.dataset.palette, 'dark');
console.log('14 themes, storage and sync passed');
