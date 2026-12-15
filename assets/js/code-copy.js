// Copy button on code blocks: copies the code, shows a tick for 2 s.
// Clipboard call and textarea fallback as in share.js (the clipboard API needs https).
(function () {
  function copyFallback(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    ta.remove();
    return ok;
  }

  document.querySelectorAll('.code-copy').forEach(btn => {
    btn.hidden = false;
    const label = btn.getAttribute('aria-label');
    let timer;
    btn.addEventListener('click', async () => {
      const text = btn.parentElement.querySelector('pre').textContent;   // code block or the About PGP key
      let ok = true;
      try { await navigator.clipboard.writeText(text); } catch (e) { ok = copyFallback(text); }
      if (!ok) return;
      btn.classList.add('done');
      btn.setAttribute('aria-label', btn.dataset.done);
      clearTimeout(timer);
      timer = setTimeout(() => {
        btn.classList.remove('done');
        btn.setAttribute('aria-label', label);
      }, 2000);
    });
  });
})();
