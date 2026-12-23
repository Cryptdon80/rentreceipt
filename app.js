import {
  sampleLedger, appendEvent, verifyChain, deriveState, arrears,
  exportLedger, importAndVerify, tamperCopy, formatMoney, revenueModel
} from "./core.js";

let ledger = sampleLedger();
let honestLedger = ledger;
let brokenAt = -1;

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function toast(message) {
  const el = $("toast");
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => el.classList.remove("show"), 3200);
}

// Menu: hamburger lines become an X, words with small arrows.
const burger = $("burger"), menu = $("menu");
function setMenu(open) {
  burger.classList.toggle("open", open);
  menu.classList.toggle("open", open);
  burger.setAttribute("aria-expanded", String(open));
  burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  menu.setAttribute("aria-hidden", String(!open));
}
burger.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
menu.querySelectorAll("a").forEach(a => a.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });

// Scroll reveal.
const observer = new IntersectionObserver(entries => {
  for (const entry of entries) if (entry.isIntersecting) entry.target.classList.add("in");
}, { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach(el => observer.observe(el));

// 3D tilt on the receipt card.
const card = $("receiptCard");
if (matchMedia("(pointer:fine)").matches) {
  card.parentElement.addEventListener("pointermove", e => {
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    card.style.transform = `rotateY(${x * 16}deg) rotateX(${-y * 12}deg) rotate(-1deg)`;
  });
  card.parentElement.addEventListener("pointerleave", () => { card.style.transform = ""; });
}
card.insertAdjacentHTML("beforeend", '<span class="edge" aria-hidden="true"></span>');

const TYPE_LABEL = {
  lease_started: "Lease started",
  payment_claimed: "Payment claimed by tenant",
  payment_confirmed: "Confirmed by landlord",
  dispute_raised: "Dispute raised",
  dispute_resolved: "Dispute resolved",
  note_added: "Note added"
};

function render() {
  const state = deriveState(ledger);
  const due = arrears(ledger, "2026-12");
  $("statConfirmed").textContent = formatMoney(state.confirmedTotal);
  $("statMonths").textContent = state.monthsConfirmed;
  $("statAwaiting").textContent = state.awaitingLandlord;
  $("leaseLine").textContent = `${ledger.lease.unit}. ${ledger.lease.tenant}. ${ledger.lease.landlord}. Rent ${formatMoney(ledger.lease.monthlyRent)} a month from ${ledger.lease.startDate}.`;
  const head = ledger.events.at(-1);
  $("heroHash").textContent = head.hash.slice(0, 12) + "...";
  const nov = state.payments.find(p => p.period === "2026-11" && p.amount === 60000);
  if (nov) $("heroCode").textContent = nov.code;

  $("summaryGrid").innerHTML = [
    ["Confirmed money", formatMoney(state.confirmedTotal), ""],
    ["Claimed, not confirmed", formatMoney(state.claimedTotal), state.claimedTotal ? "warn" : ""],
    ["Open disputes", state.openDisputes + (state.disputedTotal ? " (" + formatMoney(state.disputedTotal) + ")" : ""), state.openDisputes ? "bad" : ""],
    ["Balance to Dec 2026", formatMoney(due.balance) + " " + due.status, due.balance > 0 ? "warn" : ""]
  ].map(([label, value, cls]) => `<div class="summary-card ${cls}"><strong>${esc(value)}</strong><span>${esc(label)}</span></div>`).join("");

  const paymentBySeq = new Map(state.payments.map(p => [p.seq, p]));
  $("timelineList").innerHTML = ledger.events.map(event => {
    const payment = paymentBySeq.get(event.seq);
    const status = payment ? payment.status : "neutral";
    const title = payment
      ? `${formatMoney(event.amount)} for ${event.period}`
      : TYPE_LABEL[event.type];
    let actions = "";
    if (payment && payment.status === "claimed") {
      actions = `<div class="event-actions">
        <button class="mini-btn" data-act="confirm" data-seq="${event.seq}">Landlord: confirm receipt</button>
        <button class="mini-btn warn" data-act="dispute" data-seq="${event.seq}">Landlord: raise dispute</button></div>`;
    } else if (payment && payment.status === "disputed") {
      actions = `<div class="event-actions">
        <button class="mini-btn" data-act="resolve" data-seq="${event.seq}">Landlord: resolve and confirm</button></div>`;
    }
    return `<li class="event ${status} ${event.seq === brokenAt ? "broken" : ""}" data-seq="${event.seq}">
      <div class="event-top"><strong>${esc(title)}</strong>
        ${payment ? `<span class="pill ${status}">${status}</span>` : `<span class="pill neutral">${esc(TYPE_LABEL[event.type])}</span>`}
        <span class="when">${esc(event.at)}</span></div>
      <p>${esc(event.note || TYPE_LABEL[event.type])}</p>
      <div class="event-meta">
        <span>Actor: ${esc(event.actor)}</span>
        ${event.method ? `<span>Method: ${esc(event.method)}</span>` : ""}
        ${event.ref && event.type === "payment_claimed" ? `<span>Ref: ${esc(event.ref)}</span>` : ""}
        <span class="mono">${esc(event.code)}</span>
        <span class="mono">hash ${esc(event.hash.slice(0, 10))}...</span>
      </div>${actions}</li>`;
  }).join("");

  document.querySelectorAll("[data-act]").forEach(btn => {
    btn.addEventListener("click", () => {
      const seq = btn.dataset.seq;
      const today = new Date().toISOString().slice(0, 10);
      const map = {
        confirm: ["payment_confirmed", "Confirmed by landlord in the demo."],
        dispute: ["dispute_raised", "Landlord disputes this payment in the demo. Reason recorded on the timeline."],
        resolve: ["dispute_resolved", "Dispute resolved by landlord in the demo."]
      };
      const [type, note] = map[btn.dataset.act];
      ledger = appendEvent(ledger, { type, actor: "landlord", at: today, ref: seq, note });
      honestLedger = ledger;
      brokenAt = -1;
      render();
      toast("New sealed event added. History was not edited.");
    });
  });
}

$("payForm").addEventListener("submit", e => {
  e.preventDefault();
  const data = new FormData(e.target);
  try {
    ledger = appendEvent(ledger, {
      type: "payment_claimed", actor: "tenant",
      at: data.get("at"), period: data.get("period"),
      amount: Number(data.get("amount")), method: data.get("method"),
      ref: data.get("ref") || "", note: data.get("note") || "Rent payment claim"
    });
    honestLedger = ledger;
    brokenAt = -1;
    render();
    const head = ledger.events.at(-1);
    $("payMsg").textContent = `Claim sealed as ${head.code}. It counts as confirmed only after landlord confirmation.`;
    $("payMsg").classList.remove("error");
    toast("Payment claim sealed: " + head.code);
    document.getElementById("timeline").scrollIntoView({ behavior: "smooth" });
  } catch (err) {
    $("payMsg").textContent = err.message;
    $("payMsg").classList.add("error");
  }
});

function showVerify(result, prefix) {
  const box = $("verifyResult");
  box.className = "verify-result reveal in " + (result.ok ? "ok" : "bad");
  box.textContent = prefix + result.reason + (result.ok ? " Head hash " + result.headHash.slice(0, 16) + "..." : "");
  brokenAt = result.ok ? -1 : result.brokenAt;
  render();
  if (!result.ok) {
    document.querySelector(`.event[data-seq="${result.brokenAt}"]`)?.scrollIntoView({ behavior: "smooth", block: "center" });
  }
}

$("verifyBtn").addEventListener("click", () => {
  const box = $("verifyResult");
  box.className = "verify-result reveal in";
  box.textContent = "Recomputing every hash...";
  setTimeout(() => showVerify(verifyChain(ledger.events), ""), 450);
});

$("tamperBtn").addEventListener("click", () => {
  ledger = tamperCopy(honestLedger, 1, 80000);
  $("restoreBtn").hidden = false;
  showVerify(verifyChain(ledger.events), "Tamper demo: the September payment now reads NGN 80,000 instead of NGN 180,000. ");
});

$("restoreBtn").addEventListener("click", () => {
  ledger = honestLedger;
  brokenAt = -1;
  $("restoreBtn").hidden = true;
  render();
  showVerify(verifyChain(ledger.events), "Honest copy restored. ");
});

$("exportBtn").addEventListener("click", () => {
  const blob = new Blob([exportLedger(ledger)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "rentreceipt-ledger.json";
  a.click();
  URL.revokeObjectURL(a.href);
  toast("Ledger exported as JSON");
});

$("fillExportBtn").addEventListener("click", () => {
  $("importText").value = exportLedger(ledger);
  $("importMsg").textContent = "Filled with the current export. Edit an amount in the text, then verify to watch it fail.";
  $("importMsg").classList.remove("error");
});

$("importBtn").addEventListener("click", () => {
  const result = importAndVerify($("importText").value);
  const msg = $("importMsg");
  msg.textContent = result.ok
    ? `Verified independently. ${result.reason} Confirmed money in this ledger: ${formatMoney(result.state.confirmedTotal)}.`
    : "Rejected. " + result.reason;
  msg.classList.toggle("error", !result.ok);
});

// Revenue sketch.
function calc() {
  const units = Number($("units").value), fee = Number($("fee").value);
  $("unitsOut").textContent = units.toLocaleString("en-NG");
  $("feeOut").textContent = fee.toLocaleString("en-NG");
  const model = revenueModel(units, fee);
  $("calcResult").innerHTML = `${units.toLocaleString("en-NG")} units at NGN ${fee} = <span>${formatMoney(model.monthly)} a month</span>, ${formatMoney(model.yearly)} a year.`;
}
$("units").addEventListener("input", calc);
$("fee").addEventListener("input", calc);

render();
calc();
