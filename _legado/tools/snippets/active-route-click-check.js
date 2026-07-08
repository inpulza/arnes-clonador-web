async function activeRouteClickCheck(linkSelector) {
  const link = document.querySelector(linkSelector);
  if (!link) return { ok: false, reason: 'link not found' };

  const before = pageSignature();
  link.click();
  await new Promise((resolve) => setTimeout(resolve, 800));
  const after = pageSignature();

  return {
    ok: true,
    before,
    after,
    stable:
      before.path === after.path &&
      after.visibleTextLength > before.visibleTextLength * 0.9 &&
      after.overflowX === 0,
  };
}

function pageSignature() {
  return {
    path: location.pathname,
    scrollY: window.scrollY,
    scrollHeight: document.documentElement.scrollHeight,
    overflowX: Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth),
    visibleTextLength: Array.from(document.body.querySelectorAll('*'))
      .filter((el) => {
        const r = el.getBoundingClientRect();
        const s = getComputedStyle(el);
        return r.width > 0 && r.height > 0 && s.display !== 'none' && s.visibility !== 'hidden';
      })
      .map((el) => el.textContent || '')
      .join(' ')
      .replace(/\s+/g, ' ')
      .length,
  };
}

activeRouteClickCheck;

