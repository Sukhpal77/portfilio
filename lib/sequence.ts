import gsap from "gsap";
import { attachCardHover } from "./card-hover";

import { p } from "./data";
const names = [
  "home",
  "about",
  ...p.projects.map((_, i) => "project-" + (i + 1)),
  "process",
  "contact",
];
const workTimes = p.projects.map(
  (_, i) => 10.5 + (2.23 * i) / Math.max(1, p.projects.length - 1),
);
const stops = [3, 7.63, ...workTimes, 14.09, 17.35];
const last = stops.length - 1;
const clamp = gsap.utils.clamp(0, last);
function viewOf(i: number) {
  return i >= 2 && i < last - 1 ? "work" : names[i];
}

// The orbit projects the current card and its two neighbors. The far face stays behind the front.
function drawDeck(cards: HTMLElement[], dots: HTMLElement[], position: number) {
  cards.forEach((card, i) => {
    const count = cards.length;
    const offset = i - position;
    const distance = offset - count * Math.round(offset / count);
    const angle = (gsap.utils.clamp(-2, 2, distance) * Math.PI) / 2;
    const z = Math.cos(angle),
      x = Math.sin(angle);
    const scale = 0.69 + 0.31 * Math.max(z, 0);
    card.style.transform =
      "translate3d(" +
      x * 82 +
      "%,0,0) rotateY(" +
      -x * 11 +
      "deg) scale(" +
      scale +
      ")";
    card.style.zIndex = String(Math.round(100 + z * 100));
    card.style.opacity = String(gsap.utils.clamp(0, 1, 0.68 + z * 1.6));
    const active = i === Math.round(position);
    card.inert = z < -0.39;
    card.dataset.current = String(active);
    const button = card.querySelector("button")!;
    button.tabIndex = active ? 0 : -1;
    dots[i].setAttribute("aria-current", String(active));
  });
}

function choreography(root: HTMLElement, portrait: boolean) {
  const all = gsap.utils.selector(root);
  const pass = all(".pass")[0] as HTMLElement;
  const paths = root.querySelectorAll<SVGPathElement>(".cord path");
  const cards = all(".project") as HTMLElement[],
    dots = all(".dots a:not([data-shift])") as HTMLElement[];
  const counter = all(".percent")[0];
  const state = {
    x: portrait ? 65 : 74,
    y: -37,
    angle: 0,
    scale: 0.95,
    turn: 0,
    read: 0,
    orbit: 0,
  };
  let oldPosition = -1;
  let aspect = root.clientHeight / root.clientWidth;
  const resize = new ResizeObserver(() => {
    aspect = root.clientHeight / root.clientWidth;
    paint();
  });
  resize.observe(root);
  let oldRead = -1;
  function paint() {
    const { x, y, angle, scale, turn, orbit } = state;
    pass.style.left = x + "%";
    pass.style.top = y + "%";
    pass.style.transform =
      "translate(-50%,-50%) rotate(" + angle + "deg) scale(" + scale + ")";
    const r = (angle * Math.PI) / 180;
    const pivotX =
      (x +
        Math.sin(r) *
          scale *
          (portrait ? 18 : 28) *
          aspect) *
      8;
    const pivotY = (y - Math.cos(r) * scale * (portrait ? 18 : 28)) * 5;
    const d =
      "M " +
      (pivotX + Math.sin(r) * 90) +
      " -15 Q " +
      (pivotX + Math.sin(r) * 36) +
      " " +
      pivotY * 0.5 +
      " " +
      pivotX +
      " " +
      (pivotY + 7);
    paths.forEach((path) => path.setAttribute("d", d));
    pass.style.setProperty("--flip", turn + "deg");
    pass.classList.toggle("resting", turn === 174);
    const read = Math.round(state.read);
    if (read !== oldRead) {
      counter.textContent = String(read).padStart(3, "0") + "%";
      oldRead = read;
    }
    if (oldPosition !== orbit) {
      drawDeck(cards, dots, orbit);
      oldPosition = orbit;
    }
  }
  const t = gsap.timeline({
    paused: true,
    onUpdate: paint,
    defaults: { ease: "power2.out" },
  });
  function move(
    start: number,
    end: number,
    props: Partial<typeof state>,
    ease = "sine.inOut",
  ) {
    t.to(state, { ...props, ease, duration: end - start }, start);
  }
  t.to(".autograph", { opacity: 0, yPercent: -15, duration: 0.25 }, 0.57)
    .to(
      ".curtain",
      { yPercent: -103, duration: 0.54, ease: "power2.inOut" },
      0.71,
    )
    .from(
      "header,.edition,.hello,.role,.bio,.actions,.scroll-hint",
      { opacity: 0, y: 24, stagger: 0.09, duration: 0.55 },
      1.32,
    )
    .fromTo(
      ".hero .sign",
      { clipPath: "inset(-50% 110% -50% -10%)" },
      {
        clipPath: "inset(-50% -10% -50% -10%)",
        duration: 0.85,
        ease: "sine.inOut",
      },
      2.08,
    )
    .to(".hero", { opacity: 0, yPercent: -17, duration: 0.34 }, 3.07)
    .fromTo(
      ".shade",
      { xPercent: -28, opacity: 0.46 },
      { xPercent: 0, opacity: 0.84, duration: 3 },
      0,
    )
    .to(".shade", { xPercent: 12, opacity: 0.1, duration: 1.8 }, 3.1);
  move(
    0.92,
    1.56,
    { x: portrait ? 55 : 80, y: portrait ? 27 : 42, angle: -11 },
    "power2.out",
  );
  move(1.56, 2.45, { x: portrait ? 48 : 70, y: portrait ? 25 : 47, angle: 7 });
  move(2.45, 3.06, { x: portrait ? 50 : 73, y: portrait ? 25 : 46, angle: 2 });
  move(3.06, 3.59, {
    x: portrait ? 63 : 77,
    y: portrait ? 25 : 41,
    angle: -31,
  });
  move(3.59, 4.56, { x: portrait ? 40 : 31, y: portrait ? 28 : 47, angle: 13 });
  move(4.56, 5.18, {
    x: portrait ? 50 : 29.5,
    y: portrait ? 24 : 46,
    angle: 0,
    scale: 1,
  });
  t.from(".scanner", { opacity: 0, duration: 0.3 }, 5.23)
    .fromTo(
      ".beam",
      { top: "2%" },
      { top: "98%", duration: 1.52, ease: "none" },
      5.48,
    )
    .to(state, { read: 100, duration: 1.52, ease: "none" }, 5.48)
    .to(".scanner", { opacity: 0, duration: 0.24 }, 7)
    .from(".fact", { y: 14, opacity: 0, stagger: 0.23, duration: 0.44 }, 5.4)
    .from(".verified", { opacity: 0, y: 22, duration: 0.42 }, 7)
    .from(
      ".seal",
      {
        scale: 1.65,
        rotate: -26,
        opacity: 0,
        duration: 0.28,
        ease: "back.out(2)",
      },
      7.32,
    )
    .to(".about", { yPercent: -24, opacity: 0, duration: 0.31 }, 7.69);
  move(7.69, 8.2, { x: portrait ? 36 : 35, angle: 24, y: portrait ? 29 : 42 });
  move(8.2, 9.45, {
    x: portrait ? 79 : 82,
    angle: -22,
    y: portrait ? 37 : 39,
    scale: 0.93,
  });
  move(9.45, 9.95, { x: 80, y: -40, angle: -5 }, "power1.in");
  t.from(".work", { yPercent: 105, duration: 1.2, ease: "power2.inOut" }, 9.08);
  workTimes
    .slice(1)
    .forEach((to, i) => move(workTimes[i] + 0.04, to, { orbit: i + 1 }));
  t.to(".work", { yPercent: -107, duration: 0.94, ease: "power1.inOut" }, 12.8)
    .from(
      ".process",
      { yPercent: 98, duration: 0.98, ease: "power1.inOut" },
      12.97,
    )
    .from(
      ".folder",
      { yPercent: 68, opacity: 0, stagger: 0.085, duration: 0.32 },
      13.48,
    )
    .to(
      ".process",
      { yPercent: -106, duration: 1.21, ease: "power1.inOut" },
      14.14,
    )
    .to(".shade", { opacity: 0.86, xPercent: -7, duration: 1.2 }, 15);
  move(14, 15.65, { x: 51, angle: -6, scale: portrait ? 1.32 : 1.07 });
  move(15.72, 16.26, { y: portrait ? 35 : 37, x: 50, angle: -4 }, "power2.out");
  move(16.1, 16.66, { turn: 194 }, "sine.inOut");
  move(16.66, 17.35, { turn: 174, angle: -1.1 });
  t.from(".closing", { yPercent: 47, opacity: 0, duration: 0.27 }, 16.36);
  paint();
  return { timeline: t, resize };
}

let checkedInitialNavigation = false;

export function animatePortfolio(root: HTMLElement) {
  if (!checkedInitialNavigation) {
    checkedInitialNavigation = true;
    const [navigation] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
    if (navigation?.type === "reload") {
      history.scrollRestoration = "manual";
      if (location.hash) {
        history.replaceState(history.state, "", location.pathname + location.search);
      }
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }
  const mm = gsap.matchMedia();
  mm.add("(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)", () => attachCardHover(root));
  mm.add(
    {
      small: "(max-aspect-ratio: 1/1), (max-width: 700px)",
      reduced: "(prefers-reduced-motion: reduce)",
      always: "all",
    },
    (ctx) => {
      const { small, reduced } = ctx.conditions!;
      const { timeline, resize } = choreography(root, small);
      const cards = Array.from(root.querySelectorAll<HTMLElement>(".project"));
      const views = Array.from(
        root.querySelectorAll<HTMLElement>("[data-view]"),
      );
      const main = root.closest("main")!;
      const height = () => Math.max(1, main.offsetHeight - innerHeight);
      const index = () => clamp((scrollY / height()) * last);
      let page = -1,
        frame = 0,
        delay = 0;
      let visual = index();
      let travel: gsap.core.Tween | undefined,
        intro: gsap.core.Tween | undefined;
      function draw(pos: number) {
        const n = Math.round(pos),
          i = Math.floor(pos);
        const time =
          reduced || i === last
            ? stops[n]
            : gsap.utils.interpolate(stops[i], stops[i + 1], pos - i);
        timeline.pause(time, false);
        if (page !== n) {
          page = n;
          root.dataset.stop = names[n];
          views.forEach((el) => {
            el.inert = el.dataset.view !== viewOf(n);
          });
        }
      }
      function go(n: number, focus = false) {
        travel?.kill();
        clearTimeout(delay);
        const y = (height() * clamp(n)) / last;
        const finish = () => {
          scrollTo(0, y);
          visual = clamp(n);
          draw(clamp(n));
          if (focus) {
            const el = views.find((v) => !v.inert);
            if (el) {
              el.tabIndex = -1;
              el.focus({ preventScroll: true });
            }
          }
        };
        if (reduced || Math.abs(scrollY - y) < 2) {
          finish();
          return;
        }
        const source = { y: scrollY };
        travel = gsap.to(source, {
          y,
          duration: Math.min(1.8, 0.42 + Math.abs(n - index()) * 0.23),
          ease: "power2.inOut",
          onUpdate: () => scrollTo(0, source.y),
          onComplete: finish,
        });
      }
      // A compositor scroll may be delivered before its wheel event.
      // Always re-arm settling after an interruption, even on single wheel ticks.
      function settle() {
        if (
          reduced ||
          travel?.isActive() ||
          document.querySelector("dialog[open]")
        )
          return;
        clearTimeout(delay);
        delay = window.setTimeout(() => {
          if (document.querySelector("dialog[open]")) return;
          go(Math.round(index()));
        }, 270);
      }
      function follow() {
        intro?.kill();
        settle();
        if (reduced) {
          draw(index());
          return;
        }
        if (frame) return;
        const render = () => {
          const target = index();
          visual += (target - visual) * 0.24;
          if (Math.abs(target - visual) < 0.002) {
            visual = target;
            frame = 0;
          } else {
            frame = requestAnimationFrame(render);
          }
          draw(visual);
        };
        frame = requestAnimationFrame(render);
      }
      function destination(hash: string) {
        return hash === "#work" ? 2 : names.indexOf(hash.slice(1));
      }
      function click(e: MouseEvent) {
        const a = (e.target as Element).closest("a");
        if (
          !a ||
          !a.getAttribute("href")?.startsWith("#") ||
          e.ctrlKey ||
          e.metaKey ||
          e.shiftKey
        )
          return;
        const shift = a.dataset.shift;
        const n = shift
          ? 2 +
            ((page - 2 + Number(shift) + p.projects.length) % p.projects.length)
          : destination(a.hash);
        if (n < 0) return;
        e.preventDefault();
        history.pushState(null, "", shift ? "#" + names[n] : a.hash);
        go(n, true);
      }
      function key(e: KeyboardEvent) {
        if (
          document.querySelector("dialog") ||
          e.altKey ||
          e.ctrlKey ||
          e.metaKey
        )
          return;
        const target: Record<string, number> = {
          ArrowDown: page + 1,
          ArrowRight: page + 1,
          PageDown: page + 1,
          ArrowUp: page - 1,
          ArrowLeft: page - 1,
          PageUp: page - 1,
          Home: 0,
          End: last,
        };
        if (e.key in target) {
          e.preventDefault();
          go(clamp(target[e.key]), true);
        }
      }
      function syncDialog() {
        if (!document.querySelector("dialog[open]")) return;
        travel?.kill();
        clearTimeout(delay);
        const selected = cards.findIndex((c) => c.dataset.current === "true");
        if (viewOf(page) === "work" && selected >= 0) {
          const settled = 2 + selected;
          scrollTo(0, (height() * settled) / last);
          visual = settled;
          draw(settled);
        }
      }
      const modalObserver = new MutationObserver(syncDialog);
      modalObserver.observe(main, { childList: true });
      function back() {
        go(Math.max(0, destination(location.hash)));
      }
      function interrupt() {
        travel?.kill();
        settle();
      }
      const initial = destination(location.hash);
      draw(index());
      if (initial >= 0 && !scrollY) go(initial);
      else if (!reduced && scrollY === 0)
        intro = timeline
          .time(0, false)
          .tweenTo(3, { duration: 3, ease: "none", overwrite: true });
      root.addEventListener("click", click);
      window.addEventListener("scroll", follow, { passive: true });
      window.addEventListener("keydown", key);
      window.addEventListener("popstate", back);
      window.addEventListener("wheel", interrupt, { passive: true });
      window.addEventListener("touchstart", interrupt, { passive: true });
      return () => {
        travel?.kill();
        clearTimeout(delay);
        cancelAnimationFrame(frame);
        modalObserver.disconnect();
        resize.disconnect();
        intro?.kill();
        timeline.kill();
        root.removeEventListener("click", click);
        window.removeEventListener("scroll", follow);
        window.removeEventListener("keydown", key);
        window.removeEventListener("popstate", back);
        window.removeEventListener("wheel", interrupt);
        window.removeEventListener("touchstart", interrupt);
      };
    },
    root,
  );
  return () => mm.revert();
}
