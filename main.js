const one = (selector) => document.querySelector(selector);
const all = (selector) => [...document.querySelectorAll(selector)];
const menu = one("nav");
const toggle = one(".toggle");
function menuOpen(open) {
  menu.classList.toggle("open", open);
  toggle.setAttribute("aria-expanded", String(open));
  toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}
toggle.onclick = () => menuOpen(!menu.classList.contains("open"));
document.addEventListener("click", (e) => {
  if (!toggle.contains(e.target)) menuOpen(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && menu.classList.contains("open")) {
    menuOpen(false);
    toggle.focus();
  }
});
document.addEventListener("focusin", (e) => {
  if (!e.target.closest("header")) menuOpen(false);
});
const links = all("nav a");
const sections = links.map((a) => one(a.hash));
function updateNav() {
  let current = sections.findLastIndex((s) => s.getBoundingClientRect().top <= innerHeight * 0.35);
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) current = links.length - 1;
  links.forEach((link, i) => {
    link.classList.toggle("active", i === current);
    if (i === current) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}
window.addEventListener("scroll", updateNav, { passive: true });
window.addEventListener("resize", updateNav);
updateNav();

const slides = all(".slides img");
const dots = all(".steps button");
let index = 0;
function slide(n) {
  index = (n + slides.length) % slides.length;
  slides.forEach((img, i) => {
    img.classList.toggle("show", i === index);
    dots[i].setAttribute("aria-pressed", String(i === index));
  });
}
dots.forEach((dot, i) => (dot.onclick = () => slide(i)));
all(".controls .round").forEach((b, i) => (b.onclick = () => slide(index + (i ? 1 : -1))));
let touch;
one(".hero").addEventListener("touchstart", (e) => (touch = e.touches[0]), { passive: true });
one(".hero").addEventListener(
  "touchend",
  (e) => {
    if (!touch) return;
    const dx = e.changedTouches[0].clientX - touch.clientX;
    const dy = e.changedTouches[0].clientY - touch.clientY;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.7) slide(index + (dx < 0 ? 1 : -1));
    touch = null;
  },
  { passive: true },
);

const dialog = one("dialog");
const style = one("#style");
const age = one("#age");
const message = one("textarea");
let lastSubject = "";
function makeMessage() {
  const subject = style.value || "dance and fitness classes";
  const group = age.value ? " for " + age.value.toLowerCase() : "";
  const intro = "Hi DJS! I’m interested in " + subject + group + ".";
  if (!lastSubject || !message.value.trim()) {
    message.value = intro + " Could you please share the available batches, timings and fees?";
  } else if (message.value.startsWith(lastSubject)) {
    message.value = intro + message.value.slice(lastSubject.length);
  } else {
    message.value = intro + " " + message.value;
  }
  lastSubject = intro;
}
all("[data-enquire]").forEach(
  (a) =>
    (a.onclick = (e) => {
      if (!dialog.showModal || e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      style.value = a.dataset.enquire;
      age.value = "";
      lastSubject = "";
      makeMessage();
      dialog.showModal();
    }),
);
style.onchange = age.onchange = makeMessage;
one(".dismiss").onclick = () => dialog.close();
dialog.onclick = (e) => {
  const box = dialog.getBoundingClientRect();
  if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom)
    dialog.close();
};
