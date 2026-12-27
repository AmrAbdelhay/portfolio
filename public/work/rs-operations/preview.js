"use strict";
$("cloud-logout").onclick = () => location.reload();
$("home-attendance").onclick = () => {
  switchTab("desk");
  const group = cohorts.find(g => g.sessions.some(s => s.date === S.cairoNow().date));
  if (group) RSReception.openGroup(group.id);
};
const sampleQr = $("demo-qr");
function updateSampleQr() {
  const session = currentLecture();
  if (!session || !window.QRCode) return;
  const booking = allBookings().find(b => b[3] === session.batch && b[9] === "مؤكد");
  const client = data.clients.find(c => c[0] === booking?.[1]);
  sampleQr.replaceChildren();
  $("demo-lookup").disabled = !client;
  if (!client) return;
  new QRCode(sampleQr, { text: client[4], width: 200, height: 200 });
  $("demo-lookup").onclick = () => {
    $("search").value = client[4];
    search(client[4], true);
  };
}
$("reception-form").addEventListener("submit", updateSampleQr);
window.addEventListener("pagehide", stopScan);
