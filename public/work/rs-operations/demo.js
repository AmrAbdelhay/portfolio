"use strict";
// Standalone data adapter for the RS Operations interface. All records live in this tab.
const demoStorage = new Map();
demoStorage.setItem = demoStorage.set.bind(demoStorage);
demoStorage.getItem = demoStorage.get.bind(demoStorage);

const demoClients = [
  "سلمى عادل", "عمر محمود", "مريم حسين", "يوسف أحمد", "دينا حسن", "كريم شريف"
].map((name, i) => [
  String(1001 + i), name, "—", "", "rs-client:00000000-0000-4000-8000-" + String(i + 1).padStart(12, "0")
]);

function demoGroup(id, type, name, offset, count) {
  const today = RSSchedule.cairoNow().date;
  const startDate = new Date(Date.parse(today) + offset * 86400000).toISOString().slice(0, 10);
  const group = {
    id, type, name, startDate, days: [0, 1, 2, 3, 4, 5, 6],
    startTime: "18:00", endTime: "21:00", place: "قاعة التدريب", mode: "in-person"
  };
  group.sessions = RSSchedule.generate(group, count);
  return group;
}

const demoGroups = [
  demoGroup("finance", "T001", "المحاسب المالي · المجموعة الأولى", -1, 8),
  demoGroup("tax", "T002", "خبير الضرائب · المجموعة الثانية", 1, 12),
  demoGroup("odoo", "T003", "تطبيقات Odoo · المجموعة الثالثة", -9, 8)
];
const demoBookings = demoClients.map(([id, name], index) => {
  const group = demoGroups[Math.floor(index / 2)];
  const paid = [2000, 1500, 1000, 2000, 2000, 2000][index];
  return ["B" + id, id, name, group.id, group.name, 2000, paid, 2000 - paid,
    paid === 2000 ? "مدفوع بالكامل" : "دفع جزئي", "مؤكد"];
});
const demoSettings = new Map();
function groupDetails(group) {
  const people = allBookings().filter(b => b[3] === group.id).map(b => ({
    bookingId: b[0], clientId: b[1], name: b[2], phone: "—",
    fee: b[5], paid: b[6], remaining: b[7], status: b[9]
  }));
  const config = demoSettings.get(group.id) || {
    english_title: group.name, enabled: true, open_days: 4, revision: 0
  };
  const startDate = group.sessions[0]?.date;
  const endDate = group.sessions.at(-1)?.date;
  const openDate = endDate && new Date(Date.parse(endDate) - config.open_days * 86400000).toISOString().slice(0, 10);
  const state = {
    startDate, endDate, openDate,
    state: !startDate ? "missing_dates" : !config.enabled ? "closed" :
      config.manual_open || openDate <= S.cairoNow().date ? "open" : "scheduled"
  };
  return { group, people, state, config, certificates: [], formUrl: "" };
}

window.RSCloud = {
  ready: true, revision: 0, records: [], clientCodes: {},
  async load() {
    const seed = await fetch("data.json").then(response => response.json());
    return { ...seed, clients: demoClients, cohorts: demoGroups, remoteBookings: demoBookings };
  },
  async save() {
    this.revision++;
    return { revision: this.revision };
  },
  async attend(entry) {
    const duplicate = this.records.some(r => r.session === entry.session && r.booking === entry.booking);
    if (!duplicate) this.records.push(entry);
    return { saved: !duplicate, entry };
  },
  async request(path, options = {}) {
    if (path === "/api/groups") {
      return { groups: cohorts.map(group => {
        const { people, state } = groupDetails(group);
        return { ...group, state, bookings: people.length, responses: 0, certificates: 0 };
      }) };
    }
    if (path.startsWith("/api/groups/")) {
      const group = cohorts.find(item => item.id === decodeURIComponent(path.slice(12)));
      if (!group) throw Error("الجروب غير موجود");
      if (options.method === "PUT") {
        const form = JSON.parse(options.body);
        demoSettings.set(group.id, {
          english_title: form.englishTitle, open_days: form.openDays,
          manual_open: form.manualOpen, enabled: form.enabled, revision: form.revision + 1
        });
      }
      return groupDetails(group);
    }
    if (path.startsWith("/api/certificates?")) return { certificates: [] };
    throw Error("الميزة دي متاحة في نسخة الموظفين");
  }
};
