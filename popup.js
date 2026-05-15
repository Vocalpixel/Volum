// popup.js
var EQ_LABELS = ['60', '170', '310', '600', '1k', '3k', '6k', '12k'];
var DEFAULT_EQ = [0, 0, 0, 0, 0, 0, 0, 0];

var tabList = document.getElementById('tabList');
var gainState = {};
var eqState = {};

function gainLabelClass(gain) {
  if (gain <= 1)  return 'gain-normal';
  if (gain < 1.8) return 'gain-boosted';
  return 'gain-max';
}

function updateSliderUI(tabId, pct) {
  var fillPct = (pct / 200) * 100;
  var fill  = document.getElementById('fill-'  + tabId);
  var thumb = document.getElementById('thumb-' + tabId);
  var label = document.getElementById('label-' + tabId);
  if (!fill) return;
  fill.style.width  = fillPct + '%';
  thumb.style.left  = fillPct + '%';
  label.textContent = pct + '%';
  label.className   = 'tab-gain-label ' + gainLabelClass(pct / 100);
}

// ── Injected functions (run INSIDE the tab, must be self-contained) ──

function injectBooster(gainValue, eqBands) {
  var EQ_FREQS = [60, 170, 310, 600, 1000, 3000, 6000, 12000];

  if (window.__audioBooster) {
    window.__audioBooster.setGain(gainValue);
    if (eqBands) window.__audioBooster.setEQ(eqBands);
    return;
  }

  var ctx = new (window.AudioContext || window.webkitAudioContext)();
  var gn = ctx.createGain();
  gn.gain.value = gainValue;

  var filters = EQ_FREQS.map(function (freq) {
    var f = ctx.createBiquadFilter();
    f.type = 'peaking';
    f.frequency.value = freq;
    f.Q.value = 1.4;
    f.gain.value = 0;
    return f;
  });

  gn.connect(filters[0]);
  for (var i = 0; i < filters.length - 1; i++) {
    filters[i].connect(filters[i + 1]);
  }
  filters[filters.length - 1].connect(ctx.destination);

  var connected = new WeakSet();

  function hookMedia() {
    document.querySelectorAll('video, audio').forEach(function (el) {
      if (connected.has(el)) return;
      try {
        var src = ctx.createMediaElementSource(el);
        src.connect(gn);
        connected.add(el);
      } catch (e) {}
    });
  }

  function setGain(value) {
    if (ctx.state === 'suspended') ctx.resume();
    hookMedia();
    gn.gain.setTargetAtTime(value, ctx.currentTime, 0.01);
    window.__audioBooster.currentGain = value;
  }

  function setEQ(bands) {
    if (ctx.state === 'suspended') ctx.resume();
    hookMedia();
    for (var j = 0; j < bands.length && j < filters.length; j++) {
      filters[j].gain.setTargetAtTime(bands[j], ctx.currentTime, 0.01);
    }
    window.__audioBooster.currentEQ = bands.slice();
  }

  new MutationObserver(function () { hookMedia(); })
    .observe(document.documentElement, { childList: true, subtree: true });

  window.__audioBooster = {
    currentGain: gainValue,
    currentEQ: eqBands || EQ_FREQS.map(function () { return 0; }),
    setGain: setGain,
    setEQ: setEQ
  };

  if (ctx.state === 'suspended') ctx.resume();
  hookMedia();
  if (eqBands) setEQ(eqBands);
}

function injectSetGain(gainValue) {
  if (window.__audioBooster) {
    window.__audioBooster.setGain(gainValue);
  }
}

function injectSetEQ(bands) {
  if (window.__audioBooster) {
    window.__audioBooster.setEQ(bands);
  }
}

// ── Execute in tab ──

function execInTab(tabId, func, args) {
  chrome.scripting.executeScript(
    { target: { tabId: tabId }, func: func, args: args },
    function () { void chrome.runtime.lastError; }
  );
}

function ensureBooster(tabId) {
  var g = gainState[tabId] != null ? gainState[tabId] : 1.0;
  var eq = eqState[tabId] || DEFAULT_EQ.slice();
  execInTab(tabId, injectBooster, [g, eq]);
}

function applyGain(tabId, gainValue) {
  gainState[tabId] = gainValue;
  chrome.runtime.sendMessage({ type: 'SAVE_GAIN', tabId: tabId, value: gainValue });
  execInTab(tabId, injectBooster, [gainValue, eqState[tabId] || null]);
}

function applyEQ(tabId, bands) {
  eqState[tabId] = bands.slice();
  chrome.runtime.sendMessage({ type: 'SAVE_EQ', tabId: tabId, bands: bands });
  execInTab(tabId, injectSetEQ, [bands]);
}

// ── EQ UI ──

function updateEQSliderUI(tabId, idx, value) {
  var valEl = document.getElementById('eqval-' + tabId + '-' + idx);
  if (!valEl) return;
  valEl.textContent = (value > 0 ? '+' : '') + value;
  valEl.className = 'eq-val' + (value > 0 ? ' eq-pos' : (value < 0 ? ' eq-neg' : ''));
}

function buildEQPanel(tab, bands) {
  var panel = document.createElement('div');
  panel.className = 'eq-panel';
  panel.id = 'eqpanel-' + tab.id;
  panel.style.display = 'none';

  var header = document.createElement('div');
  header.className = 'eq-header';
  var title = document.createElement('span');
  title.className = 'eq-title';
  title.textContent = 'Ecualizador';
  var resetBtn = document.createElement('button');
  resetBtn.className = 'eq-reset-btn';
  resetBtn.textContent = 'Reset';
  resetBtn.addEventListener('click', function () {
    var z = DEFAULT_EQ.slice();
    eqState[tab.id] = z;
    for (var i = 0; i < 8; i++) {
      var s = document.getElementById('eq-' + tab.id + '-' + i);
      if (s) s.value = 0;
      updateEQSliderUI(tab.id, i, 0);
    }
    applyEQ(tab.id, z);
    var btn = document.querySelector('[data-eqtab="' + tab.id + '"]');
    if (btn) btn.classList.remove('eq-active');
  });
  header.appendChild(title);
  header.appendChild(resetBtn);
  panel.appendChild(header);

  for (var i = 0; i < 8; i++) {
    (function (idx) {
      var row = document.createElement('div');
      row.className = 'eq-row';

      var freqLabel = document.createElement('span');
      freqLabel.className = 'eq-freq';
      freqLabel.textContent = EQ_LABELS[idx];

      var slider = document.createElement('input');
      slider.type = 'range';
      slider.className = 'eq-range';
      slider.id = 'eq-' + tab.id + '-' + idx;
      slider.min = '-12';
      slider.max = '12';
      slider.step = '1';
      slider.value = bands[idx];

      var valEl = document.createElement('span');
      valEl.className = 'eq-val' + (bands[idx] > 0 ? ' eq-pos' : (bands[idx] < 0 ? ' eq-neg' : ''));
      valEl.id = 'eqval-' + tab.id + '-' + idx;
      valEl.textContent = (bands[idx] > 0 ? '+' : '') + bands[idx];

      slider.addEventListener('input', function () {
        var val = Number(slider.value);
        var b = eqState[tab.id] || DEFAULT_EQ.slice();
        b[idx] = val;
        eqState[tab.id] = b;
        updateEQSliderUI(tab.id, idx, val);
        applyEQ(tab.id, b);
        var hasActive = b.some(function (v) { return v !== 0; });
        var btn = document.querySelector('[data-eqtab="' + tab.id + '"]');
        if (btn) btn.classList.toggle('eq-active', hasActive);
      });

      row.appendChild(freqLabel);
      row.appendChild(slider);
      row.appendChild(valEl);
      panel.appendChild(row);
    })(i);
  }

  return panel;
}

// ── Tab row ──

function buildTabRow(tab, gain, bands) {
  var pct     = Math.round(gain * 100);
  var fillPct = (pct / 200) * 100;
  var midPct  = 50;

  var item = document.createElement('div');
  item.className     = 'tab-item';
  item.dataset.tabId = tab.id;

  var faviconWrap = document.createElement('span');
  faviconWrap.style.display = 'contents';
  var fallback = document.createElement('div');
  fallback.className   = 'tab-favicon-fallback';
  fallback.textContent = '🌐';

  if (tab.favIconUrl) {
    var img = document.createElement('img');
    img.className = 'tab-favicon';
    img.src = tab.favIconUrl;
    fallback.style.display = 'none';
    img.addEventListener('error', function () {
      img.style.display = 'none';
      fallback.style.display = 'flex';
    });
    faviconWrap.appendChild(img);
  }
  faviconWrap.appendChild(fallback);

  var titleEl = document.createElement('span');
  titleEl.className   = 'tab-title';
  titleEl.title       = tab.title || tab.url || '';
  titleEl.textContent = tab.title || tab.url || 'Sin titulo';

  var meta = document.createElement('div');
  meta.className = 'tab-meta';
  meta.appendChild(faviconWrap);
  meta.appendChild(titleEl);

  if (tab.active) {
    var badge = document.createElement('span');
    badge.className   = 'tab-active-badge';
    badge.textContent = 'activa';
    meta.appendChild(badge);
  }

  var label = document.createElement('span');
  label.className   = 'tab-gain-label ' + gainLabelClass(gain);
  label.id          = 'label-' + tab.id;
  label.textContent = pct + '%';
  meta.appendChild(label);

  var trackBg = document.createElement('div');
  trackBg.className = 'track-bg';
  var trackFill = document.createElement('div');
  trackFill.className = 'track-fill';
  trackFill.id = 'fill-' + tab.id;
  trackFill.style.width = fillPct + '%';
  var trackMid = document.createElement('div');
  trackMid.className = 'track-mid';
  trackMid.style.left = midPct + '%';
  var thumbDot = document.createElement('div');
  thumbDot.className = 'thumb-dot';
  thumbDot.id = 'thumb-' + tab.id;
  thumbDot.style.left = fillPct + '%';

  var range = document.createElement('input');
  range.type = 'range';
  range.className = 'vol-range';
  range.min = '0';
  range.max = '200';
  range.step = '1';
  range.value = pct;
  range.dataset.tab = tab.id;

  range.addEventListener('input', function () {
    var p = Number(range.value);
    updateSliderUI(tab.id, p);
    applyGain(tab.id, p / 100);
  });

  var sliderWrap = document.createElement('div');
  sliderWrap.className = 'slider-wrap';
  sliderWrap.appendChild(trackBg);
  sliderWrap.appendChild(trackFill);
  sliderWrap.appendChild(trackMid);
  sliderWrap.appendChild(thumbDot);
  sliderWrap.appendChild(range);

  var eqBtn = document.createElement('button');
  eqBtn.className = 'eq-btn';
  eqBtn.dataset.eqtab = tab.id;
  eqBtn.title = 'Ecualizador';
  eqBtn.textContent = 'EQ';
  if (bands.some(function (v) { return v !== 0; })) eqBtn.classList.add('eq-active');

  eqBtn.addEventListener('click', function () {
    var panel = document.getElementById('eqpanel-' + tab.id);
    if (!panel) return;
    var hidden = panel.style.display === 'none';
    panel.style.display = hidden ? 'block' : 'none';
    eqBtn.classList.toggle('eq-open', hidden);
  });

  var sliderRow = document.createElement('div');
  sliderRow.className = 'slider-row';
  sliderRow.appendChild(sliderWrap);
  sliderRow.appendChild(eqBtn);

  var eqPanel = buildEQPanel(tab, bands);

  item.appendChild(meta);
  item.appendChild(sliderRow);
  item.appendChild(eqPanel);
  return item;
}

// ── Reset all ──

document.getElementById('resetAll').addEventListener('click', function () {
  document.querySelectorAll('.vol-range').forEach(function (slider) {
    slider.value = 100;
    var tabId = Number(slider.dataset.tab);
    updateSliderUI(tabId, 100);
    applyGain(tabId, 1.0);
    var z = DEFAULT_EQ.slice();
    eqState[tabId] = z;
    for (var i = 0; i < 8; i++) {
      var s = document.getElementById('eq-' + tabId + '-' + i);
      if (s) s.value = 0;
      updateEQSliderUI(tabId, i, 0);
    }
    applyEQ(tabId, z);
    var btn = document.querySelector('[data-eqtab="' + tabId + '"]');
    if (btn) btn.classList.remove('eq-active');
  });
});

// ── Load tabs and restore state ──

chrome.tabs.query({ currentWindow: true }, function (tabs) {
  chrome.runtime.sendMessage({ type: 'GET_ALL' }, function (resp) {
    var gains = (resp && resp.gains) ? resp.gains : {};
    var eqs = (resp && resp.eqs) ? resp.eqs : {};
    var accessible = tabs.filter(function (t) {
      return t.url &&
        !t.url.startsWith('chrome://') &&
        !t.url.startsWith('chrome-extension://') &&
        !t.url.startsWith('about:');
    });

    if (accessible.length === 0) {
      tabList.innerHTML = '';
      var empty = document.createElement('div');
      empty.className = 'empty';
      var icon = document.createElement('div');
      icon.className = 'empty-icon';
      icon.textContent = '🔇';
      empty.appendChild(icon);
      empty.appendChild(document.createTextNode('No hay pestanas accesibles.'));
      tabList.appendChild(empty);
      return;
    }

    tabList.innerHTML = '';
    accessible.forEach(function (tab) {
      var key = String(tab.id);
      var savedGain = gains[key] != null ? gains[key] : (gains[tab.id] != null ? gains[tab.id] : 1.0);
      var savedEQ = eqs[key] != null ? eqs[key] : (eqs[tab.id] != null ? eqs[tab.id] : DEFAULT_EQ.slice());
      gainState[tab.id] = savedGain;
      eqState[tab.id] = savedEQ.slice();
      tabList.appendChild(buildTabRow(tab, savedGain, savedEQ));

      // Re-apply saved values via executeScript (ensures booster is initialized)
      if (savedGain !== 1.0 || savedEQ.some(function (v) { return v !== 0; })) {
        ensureBooster(tab.id);
      }
    });
  });
});
