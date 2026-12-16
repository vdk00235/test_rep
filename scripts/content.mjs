import fs from "node:fs";
import { load } from "cheerio";
const src = "../website-preview/",
  account = src + "authenticated-site/foloiq.com/",
  pub = src + "public-site/foloiq.com/";
const clean = (s) => s.replace(/\s+/g, " ").trim();
const read = (file) => {
  const $ = load(fs.readFileSync(file + ".html"));
  $(
    "style,script,nav,footer,aside,.fo-quick,form,select,svg,noscript",
  ).remove();
  return $;
};
let content = {};
function blocks(root) {
  let out = [];
  function visit(el) {
    if (el.type === "text") {
      let text = clean(el.data);
      if (text) out.push(["p", text]);
      return;
    }
    if (el.type !== "tag") return;
    let x = root
      .find("*")
      .filter((_, e) => e === el)
      .first();
    if (
      [
        "p",
        "li",
        "h1",
        "h2",
        "h3",
        "h4",
        "h5",
        "h6",
        "summary",
        "tr",
        "blockquote",
      ].includes(el.name) ||
      (!x.children(
        "div,section,article,ul,ol,h1,h2,h3,h4,h5,p,table,details,main,header,blockquote",
      ).length &&
        x.text().length < 350)
    ) {
      let str = clean(x.text());
      if (str && str !== "—" && !out.some((a) => a[1] === str))
        out.push([
          /^h\d|summary/.test(el.name) ? "h" : el.name === "li" ? "li" : "p",
          str,
        ]);
      return;
    }
    el.children.forEach(visit);
  }
  root.contents().each((_, el) => visit(el));
  return out;
}
for (let n of [
  "aboutus",
  "termsofuse",
  "child-panel",
  "gift",
  "client-reviews",
  "profit.mobile-preview",
]) {
  let $ = read(account + n);
  content[n.split(".")[0]] = blocks($(".container-p-y").first());
}
let $ = read(pub + "en");
content.faq = $(".fx-faq details")
  .map((_, d) => [
    [clean($(d).find("summary").text()), clean($(d).find("p").text())],
  ])
  .get();
content.home = [".fx-plat", ".fx-feat", ".fx-step", ".fx-rv"].map((sel, i) => ({
  title: clean($(".fx-sec h2").eq(i).text()),
  items: $(sel)
    .map((_, el) => ({
      title: clean($(el).find("h3,b").first().text()),
      subtitle: clean($(el).find("small").first().text()),
      body: clean($(el).find("p").first().text()),
    }))
    .get(),
}));
$ = read(account + "ios");
let img = $(".container-p-y img").first().attr("src");
if (img && fs.existsSync(account + img))
  fs.copyFileSync(account + img, "public/ios.png");
const blog = [];
for (let slug of fs
  .readdirSync(pub + "blog")
  .filter((s) => /^[a-z0-9-]+\.html$/.test(s))
  .map((s) => s.slice(0, -5))) {
  let item = { slug };
  for (let l of ["", "en/", "ku/"]) {
    let file = pub + l + "blog/" + slug;
    if (!fs.existsSync(file + ".html")) continue;
    let $ = read(file),
      r = $(".cost-post").first();
    if (!r.length) r = $("#main-content,.container").first();
    item[l.slice(0, 2) || "ar"] = blocks(r);
  }
  blog.push(item);
}
const examples = read(pub + "example");
content.example = examples("main")
  .children()
  .map((_, el) => ({
    title: examples(el).find("h2").text(),
    body: examples(el).find("pre").text() || clean(examples(el).text()),
  }))
  .get();
fs.mkdirSync("public/covers", { recursive: true });
for (const page of ["blog", "blog4658", "blog9ba9"]) {
  const view = load(fs.readFileSync(pub + page + ".html"));
  view(".post-card").each((_, el) => {
    const p = view(el).find("img").attr("src"),
      link = view(el).find('a[href*="blog/"]').attr("href") || "";
    const item = blog.find((x) => link.endsWith("/" + x.slug));
    if (
      !p ||
      !item ||
      !fs.existsSync(pub + p) ||
      !/^\.\.\/(storage\.perfectcdn\.com|blog-card-images-v2)\//.test(p)
    )
      return;
    item.image = "/covers/" + item.slug + "." + p.split(".").pop();
    fs.copyFileSync(pub + p, "public" + item.image);
  });
}
content.blog = blog;
fs.writeFileSync("public/content.json", JSON.stringify(content));
console.log(
  Object.entries(content).map(([k, v]) => [
    k,
    v.length,
    JSON.stringify(v).slice(0, 82),
  ]),
  blog.filter((b) => !b.ar?.length).map((b) => b.slug),
);
const paths = fs
  .readdirSync(src, { recursive: true })
  .filter((p) => /foloiq.com.*\.html$/.test(p));
const api = JSON.parse(fs.readFileSync(process.env.WORK + "/work/open.json"));
fs.writeFileSync(
  "FEATURE_INVENTORY.md",
  "# RSHQ • website-preview\n\nPublic → sign-in, registration, verification, recovery, services, articles, FAQ, terms, API.\n\nSession → dashboard → platform → category → service → fields → quote → confirmation → order history / detail / cancel. Bulk preview → submit → batch status. Private catalog → manual order. Support, service requests, notifications, updates.\n\nFinance → wallets, entries, deposit methods and proof, deposit history, referrals, withdrawal methods and requests. Profile → display, country, timezone, language, password, API keys, levels. Source locales ar/en/ku. Added fr interface.\n\n## API (server inventory, including non-UI operations)\n" +
    Object.entries(api.paths)
      .filter(([k]) => !k.includes("admin"))
      .map(([k, v]) => "- " + Object.keys(v).join(", ") + " " + k)
      .join("\n") +
    "\n\n## Source documents including mirrors, redirects and error pages\n" +
    paths.map((x) => "- " + x).join("\n"),
);
