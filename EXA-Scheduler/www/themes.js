'use strict';
(() => {
    const palettes = {
    dark: 'Amethyst',
    light: 'Pearl',
    ember: 'Ember',
    crimson: 'Crimson',
    apricot: 'Apricot',
    twilight: 'Twilight',
    sage: 'Sage',
    polar: 'Polar',
    lagoon: 'Lagoon',
    glacier: 'Glacier',
    graphite: 'Graphite',
    plum: 'Plum',
    dusk: 'Dusk',
    fjord: 'Fjord',
    };
    const bright = ['light', 'apricot', 'sage', 'glacier'];
    const dialog = document.getElementById('themes');
    const trigger = document.getElementById('chooseTheme');
    const swatches = document.getElementById('swatches');
    const key = 'am.theme';

    function apply(value) {
        const id = Object.hasOwn(palettes, value) ? value : 'dark';
        document.documentElement.dataset.palette = id;
        document.documentElement.classList.toggle('light', bright.includes(id));
        trigger.textContent = 'Farbschema · ' + palettes[id];
        for (const button of swatches.children)
            button.setAttribute('aria-pressed', String(button.dataset.palette === id));
    }

    for (const [id, name] of Object.entries(palettes)) {
        const button = document.createElement('button');
        button.dataset.palette = id;
        button.append(document.createElement('span'), name);
        button.onclick = () => {
            apply(id);
            try { localStorage.setItem(key, id); } catch { /* Keep selection in this tab. */ }
        };
        swatches.append(button);
    }
    trigger.onclick = () => dialog.showModal();
    document.getElementById('closeThemes').onclick = () => dialog.close();
    window.addEventListener('storage', event => {
        if (event.key === key || event.key === null) apply(event.newValue);
    });
    try { apply(localStorage.getItem(key)); } catch { apply('dark'); }
})();
