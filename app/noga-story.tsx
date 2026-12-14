const ads = [
  { name: "Mix | 2 G", chats: 742, spend: "2,115.23", cost: "2.85", views: "50,632" },
  { name: "Mix | 1 G", chats: 17, spend: "67.25", cost: "3.96", views: "1,017" },
  { name: "Ad | Alex 2", chats: 146, spend: "419.93", cost: "2.88", views: "12,163" },
  { name: "Ad | Alex 1", chats: null, spend: "6.96", cost: null, views: "143" },
];

export function CreativeTest() {
  return <section className="shell noga-story" id="noga-testing">
    <span className="creative-gallery-eyebrow">Creative testing · One campaign</span>
    <h2>Which ad started the most conversations?</h2>
    <p>Mix | 2 G accounted for 742 of 905 conversations (82%). It also received 81% of the spend. Its cost per conversation was just EGP 0.03 below Ad | Alex 2.</p>
    <div className="noga-ads">
      {ads.map((ad, i) => <article key={ad.name}>
        <h3><span aria-hidden="true" style={{ backgroundPosition: `-166px -${179 + i * 51}px` }} />{ad.name}</h3>
        <strong>{ad.chats ?? "—"}</strong> conversations
        <div className="noga-track"><div style={{ width: (ad.chats ?? 0) / 905 * 100 + "%" }} /></div>
        <dl>
          <dt>EGP per chat</dt><dd>{ad.cost ?? "—"}</dd>
          <dt>Spend (EGP)</dt><dd>{ad.spend}</dd>
          <dt>Impressions</dt><dd>{ad.views}</dd>
        </dl>
      </article>)}
    </div>
    <small><a href="/work/noga/meta-ads.webp" target="_blank" rel="noreferrer">Meta Ads Manager ↗</a> · Through 14 Dec 2026 · A dash means Meta reported no result.</small>
    <details open><summary>Budget decision</summary>
      <p>I tested several creatives and increased the budget behind the strongest performer. This snapshot shows cumulative results, so it can’t isolate the effect of the budget change.</p>
    </details>
  </section>;
}

export function BrandJourney({ logo }: { logo: string }) {
  return <section className="shell noga-story">
    <span className="creative-gallery-eyebrow">Brand journey · Since 2025</span>
    <h2>From a logo to nationwide delivery</h2>
    <div className="noga-stages">
      <article><img src={logo} alt="Noga Home crown and gold lettering" /><h3>Brand identity</h3><p>I designed the crowned wordmark and launched the social pages where customers first saw the bedding range.</p></article>
      <article><img src="/work/noga/four-bedding-choices.jpg" alt="Four bedding options in a Noga Home post" loading="lazy" /><h3>Behind the scenes</h3><p>I photographed products, edited short videos and designed posts like this one to show shoppers four bedding options side by side.</p></article>
      <article><img src="/work/noga/store-orders.webp" alt="Order management screen from the store in development" loading="lazy" /><h3>Managing orders across Egypt</h3><p>I coordinate orders with a production partner. I’m now building a storefront and dashboard to manage orders and follow-ups.</p><a href="#noga-admin">Explore the dashboard ↓</a></article>
    </div>
  </section>;
}

const steps = [
  ["Ad", "I create product ads and run them on Meta."],
  ["Message", "I answer incoming questions on our social pages."],
  ["Consultation", "I discuss product choices and prices with the customer."],
  ["Order", "I close the sale in chat and pass the order to our partner."],
  ["Production", "Our production partner makes the products."],
  ["Delivery", "Our partner delivers directly or hands the order to a carrier."],
  ["Feedback", "Customers share their experience after delivery."],
];

export function OrderJourney() {
  return <section className="shell noga-story" id="noga-journey">
    <span className="creative-gallery-eyebrow">Sales funnel · Customer journey</span>
    <h2>From a Meta ad to a customer review</h2>
    <ol>{steps.map(([title, copy], index) => <li key={title}>
      <small>0{index + 1}</small><h3>{title}</h3><p>{copy}</p>
    </li>)}</ol>
    <details><summary>How do I price an offer and protect the margin?</summary>
      <p>I calculate product costs and check how much margin the offer leaves. I handle the sale myself, so I can discuss the price directly with the customer.</p>
    </details>
  </section>;
}

