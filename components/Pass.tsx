import Image from "next/image";
import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  Copy,
  Download,
  Nfc,
  Phone,
  ContactRound,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { contactRows, first, p, qr, vcard } from "@/lib/data";

export function ContactRow({ label, value }: (typeof contactRows)[number]) {
  const [notice, setNotice] = useState("");
  const download = label === "Resume";
  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), 2200);
    return () => window.clearTimeout(timer);
  }, [notice]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setNotice("Copied");
    } catch {
      const range = document.createRange();
      const email = document.querySelector(".email-link");
      if (email) {
        range.selectNodeContents(email);
        const selection = window.getSelection();
        selection?.removeAllRanges();
        selection?.addRange(range);
      }
      setNotice("Copy selected email");
    }
  }
  return (
    <div className="contact-row">
      <span className="label">{label}</span>
      {!value ? (
        <span className="missing">To be added</span>
      ) : label === "Email" ? (
        <>
          <a className="email-link" href={"mailto:" + value}>
            {value.split("@")[0]}
            <wbr />@{value.split("@")[1]}
          </a>
          <button onClick={copy} aria-label="Copy email">
            <Copy />
          </button>
          <span className="copy-state" role="status">
            {notice}
          </span>
        </>
      ) : label === "Phone" ? (
        <a className="resource" href={"tel:" + value.replace(/\s/g, "")}>
          {value}
          <Phone />
        </a>
      ) : (
        <a
          className="resource"
          href={value}
          download={download ? p.resumeName : undefined}
          target={download ? undefined : "_blank"}
          rel="noopener noreferrer"
        >
          {download
            ? "Download PDF"
            : "@" + value.split("/").filter(Boolean).at(-1)}
          {download ? <Download /> : <ArrowUpRight />}
        </a>
      )}
    </div>
  );
}

export default function Pass() {
  return (
    <>
      <svg
        aria-hidden="true"
        className="cord layer"
        width="100%"
        height="100%"
        preserveAspectRatio="none"
        viewBox="0 0 800 500"
      >
        <path stroke="#614f42" strokeOpacity=".19" strokeWidth="5" />
        <path stroke="#fffaf1" strokeWidth="2.8" />
        <path stroke="#978779" strokeWidth=".8" />
      </svg>
      <div className="pass absolute">
        <div className="clip" aria-hidden="true" />
        <div className="pass-suspension relative size-full">
          <div className="spin relative size-full">
            <div className="face front" aria-hidden="true">
              <div className="pass-head flex justify-between items-center">
                <span className="logo">{first}</span>
                <Nfc />
              </div>
              <div className="portrait relative">
                <Image
                  src={p.photo}
                  alt=""
                  fill
                  priority
                  sizes="(max-width: 700px) 50vw, 25vw"
                  className="object-cover"
                  unoptimized
                />
              </div>
              <div className="pass-info flex justify-between items-start">
                <div>
                  <div className="pass-name">{p.name}</div>
                  <div className="label">Full stack · AI</div>
                </div>
                <QRCodeSVG value={qr} bgColor="transparent" />
              </div>
              <div className="pass-foot flex justify-between items-center">
                <span>Developer pass</span>
                <span className="label">Nº 0001</span>
              </div>
              <div className="label serial">Studio pass — {p.edition}</div>
            </div>
            <section
              className="face back"
              data-view="contact"
              aria-label="Contact details"
            >
              <div className="flex justify-between label">
                <span>Contact</span>
                <span>Nº 0001</span>
              </div>
              <h2>{p.name}</h2>
              <div className="label back-role">{p.role}</div>
              <div className="resources">
                {contactRows.map((row) => (
                  <ContactRow key={row.label} {...row} />
                ))}
              </div>
              <div className="qr flex items-center">
                <QRCodeSVG
                  value={qr}
                  bgColor="transparent"
                  title="Scan to connect"
                />
                <div>
                  <div className="label">QR code</div>
                  <a href={qr} target="_blank" rel="noopener noreferrer">
                    <em>Scan to connect</em>
                  </a>
                  <a
                    className="save-vcard"
                    href={
                      "data:text/vcard;charset=utf-8," + encodeURIComponent(vcard)
                    }
                    download={p.name + ".vcf"}
                  >
                    <ContactRound /> Save contact
                  </a>
                </div>
              </div>
            </section>
          </div>
        </div>
        <div className="scanner label" aria-hidden="true">
          <div className="flex justify-between">
            <span>Identity check</span>
            <span>Nº 0001</span>
          </div>
          <div className="beam" />
          <div className="flex justify-between">
            <span>Reading</span>
            <span className="percent" />
          </div>
        </div>
      </div>
    </>
  );
}
