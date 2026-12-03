(() => {
  const links = Array.from(document.querySelectorAll(".section-nav a"));
  const sections = links
    .map((link) => {
      const id = link.getAttribute("href");
      return id ? document.querySelector(id) : null;
    })
    .filter(Boolean);

  if (!links.length || !sections.length) return;

  let active = null;
  let queued = false;

  const setActive = () => {
    queued = false;

    const marker = window.scrollY + 120;
    let current = sections[0];

    for (const section of sections) {
      if (section.getBoundingClientRect().top + window.scrollY <= marker) {
        current = section;
      }
    }

    const atBottom =
      window.innerHeight + window.scrollY >=
      document.documentElement.scrollHeight - 4;

    if (atBottom) current = sections[sections.length - 1];
    if (current === active) return;

    active = current;

    for (const link of links) {
      const isActive = link.getAttribute("href") === `#${current.id}`;
      if (isActive) {
        link.setAttribute("aria-current", "true");
      } else {
        link.removeAttribute("aria-current");
      }
    }
  };

  const onScroll = () => {
    if (queued) return;
    queued = true;
    window.requestAnimationFrame(setActive);
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  window.addEventListener("hashchange", onScroll);

  setActive();
})();
