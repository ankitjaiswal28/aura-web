"use client";

import { useEffect, useRef } from "react";

import { HOME_SECONDS, playPlan, statusLabel } from "@/lib/boot";
import { drawBoot } from "@/lib/drawBoot";

const COLORS = ["bg", "ink", "dim", "sky", "blue", "red", "yellow", "good"];
const VOLUME = 0.7;
// Events the browser accepts as the go-ahead for sound.
const GESTURES = ["pointerup", "keydown"];

// The full-screen opening: a wire powers the core and AURA builds itself. The
// scene then stays, still moving, as the background of the home screen, and
// `onHome` says when to put the home content over it. The upright lines break
// around any sibling marked `data-clear`.
// It plays on every page load. If the browser blocks sound, the first click,
// tap or key press restarts it with the music.
export default function AuraBoot({ status, onHome }) {
  const canvasRef = useRef(null);
  const timeRef = useRef(0);
  const labelRef = useRef(statusLabel(status));
  const redrawRef = useRef(() => {});

  // After every render, so the still frame follows the text laid over it.
  useEffect(() => {
    labelRef.current = statusLabel(status);
    redrawRef.current();
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    const g = canvas.getContext("2d");
    const styles = getComputedStyle(document.documentElement);
    const colors = Object.fromEntries(
      COLORS.map((name) => [name, styles.getPropertyValue(`--color-${name}`).trim()]),
    );
    const font = styles.getPropertyValue("--font-mono");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");

    function redraw() {
      const { clientWidth, clientHeight } = canvas;
      const ratio = window.devicePixelRatio || 1;
      const width = Math.round(clientWidth * ratio);
      const height = Math.round(clientHeight * ratio);
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      g.setTransform(ratio, 0, 0, ratio, 0, 0);
      // With reduced motion, show the home scene without movement.
      const t = still.matches ? HOME_SECONDS : timeRef.current;
      drawBoot(g, t, {
        colors,
        font,
        label: labelRef.current,
        width: clientWidth,
        height: clientHeight,
        holes: [...canvas.parentElement.querySelectorAll("[data-clear]")].flatMap((element) => {
          const box = element.getBoundingClientRect();
          return box.height ? [[box.top - 8, box.bottom + 8]] : [];
        }),
      });
    }
    redrawRef.current = redraw;
    redraw();
    window.addEventListener("resize", redraw);
    still.addEventListener("change", redraw);

    let frame;
    let last;
    function tick(now) {
      timeRef.current += (now - (last ?? now)) / 1000;
      last = now;
      if (!still.matches) redraw();
      onHome(still.matches || timeRef.current >= HOME_SECONDS);
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", redraw);
      still.removeEventListener("change", redraw);
    };
  }, [onHome]);

  useEffect(() => {
    if (!window.AudioContext) return;
    let context;
    let cancelled = false;

    function stopListening() {
      GESTURES.forEach((name) => window.removeEventListener(name, onGesture));
    }

    // Returns true once sound is really playing.
    async function play() {
      const next = new AudioContext();
      // While sound is blocked, resume() never settles, so give up after a moment.
      await Promise.race([next.resume(), new Promise((done) => setTimeout(done, 300))]);
      if (cancelled || context || next.state !== "running") {
        next.close();
        return false;
      }
      context = next;
      const output = context.createGain();
      output.gain.value = VOLUME;
      output.connect(context.destination);
      playPlan(context, output);
      stopListening();
      return true;
    }

    async function onGesture() {
      // Start the picture again so it stays in step with the music.
      if (await play()) timeRef.current = 0;
    }

    play().then((playing) => {
      if (playing || cancelled) return;
      GESTURES.forEach((name) => window.addEventListener(name, onGesture));
    });

    return () => {
      cancelled = true;
      stopListening();
      context?.close();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label="AURA start-up animation: power lines light a core that builds into a neural model"
      className="fixed inset-0 -z-10 h-dvh w-full"
    />
  );
}
