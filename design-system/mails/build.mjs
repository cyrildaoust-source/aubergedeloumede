// node design-system/mails/build.mjs : écrit chaque mail en HTML et la page qui les remplit et les copie.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { MAILS, render } from "./mails.mjs";

const here = new URL(".", import.meta.url), read = (p) => readFileSync(new URL(p, here), "utf8");
const css = read("../tokens.css"), [light, night] = css.split("@media"), dark = night.match(/:root \{([^}]*)\}/)[1];
const token = (n) => light.match(new RegExp(`--${n}:\\s*([^;]+);`))[1].replace(/var\(--([\w-]+)\)/, (_, m) => token(m));
const colors = { olive: token("olivier"), stone: token("pierre"), ink: token("foreground"), muted: token("muted-foreground"), border: token("border"), warning: token("warning"), warningSoft: token("warning-soft") };
const PHOTOS = "https://aubergedeloumede.com/assets/mail/";

mkdirSync(new URL("html/", here), { recursive: true });
for (const m of MAILS) writeFileSync(new URL(`html/${m.id}.html`, here), `<!doctype html>\n<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${m.subject}</title></head>\n<body style="margin:0;padding:0">\n${render(m, { colors, photos: PHOTOS })}\n</body></html>\n`);

const font = (f) => `data:font/woff2;base64,${readFileSync(new URL(`../../assets/fonts/${f}`, here)).toString("base64")}`;
const script = read("mails.mjs").replace(/^export /gm, "") + read("page.js");
writeFileSync(new URL("mails-types.html", here), read("page.html").replace("/*TOKENS*/", () => `${light}\n@media (prefers-color-scheme:dark){:root:not([data-theme=light]){${dark}}}\n:root[data-theme=dark]{${dark}}`)
  .replace("CORMORANT", () => font("cormorant-garamond-latin.woff2")).replace("INTER", () => font("inter-latin.woff2"))
  .replace("/*SCRIPT*/", () => `const colors = ${JSON.stringify(colors)}, PHOTOS = ${JSON.stringify(Object.fromEntries([...new Set(MAILS.map((m) => m.photo))].map((n) => [n, `data:image/jpeg;base64,${readFileSync(new URL(`../../assets/mail/${n}.jpg`, here)).toString("base64")}`])))};\n${script}`));
