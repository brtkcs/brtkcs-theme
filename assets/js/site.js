// Site-wide behaviour: theme toggle, $_ panel closing, pagefind highlight, header on scroll, cookie notice
// Moved from layouts/_default/baseof.html; loaded at the same place, without defer.
  // Dark/Light mode toggle
  const themeToggle = document.getElementById('theme-toggle');
  const htmlEl = document.documentElement;

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const currentTheme = htmlEl.getAttribute('data-theme');
      const newTheme = currentTheme === 'light' ? 'dark' : 'light';
      htmlEl.setAttribute('data-theme', newTheme);
      localStorage.setItem('theme', newTheme);
    });
  }

  // $_ panel (ls és grep): mellé koppintva vagy Escape-re bezárul
  const lsMenu = document.querySelector('.sh');
  if (lsMenu) {
    document.addEventListener('click', (e) => {
      if (lsMenu.open && !lsMenu.contains(e.target)) lsMenu.open = false;
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && lsMenu.open) {
        lsMenu.open = false;
        lsMenu.querySelector('summary').focus();
      }
    });
  }

  // $ grep találatából érkezve a keresett szó kiemelve; a script csak ilyenkor töltődik be
  if (new URLSearchParams(location.search).has('pagefind-highlight')) {
    import('/pagefind/pagefind-highlight.js').then(() =>
      new PagefindHighlight({ highlightParam: 'pagefind-highlight', addStyles: false }));
  }

  // Auto-hide header on scroll + transparent at top
  const header = document.querySelector('.site-header');
  let lastScroll = 0;
  
  function updateHeader() {
    const currentScroll = window.pageYOffset;
    
    // Transzparens az oldal tetején
    if (currentScroll <= 50) {
      header.classList.add('at-top');
      header.classList.remove('scroll-up', 'scroll-down');
    } else {
      header.classList.remove('at-top');
      
      // Auto-hide csak desktop-on
      if (window.innerWidth > 900) {
        if (currentScroll > lastScroll && currentScroll > 100) {
          header.classList.add('scroll-down');
          header.classList.remove('scroll-up');
        } else if (currentScroll < lastScroll) {
          header.classList.remove('scroll-down');
          header.classList.add('scroll-up');
        }
      }
    }
    
    lastScroll = currentScroll;
  }
  
  // Initial state
  updateHeader();
  window.addEventListener('scroll', updateHeader);

  // Cookie notice
  const cookieNotice = document.getElementById('cookie-notice');
  const cookieAccept = document.getElementById('cookie-accept');
  
  if (!localStorage.getItem('cookie-accepted')) {
    cookieNotice.classList.add('show');
  }
  
  if (cookieAccept) {
    cookieAccept.addEventListener('click', () => {
      localStorage.setItem('cookie-accepted', 'true');
      cookieNotice.classList.remove('show');
    });
  }
