document.getElementById("year").textContent = new Date().getFullYear();

const copyButton = document.getElementById("copy-email");
const copyStatus = document.getElementById("copy-status");
if (copyButton && navigator.clipboard && window.isSecureContext) {
  copyButton.hidden = false;
  copyButton.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(copyButton.dataset.email);
      copyStatus.textContent = "邮箱已复制";
    } catch {
      copyStatus.textContent = "请长按或选中下方邮箱复制";
    }
  });
}

const siteHeader = document.querySelector(".site-header");
const demoVideo = document.querySelector(".focus-demo");
const demoPlay = document.querySelector(".demo-play");
if (demoVideo && demoPlay) {
  demoVideo.controls = false;
  demoPlay.hidden = false;
  demoPlay.addEventListener("click", () => {
    demoVideo.controls = true;
    demoVideo.play().catch(() => demoVideo.focus());
  });
  demoVideo.addEventListener("playing", () => {
    if (document.activeElement === demoPlay) demoVideo.focus();
    demoPlay.hidden = true;
  }, { once: true });
}
const navToggle = document.querySelector(".nav-toggle");
const siteNav = document.getElementById("site-nav");
if (navToggle && siteNav) {
  navToggle.hidden = false;
  siteHeader.dataset.navReady = "true";
  const closeNav = () => {
    siteHeader.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.querySelector("span").textContent = "＋";
  };
  navToggle.addEventListener("click", () => {
    const isOpen = siteHeader.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
    navToggle.querySelector("span").textContent = isOpen ? "−" : "＋";
  });
  siteNav.addEventListener("click", (event) => {
    if (event.target.closest("a")) closeNav();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && siteHeader.classList.contains("is-open")) {
      closeNav();
      navToggle.focus();
    }
  });
  window.matchMedia("(max-width: 700px)").addEventListener("change", closeNav);
}
