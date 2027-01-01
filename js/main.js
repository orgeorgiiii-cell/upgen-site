/* UPGEN: progressive enhancement */
(() => {
  "use strict";
  const header = document.querySelector(".site-header");
  const burger = document.querySelector(".burger");
  const menu = document.querySelector(".mobile-menu");
  const updateHeader = () => header?.classList.toggle("scrolled", window.scrollY > 35);
  window.addEventListener("scroll", updateHeader, { passive: true });
  updateHeader();

  function closeMenu(restoreFocus = true) {
    if (!burger || !menu) return;
    burger.setAttribute("aria-expanded", "false");
    burger.setAttribute("aria-label", "Открыть меню");
    menu.classList.remove("open");
    menu.inert = true;
    header?.classList.remove("menu-open");
    document.body.classList.remove("menu-is-open");
    if (restoreFocus) burger.focus();
  }

  function openMenu() {
    burger.setAttribute("aria-expanded", "true");
    burger.setAttribute("aria-label", "Закрыть меню");
    menu.inert = false;
    menu.classList.add("open");
    header?.classList.add("menu-open");
    document.body.classList.add("menu-is-open");
    menu.querySelector("a")?.focus();
  }

  if (burger && menu) {
    burger.addEventListener("click", () => {
      if (burger.getAttribute("aria-expanded") === "true") closeMenu();
      else openMenu();
    });
    menu.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => closeMenu(false)));
    document.addEventListener("keydown", (event) => {
      if (burger.getAttribute("aria-expanded") !== "true") return;
      if (event.key === "Escape") closeMenu();
    });
  }

  const copyButton = document.querySelector("[data-copy-template]");
  const template = document.querySelector("#collaboration-template");
  const status = document.querySelector(".copy-status");
  if (copyButton && template && status) {
    copyButton.addEventListener("click", async () => {
      const text = template.innerText;
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(text);
        } else {
          const field = document.createElement("textarea");
          field.value = text;
          field.setAttribute("readonly", "");
          field.style.cssText = "position:absolute;left:-9999px;top:0";
          document.body.append(field);
          field.select();
          document.execCommand("copy");
          field.remove();
        }
        status.textContent = "Шаблон скопирован.";
      } catch {
        status.textContent = "Скопируйте шаблон вручную.";
      }
    });
  }

  // Reveal on scroll
  const reveals = document.querySelectorAll(".reveal");
  if (reveals.length && "IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("is-visible");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12 });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }
})();
