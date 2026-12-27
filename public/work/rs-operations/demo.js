"use strict";

const screen = document.querySelector("#screen");
const tabs = document.querySelectorAll("nav [data-tab]");
const schedule = window.RSSchedule;
const now = schedule.cairoNow();
const money = amount => amount.toLocaleString("ar-EG") + " ج.م";
const titles = { home: "الرئيسية", groups: "الجروبات", clients: "العملاء", reports: "التقارير" };
const day = offset => new Date(Date.parse(now.date) + offset * 86400000).toISOString().slice(0, 10);
const dateLabel = iso => new Date(iso + "T12:00:00Z").toLocaleDateString("ar-EG", { day: "numeric", month: "long" });
document.querySelector("#today-label").textContent = dateLabel(now.date);

function workshop(id, name, start, time) {
  const sessions = schedule.generate({
    id, startDate: day(start), days: [0, 1, 2, 3, 4, 5, 6],
    startTime: time, endTime: "21:00", place: "أونلاين"
  }, 4);
  return { id, name, sessions };
}

const cohorts = [
  workshop("finance", "المحاسب المالي", -1, "18:00"),
  workshop("tax", "خبير الضرائب", 0, "17:00"),
  workshop("odoo", "تطبيقات Odoo", -5, "18:00")
];
const clients = ["سلمى عادل", "عمر محمود", "مريم حسين", "يوسف أحمد", "دينا حسن", "كريم شريف"]
  .map((name, index) => [String(1001 + index), name]);
const bookings = clients.map(([id, name], index) => {
  const group = cohorts[Math.floor(index / 2)];
  const paid = [2000, 1500, 1000, 2000, 2000, 2000][index];
  return ["B" + id, id, name, group.id, group.name, 2000, paid, 2000 - paid, "", "مؤكد"];
});
const records = [];
for (const group of cohorts) {
  for (const session of group.sessions.filter(s => s.date < now.date)) {
    for (const booking of bookings.filter(b => b[3] === group.id)) {
      records.push({ booking: booking[0], session: session.id });
    }
  }
}
const certificates = bookings.filter(b => b[3] === "odoo");
const report = filters => window.RSReportsModel.build({ clients, bookings, cohorts, records, now, schedule, filters });
const button = (label, action, value = "", style = "secondary") =>
  `<button class="${style}" data-action="${action}" data-value="${value}">${label}</button>`;
const metric = (label, value) => `<div><span>${label}</span><strong>${value}</strong></div>`;

function openTab(tab, subtitle) {
  for (const item of tabs) {
    const selected = item.dataset.tab === tab;
    item.classList.toggle("active", selected);
    item.setAttribute("aria-current", selected ? "page" : "false");
  }
  document.querySelector("#page-title").textContent = titles[tab];
  document.querySelector("#page-subtitle").textContent = subtitle;
  window.scrollTo(0, 0);
}

function home() {
  openTab("home", "تابع محاضرات النهارده وسجّل حضور المتدربين");
  const today = cohorts.flatMap(g => g.sessions.filter(s => s.date === now.date));
  const rows = today.map(session => {
    const group = cohorts.find(g => g.id === session.batch);
    const { present, total } = schedule.attendanceSummary(bookings, records, session);
    return `<div class="home-row"><div><b>${group.name}</b>
      <p>المحاضرة ${session.number} · ${session.start}</p>
      <small>حضر ${present} من ${total}</small></div>
      ${button("فتح الحضور", "attendance", session.id, "primary")}</div>`;
  }).join("");
  const metrics = [
    ["محاضرات النهارده", today.length, "today"],
    ["الجروبات", cohorts.length, "groups"],
    ["الشهادات", certificates.length, "certificates"],
    ["المتبقي", money(report().summary.remaining), "payments"]
  ];
  screen.innerHTML = `<div class="home-metrics">${metrics.map(([label, value, action]) =>
    button(`<span>${label}</span><strong>${value}</strong>`, action, "odoo", "home-metric")).join("")}</div>
    <div class="home-columns">
      <article class="panel" id="today"><h2>محاضرات النهارده</h2>${rows}</article>
      <article class="panel"><h2>الشهادات الجاهزة</h2>
        ${button("<b>تطبيقات Odoo</b><span>عرض الشهادات ←</span>", "certificates", "odoo", "home-group-link")}
        <p class="demo-note">جرّب تسجيل حضور متدرب، وبعدها افتح التقارير وشوف حالة الحضور.</p>
      </article>
    </div>`;
}

function groups() {
  openTab("groups", "اختار جروب عشان تشوف المحاضرات والمدفوعات والشهادات");
  screen.innerHTML = `<div class="group-cards">${cohorts.map(group => {
    const { payments, summary } = report({ batch: group.id });
    return button(`<span class="group-pill">${group.id === "odoo" ? "مكتمل" : "جاري"}</span>
      <h3>${group.name}</h3><small>${payments.length} متدربين · ${group.sessions.length} محاضرات</small>
      <div class="group-card-footer"><b>المتبقي ${money(summary.remaining)}</b>فتح الجروب ←</div>`,
      "group", group.id, "group-card");
  }).join("")}</div>`;
}

function groupView(id, view = "group") {
  const group = cohorts.find(g => g.id === id);
  const { payments, summary } = report({ batch: id });
  openTab("groups", group.name);
  const sections = [["group", "المحاضرات"], ["people", "العملاء والمدفوعات"], ["certificates", "الشهادات"]];
  let content = group.sessions.map(session => {
    const { total, present } = schedule.attendanceSummary(bookings, records, session);
    return `<div class="home-row"><div><b>المحاضرة ${session.number} · ${dateLabel(session.date)}</b>
      <p>${session.start} · حضر ${present} من ${total}</p></div>
      ${session.date > now.date ? "موعد قادم" : button("عرض الحضور", "attendance", session.id)}</div>`;
  }).join("");
  if (view === "people") content = payments.map(p => `<div class="home-row">
    <div><b>${p.name}</b><p>المدفوع ${money(p.paid)} · المتبقي ${money(p.remaining)}</p></div>
    ${button("ملف العميل", "profile", p.client)}</div>`).join("");
  if (view === "certificates") content = certificates.filter(b => b[3] === id).map(b =>
    `<div class="home-row"><b>${b[2]}</b><span class="group-pill open">الشهادة جاهزة</span></div>`
  ).join("") || "<p>الشهادات بتظهر بعد انتهاء الورشة وتسجيل بيانات المتدربين.</p>";
  screen.innerHTML = `${button("كل الجروبات", "groups")}
    <div class="group-detail-head"><h2>${group.name}</h2><p>${payments.length} متدربين · ${group.sessions.length} محاضرات</p></div>
    <div class="report-summary">${metric("التكلفة", money(summary.fee))}${metric("المدفوع", money(summary.paid))}${metric("المتبقي", money(summary.remaining))}</div>
    <div class="group-subnav">${sections.map(([action, label]) => button(label, action, id, action === view ? "selected" : "")).join("")}</div>
    <article class="panel">${content}</article>`;
}

function attendance(id) {
  const session = cohorts.flatMap(g => g.sessions).find(s => s.id === id);
  const group = cohorts.find(g => g.id === session.batch);
  const { presentIds, total, present } = schedule.attendanceSummary(bookings, records, session);
  openTab("groups", group.name + " · المحاضرة " + session.number);
  screen.innerHTML = `<div class="actions">${button("الرجوع للجروب", "group", group.id)}
    ${button("تقرير المحاضرة", "report-session", id)}</div>
    <article class="panel"><h2>الحضور المسجّل · ${present} من ${total}</h2>
    ${bookings.filter(b => b[3] === group.id).map(b => `<div class="home-row">
      <div><b>${b[2]}</b><p>كود العميل ${b[1]} · المتبقي ${money(b[7])}</p></div>
      ${presentIds.includes(b[1]) ? '<span class="group-pill open">حاضر</span>' : button("تسجيل الحضور", "mark", b[0], "primary")}</div>`).join("")}</article>`;
  screen.dataset.session = id;
}

function clientList() {
  openTab("clients", "ابحث بالاسم أو كود العميل");
  screen.innerHTML = `<article class="panel">
    <div class="actions"><input type="search" aria-label="بحث عن عميل" placeholder="اسم العميل أو الكود"></div>
    <div id="results"></div></article>`;
  const search = screen.querySelector("input");
  function filter() {
    const matches = report({ search: search.value }).payments;
    document.querySelector("#results").innerHTML = matches.map(p => `<div class="home-row">
      <div><b>${p.name}</b><p>${p.client} · ${p.workshop}</p></div>
      ${button("ملف العميل", "profile", p.client)}</div>`).join("") || "<p>مفيش نتائج.</p>";
  }
  search.oninput = filter;
  filter();
}

function profile(id) {
  const p = report().payments.find(item => item.client === id);
  const booking = bookings.find(b => b[1] === id);
  const count = records.filter(r => r.booking === booking[0]).length;
  openTab("clients", "ملف العميل");
  screen.innerHTML = `<div class="actions">${button("كل العملاء", "clients")}${button("فتح الجروب", "group", booking[3])}</div>
    <article class="panel"><h2>${p.name} · ${p.client}</h2>
      <div class="profile-booking"><h3>${p.workshop}</h3><p>الحضور ${count} محاضرات · ${p.status}</p>
      <p>المدفوع ${money(p.paid)} · المتبقي ${money(p.remaining)}</p></div></article>`;
}

function reports(mode = "attendance", session = "") {
  openTab("reports", "راجع الحضور والمدفوعات حسب الجروب");
  const groupId = session ? cohorts.find(g => g.sessions.some(s => s.id === session)).id : "";
  screen.innerHTML = `<article class="panel">
    <div class="actions">${button("الحضور", "reports", "", mode === "attendance" ? "primary" : "secondary")}
      ${button("المدفوعات", "payments", "", mode === "payments" ? "primary" : "secondary")}
      <select aria-label="الجروب"><option value="">كل الجروبات</option>
      ${cohorts.map(g => `<option value="${g.id}">${g.name}</option>`).join("")}</select></div>
    <div id="results"></div></article>`;
  const select = screen.querySelector("select");
  select.value = groupId;
  function update() {
    const data = report({ batch: select.value, session });
    const s = data.summary;
    const payments = mode === "payments";
    const headings = payments ? ["العميل", "الورشة", "المدفوع", "المتبقي"] : ["العميل", "الورشة", "المحاضرة", "الحالة"];
    const rows = payments ? data.payments.map(p => [p.name, p.workshop, money(p.paid), money(p.remaining)])
      : data.attendance.map(a => [a.name, a.workshop, a.number, a.status]);
    const summary = payments ? [metric("التكلفة", money(s.fee)), metric("المدفوع", money(s.paid)), metric("المتبقي", money(s.remaining))]
      : [metric("حاضر", s.present), metric("غائب", s.absent), metric("قيد الانتظار", s.pending)];
    document.querySelector("#results").innerHTML = `<div class="report-summary">${summary.join("")}</div>
      <div class="report-table-wrap"><table class="report-table"><thead><tr>${headings.map(h => `<th>${h}</th>`).join("")}</tr></thead>
      <tbody>${rows.map(row => `<tr>${row.map(cell => `<td>${cell}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  }
  select.onchange = () => { session = ""; update(); };
  update();
}

function navigate(action, value) {
  switch (action) {
    case "home": return home();
    case "today": return document.querySelector("#today").scrollIntoView({ block: "start" });
    case "groups": return groups();
    case "group":
    case "people":
    case "certificates": return groupView(value, action);
    case "clients": return clientList();
    case "profile": return profile(value);
    case "reports": return reports();
    case "payments": return reports("payments");
    case "report-session": return reports("attendance", value);
    case "attendance": return attendance(value);
    case "mark": {
      const session = screen.dataset.session;
      if (!records.some(r => r.booking === value && r.session === session)) {
        records.push({ booking: value, session });
      }
      return attendance(session);
    }
  }
}
for (const tab of tabs) tab.onclick = () => navigate(tab.dataset.tab);
screen.onclick = event => {
  const target = event.target.closest("button[data-action]");
  if (target) navigate(target.dataset.action, target.dataset.value);
};
home();
