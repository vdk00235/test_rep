import {Reviews} from "./Reviews";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { t, lang, labels, route, slug, search, empty } from "../i18n";
import { State, CopyText } from "../components/ui";
import { PlatformShowcase } from "../components/Visuals";
import { Keys } from "./Account";
function useBook(name = "content") {
  return useQuery({
    queryKey: [name],
    queryFn: () => fetch("/" + name + ".json").then((r) => r.json()),
    staleTime: Infinity,
  });
}
function Blocks({ items }: { items: string[][] }) {
  return (
    <div className="prose" dir="auto">
      {items.map(([kind, x], i) =>
        kind === "h" ? (
          <h2 key={i}>{x}</h2>
        ) : (
          <p key={i}>
            {kind === "li" ? "• " : ""}
            {x}
          </p>
        ),
      )}
    </div>
  );
}
function FAQ({ d }: { d: any }) {
  return (
    <section className="card stack" dir="rtl">
      <h2>{labels.faq}</h2>
      {d.faq.map(([x, y]: string[]) => (
        <details key={x}>
          <summary>{x}</summary>
          <p>{y}</p>
        </details>
      ))}
    </section>
  );
}
export function HomeContent() {
  const q = useBook(),
    d = q.data;
  return d ? (
    <div className="stack homecontent">
      {lang === "ar" && <><section className="home-platforms">
        <div className="section-heading"><span>01 / PLATFORMS</span><h2>كل منصاتك <em>في مكان واحد</em></h2><p>اختر منصتك واكتشف الخدمات المناسبة لحسابك</p></div><PlatformShowcase/>
      </section><section className="home-value">
        <div className="section-heading"><span>02 / THE RSHQ EXPERIENCE</span><h2>نمو أوضح، <em>خطوات أقل</em></h2></div>
        <div className="value-grid">{[
          {icon:"✳",title:"تنفيذ آلي",body:"تابع حالة طلبك من مكان واحد، مع تفاصيل واضحة لكل خدمة."},
          {icon:"◈",title:"تحكم كامل",body:"راجع السعر والحدود قبل تأكيد أي طلب."},
          {icon:"↗",title:"رصيد وطلبات",body:"أدر رصيدك وطلباتك من لوحة واحدة سهلة الوصول."}
        ].map((x,i)=><article className={"value-item value-"+i} key={x.title}><span>{x.icon}</span><div><h3>{x.title}</h3><p>{x.body}</p></div></article>)}</div>
      </section><section className="home-steps">
        <div className="section-heading"><span>03 / GET STARTED</span><h2>من البداية إلى طلبك</h2></div>
        <div className="steps-rail">{["أنشئ حسابك","اختر المنصة والخدمة","راجع السعر وأرسل طلبك"].map((x,i)=><article key={x}><b>0{i+1}</b><span>{["◉","◎","↗"][i]}</span><h3>{x}</h3></article>)}</div>
      </section><section className="home-reviews">
        <div className="section-heading"><span>04 / COMMUNITY NOTES</span><h2>تجارب استخدام <em>من المجتمع</em></h2><small>شخصيات ونصوص تمثيلية لتوضيح شكل قسم التقييمات</small></div>
        <div className="review-grid">{[
          {name:"سارة الكعبي",role:"صانعة محتوى · بغداد",quote:"أتابع طلباتي وأعرف تفاصيل الخدمة قبل أن أبدأ. الواجهة صارت أوضح وأسهل.",photo:"https://assets.wam.ae/resource/8y907p1y1k70cv7pn.jpg",verified:false},
          {name:"عمر الحربي",role:"مسوّق رقمي · الرياض",quote:"أفضّل أن تكون معلومات السعر والكمية أمامي قبل إرسال الطلب. هذا يختصر وقت المراجعة.",photo:"https://images.unsplash.com/photo-1624411024074-18a756682b50?auto=format&fit=crop&w=320&q=80",verified:false},
          {name:"نور الهاشمي",role:"متجر إلكتروني · البصرة",quote:"الوصول إلى الطلبات والرصيد من لوحة واحدة يجعل متابعة يومي أسهل.",photo:"https://rqg.ae/uploads/profiles/1757529137_IMG_5934.jpeg",verified:false}
        ].map((x,i)=><article className={"review-card review-"+i} key={x.name}><div className="review-top"><img src={x.photo} alt="" loading="lazy"/><div><b>{x.name}</b><small>{x.role}</small></div><span className="review-stars" aria-label="خمسة نجوم">★★★★★</span></div><blockquote>“{x.quote}”</blockquote><small className="review-note">شخصية ونص تمثيليان · لا يمثلان تقييماً موثقاً</small></article>)}</div>
      </section></>}
      <FAQ d={d} />
    </div>
  ) : (
    <State q={q} />
  );
}
function Docs({ user }: { user: any }) {
  const q = useBook("docs"),
    d = q.data?.[lang] || q.data?.en;
  return (
    <div className="stack">
      {user && <Keys />}
      <State q={q} />
      {d && (
        <section className="card stack">
          <h2>{d.title}</h2>
          {d.intro}
          <CopyText value={d.baseValue} />
          <h3>{d.authTitle}</h3>
          {d.auth}
          <p>
            {d.enabled} {d.limit}
          </p>
          {[
            "GET /services",
            "GET /services/{service_id}/input-fields",
            "GET /balance",
            "POST /orders",
            "GET /orders",
            "GET /orders/{order_id}",
          ].map((p, i) => (
            <div className="spec" key={p}>
              <code dir="ltr">{p}</code>
              <p>
                {
                  d[
                    [
                      "serviceList",
                      "fields",
                      "balance",
                      "create",
                      "orderList",
                      "orderDetail",
                    ][i]
                  ]
                }
              </p>
            </div>
          ))}
          <h3>{d.createTitle}</h3>
          {d.createDetail}
          <b>{d.noBrowser}</b>
          <h3>{d.parameterTitle}</h3>
          {d.parameterDetails}
          <p>{d.headerDetails}</p>
          <h3>{d.codeTitle}</h3>
          <pre dir="ltr">
            {"curl " +
              d.baseValue +
              '/services -H "Authorization: Bearer $RSHQ_API_KEY"'}
          </pre>
          <h3>{d.responseTitle}</h3>
          <pre dir="ltr">{d.responseExample}</pre>
          <a href="/example">{d.examples}</a>
          <h3>{d.errorsTitle}</h3>
          {d.errors}
          <p>{d.monetary}</p>
        </section>
      )}
    </div>
  );
}
export function Reading({ user }: { user: any }) {
  const q = useBook(),
    d = q.data,
    [term, set] = useState("");
  if (route === "api") return <Docs user={user} />;
  if (!d) return <State q={q} />;
  if (route === "client-reviews") return <Reviews archive={d[route]}/>;
  if (route === "example")
    return (
      <div dir="ltr" className="reading stack">
        {d.example.map((x: any, i: number) =>
          x.title ? (
            <article key={i} className="card stack">
              <h2>{x.title}</h2>
              <pre>{x.body}</pre>
            </article>
          ) : (
            <p key={i}>{x.body}</p>
          ),
        )}
      </div>
    );
  if (route === "faq") return <FAQ d={d} />;
  if (route === "blog") {
    const items = d.blog
      .filter((x: any) => !slug || x.slug === slug)
      .map((x: any) => ({ ...x, body: x[lang]?.length ? x[lang] : x.ar }))
      .filter((x: any) =>
        x.body.some((b: string[]) =>
          b[1].toLowerCase().includes(term.toLowerCase()),
        ),
      );
    return (
      <div className="stack">
        {!slug && (
          <input
            type="search"
            aria-label={search}
            placeholder={search}
            value={term}
            onChange={(e) => set(e.target.value)}
          />
        )}
        <div className={slug ? "reading" : "grid"}>
          {!items.length && empty}
          {items.map((x: any, i: number) =>
            slug ? (
              <article key={x.slug} className="card">
                <a href="/blog">{labels.blog}</a>
                {x.image && (
                  <img className="cover" src={x.image} alt="" />
                )}
                <Blocks items={x.body} />
                <a className="primary" href="/services">
                  {labels.services}
                </a>
              </article>
            ) : (
              <a
                className="card stack story"
                key={x.slug}
                href={"/blog/" + x.slug}
              >
                {x.image ? (
                  <img className="cover" src={x.image} loading="lazy" alt="" />
                ) : (
                  <div className="cover dots editorial">
                    <img width="54" src="/mark.svg" alt="" />
                    <b>RSHQ</b>
                  </div>
                )}
                <em>RSHQ / {i + 1}</em>
                <h3 dir="auto">{x.body[0][1]}</h3>
                <p dir="auto">{x.body[1]?.[1].slice(0, 125)}…</p>
              </a>
            ),
          )}
        </div>
      </div>
    );
  }
  return (
    <article className="card reading stack">
      {route === "ios" && <img alt="iOS" src="/ios.png" />}
      {["cards", "child-panel", "proton"].includes(route) && (
        <p>
          {t(
            "هذه الخدمة غير متاحة حالياً. يمكنك التواصل مع الدعم للاستفسار.",
            "Currently unavailable. Contact support for details.",
            "Service indisponible. Contactez l’assistance.",
          )}
        </p>
      )}
      {route === "gift" && (
        <small>
          {t(
            "محتوى تعريفي من الموقع السابق. الأرقام والعروض المنشورة ليست بيانات مباشرة.",
            "Archived offers and figures.",
            "Offres et chiffres archivés.",
          )}
        </small>
      )}
      {d[route] && <Blocks items={d[route]} />}
      {!labels[route] && <h2>404</h2>}
      <a className="primary" href={user ? "/support" : "/"}>
        {user ? labels.support : labels.login}
      </a>
    </article>
  );
}
