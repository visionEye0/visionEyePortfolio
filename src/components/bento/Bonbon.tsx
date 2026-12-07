"use client";

import type { DotLottie } from "@lottiefiles/dotlottie-web";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";

/** The moods in FoodVita's mascot file. Each is an input value of its state machine and a marker. */
export type Mood = "idle" | "excited" | "sleeping" | "sad";

const STATE_MACHINE = "StateMachine1";
// stable references, so the player isn't reconfigured on every render
const RENDER = { autoResize: true, quality: 100 };
const LAYOUT: { fit: "contain"; align: [number, number] } = { fit: "contain", align: [0.5, 1] };

function Still({ className = "" }: { className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/brand/bonbon-still-idle.png" alt="" className={`h-full w-full object-contain ${className}`} draggable={false} />;
}

const DotLottieReact = dynamic(
  () =>
    import("@lottiefiles/dotlottie-react").then((m) => {
      try {
        m.setWasmUrl("/brand/dotlottie-player.wasm");
      } catch {
        // already set
      }
      return m.DotLottieReact;
    }),
  { ssr: false },
);

/**
 * Bonbon, FoodVita's hamster. The mood prop drives the file's own state machine,
 * the same way the app does. He pauses off-screen and holds still under reduced motion.
 * The player (≈1.2 MB of wasm plus the 450 KB animation) only loads once he is about to
 * scroll into view; until it is ready his still picture stands in.
 */
export default function Bonbon({ mood, className = "" }: { mood: Mood; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [player, setPlayer] = useState<DotLottie | null>(null);
  const [ready, setReady] = useState(false);
  const [near, setNear] = useState(false);
  const moodRef = useRef(mood);
  useEffect(() => {
    moodRef.current = mood;
  }, [mood]);

  const onRef = useCallback((p: DotLottie | null) => setPlayer(p), []);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setNear(true);
        io.disconnect();
      },
      { rootMargin: "500px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // start the state machine in the current mood once the file has loaded
  useEffect(() => {
    if (!player) return;
    const start = () => {
      const ok =
        player.isStateMachineRunning ||
        (player.stateMachineLoad(STATE_MACHINE) && player.stateMachineSetStringInput("mood", moodRef.current) && player.stateMachineStart());
      if (!ok) {
        player.setMarker(moodRef.current);
        player.play();
      }
      setReady(true);
    };
    if (player.isLoaded) start();
    else player.addEventListener("load", start);
    return () => player.removeEventListener("load", start);
  }, [player]);

  useEffect(() => {
    if (!player || !ready) return;
    if (player.isStateMachineRunning) player.stateMachineSetStringInput("mood", mood);
    else {
      player.setMarker(mood);
      player.play();
    }
  }, [player, ready, mood]);

  // play only while on screen; reduced motion holds the first frame of each state
  useEffect(() => {
    if (!player || !ready) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let visible = false;
    const apply = () => {
      if (reduce) {
        player.pause();
        player.setFrame(player.segment?.[0] ?? 0);
      } else if (visible) player.play();
      else player.pause();
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      apply();
    });
    if (box.current) io.observe(box.current);
    player.addEventListener("stateMachineStateEntered", apply);
    return () => {
      io.disconnect();
      player.removeEventListener("stateMachineStateEntered", apply);
    };
  }, [player, ready]);

  return (
    <div ref={box} className={`relative select-none ${className}`} data-mood={mood}>
      {near && (
        <DotLottieReact
          src="/brand/mascot_v2.lottie"
          autoplay={false}
          renderConfig={RENDER}
          layout={LAYOUT}
          dotLottieRefCallback={onRef}
          className="h-full w-full"
        />
      )}
      {!ready && <Still className="absolute inset-0" />}
    </div>
  );
}
