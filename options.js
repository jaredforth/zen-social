const FEATURES = { pause: 'pause', gray: 'gray', feed: 'feeds', algo: 'recs', block: 'block' };
const $ = (id) => document.getElementById(id);

chrome.storage.sync.get(ZS_DEFAULTS, (s) => {
  for (const d of ZS_PAUSE_SITES) {
    const tr = $('rows').insertRow();
    tr.insertCell().textContent = d;
    for (const f of Object.keys(FEATURES)) {
      const td = tr.insertCell();
      // feed/algo hiding only exists on social sites; feed also skips chat apps.
      if ((f === 'feed' || f === 'algo') && (!ZS_SITES.includes(d) || (f === 'feed' && ZS_CHAT.includes(d)))) continue;
      if (f === 'block') {
        td.append(Object.assign(document.createElement('input'), {
          type: 'checkbox',
          checked: s.blocked.includes(d),
          onchange: (e) => {
            s.blocked = e.target.checked ? [...s.blocked, d] : s.blocked.filter((x) => x !== d);
            chrome.storage.sync.set({ blocked: s.blocked });
          },
        }));
        continue;
      }
      td.append(Object.assign(document.createElement('input'), {
        type: 'checkbox',
        checked: !(s.off[d] || []).includes(f),
        onchange: (e) => {
          const cur = (s.off[d] || []).filter((x) => x !== f);
          s.off[d] = e.target.checked ? cur : [...cur, f];
          chrome.storage.sync.set({ off: s.off });
        },
      }));
    }
  }
  $('seconds').value = s.seconds;
  $('seconds').onchange = () => chrome.storage.sync.set({ seconds: Math.max(0, Math.min(120, +$('seconds').value || 0)) });
});
