import { useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUpRight,
  ArrowRight,
  Check,
  CodeXml,
  GraduationCap,
  MapPin,
  BriefcaseBusiness,
  Sparkles,
  UserRound,
  X,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { p, type Project } from "@/lib/data";

const facts = [
  { Icon: UserRound, key: "Name", value: p.name },
  { Icon: CodeXml, key: "Role", value: p.role },
  { Icon: MapPin, key: "Location", value: p.location },
  { Icon: BriefcaseBusiness, key: "Experience", value: p.experience },
  { Icon: Sparkles, key: "Specialty", value: p.specialty },
  { Icon: GraduationCap, key: "Education", value: p.education },
];

export function About({ open }: { open: () => void }) {
  return (
    <section className="about absolute" data-view="about" aria-label="About">
      <dl className="grid grid-cols-2">
        {facts.map(({ key, value, Icon }) => (
          <div className="fact" key={key}>
            <dt className="label flex items-center">
              <Icon />
              {key}
            </dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <div className="verified relative">
        <h2>
          · Identity <em>Verified.</em>
        </h2>
        <p>{p.about}</p>
        <div className="flex gap-5 label">
          <a href="#work">
            Explore selected work <ArrowDown />
          </a>
          <button onClick={open}>Skills +</button>
        </div>
        <div className="seal grid place-items-center" aria-hidden="true">
          <Check strokeWidth={1.5} />
        </div>
      </div>
    </section>
  );
}
function Title({ work = false }: { work?: boolean }) {
  return (
    <div className="section-title text-center">
      <p>{work ? "Case studies" : "Process"}</p>
      <h2>
        {work ? "Selected" : "How I"} <em>work</em>
      </h2>
    </div>
  );
}
export function Work({ open }: { open: (item: Project) => void }) {
  return (
    <section className="work layer" data-view="work" aria-label="Selected work">
      <Title work />
      <div className="orbit absolute" aria-hidden="true" />
      <div className="deck absolute">
        {p.projects.map((item, i) => (
          <article
            key={item.title}
            className={"project absolute tone-" + (i % 5)}
            onClick={(event) => {
              if (!(event.target as Element).closest("button")) open(item);
            }}
          >
            <div className="flex justify-between items-start">
              <div>
                <h3>{item.title}</h3>
                <div>{item.category}</div>
              </div>
              <span>Project 0{i + 1}</span>
            </div>
            <p>
              {item.lead} <em>{item.accent}</em>
            </p>
            <div className="project-bottom flex justify-between items-center">
              <div className="tags flex flex-wrap">
                {item.tools.map((name) => (
                  <span key={name}>{name}</span>
                ))}
              </div>
              <button
                aria-haspopup="dialog"
                aria-label={"View project — " + item.title}
                onClick={() => open(item)}
                className="inline-flex items-center"
              >
                View project{" "}
                <span>
                  <ArrowRight />
                </span>
              </button>
            </div>
            <div className="mark" aria-hidden="true">
              {item.mark}
            </div>
          </article>
        ))}
      </div>
      <nav className="dots text-center absolute" aria-label="Select project">
        <a href="#work" data-shift="-1" aria-label="Previous project">
          <ArrowLeft />
        </a>
        {p.projects.map((item, i) => (
          <a
            key={item.title}
            href={"#project-" + (i + 1)}
            aria-label={item.title}
          />
        ))}
        <a href="#work" data-shift="1" aria-label="Next project">
          <ArrowRight />
        </a>
        <div>Scroll to turn</div>
      </nav>
    </section>
  );
}
export function Process() {
  return (
    <section className="process layer" data-view="process" aria-label="Process">
      <Title />
      <div className="folders absolute grid grid-cols-2 md:grid-cols-4">
        {p.process.map(([step, verb, detail, text, ...tags], i) => (
          <article key={verb} className={"folder tone-" + i}>
            <div className="tab">{step}</div>
            <h3>
              {verb}
              <em className="block">{detail}</em>
            </h3>
            <p>{text}</p>
            <div className="tags flex">
              {tags.map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
export function Details({
  item,
  close,
}: {
  item: Project | "profile";
  close: () => void;
}) {
  const [active, setActive] = useState(item);
  const ref = useRef<HTMLDialogElement>(null);
  const index = active === "profile" ? -1 : p.projects.indexOf(active);
  const cycle = (delta: number) => {
    setActive(
      p.projects[(index + delta + p.projects.length) % p.projects.length],
    );
    ref.current?.scrollTo(0, 0);
  };
  const reduced = useReducedMotion();
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      dialog.close();
      document.body.style.overflow = "";
    };
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby="detail-title"
      onCancel={close}
      onKeyDown={(e) => {
        if (index < 0) return;
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          cycle(e.key === "ArrowLeft" ? -1 : 1);
        }
      }}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <motion.div
        initial={reduced ? false : { y: 28, rotateX: -8, opacity: 0 }}
        animate={{ y: 0, rotateX: 0, opacity: 1 }}
        transition={{ duration: 0.32 }}
        className="detail"
      >
        <button className="dismiss" aria-label="Close" onClick={close}>
          <X />
        </button>
        {active === "profile" ? (
          <>
            <h2 id="detail-title">
              Skills <em>&amp; experience</em>
            </h2>
            <p>
              <strong>{p.employment}</strong>
              {p.tenure} · {p.location}
            </p>
            {Object.entries(p.skills).map(([k, v]) => (
              <p key={k}>
                <strong>{k}</strong>
                {v}
              </p>
            ))}
            <p>
              <strong>Education</strong>
              {p.education} · {p.degree}
              <br />
              {p.bachelor}
            </p>
            <p>
              <strong>Recognition &amp; training</strong>
            </p>
            <ul>
              {p.recognition.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
            <a href={p.resume} download={p.resumeName}>
              Download résumé ↓
            </a>
            {p.extra && <p>{p.extra}</p>}
          </>
        ) : (
          <>
            <div className="label">{active.category}</div>
            <h2 id="detail-title" aria-live="polite">
              {active.title}
            </h2>
            {active.image && (
              <Image
                src={active.image}
                alt={active.title + " screenshot"}
                width={960}
                height={540}
              />
            )}
            <p>{active.description}</p>
            <strong>Features</strong>
            <ul>
              {active.features.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
            <strong>Technology</strong>
            <div className="tools">
              {active.tools.map((tool) => (
                <span key={tool}>{tool}</span>
              ))}
            </div>
            <div className="detail-links">
              {active.url && (
                <a href={active.url} target="_blank" rel="noopener noreferrer">
                  Open project{" "}
                  <ArrowUpRight
                    aria-hidden="true"
                    size={15}
                    className="inline"
                  />
                </a>
              )}
              <a
                href={
                  "mailto:" +
                  p.email +
                  "?subject=" +
                  encodeURIComponent("Question about " + active.title)
                }
              >
                Ask about this project{" "}
                <ArrowUpRight aria-hidden="true" size={15} className="inline" />
              </a>
            </div>
            <div className="browse">
              <button onClick={() => cycle(-1)}>
                <ArrowLeft /> Previous
              </button>
              <span>
                {index + 1} / {p.projects.length}
              </span>
              <button onClick={() => cycle(1)}>
                Next <ArrowRight />
              </button>
            </div>
          </>
        )}
      </motion.div>
    </dialog>
  );
}
