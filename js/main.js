/* UPGEN — interactions, reveals & parallax */
(function () {
  "use strict";

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Header scroll
  const header = document.querySelector(".site-header");
  const onScrollHeader = () => {
    if (!header) return;
    header.classList.toggle("scrolled", window.scrollY > 40);
  };
  window.addEventListener("scroll", onScrollHeader, { passive: true });
  onScrollHeader();

  // Mobile menu
  const burger = document.querySelector(".burger");
  const mobileMenu = document.querySelector(".mobile-menu");
  if (burger && mobileMenu) {
    burger.addEventListener("click", () => {
      burger.classList.toggle("active");
      mobileMenu.classList.toggle("open");
      document.body.style.overflow = mobileMenu.classList.contains("open") ? "hidden" : "";
    });
    mobileMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        burger.classList.remove("active");
        mobileMenu.classList.remove("open");
        document.body.style.overflow = "";
      });
    });
  }

  // Scroll reveals
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("visible"));
  }

  // ========== PARALLAX SYSTEM ==========
  if (!reducedMotion) {
    const parallaxEls = Array.from(document.querySelectorAll("[data-parallax]"));
    const mouseParallaxEls = Array.from(document.querySelectorAll("[data-mouse-parallax]"));

    let ticking = false;
    let mouseX = 0;
    let mouseY = 0;
    let targetMouseX = 0;
    let targetMouseY = 0;

    function updateParallax() {
      const scrollY = window.scrollY;
      const vh = window.innerHeight;

      parallaxEls.forEach((el) => {
        const speedY = parseFloat(el.dataset.parallax || "0.2");
        const speedX = parseFloat(el.dataset.parallaxX || "0");
        const rect = el.getBoundingClientRect();
        const elCenter = rect.top + rect.height / 2;
        const distFromCenter = elCenter - vh / 2;
        const offsetY = distFromCenter * speedY * -0.15 + scrollY * speedY * 0.08;
        const offsetX = speedX ? distFromCenter * speedX * -0.05 : 0;

        el.style.transform = `translate3d(${offsetX}px, ${offsetY}px, 0)`;
      });

      mouseX += (targetMouseX - mouseX) * 0.08;
      mouseY += (targetMouseY - mouseY) * 0.08;

      mouseParallaxEls.forEach((el) => {
        const depth = parseFloat(el.dataset.mouseParallax || "20");
        const moveX = mouseX * depth;
        const moveY = mouseY * depth;
        el.style.transform = `translate3d(${moveX}px, ${moveY}px, 0)`;
      });

      ticking = false;
    }

    function requestTick() {
      if (!ticking) {
        requestAnimationFrame(updateParallax);
        ticking = true;
      }
    }

    window.addEventListener("scroll", requestTick, { passive: true });
    window.addEventListener("resize", requestTick, { passive: true });

    const hero = document.querySelector(".hero");
    if (hero && mouseParallaxEls.length) {
      hero.addEventListener(
        "mousemove",
        (e) => {
          const rect = hero.getBoundingClientRect();
          targetMouseX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
          targetMouseY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
          requestTick();
        },
        { passive: true }
      );
      hero.addEventListener(
        "mouseleave",
        () => {
          targetMouseX = 0;
          targetMouseY = 0;
          requestTick();
        },
        { passive: true }
      );
    }

    requestTick();

    const floatEls = document.querySelectorAll(".parallax-float");
    if (floatEls.length) {
      let t = 0;
      function floatLoop() {
        t += 0.008;
        floatEls.forEach((el, i) => {
          const amp = parseFloat(el.dataset.floatAmp || "12");
          const phase = i * 1.3;
          const y = Math.sin(t + phase) * amp;
          const x = Math.cos(t * 0.7 + phase) * (amp * 0.4);
          if (el.hasAttribute("data-parallax")) {
            el.style.setProperty("--float-x", `${x}px`);
            el.style.setProperty("--float-y", `${y}px`);
          } else {
            el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
          }
        });
        requestAnimationFrame(floatLoop);
      }
      requestAnimationFrame(floatLoop);
    }
  }

  document.body.classList.add("page-enter");

  const path = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-links a, .mobile-menu a").forEach((a) => {
    const href = a.getAttribute("href");
    if (href === path || (path === "" && href === "index.html")) {
      a.classList.add("active");
    }
  });
})();
