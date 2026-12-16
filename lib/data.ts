import profile from "./profile.json";
export const p = profile;
export const first = p.name.split(" ")[0];
export type Project = (typeof p.projects)[number];
export const contactRows = [
  { label: "Email", value: p.email },
  { label: "Phone", value: p.phone },
  { label: "GitHub", value: p.github },
  { label: "LinkedIn", value: p.linkedin },
  { label: "Resume", value: p.resume },
];
export const qr = p.website || p.linkedin || p.github || "mailto:" + p.email;
export const vcard = [
  "BEGIN:VCARD",
  "VERSION:3.0",
  "FN:" + p.name,
  "N:" + p.name.split(" ").reverse().join(";") + ";;;",
  "TITLE:" + p.role,
  "TEL;TYPE=CELL:" + p.phone.replace(/\s/g, ""),
  "EMAIL:" + p.email,
  "URL:" + qr,
  "END:VCARD",
  "",
].join("\r\n");
