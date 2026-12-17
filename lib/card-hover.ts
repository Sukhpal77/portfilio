import { animate, cancelFrame, frame, motionValue, springValue } from "motion";

export function attachCardHover(stage: HTMLElement) {
  const card = stage.querySelector<HTMLElement>(".pass")!;
  const body = card.querySelector<HTMLElement>(".pass-suspension")!;
  const spring = { mass: 0.85, stiffness: 145, damping: 10, restDelta: 0.001 };
  const sideways = springValue<number>(0, spring);
  const vertical = springValue<number>(0, spring);
  const pull = springValue<number>(0, { ...spring, stiffness: 185, damping: 13 });
  const recoil = motionValue(0);
  let pointer: PointerEvent | undefined;
  let inside = false;
  let leaving = false;

  function render() {
    const x = sideways.get(), y = vertical.get(), depth = pull.get();
    const swing = recoil.get();
    body.style.transform = x || y || depth || swing
      ? `translate3d(0, ${2 * y + depth - 3 * swing}px, ${3 * depth - 8 * swing}px) rotateZ(${-1.8 * x + 4 * swing}deg) rotateY(${3 * x}deg) rotateX(${2 * depth - 2 * y - 9 * swing}deg) scale(${1 + 0.012 * depth})`
      : "";
  }
  const springs = [sideways, vertical, pull];
  [...springs, recoil].forEach(value => value.on("change", () => frame.render(render)));

  function rebound() {
    // Supply release velocity even when the cursor was resting over the center.
    animate(recoil, 0, {
      type: "spring", mass: 1, stiffness: 125, damping: 6.5,
      velocity: 17, restDelta: 0.002, restSpeed: 0.025,
    });
  }

  function release() {
    if (!pointer) return;
    inside = leaving = false;
    pointer = undefined;
    cancelFrame(sample);
    springs.forEach(value => value.set(0));
  }

  function sample() {
    if (!pointer) return;
    // Measure the scroll-positioned parent, so spring motion cannot move its own hit area.
    const box = card.getBoundingClientRect();
    const x = (pointer.clientX - box.left - box.width / 2) / (box.width / 2);
    const y = (pointer.clientY - box.top - box.height / 2) / (box.height / 2);
    const gap = Math.hypot(
      Math.max(0, Math.abs(x) - 1) * box.width / 2,
      Math.max(0, Math.abs(y) - 1) * box.height / 2,
    );
    if (gap > 64) {
      if (inside) rebound();
      release();
      return;
    }
    if (gap === 0) {
      if (!inside && recoil.isAnimating()) {
        animate(recoil, 0, { type: "spring", stiffness: 200, damping: 24 });
      }
      leaving = false;
    } else if (inside) {
      leaving = true;
      rebound();
    }
    inside = gap === 0;
    const strength = leaving ? 0 : 1 - gap / 64;
    sideways.set(Math.max(-1, Math.min(1, x)) * strength);
    vertical.set(Math.max(-1, Math.min(1, y)) * strength);
    pull.set(strength);
  }
  function move(event: PointerEvent) {
    if (event.pointerType !== "mouse" || document.querySelector("dialog[open]")) {
      release();
      return;
    }
    if (stage.dataset.stop !== "home" && stage.dataset.stop !== "contact") return;
    pointer = event;
    frame.read(sample);
  }
  function out(event: PointerEvent) {
    if (!event.relatedTarget) {
      if (inside) rebound();
      release();
    }
  }
  window.addEventListener("pointermove", move, { passive: true });
  window.addEventListener("pointerout", out);
  window.addEventListener("blur", release);
  window.addEventListener("scroll", release, { passive: true });
  return () => {
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerout", out);
    window.removeEventListener("blur", release);
    window.removeEventListener("scroll", release);
    cancelFrame(sample);
    springs.forEach(value => value.destroy());
    recoil.destroy();
    cancelFrame(render);
    body.style.transform = "";
  };
}
