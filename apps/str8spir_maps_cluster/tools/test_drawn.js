// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (C) 2026 str8spir (fast-maps-cluster)
'use strict';
/**
 * The drawn page (src/drawn_page.js) on the kit shipped in
 * package/javascript/kit:
 *
 *   node tools/test_drawn.js
 *
 * Covers: the kit files the page loads are in the package, with the kit's
 * licence; the drawn state in application.xml and uiDescription.json (a
 * graphic, three bar buttons, a title) agree; every tab draws with an
 * unconnected control (no values: dashes, greyed buttons) and with values;
 * the page's buttons call the control (zoom, pan, reset, resolution, show
 * on, turn card, the HUD's place); a press outside the limits is greyed;
 * without the renderer the page says to use Full menu and has no buttons;
 * the cluster map view's zoom is the view's, not Android Auto's (the two
 * once shared method names).
 */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { WazeClusterControl } = require('../src/waze_cluster_control.js');
const D = require('../src/drawn_page.js');

const HERE = path.join(__dirname, '..');
const KIT = path.join(HERE, 'package', 'javascript', 'kit');
const UI_DIR = path.join(HERE, 'package', 'rhmiData', 'uiDescriptions', 'ID7');
const UI = JSON.parse(fs.readFileSync(path.join(UI_DIR, 'uiDescription.json'), 'utf8'));
const XML = fs.readFileSync(path.join(UI_DIR, 'application.xml'), 'utf8');
const quiet = { info() {}, warn() {}, error() {}, debug() {} };

let n = 0;
function ok(name) { n++; console.log(`ok   ${name}`); }

/* the kit and its parts */
['display.js', 'record.js', 'canvas.js', 'renderd.js', 'gauges.js', 'credits.js', 'fonts.js', 'i18n.js', 'themes.js', 'locale.json',
    'ours/page.js', 'ours/textpage.js', 'fonts/label.json', 'fonts/bold.json', 'LICENSE']
    .forEach((f) => assert(fs.existsSync(path.join(KIT, f)), `kit file ${f}`));
assert(/MIT/.test(fs.readFileSync(path.join(KIT, 'LICENSE'), 'utf8')), 'the kit\'s MIT licence ships with it');
assert.strictEqual(D.kitDir(), KIT, 'the page finds the kit in the package tree');
const kit = D.loadKit(KIT);
ok('the kit the page loads ships in package/javascript/kit, with its licence');

/* the drawn state */
const drawn = UI.containers['3'];
assert.strictEqual(drawn.name, 'ST_OnlineApps_WazeClusterDrawn');
const ids = [...XML.split('<container id="3"')[1].matchAll(/<component id="(\d+)" type="(\w+)"(?: widget="(\w+)")?/g)].map((m) => [m[1], m[2], m[3]]);
assert.deepStrictEqual(ids.map(([id, type]) => `${id} ${type}`).sort(), Object.entries(drawn.components).map(([id, d]) => `${id} ${d.type}`).sort(),
    'application.xml and uiDescription agree on the drawn page');
assert(/<container id="3" type="state" widget="LT_State_Laptimer">/.test(XML), 'the drawn page is a Laptimer state (one graphic, a bar)');
assert.deepStrictEqual(ids.map(([id, , widget]) => `${drawn.components[id].name} ${widget || ''}`.trim()), ['wocDrawnGfx LT_Label_1Graphic_Scalable',
    'wocDrawnList LT_Button_1Row_Laptimer', 'wocDrawnLogs LT_Button_1Row_Laptimer', 'wocDrawnReset LT_Button_1Row_Laptimer', 'wocDrawnTitle']);
const allIds = Object.values(UI.containers).map((c) => Object.keys(c.components)).reduce((a, b) => a.concat(b), []);
assert.strictEqual(new Set(allIds).size, allIds.length, 'no component id twice');
ok('the drawn page\'s state: a graphic, Full menu, Logs and Reset view on the bar, the app\'s title');

/* drawing */
const { Recorder } = require(path.join(KIT, 'record.js'));
const texts = [];
const text = Recorder.prototype.text;
Recorder.prototype.text = function (s) { texts.push(String(s)); return text.apply(this, arguments); };
const t = kit.themes.theme('m_tricolour');
function frame(c, tab, own, profiles) {
    texts.length = 0;
    const cv = new Recorder(1600, 520);
    cv.own = own !== false;
    D.drawPage(cv, t, kit.G, kit.P, { c, profiles: profiles || null }, tab);
    return { cv, texts: texts.slice(), press(key) {
        const tg = cv.targets.find((x) => x.key === key);
        assert(tg, `a button ${key} (have ${cv.targets.map((x) => x.key).join(', ')})`);
        return tg.run();
    }, has(key) { return cv.targets.some((x) => x.key === key); } };
}

const c = new WazeClusterControl({ log: quiet });
for (let tab = 0; tab < D.TABS.length; tab++) {
    const f = frame(c, tab);
    assert(f.texts.length > 5, `tab ${tab} draws`);
}
let f = frame(c, 0);
assert(!f.has('zoom:plus') && !f.has('reset') && !f.has('res:0'), 'no view from patchd yet: zoom, reset and resolution greyed');
assert(f.texts.indexOf('--') >= 0, 'a dash in place of the zoom');
ok('every tab draws with nothing connected, the view\'s controls greyed');

c.view = { cluster_zoom_pct: 100, cluster_pan_x: 50, cluster_pan_y: 50, cluster_res: 2 };
c.emit = () => true;
f = frame(c, 0);
assert(f.texts.indexOf('100 %') >= 0, 'the zoom shows');
assert(!f.has('zoom:minus') && f.has('zoom:plus'), 'at 100 %: only + ');
assert(!f.has('panx:plus') && !f.has('pany:minus'), 'pan greyed until zoomed in');
f.press('zoom:plus');
assert.strictEqual(c.view.cluster_zoom_pct, 125, '+ zooms the cluster map 25 %');
f = frame(c, 0);
f.press('panx:plus');
f = frame(c, 0);
f.press('pany:minus');
assert.deepStrictEqual([c.view.cluster_pan_x, c.view.cluster_pan_y], [60, 40], 'the arrows pan 10 %');
assert(frame(c, 0).texts.indexOf('10 % right') >= 0, 'the pan shows');
frame(c, 0).press('reset');
assert.deepStrictEqual([c.view.cluster_zoom_pct, c.view.cluster_pan_x, c.view.cluster_pan_y], [100, 50, 50], 'Zoom and pan resets');
frame(c, 0).press('res:0');
assert.strictEqual(c.view.cluster_res, 0, 'Sharp picked');
c.view.cluster_zoom_pct = 400;
assert(!frame(c, 0).has('zoom:plus'), 'at 400 %: + greyed');
ok('the Map tab: zoom, pan, reset and resolution change the cluster map through the control');

assert.strictEqual(typeof c.viewZoomStep, 'function');
c.view.cluster_zoom_pct = 150;
assert.strictEqual(c.viewZoomStep(), 2, 'the view\'s zoom step');
assert.strictEqual(c.viewZoomText(), 'Zoom: 150 %');
assert.notStrictEqual(c.zoomText(), 'Zoom: 150 %', 'Android Auto\'s zoom text is its own');
ok('the cluster map view\'s zoom is not Android Auto\'s');

const calls = [];
['showOn', 'setTurnCard', 'showTurnCardExample', 'toggleGuidance', 'moveHud', 'centreHud', 'toggleHudKeep', 'setHudSizeStep',
    'enableAa', 'disableAa', 'enableMap', 'disableMap', 'setMapColours', 'toggleSameView', 'toggleCard', 'requestRestart']
    .forEach((name) => { c[name] = function () { calls.push([name].concat([...arguments]).join(' ')); }; });
c.canChooseShownOn = () => true;
c.canSetTurnCard = () => true;
c.canShowTurnCardExample = () => true;
c.canChangeHudSize = () => true;
c.canCentreHud = () => true;
c.hudSizeStep = () => 3;
c.canEnableAa = () => true;
c.carplayView = () => ({ supported: true, colours: 'auto' });
c.restartNeeded = () => true;
c.canRestart = () => true;
frame(c, 0).press('show:both');
frame(c, 1).press('card:top');
frame(c, 1).press('example');
frame(c, 3).press('hud:left');
frame(c, 3).press('hud:centre');
frame(c, 3).press('hudsize:plus');
frame(c, 2).press('aa:patch');
assert(!frame(c, 2).has('aa:remove'), 'Remove patch greyed while it cannot act');
frame(c, 2).press('colours:night');
frame(c, 2).press('restart');
assert.deepStrictEqual(calls, ['showOn both', 'setTurnCard top', 'showTurnCardExample', 'moveHud left', 'centreHud', 'setHudSizeStep 4',
    'enableAa', 'setMapColours night'], 'each press calls the control; Restart head unit asks for a second press first');
assert(frame(c, 2).texts.indexOf('Confirm') >= 0, 'Restart head unit: Confirm');
frame(c, 2).press('restart');
assert.strictEqual(calls[calls.length - 1], 'requestRestart', 'the second press restarts');
ok('the Turns, Phone and HUD tabs call the control; restart needs a second press');

/* the turn card's size (Robert's 0.19.0): 75-150 % in 5 % steps, greyed at the ends and without a value */
{
    const k = new WazeClusterControl({ log: quiet });
    k.emit = () => true;
    assert(!frame(k, 1).has('cardsize:plus') && frame(k, 1).texts.indexOf('--') >= 0, 'no size from the render yet: a dash, greyed');
    const sent = [];
    k.render.send = (m) => sent.push(m);
    k.canSetTurnCard = () => true;
    k.renderStatus = { turn_card: 'top', turn_card_size_pct: 100 };
    assert(frame(k, 1).texts.indexOf('100 %') >= 0, 'the size shows');
    frame(k, 1).press('cardsize:plus');
    assert.deepStrictEqual(sent.filter((m) => m.cmd === 'turn_card_size'), [{ cmd: 'turn_card_size', pct: 105 }], '+ asks the render for 5 % more');
    k.renderStatus = { turn_card: 'top', turn_card_size_pct: 150 };
    k._turnCardSizeAsked = null;
    assert(!frame(k, 1).has('cardsize:plus') && frame(k, 1).has('cardsize:minus'), 'at 150 %: + greyed');
    k.renderStatus = { turn_card: 'top', turn_card_size_pct: 75 };
    assert(!frame(k, 1).has('cardsize:minus'), 'at 75 %: - greyed');
    k.renderStatus = { turn_card: 'off', turn_card_size_pct: 100 };
    assert(!frame(k, 1).has('cardsize:plus') && !frame(k, 1).has('cardsize:minus'), 'card off: size greyed');
    ok('the Turns tab: the turn card\'s size, 75-150 %, through the control');
}

const profiles = { own: false, ownShown: () => false, canChooseOwn: () => true, setOwn(v) { calls.push(`setOwn ${v}`); } };
frame(c, 0, true, profiles).press('own');
assert.strictEqual(calls[calls.length - 1], 'setOwn true', 'Own settings for this driver');
ok('Own settings for this driver goes to the profiles');

f = frame(c, 0, false);
assert.strictEqual(f.cv.targets.length, 0, 'without the renderer: nothing to press');
assert(f.texts.some((s) => /Full menu/.test(s)), 'and the page says to use Full menu');
ok('without the renderer the page points to Full menu');

assert.strictEqual(D.valueOf('Cluster map: Showing 1088x480'), 'Showing 1088x480');
assert.strictEqual(D.valueOf('Standalone'), 'Standalone');
assert.strictEqual(D.fold('Hartă: Afișare'), 'Harta: Afisare');
ok('values from "Name: value" rows; letters with marks folded for the kit\'s atlases');

/* the page with a fake HMI: created, bar buttons wired by the app, software picture while shown */
const EventEmitter = require('events');
const byName = {};
Object.values(UI.containers).forEach((cont) => {
    const st = new EventEmitter();
    st.getId = () => Number(Object.keys(UI.containers).find((k) => UI.containers[k] === cont));
    byName[cont.name] = st;
    Object.entries(cont.components).forEach(([id, d]) => {
        const comp = new EventEmitter();
        comp.getId = () => Number(id);
        comp.values = [];
        comp.setValue = function () { comp.values.push([...arguments]); return Promise.resolve(); };
        comp.setProperty = () => Promise.resolve();
        byName[d.name] = comp;
    });
});
const rhmi = new EventEmitter();
rhmi.getByName = (name) => byName[name] || null;
const handles = new Set();
rhmi.getResourceBundle = () => ({
    createResourceHandles: (files) => { files.forEach((x) => handles.add(x)); return Promise.resolve(); },
    destroyResourceHandles: (files) => { files.forEach((x) => handles.delete(x)); return Promise.resolve(); }
});
const page = D.DrawnPage.create({ rhmi, state: 'ST_OnlineApps_WazeClusterDrawn', image: 'wocDrawnGfx', control: c, profiles, log: quiet,
    buttons: [['wocDrawnList', 'Full menu'], ['wocDrawnLogs', 'Logs'], ['wocDrawnReset', 'Reset view']] });
assert(page, 'the page is made');
byName.ST_OnlineApps_WazeClusterDrawn.emit('visible', { visible: true });
assert(page.visible(), 'shown');
(async () => {
    const until = async (what, fn) => {
        for (let i = 0; i < 100 && !fn(); i++) await new Promise((r) => setTimeout(r, 30));
        assert(fn(), what);
    };
    await until('a picture in the HMI\'s image', () => byName.wocDrawnGfx.values.some((v) => v[1] === 'Graphic' && /\.png$/.test(v[2])));
    const file = byName.wocDrawnGfx.values.find((v) => v[1] === 'Graphic')[2];
    assert.strictEqual(fs.statSync(file).mode & 0o777, 0o644, 'the picture is world-readable');
    byName.ST_OnlineApps_WazeClusterDrawn.emit('visible', { visible: false });
    page.stop();
    ok('shown without the renderer: the page goes to the HMI\'s image as a picture');
    Recorder.prototype.text = text;
    console.log(`${n}/${n} passed`);
    process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
