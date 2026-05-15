// background.js - persists gain and EQ values per tab
var tabGains = {};
var tabEQs = {};
var loaded = false;

function loadState(callback) {
  if (loaded) { callback(); return; }
  chrome.storage.local.get(['tabGains', 'tabEQs'], function (data) {
    if (data.tabGains) tabGains = data.tabGains;
    if (data.tabEQs) tabEQs = data.tabEQs;
    loaded = true;
    callback();
  });
}

function persist() {
  chrome.storage.local.set({ tabGains: tabGains, tabEQs: tabEQs });
}

chrome.tabs.onRemoved.addListener(function (tabId) {
  delete tabGains[tabId];
  delete tabEQs[tabId];
  persist();
});

chrome.runtime.onMessage.addListener(function (msg, sender, sendResponse) {
  loadState(function () {
    if (msg.type === 'SAVE_GAIN') {
      tabGains[msg.tabId] = msg.value;
      persist();
      sendResponse({ ok: true });
    }
    if (msg.type === 'SAVE_EQ') {
      tabEQs[msg.tabId] = msg.bands;
      persist();
      sendResponse({ ok: true });
    }
    if (msg.type === 'GET_ALL') {
      sendResponse({ gains: tabGains, eqs: tabEQs });
    }
  });
  return true;
});
