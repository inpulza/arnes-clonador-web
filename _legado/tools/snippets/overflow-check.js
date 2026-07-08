function overflowCheck() {
  const doc = document.documentElement;
  const offenders = Array.from(document.querySelectorAll('*'))
    .map((el) => {
      const rect = el.getBoundingClientRect();
      return {
        tag: el.tagName.toLowerCase(),
        className: String(el.className || '').slice(0, 120),
        text: (el.textContent || '').trim().slice(0, 80),
        left: rect.left,
        right: rect.right,
        width: rect.width,
      };
    })
    .filter((item) => item.width > 0 && (item.left < -1 || item.right > window.innerWidth + 1));

  return {
    innerWidth: window.innerWidth,
    clientWidth: doc.clientWidth,
    scrollWidth: doc.scrollWidth,
    overflowX: Math.max(0, doc.scrollWidth - doc.clientWidth),
    offenders,
  };
}

overflowCheck();

