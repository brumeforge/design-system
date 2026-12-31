// Writes mails/<cloud>/: ready-made mails in the colours of each logo. Run by build.mjs.
// Mail readers know neither variables nor flex: everything here is tables and inline values, taken from brume.css.
// The images beside them are drawn by mails/images.py.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = join(import.meta.dirname, "..");
const CSS = readFileSync(join(ROOT, "brume/brume.css"), "utf8");
const SITE = "https://example.org";
const SANS = "-apple-system,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif";
const MONO = "ui-monospace,Menlo,Consolas,monospace";
const TEXT = "font-size:16px;line-height:24px";
const SMALL = "font-size:15px;line-height:22px";

const pairs = (block) =>
  Object.fromEntries([...block.matchAll(/--([\w-]+): light-dark\((#\w+), (#\w+)\)/g)].map(([, name, light, dark]) => [name, { light, dark }]));
const TOKENS = pairs(CSS.match(/ {2}:root \{([^}]*)\}/)[1]);
const ACCENTS = [...CSS.matchAll(/^ {2}\[data-accent="(\w+)"\] \{([^}]*)\}/gm)].map(([, cloud, block]) => [cloud, pairs(block)]);

const mix = (from, to, share) =>
  `#${[1, 3, 5].map((i) => Math.round(parseInt(from.slice(i, i + 2), 16) * (1 - share) + parseInt(to.slice(i, i + 2), 16) * share).toString(16).padStart(2, "0")).join("")}`;

// The sky fades into the page in three bands, `[height, share of the page]`: the mist, for a reader without its image.
const BANDS = [[8, 0.3], [6, 0.6], [4, 0.85]];
const MIST = 36;

const palette = (accent) => {
  const token = { ...TOKENS, ...accent };
  const sky = token.accent.light;
  const bands = BANDS.map(([, share], index) => [`mist-${index + 1}`, { light: mix(sky, token.ground.light, share), dark: mix(sky, token.ground.dark, share) }]);
  // White text and the sky keep the same colour in the dark theme, like a logo: no `dark`.
  return {
    text: { ink: token.ink, muted: token["ink-muted"], link: token.link, danger: token.danger, white: { light: "#ffffff" } },
    ground: { ground: token.ground, panel: token["ground-muted"], neutral: token.line, danger: token["danger-bg"], accent: token.accent, sky: { light: sky }, ...Object.fromEntries(bands) },
    line: token.line,
  };
};

const escape = (text) => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;");
const both = (html, text) => ({ html, text });
const stack = (parts) => both(parts.map((part) => part.html).join("\n"), parts.map((part) => part.text).filter(Boolean).join("\n\n"));
const table = (rows, attributes = 'width="100%"', style = "") =>
  `<table ${['role="presentation" cellpadding="0" cellspacing="0" border="0"', attributes, style && `style="${style}"`].filter(Boolean).join(" ")}>\n${rows}\n</table>`;

// The classes serve the dark theme only. Orange reads `bgcolor` and `background`, not a hexadecimal `background-color`.
function painter(colours) {
  return ({ text, ground, line, cell = true }, style = "") => {
    const classes = [
      text && colours.text[text].dark && text,
      ground && colours.ground[ground].dark && `on-${ground}`,
      line && "line",
    ].filter(Boolean);
    const values = [
      text && `color:${colours.text[text].light}`,
      ground && `background:${colours.ground[ground].light}`,
      line && `border-top:1px solid ${colours.line.light}`,
      style,
    ];
    return `${ground && cell ? `bgcolor="${colours.ground[ground].light}" ` : ""}${classes.length ? `class="${classes.join(" ")}" ` : ""}style="${values.filter(Boolean).join(";")}"`;
  };
}

function blocks(paint) {
  const link = (label, href) => `<a href="${href}" ${paint({ text: "link" }, "text-decoration:underline;word-wrap:break-word;word-break:break-word")}>${escape(label)}</a>`;
  return {
    link,
    text: (text) => both(`<!-- Text -->\n<p ${paint({ text: "ink" }, `margin:0 0 20px;${TEXT}`)}>${escape(text)}</p>`, text),
    // La Poste paints a dark ground under every h2: ours replaces it.
    title: (text) => both(`<!-- Section title -->\n<h2 ${paint({ text: "ink", ground: "ground" }, "margin:12px 0 6px;font-size:17px;line-height:24px;font-weight:600")}>${escape(text)}</h2>`, text.toUpperCase()),
    // Two halves for the eye, no space between them: a copied code is right. The old Outlook ignores the padding of a span.
    code: (start, end) =>
      both(
        `<!-- Code -->\n${table(`<tr><td ${paint({ text: "ink", ground: "panel" }, `padding:18px 24px;font-family:${MONO};font-size:36px;line-height:44px;font-weight:600;letter-spacing:3px;border-radius:8px`)}>${start.slice(0, -1)}<span style="letter-spacing:17px">${start.slice(-1)}</span>${end}</td></tr>`, "", "margin:0 0 20px")}`,
        start + end,
      ),
    // The old Outlook ignores the padding of a link, and reads `mso-padding-alt` on its cell.
    button: (label, href) =>
      both(
        `<!-- Button -->\n${table(`<tr><td ${paint({ ground: "accent" }, "border-radius:8px;mso-padding-alt:11px 20px")}><a href="${href}" ${paint({ text: "white" }, "display:inline-block;padding:11px 20px;font-size:16px;line-height:22px;font-weight:600;text-decoration:none")}>${escape(label)}</a></td></tr>`, "", "margin:4px 0 24px")}`,
        `${label}:\n${href}`,
      ),
    address: (label, href) => both(`<!-- Address of the button -->\n<p ${paint({ text: "muted" }, "margin:0 0 20px;font-size:14px;line-height:21px")}>${escape(label)}<br>\n${link(href, href)}</p>`, ""),
    danger: (lead, rest) =>
      both(
        `<!-- Danger message -->\n${table(`<tr><td ${paint({ text: "danger", ground: "danger" }, `padding:13px 16px;${TEXT};border-radius:8px`)}><strong>${escape(lead)}</strong><br>${escape(rest)}</td></tr>`, 'width="100%"', "margin:0 0 12px")}`,
        `${lead} ${rest}`,
      ),
    facts: (facts) =>
      both(
        `<!-- Facts -->\n<table cellpadding="0" cellspacing="0" border="0" width="100%" style="margin:0 0 20px">\n${facts
          .map(([name, value], index) => `<tr><th scope="row" align="left" valign="top" width="136" ${paint({ text: "muted", line: index > 0 }, `padding:9px 12px 9px 0;${SMALL};font-weight:400`)}>${escape(name)}</th><td valign="top" ${paint({ text: "ink", line: index > 0 }, `padding:9px 0;${SMALL}`)}>${escape(value)}</td></tr>`)
          .join("\n")}\n</table>`,
        facts.map(([name, value]) => `${name}: ${value}`).join("\n"),
      ),
    rows: (rows) =>
      both(
        `<!-- Rows -->\n${table(
          rows
            .map(({ name, href, detail, badge, bad }, index) => {
              const state = `<span ${paint({ text: bad ? "danger" : "ink", ground: bad ? "danger" : "neutral", cell: false }, "display:inline-block;padding:0 8px;font-size:13px;line-height:22px;font-weight:600;border-radius:6px;white-space:nowrap")}>${escape(badge)}</span>`;
              return `<tr><td valign="top" ${paint({ text: "muted", line: index > 0 }, `padding:11px 12px 11px 0;${SMALL}`)}><a href="${href}" ${paint({ text: "link" }, "font-weight:600;text-decoration:none")}>${escape(name)}</a><br>${escape(detail)}</td><td align="right" valign="top" ${paint({ line: index > 0 }, "padding:11px 0")}>${state}</td></tr>`;
            })
            .join("\n"),
          'width="100%"',
          "margin:0 0 16px",
        )}`,
        rows.map(({ name, href, detail, badge }) => `- ${name} (${badge})\n  ${detail}\n  ${href}`).join("\n"),
      ),
    bars: (bars, unit) => {
      const longest = Math.max(...bars.map(([, value]) => value));
      return both(
        `<!-- Bars -->\n<table cellpadding="0" cellspacing="0" border="0" width="100%" style="margin:0 0 12px">\n${bars
          .map(([name, value, note = ""]) => {
            const bar = table(`<tr><td ${paint({ ground: "accent" }, "height:12px;font-size:0;line-height:12px;border-radius:2px")}>&nbsp;</td></tr>`, `width="${Math.round((value / longest) * 100)}%"`);
            return `<tr><th scope="row" align="left" width="80" ${paint({ text: "muted" }, "padding:4px 10px 4px 0;font-size:15px;line-height:20px;font-weight:400")}>${name}</th><td style="padding:4px 0">${bar}</td><td align="right" width="52" ${paint({ text: "ink" }, "padding:4px 0;font-size:15px;line-height:20px")}>${value}&nbsp;${unit}</td><td align="right" width="62" ${paint({ text: "danger" }, "padding:4px 0;font-size:14px;line-height:20px")}>${escape(note)}</td></tr>`;
          })
          .join("\n")}\n</table>`,
        bars.map(([name, value, note]) => `${name}: ${value}\u00a0${unit}${note ? `, ${note}` : ""}`).join("\n"),
      );
    },
  };
}

const INVITATION = `${SITE}/invitation/k7Qm2xVd9TfRzL4s`;
const MAILS = {
  code: {
    subject: "Your sign-in code",
    preview: "481 902, valid until 2:32 PM.",
    title: "Your sign-in code",
    content: (add) => [
      add.code("481", "902"),
      add.text("It works once, until 2:32 PM."),
      add.text("The request comes from Firefox on Linux, in Nantes, on Tuesday, December 29, at 2:22 PM. If it was not you, ignore this message: without the code, nobody can sign in."),
    ],
    reason: "This message is sent each time a code is requested. It cannot be turned off.",
  },
  invitation: {
    subject: "Anne-Sophie de La Rochette-Montbel invites you",
    preview: "Join the group “Board of directors” before January 5.",
    title: "Anne-Sophie de La Rochette-Montbel invites you to Harbor",
    content: (add) => [
      add.text("You will join the group “Board of directors”. You will be able to read its documents and add some."),
      add.button("Accept the invitation", INVITATION),
      add.text("The invitation is valid until Tuesday, January 5, 2027, at 6:00 PM."),
      add.address("The button leads to this address, to copy if it does not open:", INVITATION),
    ],
    reason: "Your address was entered by Anne-Sophie de La Rochette-Montbel. Without an answer from you, it will be erased on January 5.",
  },
  alert: {
    subject: "Backup “Family photos and documents” failed",
    preview: "The living room disk is 16.8 GB short. Next attempt on Sunday at 2:00 AM.",
    title: "The backup “Family photos and documents” failed",
    content: (add) => [
      add.danger("The living room disk has 1.2 GB left.", "This backup needs 18 GB."),
      add.facts([
        ["Started", "Saturday, December 26, at 2:00 AM"],
        ["Stopped", "at 2:14 AM"],
        ["Last success", "Friday, December 25, at 2:31 AM"],
      ]),
      add.text("Next attempt on Sunday at 2:00 AM. If there is still not enough space, it will fail too."),
      add.button("View the backup", `${SITE}/backups/12`),
    ],
    reason: "You receive the failures of your backups.",
    settings: "Choose my alerts",
  },
  summary: {
    subject: "Backups from December 21 to 27: 3 failures",
    preview: "95 backups out of 98 succeeded. One has been failing since Saturday.",
    title: "95 backups out of 98 succeeded",
    content: (add) => [
      add.text("Week from December 21 to 27. The week before, all 98 succeeded."),
      add.title("To look at"),
      add.rows([
        { name: "Family photos and documents", href: `${SITE}/backups/12`, detail: "Not enough space on the living room disk, on Saturday and Sunday.", badge: "2 failures", bad: true },
        { name: "Router configuration", href: `${SITE}/backups/7`, detail: "No answer on Tuesday at 3:05 AM. Succeeded since.", badge: "Recovered" },
      ]),
      add.title("Volume backed up"),
      add.bars([["Monday", 41], ["Tuesday", 38, "1 failure"], ["Wednesday", 44], ["Thursday", 40], ["Friday", 39], ["Saturday", 23, "1 failure"], ["Sunday", 22, "1 failure"]], "GB"),
      add.text("247 GB in all, against 284 GB the week before."),
      add.button("Open the backups", `${SITE}/backups`),
    ],
    reason: "You receive this summary every Monday.",
    settings: "Change how often, or stop it",
  },
};

// A number stays with its unit, a day with its month, an hour with its half of the day.
const typeset = (value) => {
  if (typeof value === "string") return value.startsWith("http") ? value : value.replace(/(\d) (GB|failures?|[AP]M)\b/g, "$1\u00a0$2").replace(/(December|January) (\d)/g, "$1\u00a0$2");
  if (Array.isArray(value)) return value.map(typeset);
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([key, part]) => [key, typeset(part)]));
  return value;
};

function darkTheme(colours, html) {
  const rules = [
    ...Object.entries(colours.text).map(([role, { dark }]) => [role, `color:${dark}`]),
    ...Object.entries(colours.ground).map(([role, { dark }]) => [`on-${role}`, `background:${dark}`]),
    ["line", `border-top-color:${colours.line.dark}`],
  ];
  const used = new Set([...html.matchAll(/class="([^"]+)"/g)].flatMap(([, names]) => names.split(" ")));
  // Orange drops a declaration without the space before `!important`.
  return rules.filter(([role]) => used.has(role)).map(([role, rule]) => `.${role}{${rule} !important}`).join("\n");
}

function write(mail, colours) {
  const paint = painter(colours);
  const add = blocks(paint);
  const typed = Object.fromEntries(Object.entries(add).map(([name, block]) => [name, (...values) => block(...values.map(typeset))]));
  const { subject, preview, title, reason, settings } = typeset(mail);
  const content = stack(mail.content(typed));
  const column = (inside, padding) => table(`<tr><td style="padding:${padding}">\n${inside}\n</td></tr>`, 'align="center" width="560"', "width:100%;max-width:560px;margin:0 auto");
  // A browser draws the frame of a missing image whose width and height are both fixed: one of them stays `auto`.
  // The old Outlook reads the attributes, and `mso-padding-alt` on a cell instead of the margin of an image.
  const brand = table(`<tr><td valign="middle" style="mso-padding-alt:0 10px 0 0"><img src="${SITE}/static/mail/cloud.png" width="36" alt="" style="display:block;width:auto;height:36px;margin-right:10px;border:0"></td><td valign="middle" ${paint({ text: "white" }, "font-size:19px;line-height:36px;font-weight:700")}>Harbor</td></tr>`, "");
  const filler = (height) => `font-size:0;line-height:${height}px`;
  const bands = BANDS.map(([height], index) => `<tr><td height="${height}" ${paint({ ground: `mist-${index + 1}` }, filler(height))}>&nbsp;</td></tr>`);
  const rest = MIST - BANDS.reduce((sum, [height]) => sum + height, 0);
  const mist = table([...bands, `<tr><td height="${rest}" style="${filler(rest)}">&nbsp;</td></tr>`].join("\n"));
  const footer = `${escape(reason)}${settings ? ` ${add.link(settings, `${SITE}/settings`)}` : ""}<br>\nHarbor, example.org`;
  const body = table(
    `<!-- Sky -->
<tr><td ${paint({ ground: "sky" })}>
${column(`${brand}\n<h1 ${paint({ text: "white" }, "margin:24px 0 0;font-size:26px;line-height:33px;font-weight:600;letter-spacing:-0.3px")}>${escape(title)}</h1>`, "20px 24px 14px")}
</td></tr>
<!-- Mist: an image that takes no height, over three bands for a reader without images. The old Outlook gets the bands: it would size the image from its file, and widen the whole mail. -->
<tr><td ${paint({ ground: "ground" })}>
<!--[if !mso]><!--><div style="max-height:0;font-size:0;line-height:0"><img src="${SITE}/static/mail/mist.png" width="100%" height="${MIST}" alt="" style="display:block;width:auto;min-width:100%;max-width:100%;height:${MIST}px;border:0"></div><!--<![endif]-->
${mist}
</td></tr>
<tr><td ${paint({ ground: "ground" })}>
${column(content.html, "16px 24px 0")}
</td></tr>
<!-- Footer: why this mail, and how to stop it -->
<tr><td ${paint({ ground: "ground" })}>
${column(table(`<tr><td ${paint({ text: "muted", line: true }, "padding:16px 0 0;font-size:13px;line-height:20px")}>${footer}</td></tr>`), "8px 24px 36px")}
</td></tr>`,
    'width="100%"',
    `font-family:${SANS}`,
  );
  const html = `<body ${paint({ ground: "ground" }, "margin:0;padding:0")}>
<!-- Preview: shown after the subject in the list of mails, hidden in the mail -->
<div style="display:none;max-height:0;overflow:hidden;mso-hide:all">${escape(preview)}</div>
${body}
</body>`;
  return both(
    `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<!-- Read by the Gmail apps alone, which would recolour the sky but not the mist. The style below wins elsewhere. -->
<meta name="color-scheme" content="light only">
<title>${escape(subject)}</title>
<!-- The old Outlook does not pass the font of a table on, and falls back to Times. -->
<!--[if mso]><style>p,td,th,h1,h2,a{font-family:'Segoe UI',Arial,sans-serif;mso-line-height-rule:exactly}</style><![endif]-->
<style>
:root{color-scheme:light dark}
@media (prefers-color-scheme:dark){
${darkTheme(colours, html)}
}
</style>
</head>
${html}
</html>
`,
    `${[title, content.text, `-- \n${reason}${settings ? `\n${settings}:\n${SITE}/settings` : ""}\nHarbor, example.org`].join("\n\n")}\n`,
  );
}

for (const [cloud, accent] of ACCENTS) {
  const folder = join(ROOT, "mails", cloud);
  mkdirSync(folder, { recursive: true });
  for (const [name, mail] of Object.entries(MAILS)) {
    const { html, text } = write(mail, palette(accent));
    writeFileSync(join(folder, `${name}.html`), html);
    writeFileSync(join(folder, `${name}.txt`), text);
  }
}
