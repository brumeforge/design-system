// Adds HTML to the page as htmx would, and waits until its charts are drawn.
export async function insert(page, html) {
  await page.evaluate((html) => {
    const block = document.createElement("div");
    block.id = "inserted";
    block.innerHTML = html;
    document.querySelector("main").prepend(block);
    document.dispatchEvent(new CustomEvent("htmx:after:swap"));
    return new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
  }, html);
  return page.locator("#inserted");
}

// Serves the pages in another language, as the server of an app would.
export const speak = (page, lang) =>
  page.route("**/*.html", async (route) => {
    const response = await route.fetch();
    await route.fulfill({ response, body: (await response.text()).replace('<html lang="en"', `<html lang="${lang}"`) });
  });

// A chart of the given rows: { "Monday": [1, null] }.
export function chart(kind, series, rows, attributes = "", caption = "") {
  const cell = (value) => (value === null ? "<td></td>" : `<td data-value="${value}">${value}</td>`);
  const row = ([name, values]) =>
    `<tr${name.endsWith("*") ? " data-partial" : ""}><th scope="row">${name}</th>${values.map(cell).join("")}</tr>`;
  return `<figure class="chart" data-chart="${kind}" ${attributes}>
    <figcaption><h3>Trial</h3></figcaption>
    <div class="chart-table" role="region" tabindex="0" aria-label="Trial, as a table"><table>${caption}
      <thead><tr><th scope="col">Day</th>${series.map((name) => `<th scope="col">${name}</th>`).join("")}</tr></thead>
      <tbody>${Object.entries(rows).map(row).join("")}</tbody>
    </table></div>
  </figure>`;
}
