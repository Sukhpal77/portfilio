"use client";
import { useLayoutEffect, useRef, useState } from "react";
import { ArrowRight, ArrowDown } from "lucide-react";
import { first, p, type Project } from "@/lib/data";
import { animatePortfolio } from "@/lib/sequence";
import Pass from "./Pass";
import { About, Work, Process, Details } from "./Sections";

function Hero() {
  return (
    <section className="hero layer" data-view="home" aria-label="Introduction">
      <header className="absolute flex justify-between items-center w-full">
        <a className="logo" href="#home">
          {first}
        </a>
        <nav className="label flex gap-8">
          <a href="#about">About</a>
          <a href="#work">Work</a>
          <a href="#process">Process</a>
          <a href="#contact">Contact</a>
        </nav>
      </header>
      <div className="hero-copy absolute">
        <div className="edition label">
          Portfolio <span>{p.edition}</span>
        </div>
        <h1>
          <span className="hello block">Hello,</span>
          <span className="sign block">I’m {first}</span>
          <em className="role block">{p.role}.</em>
        </h1>
        <p className="bio">{p.intro}</p>
        <div className="actions label flex items-center">
          <a className="pill inline-flex items-center" href="#contact">
            Start a project{" "}
            <span>
              <ArrowRight />
            </span>
          </a>
          <a href="#about">About {first}</a>
          <a className="quick-resume" href={p.resume} download={p.resumeName}>
            Résumé ↓
          </a>
        </div>
      </div>
      <a className="scroll-hint label absolute flex items-center" href="#about">
        <ArrowDown /> Scroll
      </a>
    </section>
  );
}

export default function Portfolio() {
  const stage = useRef<HTMLDivElement>(null);
  const [details, setDetails] = useState<Project | "profile" | null>(null);
  useLayoutEffect(() => animatePortfolio(stage.current!), []);
  return (
    <main style={{ height: (p.projects.length + 4) * 100 + "svh" }}>
      <div className="viewport fixed inset-0 overflow-hidden">
        <div className="stage relative mx-auto" ref={stage}>
          <div className="shade absolute" aria-hidden="true" />
          <Hero />
          <About open={() => setDetails("profile")} />
          <Work open={setDetails} />
          <Process />
          <footer className="closing absolute text-center" data-view="contact">
            <h2>
              Let’s Build Something <em>Beautiful.</em>
            </h2>
            <p>{p.invitation}</p>
            <a className="label" href="#home">
              Back to top <span aria-hidden="true">↑</span>
            </a>
          </footer>
          <Pass />
          <div className="curtain layer text-center" aria-hidden="true">
            <div className="autograph">
              <div className="sign">{first}</div>
              <em>{p.role}</em>
            </div>
            <span>Portfolio, {p.edition}</span>
          </div>
        </div>
      </div>
      {details && <Details item={details} close={() => setDetails(null)} />}
    </main>
  );
}
