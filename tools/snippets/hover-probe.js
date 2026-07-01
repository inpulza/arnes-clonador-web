async function hoverProbe(selector) {
  const el = document.querySelector(selector);
  if (!el) return { ok: false, reason: 'selector not found' };

  const before = snapshot(el);
  const rect = el.getBoundingClientRect();
  const x = rect.left + rect.width / 2;
  const y = rect.top + rect.height / 2;

  el.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true, clientX: x, clientY: y }));
  el.dispatchEvent(new MouseEvent('mouseover', { bubbles: true, clientX: x, clientY: y }));
  await new Promise((resolve) => setTimeout(resolve, 250));

  const after = snapshot(el);
  return { ok: true, before, after };
}

function snapshot(el) {
  const rect = el.getBoundingClientRect();
  const style = getComputedStyle(el);
  const buttons = Array.from(el.querySelectorAll('a,button,[role="button"]')).map((button) => {
    const r = button.getBoundingClientRect();
    const s = getComputedStyle(button);
    return {
      text: (button.textContent || '').trim(),
      rect: { width: r.width, height: r.height, top: r.top, left: r.left },
      opacity: s.opacity,
      display: s.display,
      visibility: s.visibility,
    };
  });
  return {
    rect: { width: rect.width, height: rect.height, top: rect.top, left: rect.left },
    backgroundColor: style.backgroundColor,
    transform: style.transform,
    buttons,
  };
}

hoverProbe;

