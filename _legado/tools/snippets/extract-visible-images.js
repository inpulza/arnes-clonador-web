function extractVisibleImages() {
  return Array.from(document.images)
    .map((img, index) => {
      const rect = img.getBoundingClientRect();
      const style = getComputedStyle(img);
      return {
        index,
        src: img.currentSrc || img.src,
        alt: img.alt || '',
        naturalWidth: img.naturalWidth,
        naturalHeight: img.naturalHeight,
        visible: rect.width > 20 &&
          rect.height > 20 &&
          style.display !== 'none' &&
          style.visibility !== 'hidden',
        rect: {
          top: rect.top + window.scrollY,
          left: rect.left + window.scrollX,
          width: rect.width,
          height: rect.height,
        },
      };
    })
    .filter((item) => item.visible)
    .sort((a, b) => a.rect.top - b.rect.top);
}

extractVisibleImages();

