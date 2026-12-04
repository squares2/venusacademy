// Venus Gym – WhatsApp Sender (service worker)
// Never waits long itself: it only opens the chat URL and relays results,
// so Chrome can suspend it between messages without breaking anything.
const WA_ORIGIN = 'https://web.whatsapp.com/';

async function getWaTab() {
  const tabs = await chrome.tabs.query({ url: 'https://web.whatsapp.com/*' });
  if (tabs.length) return tabs[0];
  return chrome.tabs.create({ url: WA_ORIGIN, active: false, pinned: true });
}

// Ask wa.js in the open WhatsApp tab to get ready for navigation. If the tab is
// still loading (no wa.js yet) there is nothing to wait for.
function prepareTab(tabId) {
  return new Promise(res => {
    const done = setTimeout(res, 30000);
    chrome.tabs.sendMessage(tabId, { type: 'wa:prepare' })
      .then(() => { clearTimeout(done); res(); })
      .catch(() => { clearTimeout(done); res(); });
  });
}

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (!msg || !msg.type) return;

  if (msg.type === 'wa:ping') {
    chrome.tabs.query({ url: 'https://web.whatsapp.com/*' })
      .then(t => sendResponse({ ok: true, version: chrome.runtime.getManifest().version, waTab: t.length > 0 }));
    return true;
  }

  if (msg.type === 'wa:send') {
    (async () => {
      try {
        const tab = await getWaTab();
        // answer the app right away (it only waits 10 s for this reply);
        // the real outcome arrives later as wa:result
        sendResponse({ ok: true });
        // let the previous message finish leaving the phone and switch off
        // WhatsApp's "Leave site?" prompt before we navigate the tab
        await prepareTab(tab.id);
        await chrome.storage.local.set({
          venusJob: { jobId: msg.jobId, phone: msg.phone, appTabId: sender.tab && sender.tab.id, createdAt: Date.now() },
        });
        const url = `${WA_ORIGIN}send?phone=${encodeURIComponent(msg.phone)}&text=${encodeURIComponent(msg.text || '')}`;
        await chrome.tabs.update(tab.id, { url });
      } catch (e) {
        try { sendResponse({ ok: false, error: String((e && e.message) || e) }); } catch (_) {}
        if (sender.tab) chrome.tabs.sendMessage(sender.tab.id, { type: 'wa:result', jobId: msg.jobId, status: 'failed', error: String((e && e.message) || e) }).catch(() => {});
      }
    })();
    return true;
  }

  if (msg.type === 'wa:result') {
    if (msg.appTabId != null) chrome.tabs.sendMessage(msg.appTabId, msg).catch(() => {});
    return;
  }

  if (msg.type === 'wa:focus') {
    getWaTab().then(t => {
      chrome.tabs.update(t.id, { active: true });
      chrome.windows.update(t.windowId, { focused: true });
      sendResponse({ ok: true });
    });
    return true;
  }
});
