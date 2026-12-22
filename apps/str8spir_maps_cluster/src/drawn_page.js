// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (C) 2026 str8spir (fast-maps-cluster)
/**
 * drawn_page.js - the app's drawn page (fast-maps-cluster), on top of
 * Robert's logic: every control calls the same WazeClusterControl and
 * ProfileSync methods as his list page, which stays as the full menu.
 *
 * The drawing comes from the kit that M Vitals, Redline and our other apps
 * run (cauliflowermossgrape/idrive7-apps kit/runtime, MIT, shipped beside
 * the bundle in javascript/kit with our kit/ours page parts): with the
 * Store's renderer (mgu-render) the page is a list of draw commands the
 * GPU draws, touch and the iDrive controller press its buttons, and the
 * header and the slim bar are drawn by the kit. Without the renderer the
 * page cannot take presses (the kit draws its buttons only where it runs
 * the screen), so the tile opens Robert's list page instead.
 *
 *   const drawn = DrawnPage.create({ rhmi, state, buttons, control, profiles, log });
 *   drawn  null: no kit or no state (Robert's page only)
 *   drawn.usable()      the renderer's socket is there: open the drawn page from the tile
 *   drawn.changed()     the control's state changed: draw again
 *   drawn.stop()        shutdown
 *
 * Nothing is dragged and no list is long: every change is a press (the
 * rotary and mgu-render's 4-input safety net, see kit/UPSTREAM.md of
 * str8spir/start-stop-off). Node 8.
 */
'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');

const W = 1600, H = 520;
const TABS = ['Map', 'Turns', 'Phone', 'HUD'];
const RES = ['Sharp', 'Balanced', 'Smooth'];
const RES_SIZE = ['1088x480', '988x436', '888x392'];
const SHOWN = [['cluster', 'Cluster'], ['hud', 'HUD'], ['both', 'Both'], ['off', 'Off']];
const CARDS = [['off', 'Off'], ['bottom', 'Below the arrow'], ['top', 'At the top']];
const COLOURS = [['auto', 'Auto'], ['day', 'Light'], ['night', 'Dark']];
const VIEW_ZOOM_STEPS = 12, VIEW_PAN_STEPS = 10;
const GPU_MIN_MS = 33;          // at most ~30 frames a second while the renderer shows the page
const SOFT_MS = 1000;           // without it: a picture a second (nothing on it can be pressed)

/* Where the kit is: beside the bundle on the unit (javascript/kit), in the
 * package tree when the sources run on a PC (tests, previews). */
function kitDir() {
    const here = typeof __dirname === 'string' ? __dirname : null;
    /* (an OAP app runs in oap_<uid>/data, its package in oap_<uid>/source) */
    const dirs = (here ? [path.join(here, 'kit'), path.join(here, '..', 'package', 'javascript', 'kit')] : [])
        .concat([path.join(process.cwd(), '..', 'source', 'javascript', 'kit')]);
    return dirs.find((d) => fs.existsSync(path.join(d, 'display.js'))) || null;
}

/* The kit's modules, loaded by Node beside the bundle (the names are
 * paths, so the link leaves them to Node's require). */
function loadKit(dir) {
    const req = (name) => require(path.join(dir, name));
    return {
        Display: req('display.js').Display,
        RenderClient: req('renderd.js').RenderClient,
        G: req('gauges.js'),
        P: req(path.join('ours', 'page.js')),
        themes: req('themes.js')
    };
}

/* Drawn words: the kit's atlases are Latin; letters with marks (ș, ț, ...)
 * lose them rather than drop out. */
function fold(s) {
    s = String(s == null ? '' : s);
    try {
        return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    } catch (e) {
        return s;
    }
}

/* "Name: value" (Robert's rows) -> the value; the whole text without a name. */
function valueOf(text) {
    const s = String(text || '');
    const m = /^[^:]{1,40}?\s*:\s+(.*)$/.exec(s);
    return m ? m[1] : s;
}

/* The page, drawn from the control's state: pure (tests and the preview
 * call it without a unit). m = { c: WazeClusterControl, profiles }, ui =
 * { tab, setTab }. Returns the tab list. */
function drawPage(cv, t, G, P, m, tab) {
    const c = m.c;
    cv.clear(t.bg);
    G.frame(cv, t, TABS, tab);
    const top = P.TOP + 8;
    if (!cv.own) {
        P.status(cv, t, 24, top, W - 48, 200, { title: 'Maps on cluster (fast)',
            state: fold(valueOf(c.mapText())), sub: 'This page needs the Store\'s renderer (mgu-render). Use Full menu.' });
        return;
    }
    if (tab === 1) drawTurns(cv, t, G, P, c, top);
    else if (tab === 2) drawPhone(cv, t, G, P, c, top);
    else if (tab === 3) drawHud(cv, t, G, P, c, top);
    else drawMap(cv, t, G, P, m, top);
}

/* A row of −  value  + : the value in the middle, greyed buttons where it cannot change. */
function stepper(cv, t, G, x, y, w, label, value, minus, plus, key) {
    const bh = 56, bw = 84;
    cv.text(fold(label).toUpperCase(), x, y + 22, 17, t.dim, { font: 'bold', spacing: 1.2 });
    G.button(cv, t, x, y + 32, bw, bh, minus.glyph ? '' : '-', minus.run, { key: key + ':minus', busy: !minus.ok, glyph: minus.glyph || 'minus' });
    cv.text(fold(value), x + w / 2, y + 32 + bh / 2 + 10, 28, t.text, { align: 'center', font: 'bold' });
    G.button(cv, t, x + w - bw, y + 32, bw, bh, plus.glyph ? '' : '+', plus.run, { key: key + ':plus', busy: !plus.ok, glyph: plus.glyph || 'plus' });
}

function panTextX(v) {
    return v == null ? '--' : v === 50 ? 'Centre' : v < 50 ? `${50 - v} % left` : `${v - 50} % right`;
}
function panTextY(v) {
    return v == null ? '--' : v === 50 ? 'Centre' : v < 50 ? `${50 - v} % up` : `${v - 50} % down`;
}

function drawMap(cv, t, G, P, m, top) {
    const c = m.c, profiles = m.profiles;
    const known = c.viewKnown();
    // status and where the map shows
    P.status(cv, t, 24, top, 640, 168, { title: 'Cluster map', state: fold(valueOf(c.mapText())), sub: fold(c.statusText()) });
    const p = G.panel(cv, t, 680, top, 896, 168, 'Show on');
    const shownOn = c.shownOn(), canShow = c.canChooseShownOn();
    G.segment(cv, t, p.x + 18, p.y + 50, p.w - 36, 54, SHOWN.map(([v, label]) => ({
        label, on: shownOn === v, busy: !canShow, key: 'show:' + v, run: () => c.showOn(v)
    })));
    const own = profiles ? profiles.ownShown() : false;
    G.chip(cv, t, p.x + 18, p.y + 112, p.w - 36, 44, 'Own settings for this driver', own ? true : 0,
        () => profiles.setOwn(!profiles.own), { key: 'own', busy: !(profiles && profiles.canChooseOwn()) });
    // the view: zoom, pan, reset, resolution
    const v = G.panel(cv, t, 24, top + 182, W - 48, P.BOTTOM - top - 182, 'Cluster map view');
    const colW = 330, gap = 26, y = v.y + 46;
    const zs = known ? c.viewZoomStep() : null, xs = known ? c.panXStep() : null, ys = known ? c.panYStep() : null;
    const canPan = c.canPan();
    stepper(cv, t, G, v.x + 18, y, colW, 'Zoom', known ? `${c.zoomPct()} %` : '--',
        { ok: known && zs > 0, run: () => c.setViewZoomStep(zs - 1) },
        { ok: known && zs < VIEW_ZOOM_STEPS, run: () => c.setViewZoomStep(zs + 1) }, 'zoom');
    stepper(cv, t, G, v.x + 18 + colW + gap, y, colW, 'Pan left / right', canPan ? panTextX(c.panX()) : known ? 'Zoom in first' : '--',
        { ok: canPan && xs > 0, run: () => c.setPanXStep(xs - 1), glyph: 'left' },
        { ok: canPan && xs < VIEW_PAN_STEPS, run: () => c.setPanXStep(xs + 1), glyph: 'right' }, 'panx');
    stepper(cv, t, G, v.x + 18 + 2 * (colW + gap), y, colW, 'Pan up / down', canPan ? panTextY(c.panY()) : known ? 'Zoom in first' : '--',
        { ok: canPan && ys > 0, run: () => c.setPanYStep(ys - 1), glyph: 'up' },
        { ok: canPan && ys < VIEW_PAN_STEPS, run: () => c.setPanYStep(ys + 1), glyph: 'down' }, 'pany');
    const rx = v.x + 18 + 3 * (colW + gap), rw = v.x + v.w - 18 - rx;
    cv.text('RESET', rx, y + 22, 17, t.dim, { font: 'bold', spacing: 1.2 });
    G.button(cv, t, rx, y + 32, rw, 56, 'Zoom and pan', () => c.resetView(), { key: 'reset', busy: !c.canResetView() });
    // resolution: taken at the next head-unit start
    const ry = y + 112, res = known ? c.resIndex() : null;
    cv.text('RESOLUTION', v.x + 18, ry + 22, 17, t.dim, { font: 'bold', spacing: 1.2 });
    G.segment(cv, t, v.x + 18, ry + 32, 3 * colW + 2 * gap, 54, RES.map((label, i) => ({
        label: `${label} ${RES_SIZE[i]}`, on: res === i, busy: !known, key: 'res:' + i, run: () => c.setRes(i)
    })));
    const hint = c.resHint();
    P.note(cv, t, rx, ry + 66, rw, hint ? fold(hint) : 'Sharp = Robert\'s', hint ? t.warn || t.accent : null);
}

function drawTurns(cv, t, G, P, c, top) {
    const p = G.panel(cv, t, 24, top, W - 48, 300, 'Turn card on the cluster');
    const card = c.turnCard(), canCard = c.canSetTurnCard();
    G.segment(cv, t, p.x + 18, p.y + 52, 900, 58, CARDS.map(([v, label]) => ({
        label, on: card === v, busy: !canCard, key: 'card:' + v, run: () => c.setTurnCard(v)
    })));
    G.button(cv, t, p.x + 940, p.y + 52, p.w - 958, 58, 'Show an example', () => c.showTurnCardExample(),
        { key: 'example', busy: !c.canShowTurnCardExample() });
    // the card's size (Robert's 0.19.0): 75-150 %, an example shows while no route runs
    const ss = c.turnCardSizeStep(), canSize = c.canSetTurnCardSize(), sp = c.turnCardSize();
    stepper(cv, t, G, p.x + 18, p.y + 124, 420, 'Size', sp == null ? '--' : `${sp} %`,
        { ok: canSize && ss > 0, run: () => c.setTurnCardSizeStep(ss - 1) },
        { ok: canSize && sp < 150, run: () => c.setTurnCardSizeStep(ss + 1) }, 'cardsize');
    P.note(cv, t, p.x + 18, p.y + 250, p.w - 36, fold(c.turnCardHint()), t.warn || t.accent);
    const q = G.panel(cv, t, 24, top + 314, W - 48, P.BOTTOM - top - 314, 'BMW\'s own turn box');
    const hide = c.hideGuidance(), unavailable = c.guidanceUnavailable();
    G.chip(cv, t, q.x + 18, q.y + 52, q.w - 36, 58, 'Hide BMW\'s turn box', !!hide && !unavailable ? true : 0,
        () => c.toggleGuidance(), { key: 'guide', busy: !(hide !== null && !unavailable && c.clusterOn() !== false) });
}

function drawPhone(cv, t, G, P, c, top) {
    const half = (W - 48 - 16) / 2, h = 330;
    // Android Auto
    const a = G.panel(cv, t, 24, top, half, h, 'Android Auto');
    cv.text(fold(valueOf(c.aaStatusText())), a.x + 18, a.y + 84, 34, t.text, { font: 'bold' });
    P.actions(cv, t, a.x + 18, a.y + 104, a.w - 36, 54, [
        { label: 'Patch', key: 'aa:patch', primary: c.canEnableAa(), busy: !c.canEnableAa(), run: () => c.enableAa() },
        { label: 'Remove patch', key: 'aa:remove', busy: !c.canDisableAa(), run: () => c.disableAa() }
    ]);
    const zs = c.zoomStep(), steps = c.zoomSteps(), canZoom = c.canZoom();
    stepper(cv, t, G, a.x + 18, a.y + 166, a.w - 36, 'Phone map zoom', valueOf(c.zoomText()),
        { ok: canZoom && zs !== null && zs > 0, run: () => c.setZoomStep(zs - 1) },
        { ok: canZoom && zs !== null && steps !== null && zs < steps, run: () => c.setZoomStep(zs + 1) }, 'aazoom');
    G.chip(cv, t, a.x + 18, a.y + 266, a.w - 36, 48, fold(c.cardText()), c.cardHidden() ? true : 0, () => c.toggleCard(),
        { key: 'aa:card', busy: !c.canToggleCard() });
    // CarPlay
    const b = G.panel(cv, t, 24 + half + 16, top, half, h, 'CarPlay');
    cv.text(fold(valueOf(c.statusText())), b.x + 18, b.y + 84, 34, t.text, { font: 'bold' });
    P.actions(cv, t, b.x + 18, b.y + 104, b.w - 36, 54, [
        { label: 'Patch', key: 'cp:patch', primary: c.canEnable(), busy: !c.canEnable(), run: () => c.enableMap() },
        { label: 'Remove patch', key: 'cp:remove', busy: !c.canDisable(), run: () => c.disableMap() }
    ]);
    const colours = c.mapColours(), canView = c.canSetCarplayView();
    cv.text('CLUSTER MAP COLOURS', b.x + 18, b.y + 188, 17, t.dim, { font: 'bold', spacing: 1.2 });
    G.segment(cv, t, b.x + 18, b.y + 198, b.w - 36, 54, COLOURS.map(([v, label]) => ({
        label, on: colours === v, busy: !canView, key: 'colours:' + v, run: () => c.setMapColours(v)
    })));
    G.chip(cv, t, b.x + 18, b.y + 266, b.w - 36, 48, fold(c.sameViewText()), c.sameView() === true ? true : 0, () => c.toggleSameView(),
        { key: 'cp:same', busy: !canView });
    // under both: Wi-Fi, the restart
    const y = top + h + 14;
    const lines = [c.wifiText(), c.wifiHint(), c.sameViewDroppedText(), c.restartText()].filter(Boolean).map(fold);
    const restart = c.restartNeeded() || c.restartRequested();
    lines.slice(0, 3).forEach((line, i) => P.note(cv, t, 30, y + 26 + i * 28, restart ? W - 560 : W - 60, line));
    if (restart) {
        G.button(cv, t, W - 24 - 480, y + 8, 480, 64, 'Restart head unit', () => c.requestRestart(),
            { key: 'restart', primary: true, confirm: true, busy: !c.canRestart() });
    }
}

function drawHud(cv, t, G, P, c, top) {
    const adjust = c.canChangeHudSize();
    P.status(cv, t, 24, top, 640, 168, { title: 'HUD map', state: fold(valueOf(c.hudText())), sub: 'Show on (Map page) turns the HUD map on' });
    const k = G.panel(cv, t, 680, top, 896, 168, 'Over BMW\'s pop-ups');
    G.chip(cv, t, k.x + 18, k.y + 56, k.w - 36, 58, 'Keep HUD map over BMW\'s pop-ups', c.hudKeepShown() === true ? true : 0,
        () => c.toggleHudKeep(), { key: 'hudkeep', busy: !c.canKeepHud() });
    const v = G.panel(cv, t, 24, top + 182, W - 48, P.BOTTOM - top - 182, 'Size and place');
    const y = v.y + 46, step = c.hudSizeStep();
    stepper(cv, t, G, v.x + 18, y, 420, 'Size', valueOf(c.hudSizeText()),
        { ok: adjust && step !== null && step > 0, run: () => c.setHudSizeStep(step - 1) },
        { ok: adjust && step !== null, run: () => c.setHudSizeStep(step + 1) }, 'hudsize');
    // the place: a cross of arrows around Centre
    const cx = v.x + 560, bw = 84, bh = 56;
    cv.text('POSITION', cx, y + 22, 17, t.dim, { font: 'bold', spacing: 1.2 });
    const row = y + 32;
    G.button(cv, t, cx, row, bw, bh, '', () => c.moveHud('left'), { key: 'hud:left', glyph: 'left', busy: !adjust });
    G.button(cv, t, cx + bw + 12, row, bw, bh, '', () => c.moveHud('up'), { key: 'hud:up', glyph: 'up', busy: !adjust });
    G.button(cv, t, cx + 2 * (bw + 12), row, bw, bh, '', () => c.moveHud('down'), { key: 'hud:down', glyph: 'down', busy: !adjust });
    G.button(cv, t, cx + 3 * (bw + 12), row, bw, bh, '', () => c.moveHud('right'), { key: 'hud:right', glyph: 'right', busy: !adjust });
    G.button(cv, t, cx + 4 * (bw + 12), row, 200, bh, 'Centre', () => c.centreHud(), { key: 'hud:centre', busy: !c.canCentreHud() });
    P.note(cv, t, cx, row + bh + 40, v.x + v.w - cx - 18, fold(c.hudPositionText()));
}

/* ---- the HMI side: what the kit's display.js asks of the app's ui ---------------- */

/* The small part of the kit's Ui (kit/runtime/mgu.js) display.js uses: the
 * state's visibility and focus, the bar buttons, and pictures in the HMI's
 * own image while the renderer does not draw. Pictures go to RAM as
 * world-readable files and to the image as a ResourceId, the way this app
 * already shows its QR code. */
class EmbedUi {
    constructor(rhmi, log, frameDir) {
        this.rhmi = rhmi;
        this.log = log;
        this.frameDir = frameDir;
        this._visible = Object.create(null);
        this._focus = Object.create(null);
        this._visHandlers = [];
        this._focusHandlers = [];
        this._img = Object.create(null);
        this.display = null;
    }
    comp(name) { return this.rhmi.getByName(name); }
    isVisible(name) { return !!this._visible[name]; }
    hasFocus(name) { return this._focus[name] !== false; }
    onVisible(fn) { this._visHandlers.push(fn); }
    onFocus(fn) { this._focusHandlers.push(fn); }
    _setVisible(name, on) {
        if (this._visible[name] === on) return;
        this._visible[name] = on;
        if (on) { this._focus[name] = true; this._invalidate(); }
        this._visHandlers.forEach((fn) => { try { fn(name, on); } catch (e) { this.log.warn(`drawn: ${e && e.message}`); } });
    }
    _setFocus(name, on) {
        if (this.hasFocus(name) === on) return;
        this._focus[name] = on;
        this._focusHandlers.forEach((fn) => { try { fn(name, on); } catch (e) { this.log.warn(`drawn: ${e && e.message}`); } });
    }
    _invalidate() { Object.keys(this._img).forEach((k) => { this._img[k].lastPx = null; }); }
    _try(what, p) { return Promise.resolve(p).catch((e) => this.log.warn(`drawn ${what}: ${e && e.message ? e.message : e}`)); }
    close(name) { return this._try(`close ${name}`, this.rhmi.closeState ? this.rhmi.closeState(name) : null); }
    visible(name, on) {
        const c = this.comp(name);
        return c && c.setProperty ? this._try(`visible ${name}`, c.setProperty('Visible', on ? 1 : 0, 'UInt')) : Promise.resolve();
    }
    image(name, img) {
        return this.display ? this.display.present(name, img, (n, cv) => this._image(n, cv)) : this._image(name, img);
    }
    /* A software frame (a canvas.js Canvas) as a PNG in the HMI's image; the
     * one before stays until the next is set, four files rotate. */
    _image(name, frame) {
        const st = this._img[name] || (this._img[name] = { n: 0, live: [], busy: null, next: null });
        if (st.busy) { st.next = frame; return st.busy; }
        const run = () => {
            const c = this.comp(name);
            if (!c || !frame || typeof frame.png !== 'function') return null;
            const px = frame.d ? Buffer.from(frame.d.buffer, frame.d.byteOffset, frame.d.length) : null;
            if (px && st.lastPx && Date.now() - st.lastPush < 5000 && px.equals(st.lastPx)) return null;
            try { fs.mkdirSync(this.frameDir); } catch (e) { if (e.code !== 'EEXIST') throw e; }
            fs.chmodSync(this.frameDir, 0o755);
            const file = path.join(this.frameDir, `drawn_${name.toLowerCase()}_${Date.now().toString(36)}_${st.n++ % 4}.png`);
            fs.writeFileSync(`${file}.tmp`, frame.png());
            fs.chmodSync(`${file}.tmp`, 0o644);
            fs.renameSync(`${file}.tmp`, file);
            const rb = this.rhmi.getResourceBundle();
            return Promise.resolve(rb.createResourceHandles([file]))
                .then(() => c.setValue(0, 'Graphic', file, 'ResourceId'))
                .then(() => {
                    if (px) { st.lastPx = Buffer.from(px); st.lastPush = Date.now(); }
                    st.live = st.live.concat([file]);
                    while (st.live.length > 2) {
                        const old = st.live.shift();
                        Promise.resolve(rb.destroyResourceHandles([old])).catch(() => {}).then(() => {
                            try { fs.unlinkSync(old); } catch (e) { /* gone */ }
                        });
                    }
                });
        };
        st.busy = Promise.resolve().then(run).catch((e) => this.log.warn(`drawn image ${name}: ${e && e.message}`)).then(() => {
            st.busy = null;
            if (st.next) { const n = st.next; st.next = null; return this._image(name, n); }
            return null;
        });
        return st.busy;
    }
}

/* ---- the page ------------------------------------------------------------------- */

class DrawnPage {
    /* opts: { rhmi, state (its name), image (the graphic's name), title,
     * buttons ([[name, label]]), control, profiles, log, kit (tests) } */
    static create(opts) {
        try {
            const dir = opts.kitDir || kitDir();
            if (!dir || !opts.rhmi.getByName(opts.state) || !opts.rhmi.getByName(opts.image)) {
                opts.log.info('drawn page: no kit or no state; the list page only');
                return null;
            }
            return new DrawnPage(opts, loadKit(dir));
        } catch (e) {
            opts.log.warn(`drawn page unavailable: ${e && e.stack ? e.stack : e}`);
            return null;
        }
    }

    constructor(opts, kit) {
        this.opts = opts;
        this.kit = kit;
        this.log = opts.log;
        this.c = opts.control;
        this.profiles = opts.profiles;
        this.tab = 0;
        this.stopped = false;
        this.timer = null;
        this.running = false;
        this.lastDraw = 0;
        const uid = typeof process.getuid === 'function' ? process.getuid() : 'x';
        const ram = fs.existsSync('/dev/shm') ? '/dev/shm' : os.tmpdir();
        this.ui = new EmbedUi(opts.rhmi, this.log, path.join(ram, `str8spir_maps_cluster_drawn_${uid}`));
        const spec = { id: 'str8spir_maps_cluster', title: opts.title || 'Maps on cluster (fast)',
            screens: [{ name: opts.state, kind: 'canvas', title: opts.title || 'Maps on cluster (fast)', buttons: opts.buttons || [] }] };
        const settings = { get: (k) => ({ layout: 'full', renderer: 'auto', theme: 'm_tricolour' })[k], onChange: () => {} };
        this.theme = () => kit.themes.theme('m_tricolour');
        this.display = new kit.Display(this.ui, this.log, spec, settings, this.theme);
        this.ui.display = this.display;
        this.display.onTab = (i) => { this.tab = i; this.kick(); };
        this.display.onTick(() => this.kick());
        this.ui.onVisible((name, on) => { if (name === opts.state) { if (on) this.kick(); } });
        // the state's own events, and the HMI's stack (a screen opened again after Home or another app)
        const st = opts.rhmi.getByName(opts.state);
        if (st && st.on) {
            st.on('visible', (ev) => this.ui._setVisible(opts.state, !!(ev && (ev.visible === true || ev.visible === 1 || ev.visible === 'true'))));
            st.on('focus', (ev) => this.ui._setFocus(opts.state, !(ev && ev.focus === false)));
        }
        if (opts.rhmi.on) {
            opts.rhmi.on('applicationStackChanged', (stack) => {
                const keys = stack && typeof stack === 'object' ? Object.keys(stack) : [];
                if (!keys.length) return;
                const open = [].concat.apply([], keys.map((k) => stack[k] || []));
                const id = st && st.getId ? Number(st.getId()) : -1;
                const shown = open.map(Number).indexOf(id) >= 0;
                this.ui._setVisible(opts.state, shown);
                if (shown && 'ROOT_APP' in stack) this.ui._setFocus(opts.state, true);
            });
        }
        this.log.info(`drawn page ready (renderer socket ${this.usable() ? 'there' : 'not there'})`);
    }

    /* The tile opens the drawn page while the Store's renderer is there. */
    usable() {
        try {
            return !!this.kit.RenderClient.available();
        } catch (e) {
            return false;
        }
    }

    visible() { return this.ui.isVisible(this.opts.state); }
    changed() { this.kick(); }
    invalidate() { this.ui._invalidate(); this.kick(); }

    /* Draw soon: with the renderer at its pace (at most every GPU_MIN_MS),
     * without it a picture a second. */
    kick() {
        if (this.stopped || !this.visible() || this.running) return;
        const gpu = this.display.active(this.opts.state);
        const due = this.lastDraw + (gpu ? GPU_MIN_MS : SOFT_MS);
        if (this.timer && this.timerDue <= due) return;
        clearTimeout(this.timer);
        this.timerDue = due;
        this.timer = setTimeout(() => { this.timer = null; this.draw(); }, Math.max(0, due - Date.now()));
    }

    draw() {
        if (this.stopped || !this.visible()) return Promise.resolve();
        this.running = true;
        this.lastDraw = Date.now();
        return Promise.resolve().then(() => {
            const cv = this.display.canvas(W, H), t = this.theme();
            drawPage(cv, t, this.kit.G, this.kit.P, { c: this.c, profiles: this.profiles }, this.tab);
            return this.ui.image(this.opts.image, cv);
        }).catch((e) => this.log.warn(`drawn page: ${e && e.stack ? e.stack : e}`)).then(() => {
            this.running = false;
            // the renderer wants a frame each second; presses light up for a moment
            if (this.visible() && !this.timer) {
                const gpu = this.display.active(this.opts.state), wait = gpu ? 250 : SOFT_MS;
                this.timerDue = Date.now() + wait;
                this.timer = setTimeout(() => { this.timer = null; this.draw(); }, wait);
            }
        });
    }

    stop() {
        this.stopped = true;
        clearTimeout(this.timer);
        this.timer = null;
    }
}

module.exports = { DrawnPage, EmbedUi, drawPage, valueOf, fold, kitDir, loadKit, TABS };
