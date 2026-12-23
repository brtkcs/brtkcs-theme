// Site-wide behaviour: theme toggle, $_ panel closing, pagefind highlight, header on scroll, menu segment, cookie notice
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

  // $_ panel: closes on a tap outside it or on Escape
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

  // Arriving from a grep hit, the searched word is highlighted; the script loads only then
  if (new URLSearchParams(location.search).has('pagefind-highlight')) {
    import('{{ "pagefind/pagefind-highlight.js" | relURL }}').then(() =>   // filled in by Hugo (resources.ExecuteAsTemplate)
      new PagefindHighlight({ highlightParam: 'pagefind-highlight', addStyles: false }));
  }

  // Auto-hide header on scroll + transparent at top
  const header = document.querySelector('.site-header');
  let lastScroll = 0;
  
  function updateHeader() {
    const currentScroll = window.pageYOffset;
    
    // Transparent at the top of the page
    if (currentScroll <= 50) {
      header.classList.add('at-top');
      header.classList.remove('scroll-up', 'scroll-down');
    } else {
      header.classList.remove('at-top');
      
      // Auto-hide on desktop only (the mobile header ends at 960 px, 11-responsive.css)
      if (window.innerWidth > 960) {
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

  // Menu: the current section as a coloured segment of the pen line under the header (03-header.css);
  // it slides to the item under the pointer and back. Hidden while the menu is (mobile).
  const headerBox = document.querySelector('.header-container');
  const navLinks = [...document.querySelectorAll('.nav-link')];
  if (headerBox && navLinks.length) {
    const seg = document.createElement('span');
    seg.className = 'pen-seg';
    seg.setAttribute('aria-hidden', 'true');
    seg.appendChild(document.createElement('i'));
    headerBox.appendChild(seg);
    document.documentElement.dataset.pen = '';
    const current = () => document.querySelector('.nav-link.active');
    const place = a => {
      if (!a || !a.offsetParent) { seg.style.setProperty('--seg-o', 0); return; }
      const box = headerBox.getBoundingClientRect(), r = a.getBoundingClientRect();
      const lineL = parseFloat(getComputedStyle(headerBox, '::after').left) || 0;
      const w = r.width * 1.7, l = r.left - box.left - r.width * 0.35;   // a little wider than the item, for the soft ends
      seg.dataset.section = a.dataset.section || '';
      seg.style.setProperty('--seg-l', l + 'px');
      seg.style.setProperty('--seg-w', w + 'px');
      seg.style.setProperty('--seg-mx', (lineL - l) + 'px');
      seg.style.setProperty('--seg-o', 1);
    };
    navLinks.forEach(a => {
      a.addEventListener('mouseenter', () => place(a));
      a.addEventListener('mouseleave', () => place(current()));
    });
    window.addEventListener('resize', () => place(current()));
    document.fonts.ready.then(() => place(current()));
  }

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
