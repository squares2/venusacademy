// Runs in WhatsApp Web's own page context (MAIN world), before WhatsApp's code.
// WhatsApp Web asks "Leave site? Changes you made may not be saved." when the
// tab is navigated while a message is still sending or a draft is in the box.
// The extension opens every chat by navigating this tab, so that dialog would
// freeze the queue. While the extension is switching chats (wa.js sets
// data-venus-nav on <html>), we stop WhatsApp's beforeunload handlers.
(() => {
  const navigating = () => document.documentElement && document.documentElement.dataset.venusNav === '1';
  // registered first, so it runs before any listener WhatsApp adds later
  window.addEventListener('beforeunload', e => {
    if (navigating()) e.stopImmediatePropagation();
  }, true);
  // also cover window.onbeforeunload = ...
  let own = null;
  try {
    Object.defineProperty(window, 'onbeforeunload', {
      configurable: true,
      get: () => own,
      set: fn => { own = typeof fn === 'function' ? fn : null; },
    });
    window.addEventListener('beforeunload', e => {
      if (!own || navigating()) return;
      const r = own.call(window, e);
      if (r !== undefined && r !== null) e.returnValue = r;
    });
  } catch (_) {}
})();
