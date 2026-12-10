const menuToggle = document.querySelector('.menu-toggle');
const menu = document.querySelector('.menu');

if (menuToggle) {
  menuToggle.addEventListener('click', () => menu.classList.toggle('open'));
}

document.querySelectorAll('.menu a').forEach((anchor) => {
  anchor.addEventListener('click', () => menu?.classList.remove('open'));
});

const back = document.querySelector('.backtop');

window.addEventListener('scroll', () => {
  if (back) {
    back.style.display = window.scrollY > 500 ? 'block' : 'none';
  }
});

back?.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('show');
      }
    });
  },
  { threshold: 0.12 }
);

document.querySelectorAll('.reveal').forEach((element) => observer.observe(element));

const feedbackSlider = document.querySelector('[data-feedback-slider]');

if (feedbackSlider) {
  const cards = Array.from(feedbackSlider.querySelectorAll('.feedback-card'));
  const controls = feedbackSlider.querySelector('.slider-controls');
  const prevButton = feedbackSlider.querySelector('[data-slider-prev]');
  const nextButton = feedbackSlider.querySelector('[data-slider-next]');
  let dots = [];
  let activeIndex = 0;
  let pageSize = 3;
  let totalPages = 0;
  let autoRotate;

  const getPageSize = () => {
    if (window.innerWidth <= 520) return 1;
    if (window.innerWidth <= 900) return 2;
    return 3;
  };

  const buildDots = () => {
    controls.innerHTML = '';
    totalPages = Math.ceil(cards.length / pageSize);

    for (let index = 0; index < totalPages; index += 1) {
      const dot = document.createElement('button');
      dot.className = 'slider-dot';
      dot.type = 'button';
      dot.setAttribute('aria-label', `Show review group ${index + 1}`);
      dot.addEventListener('click', () => {
        stopAutoRotate();
        setActiveSlide(index);
        startAutoRotate();
      });
      controls.appendChild(dot);
    }

    dots = Array.from(controls.querySelectorAll('.slider-dot'));
  };

  const setActiveSlide = (index) => {
    const start = index * pageSize;
    const end = start + pageSize;

    cards.forEach((card, cardIndex) => {
      card.classList.toggle('is-active', cardIndex >= start && cardIndex < end);
    });

    dots.forEach((dot, dotIndex) => {
      dot.classList.toggle('is-active', dotIndex === index);
    });

    activeIndex = index;
  };

  const startAutoRotate = () => {
    stopAutoRotate();
    autoRotate = window.setInterval(() => {
      const nextIndex = (activeIndex + 1) % totalPages;
      setActiveSlide(nextIndex);
    }, 4500);
  };

  const stopAutoRotate = () => {
    window.clearInterval(autoRotate);
  };

  const goToPrevious = () => {
    const previousIndex = (activeIndex - 1 + totalPages) % totalPages;
    setActiveSlide(previousIndex);
  };

  const goToNext = () => {
    const nextIndex = (activeIndex + 1) % totalPages;
    setActiveSlide(nextIndex);
  };

  const syncSliderLayout = () => {
    const nextPageSize = getPageSize();

    if (nextPageSize !== pageSize || dots.length === 0) {
      pageSize = nextPageSize;
      buildDots();
      activeIndex = Math.min(activeIndex, totalPages - 1);
      setActiveSlide(Math.max(activeIndex, 0));
      startAutoRotate();
    }
  };

  feedbackSlider.addEventListener('mouseenter', stopAutoRotate);
  feedbackSlider.addEventListener('mouseleave', startAutoRotate);
  prevButton?.addEventListener('click', () => {
    stopAutoRotate();
    goToPrevious();
    startAutoRotate();
  });
  nextButton?.addEventListener('click', () => {
    stopAutoRotate();
    goToNext();
    startAutoRotate();
  });
  window.addEventListener('resize', syncSliderLayout);

  syncSliderLayout();
}

const form = document.querySelector('#contactForm');

form?.addEventListener('submit', (event) => {
  event.preventDefault();

  const name = form.querySelector('[name=name]')?.value.trim() || '';
  const email = form.querySelector('[name=email]')?.value.trim() || '';
  const phone = form.querySelector('[name=phone]')?.value.trim() || '';
  const subject = form.querySelector('[name=subject]')?.value.trim() || '';
  const message = form.querySelector('[name=message]')?.value.trim() || '';

  if (!name || !email || !message) {
    alert('Please fill all required fields.');
    return;
  }

  const lines = [
    '*New Website Inquiry - NS Perera Company*',
    `Name: ${name}`,
    `Email: ${email}`,
  ];

  if (phone) lines.push(`Phone: ${phone}`);
  if (subject) lines.push(`Subject: ${subject}`);
  lines.push(`Message: ${message}`);

  const whatsappUrl = `https://wa.me/94710862682?text=${encodeURIComponent(lines.join('\n'))}`;
  window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  form.reset();
});

(() => {
  const now = new Date();
  const isDecember = now.getMonth() === 11 && now.getDate() >= 1 && now.getDate() <= 31;
  const forcePreview = new URLSearchParams(window.location.search).get('snow') === '1';
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if ((!isDecember && !forcePreview) || prefersReducedMotion) {
    return;
  }

  const canvas = document.createElement('canvas');
  canvas.id = 'seasonal-snow-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  Object.assign(canvas.style, {
    position: 'fixed',
    inset: '0',
    width: '100%',
    height: '100%',
    pointerEvents: 'none',
    zIndex: '9999',
  });
  document.body.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let flakes = [];
  let animationId = null;

  const createFlake = (randomY = false) => {
    const radius = 1.6 + Math.random() * 2.8;
    return {
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -10 - Math.random() * 40,
      radius,
      speedY: 0.55 + Math.random() * 1.15,
      speedX: (Math.random() - 0.5) * 0.45,
      swayAmp: 0.25 + Math.random() * 0.55,
      swayPhase: Math.random() * Math.PI * 2,
      opacity: 0.45 + Math.random() * 0.45,
      tint: Math.random() > 0.35 ? '255, 255, 255' : '168, 224, 248',
    };
  };

  const setupCanvas = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const targetCount = Math.min(75, Math.max(28, Math.floor(width / 20)));
    if (flakes.length === 0) {
      flakes = Array.from({ length: targetCount }, () => createFlake(true));
    } else if (flakes.length < targetCount) {
      while (flakes.length < targetCount) flakes.push(createFlake(true));
    } else if (flakes.length > targetCount) {
      flakes.length = targetCount;
    }
  };

  const render = () => {
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < flakes.length; i += 1) {
      const flake = flakes[i];
      flake.swayPhase += 0.015;
      flake.x += flake.speedX + Math.sin(flake.swayPhase) * flake.swayAmp;
      flake.y += flake.speedY;

      if (flake.y > height + 12) {
        flakes[i] = createFlake(false);
        continue;
      }
      if (flake.x > width + 10) flake.x = -10;
      if (flake.x < -10) flake.x = width + 10;

      ctx.beginPath();
      ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${flake.tint}, ${flake.opacity})`;
      ctx.shadowColor = 'rgba(11, 44, 135, 0.28)';
      ctx.shadowBlur = 4;
      ctx.fill();
    }

    animationId = window.requestAnimationFrame(render);
  };

  const start = () => {
    if (animationId === null) {
      animationId = window.requestAnimationFrame(render);
    }
  };

  const stop = () => {
    if (animationId !== null) {
      window.cancelAnimationFrame(animationId);
      animationId = null;
    }
  };

  window.addEventListener('resize', setupCanvas);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stop();
    } else {
      start();
    }
  });

  setupCanvas();
  start();
})();
