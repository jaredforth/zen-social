// "Leave" on the pause screen closes the tab.
chrome.runtime.onMessage.addListener((msg, sender) => {
  if (msg === 'close') chrome.tabs.remove(sender.tab.id);
});

// One-time migration from the old global toggles + site lists to per-site `off`.
importScripts('settings.js');
chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.sync.get(null, (s) => {
    if (s.off || !('sites' in s || 'pauseSites' in s || 'pause' in s)) return;
    const on = (g, list, d) => s[g] !== false && (!list || list.includes(d));
    const off = {};
    for (const d of ZS_PAUSE_SITES) {
      const f = ['pause', 'gray'].filter((g) => !on(g, s.pauseSites, d)).concat(['feed', 'algo'].filter((g) => !on(g, s.sites, d)));
      if (f.length) off[d] = f;
    }
    chrome.storage.sync.remove(['sites', 'pauseSites', 'seen', 'pause', 'feed', 'algo', 'gray']);
    chrome.storage.sync.set({ off });
  });
});

// Toolbar icon opens settings.
chrome.action.onClicked.addListener(() => chrome.runtime.openOptionsPage());
