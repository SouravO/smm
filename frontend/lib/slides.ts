// Draws job-ad slides in the BTB Hiring design. Server code only.
// shortcut: uses the Google Chrome installed on the owner's laptop; use a rendering library before hosting.
import { execFile } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import type { SlideSet } from "../../agents/slidewriter/run.ts";

// Other businesses have their own look, so only those listed here can have slides drawn.
export const hasTemplate = (businessId: string) => businessId === "btb-hiring";

const CHROME = process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

// All text comes from a model or a form, so none of it may become markup.
const esc = (text: string) => text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export function slidesHtml(s: SlideSet) {
  const head = `<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com">
<link href="https://fonts.googleapis.com/css2?family=Poppins:ital,wght@0,300;0,400;0,500;0,600;1,700&display=block" rel="stylesheet">
<style>body{margin:0;box-sizing:border-box;width:1080px;height:1350px;padding:68px 72px;background:#000;color:#fff;font-family:Poppins;display:flex;flex-direction:column;overflow:hidden;line-height:1.22;overflow-wrap:anywhere}
.logo{font-size:52px;font-weight:300;display:flex;align-items:center;gap:14px}.logo b{font-style:italic;font-weight:700;letter-spacing:-3px}.logo i{width:2px;height:64px;background:#fff}
main{flex:1;min-height:0;overflow:hidden}hr{border:0;border-top:2px solid #777;margin:38px 0}
footer{border-top:2px solid #777;padding-top:28px;font-size:24px;letter-spacing:3px;color:#ccc;display:flex;justify-content:space-between;text-transform:uppercase}
small{color:#ccc;display:block}s{text-decoration-thickness:5px}</style>
<div class="logo"><b>btb.</b><i></i>hirings</div>`;
  const page = (body: string, left: string, right: string) => `${head}<main>${body}</main><footer><span>${left}</span><span>${right}</span></footer>`;
  const text = (size: number, weight: number, value: string, extra = "") => `<div style="font-size:${size}px;font-weight:${weight};${extra}">${value}</div>`;
  const rows = (items: string[]) => items.map((item) => `<hr style="margin:28px 0">${text(34, 400, item)}`).join("");
  const dm = `DM “${esc(s.keyword)}” with your CV`;

  return [
    page(
      text(112, 600, `<s>we’re</s> <span style="font-size:38px;font-weight:300">our clients are</span>`, "margin-top:90px") +
        text(160, 600, "hiring.", "letter-spacing:-3px;margin-top:-30px") + "<hr>" +
        text(76, 500, esc(s.role).replace(" ", "<br>")) + text(50, 400, esc(s.pay), "margin-top:28px") +
        text(30, 300, [s.experience && `${s.experience}’ experience`, ...s.details].filter(Boolean).map(esc).join(" · "), "margin-top:18px;color:#ddd") +
        text(30, 400, dm, "margin-top:8px"),
      esc(s.location), "Swipe →",
    ),
    page(
      text(66, 500, "Sound like you?", "margin-top:60px") + text(100, 500, esc(s.experience), "margin-top:24px") +
        text(32, 300, esc(s.experienceNote), "color:#ddd") + rows(s.looks.map(esc)),
      "What we look for", "Swipe →",
    ),
    page(
      text(66, 500, esc(s.headline), "margin-top:60px") + rows(s.duties.map((d) => `${esc(d.title)}<small>${esc(d.note)}</small>`)),
      "The role", "Swipe →",
    ),
    page(
      text(100, 500, "let’s talk.", "margin-top:60px") + text(130, 500, esc(s.bigPay), "margin-top:30px") +
        text(36, 300, esc(s.payNote)) + "<hr>" +
        `<div style="background:#fff;color:#000;padding:52px 44px"><div style="font-size:54px;font-weight:600">DM us “${esc(s.keyword)}”<br>with your CV →</div>` +
        `<div style="font-size:30px;margin-top:14px">${[s.location, ...s.details].filter(Boolean).map(esc).join(" · ")}</div></div>`,
      esc(s.role), esc(s.location.split(",")[0]),
    ),
  ];
}

// Returns the four slides as base64 PNGs.
export async function renderSlides(slides: SlideSet) {
  const dir = await mkdtemp(path.join(tmpdir(), "slides-"));
  try {
    const images: { type: string; data: string }[] = [];
    for (const [i, html] of slidesHtml(slides).entries()) {
      const page = path.join(dir, `${i}.html`);
      const shot = path.join(dir, `${i}.png`);
      await writeFile(page, html);
      await promisify(execFile)(
        CHROME,
        ["--headless", "--disable-gpu", "--hide-scrollbars", "--window-size=1080,1350", "--virtual-time-budget=8000", `--user-data-dir=${dir}/profile`, `--screenshot=${shot}`, `file://${page}`],
        { timeout: 60_000 },
      );
      images.push({ type: "image/png", data: (await readFile(shot)).toString("base64") });
    }
    return images;
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}
