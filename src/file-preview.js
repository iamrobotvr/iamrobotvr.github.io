(() => {
  if (location.protocol === 'file:') {
    // Directory links need a file name without a local web server.
    for (const anchor of document.querySelectorAll('a[href]')) {
      const href = anchor.getAttribute('href');
      if (href.startsWith('#') || anchor.protocol !== 'file:') continue;
      if (anchor.pathname.endsWith('/')) anchor.pathname += 'index.html';
    }
  }
})();
