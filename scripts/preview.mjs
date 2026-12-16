// Build an offline snapshot with the same React components and compiled CSS.
import { build } from "esbuild";
import fs from "node:fs";
import path from "node:path";
const data = (file, type) =>
  "data:" + type + ";base64," + fs.readFileSync(file).toString("base64");
function embed(src) {
  if (!src) return "";
  const ext = path.extname(src).slice(1).toLowerCase();
  const type = {
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    svg: "image/svg+xml",
    png: "image/png",
    webp: "image/webp",
    pdf: "application/pdf",
  }[ext];
  if (!type || !src.startsWith("/"))
    throw Error("Use a local public asset for the preview: " + src);
  return data("public" + src, type);
}
const p = JSON.parse(fs.readFileSync("lib/profile.json"));
const content = {
  ...p,
  photo: embed(p.photo),
  resume: embed(p.resume),
  projects: p.projects.map((project) => ({
    ...project,
    image: embed(project.image),
  })),
};
const css = fs
  .readdirSync(".next/static/css")
  .filter((f) => f.endsWith(".css"))
  .map((f) => fs.readFileSync(".next/static/css/" + f, "utf8"))
  .join("\n")
  .replace(
    /url\((['"]?)(\/[^)"']+)\1\)/g,
    (_, q, url) =>
      'url("' +
      (url.startsWith("/_next/")
        ? data(url.replace("/_next/", ".next/"), "font/" + url.split(".").pop())
        : embed(url)) +
      '")',
  );
const result = await build({
  stdin: {
    resolveDir: process.cwd(),
    loader: "tsx",
    contents: `import {createRoot} from 'react-dom/client'; import Portfolio from './components/Portfolio'; createRoot(document.getElementById('root')).render(<Portfolio/>);`,
  },
  bundle: true,
  jsx: "automatic",
  write: false,
  minify: true,
  define: { "process.env.NODE_ENV": '"production"' },
  plugins: [
    {
      name: "inline-preview",
      setup(api) {
        api.onResolve({ filter: /^next\/image$/ }, () => ({
          path: "image",
          namespace: "virtual",
        }));
        api.onLoad({ filter: /.*/, namespace: "virtual" }, () => ({
          loader: "tsx",
          resolveDir: process.cwd(),
          contents: `export default function Img({fill,priority,unoptimized,sizes,...props}){return <img style={fill?{position:'absolute',inset:0,width:'100%',height:'100%'}:{}} {...props}/>}`,
        }));
        api.onLoad({ filter: /profile\.json$/ }, () => ({
          loader: "json",
          contents: JSON.stringify(content),
        }));
      },
    },
  ],
});
const code = result.outputFiles[0].text.replace(/<\/script/gi, "<\\/script");
const fonts = [
  "@fontsource/great-vibes",
  "@fontsource-variable/cormorant-garamond",
  "@fontsource-variable/dm-sans",
  "@fontsource-variable/oswald",
]
  .map((f) => fs.readFileSync("node_modules/" + f + "/LICENSE", "utf8"))
  .join("\n");
const title = (p.name + " — " + p.role)
  .replaceAll("&", "&amp;")
  .replaceAll("<", "&lt;");
fs.writeFileSync(
  "Sukhpal-Portfolio.html",
  `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title}</title><style>${css}</style></head><body><div id="root"></div><script>${code}</script><!-- ${fonts} --></body></html>`,
);
