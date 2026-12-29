// Colours the code of the documentation while it is built: no script to load, and three roles only.
export const escape = (text) => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;");

const span = (role, text) => `<span class="${role}">${escape(text)}</span>`;

// Each part of the pattern is named after the role it takes. What matches none keeps the colour of the text.
const ROLES = { name: "code-name", value: "code-value", muted: "muted" };
function colour(text, pattern) {
  let html = "";
  let end = 0;
  for (const match of text.matchAll(pattern)) {
    const [role] = Object.entries(match.groups).find(([, found]) => found !== undefined);
    html += escape(text.slice(end, match.index)) + span(ROLES[role], match[0]);
    end = match.index + match[0].length;
  }
  return html + escape(text.slice(end));
}

const COMMENT_OR_TAG = /<!--[^]*?-->|<\/?[\w-]+(?:"[^"]*"|[^">])*>/g;
const LANGUAGES = {
  html: (text) => {
    let html = "";
    let end = 0;
    for (const { 0: part, index } of text.matchAll(COMMENT_OR_TAG)) {
      html += escape(text.slice(end, index));
      html += part.startsWith("<!--")
        ? span("muted", part)
        : colour(part, /(?<name>(?<=^<\/?)[\w-]+)|(?<value>"[^"]*")|(?<muted>^<\/?|=|\/?>$)/g);
      end = index + part.length;
    }
    return html + escape(text.slice(end));
  },
  css: (text) =>
    colour(text, /(?<muted>\/\*[^]*?\*\/|:(?= )|;)|(?<value>(?<=^\s+[\w-]+: )[^;]+)|(?<name>^[^\s{}/][^{}]*(?= \{))/gm),
  sh: (text) => colour(text, /(?<muted>^#.*$)|(?<name>^[\w./-]+)|(?<value>'[^']*'|"[^"]*")/gm),
};

export const highlight = (text, language) => (LANGUAGES[language] ?? escape)(text);
