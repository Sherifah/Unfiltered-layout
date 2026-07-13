// Mobile dropdown menu
const menuToggle = document.querySelector('.menu-toggle');
const menuClose = document.querySelector('.menu-close');
const mobileMenu = document.getElementById('mobile-menu');

function openMenu() {
  mobileMenu.removeAttribute('inert');
  mobileMenu.classList.add('is-open');
  menuToggle.setAttribute('aria-expanded', 'true');
  document.body.style.overflow = 'hidden';
}

function closeMenu() {
  mobileMenu.classList.remove('is-open');
  mobileMenu.setAttribute('inert', '');
  menuToggle.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
}

if (menuToggle && mobileMenu) {
  menuToggle.addEventListener('click', openMenu);
  menuClose.addEventListener('click', closeMenu);
  mobileMenu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeMenu);
  });
}

// Draggable essay carousel (desktop/tablet)
const grid = document.getElementById('essay-grid');

if (grid) {
  let isDragging = false;
  let startX = 0;
  let startScrollLeft = 0;
  let moved = false;

  const dragStart = (pageX) => {
    isDragging = true;
    moved = false;
    startX = pageX;
    startScrollLeft = grid.scrollLeft;
    grid.classList.add('dragging');
  };

  const dragMove = (pageX) => {
    if (!isDragging) return;
    const delta = pageX - startX;
    if (Math.abs(delta) > 3) moved = true;
    grid.scrollLeft = startScrollLeft - delta;
  };

  const dragEnd = () => {
    isDragging = false;
    grid.classList.remove('dragging');
  };

  grid.addEventListener('mousedown', (e) => {
    dragStart(e.pageX);
  });
  window.addEventListener('mousemove', (e) => {
    if (isDragging) e.preventDefault();
    dragMove(e.pageX);
  });
  window.addEventListener('mouseup', dragEnd);

  // Prevent link/image clicks from firing right after a drag
  grid.addEventListener('click', (e) => {
    if (moved) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);

  grid.addEventListener('touchstart', (e) => {
    dragStart(e.touches[0].pageX);
  }, { passive: true });
  grid.addEventListener('touchmove', (e) => {
    dragMove(e.touches[0].pageX);
  }, { passive: true });
  grid.addEventListener('touchend', dragEnd);
}

// Custom cursor: small lagging dot with subtle motion stretch
const cursorDot = document.querySelector('.cursor-dot');
const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

if (cursorDot && canHover) {
  let mouseX = 0;
  let mouseY = 0;
  let dotX = 0;
  let dotY = 0;
  let hasMoved = false;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    if (!hasMoved) {
      dotX = mouseX;
      dotY = mouseY;
      hasMoved = true;
      cursorDot.classList.add('is-visible');
    }
  });

  window.addEventListener('mouseleave', () => {
    cursorDot.classList.remove('is-visible');
  });

  const hoverTargets = 'a, button, [role="button"]';
  document.addEventListener('mouseover', (e) => {
    if (e.target.closest(hoverTargets)) cursorDot.classList.add('is-hovering');
  });
  document.addEventListener('mouseout', (e) => {
    if (e.target.closest(hoverTargets)) cursorDot.classList.remove('is-hovering');
  });

  const ease = 0.18;

  function tick() {
    const dx = mouseX - dotX;
    const dy = mouseY - dotY;
    dotX += dx * ease;
    dotY += dy * ease;

    const speed = Math.min(Math.hypot(dx, dy), 40);
    const angle = Math.atan2(dy, dx) * (180 / Math.PI);
    const stretch = 1 + (speed / 40) * 0.6;
    const squash = 1 - (speed / 40) * 0.3;

    cursorDot.style.transform =
      `translate3d(${dotX}px, ${dotY}px, 0) translate(-50%, -50%) rotate(${angle}deg) scale(${stretch}, ${squash})`;

    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
}

const essayCards = Array.from(document.querySelectorAll('.essay'));

if (canHover) {
  // Desktop/trackpad: play video on hover, pause on mouse leave
  essayCards.forEach((card) => {
    const video = card.querySelector('.essay-video');
    if (!video) return;

    card.addEventListener('mouseenter', () => {
      video.play().catch(() => {});
    });

    card.addEventListener('mouseleave', () => {
      video.pause();
    });
  });
} else if (essayCards.length) {
  // Touch (mobile/tablet): auto-play whichever card sits closest to the
  // viewport center as the user scrolls, pausing every other card.
  let activeVideo = null;
  let ticking = false;

  const updateActiveCard = () => {
    ticking = false;
    const centerX = window.innerWidth / 2;
    const centerY = window.innerHeight / 2;

    let closestVideo = null;
    let closestDistance = Infinity;

    essayCards.forEach((card) => {
      if (card.offsetParent === null) return;
      const video = card.querySelector('.essay-video');
      if (!video) return;

      const rect = card.getBoundingClientRect();
      const isVisible =
        rect.bottom > 0 && rect.top < window.innerHeight &&
        rect.right > 0 && rect.left < window.innerWidth;
      if (!isVisible) return;

      const dx = rect.left + rect.width / 2 - centerX;
      const dy = rect.top + rect.height / 2 - centerY;
      const distance = Math.hypot(dx, dy);

      if (distance < closestDistance) {
        closestDistance = distance;
        closestVideo = video;
      }
    });

    if (closestVideo !== activeVideo) {
      if (activeVideo) activeVideo.pause();
      if (closestVideo) closestVideo.play().catch(() => {});
      activeVideo = closestVideo;
    }
  };

  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(updateActiveCard);
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  if (grid) grid.addEventListener('scroll', onScroll, { passive: true });

  updateActiveCard();
}
