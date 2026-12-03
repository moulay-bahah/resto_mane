/* Maison 7 — progressive enhancement */
(() => {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* -------------------------------------------------------
     Année du pied de page
     ------------------------------------------------------- */
  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  /* -------------------------------------------------------
     Navigation : catégorie active pendant le défilement
     ------------------------------------------------------- */
  const nav = document.querySelector(".menu-nav");
  const links = [...document.querySelectorAll(".menu-nav__link")];
  const sections = [...document.querySelectorAll(".category")];

  const setActive = (id) => {
    for (const link of links) {
      const active = link.getAttribute("href") === "#" + id;
      if (active) {
        link.setAttribute("aria-current", "true");
      } else {
        link.removeAttribute("aria-current");
      }
    }
  };

  if (links.length && sections.length) {
    const navScroller = document.querySelector(".menu-nav__links");
    let currentId = null;
    let ticking = false;

    const update = () => {
      ticking = false;
      const navHeight = nav ? nav.offsetHeight : 0;
      const probe = window.scrollY + navHeight + 48;
      const firstTop = sections[0].offsetTop;
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;

      let nextId = null;
      if (atBottom) {
        nextId = sections[sections.length - 1].id;
      } else if (probe >= firstTop) {
        for (const section of sections) {
          if (section.offsetTop <= probe) nextId = section.id;
        }
      }

      if (nextId === currentId) return;
      currentId = nextId;
      setActive(nextId);

      if (!nextId || !navScroller) return;
      const activeLink = links.find((l) => l.getAttribute("href") === "#" + nextId);
      if (!activeLink || navScroller.scrollWidth <= navScroller.clientWidth) return;
      const target = activeLink.offsetLeft - navScroller.clientWidth / 2 + activeLink.clientWidth / 2;
      navScroller.scrollTo({ left: Math.max(0, target), behavior: reduceMotion ? "auto" : "smooth" });
    };

    const requestUpdate = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    };

    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate, { passive: true });
    update();
  }

  /* -------------------------------------------------------
     Apparition douce des cartes
     ------------------------------------------------------- */
  const items = [...document.querySelectorAll(".item")];
  if (items.length && !reduceMotion && "IntersectionObserver" in window) {
    const reveal = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-visible");
          reveal.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    for (const item of items) reveal.observe(item);
  } else {
    for (const item of items) item.classList.add("is-visible");
  }

  /* -------------------------------------------------------
     Lightbox accessible
     ------------------------------------------------------- */
  const dialog = document.getElementById("lightbox");
  if (dialog && typeof dialog.showModal === "function") {
    const placeholder =
      "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";
    const dialogImg = dialog.querySelector("[data-lightbox-img]");
    const dialogName = dialog.querySelector("[data-lightbox-name]");
    const dialogPrice = dialog.querySelector("[data-lightbox-price]");
    const closeButton = dialog.querySelector("[data-lightbox-close]");
    let lastTrigger = null;

    const open = (button) => {
      const card = button.closest(".item");
      if (!card) return;
      const img = card.querySelector("img");
      const name = card.querySelector(".item__name");
      const price = card.querySelector(".item__price");
      if (!img) return;

      dialogImg.src = button.getAttribute("href") || img.currentSrc || img.src;
      dialogImg.srcset = "";
      dialogImg.alt = img.alt;
      dialogImg.width = 960;
      dialogImg.height = 1200;
      dialogName.textContent = name ? name.textContent : "";
      dialogPrice.textContent = price ? price.dataset.price || price.textContent.trim() : "";

      lastTrigger = button;
      dialog.showModal();
      document.documentElement.classList.add("lightbox-open");
      closeButton.focus();
    };

    const close = () => {
      dialog.close();
    };

    dialog.addEventListener("click", (event) => {
      if (event.target === dialog || event.target === dialogImg) close();
    });

    dialog.addEventListener("close", () => {
      document.documentElement.classList.remove("lightbox-open");
      if (lastTrigger) lastTrigger.focus();
      dialogImg.src = placeholder;
      dialogImg.removeAttribute("srcset");
      dialogImg.alt = "";
    });

    for (const button of document.querySelectorAll("[data-lightbox-open]")) {
      button.addEventListener("click", (event) => {
        event.preventDefault();
        open(button);
      });
    }
  }

  /* -------------------------------------------------------
     Ancres : repli pour les navigateurs sans scroll-behavior
     ------------------------------------------------------- */
  document.addEventListener("click", (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    const id = link.getAttribute("href");
    if (!id || id === "#") return;
    const target = document.querySelector(id);
    if (!target) return;
    if (!("scrollBehavior" in document.documentElement.style)) {
      event.preventDefault();
      target.scrollIntoView();
      if (target.id === "carte") target.focus({ preventScroll: true });
    }
  });
})();
