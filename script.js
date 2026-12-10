document.addEventListener("DOMContentLoaded", () => {
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];

  // Mobile navigation
  const menuToggle = $("#menuToggle");
  const mainNav = $("#mainNav");
  menuToggle?.addEventListener("click", () => {
    const open = mainNav.classList.toggle("nav-open");
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.innerHTML = open ? '<i class="fa-solid fa-xmark"></i>' : '<i class="fa-solid fa-bars"></i>';
  });
  $$(".nav-links a").forEach(link => link.addEventListener("click", () => {
    mainNav?.classList.remove("nav-open");
    menuToggle?.setAttribute("aria-expanded", "false");
    if (menuToggle) menuToggle.innerHTML = '<i class="fa-solid fa-bars"></i>';
  }));

  // Reading progress bar
  const progress = $("#pageProgress");
  const updateProgress = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    if (progress) progress.style.width = `${max > 0 ? (scrollY / max) * 100 : 0}%`;
  };
  addEventListener("scroll", updateProgress, { passive: true });
  updateProgress();

  // Scroll reveal animation
  const revealItems = $$(".reveal, .stat-box, .project-three-card, .service-photo-card, .connect-row-card");
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach(el => {
      if (!el.classList.contains("reveal")) el.classList.add("reveal");
      revealObserver.observe(el);
    });
  } else revealItems.forEach(el => el.classList.add("is-visible"));

  // Hero portrait parallax
  const hero = $(".hero-section");
  const imageCluster = $("#imageCluster");
  if (hero && imageCluster && matchMedia("(pointer:fine)").matches) {
    hero.addEventListener("mousemove", e => {
      const rect = hero.getBoundingClientRect();
      const x = (e.clientX - rect.left - rect.width / 2) / 35;
      const y = (e.clientY - rect.top - rect.height / 2) / 35;
      imageCluster.style.translate = `${-x}px ${-y}px`;
    });
    hero.addEventListener("mouseleave", () => imageCluster.style.translate = "0 0");
  }

  // Hire button
  $("#hireBtn")?.addEventListener("click", () => $("#lets-connect")?.scrollIntoView({ behavior: "smooth" }));

  // Typewriter text, preserving HTML entities as plain text
  const typeTargets = $$(".fast-type");
  const typeObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      typeObserver.unobserve(el);
      const full = (el.dataset.text || el.textContent).trim();
      const speed = Math.max(8, Number(el.dataset.speed) || 18);
      el.textContent = "";
      let i = 0;
      const type = () => {
        if (i < full.length) {
          el.textContent += full[i++];
          setTimeout(type, speed);
        }
      };
      type();
    });
  }, { threshold: 0.2 });
  typeTargets.forEach(el => typeObserver.observe(el));

  // Animated stats
  const stats = $("#stats");
  let statsDone = false;
  if (stats) {
    const statsObserver = new IntersectionObserver(entries => {
      if (!entries[0].isIntersecting || statsDone) return;
      statsDone = true;
      $$(".counter", stats).forEach(counter => {
        const target = Number(counter.dataset.target) || 0;
        const duration = 1300;
        const start = performance.now();
        const tick = now => {
          const p = Math.min((now - start) / duration, 1);
          counter.textContent = Math.floor(target * (1 - Math.pow(1 - p, 3)));
          if (p < 1) requestAnimationFrame(tick);
          else counter.textContent = target;
        };
        requestAnimationFrame(tick);
      });
      statsObserver.disconnect();
    }, { threshold: .25 });
    statsObserver.observe(stats);
  }

  // Services/project filter: supports both the original data attributes and readable labels
  const filterButtons = $$("#serviceFilterBar .service-filter-btn");
  const serviceCards = $$("#servicesGrid .service-photo-card");
  const categoryMap = {
    all: null, web: ["web", "web development"], mobile: ["mobile", "design"],
    frontend: ["frontend", "game"], backend: ["backend", "database"]
  };
  filterButtons.forEach(btn => btn.addEventListener("click", () => {
    filterButtons.forEach(b => b.classList.toggle("active", b === btn));
    const selected = btn.dataset.filter || "all";
    serviceCards.forEach(card => {
      const categories = (card.dataset.category || "").toLowerCase().split(/[\s,]+/);
      const allowed = categoryMap[selected];
      const show = !allowed || allowed.some(cat => categories.includes(cat) || categories.join(" ").includes(cat));
      card.classList.toggle("hidden-service", !show);
    });
  }));

  // Three-card project carousel
  const track = $("#threeProjectsTrack");
  const projectCards = track ? $$(".project-source-item", track) : [];
  let projectIndex = 0, projectTimer;
  const showProjects = (animate=false) => {
    if (!track || !projectCards.length) return;
    const count = innerWidth <= 680 ? 1 : 3;
    projectCards.forEach(card => card.style.display = "none");
    for (let i=0; i<Math.min(count, projectCards.length); i++) {
      const card = projectCards[(projectIndex + i) % projectCards.length];
      card.style.display = "flex";
      track.appendChild(card);
    }
    if (animate) {
      track.classList.remove("project-slide-rtl");
      void track.offsetWidth;
      track.classList.add("project-slide-rtl");
    }
  };
  const stepProject = dir => {
    if (!projectCards.length) return;
    projectIndex = (projectIndex + dir + projectCards.length) % projectCards.length;
    showProjects(true);
    clearInterval(projectTimer);
    projectTimer = setInterval(() => stepProject(1), 4500);
  };
  $("#projPrevArrow")?.addEventListener("click", () => stepProject(-1));
  $("#projNextArrow")?.addEventListener("click", () => stepProject(1));
  showProjects();
  projectTimer = setInterval(() => stepProject(1), 4500);
  addEventListener("resize", () => showProjects());

  // Testimonials slider
  const reviewEntries = $$("#reviewsDataBank .review-entry");
  const dots = $$("#reviewDots .dot-btn");
  let reviewIndex = 0, reviewTimer;
  const renderReview = (index, animate=true) => {
    if (!reviewEntries.length) return;
    reviewIndex = (index + reviewEntries.length) % reviewEntries.length;
    const entry = reviewEntries[reviewIndex];
    const get = selector => $(selector, entry)?.textContent.trim() || "";
    $("#clientName").textContent = get(".r-name");
    $("#clientReview").textContent = `"${get(".r-text")}"`;
    $("#clientCompany").textContent = get(".r-company");
    $("#clientRole").textContent = get(".r-role");
    const rating = Math.max(1, Math.min(5, Number(entry.dataset.rating) || 5));
    $("#clientStars").textContent = "★".repeat(rating) + "☆".repeat(5-rating);
    const avatar = $("#clientAvatar");
    if (avatar) avatar.src = entry.dataset.avatar || "images/my-image.png";
    dots.forEach((dot, i) => dot.classList.toggle("active", i === reviewIndex));
    const card = $("#testimonialCard");
    if (card && animate) {
      card.classList.remove("review-slide-enter");
      void card.offsetWidth;
      card.classList.add("review-slide-enter");
    }
  };
  const restartReviews = () => {
    clearInterval(reviewTimer);
    reviewTimer = setInterval(() => renderReview(reviewIndex + 1), 5500);
  };
  $("#prevReview")?.addEventListener("click", () => { renderReview(reviewIndex - 1); restartReviews(); });
  $("#nextReview")?.addEventListener("click", () => { renderReview(reviewIndex + 1); restartReviews(); });
  dots.forEach((dot, i) => dot.addEventListener("click", () => { renderReview(i); restartReviews(); }));
  renderReview(0, false);
  if (reviewEntries.length > 1) restartReviews();

  // Copy contact details
  $$(".copy-action-btn").forEach(btn => btn.addEventListener("click", async () => {
    const value = btn.dataset.copy || "";
    const original = btn.textContent;
    try {
      await navigator.clipboard.writeText(value);
      btn.textContent = "Copied!";
    } catch {
      btn.textContent = value;
    }
    setTimeout(() => btn.textContent = original, 1600);
  }));

  // Demo newsletter feedback (connect a backend/email service for real subscriptions)
  $("#newsletterForm")?.addEventListener("submit", e => {
    e.preventDefault();
    $("#newsletterStatus").textContent = "Thanks for subscribing! I'll be in touch soon.";
    e.currentTarget.reset();
  });
});
