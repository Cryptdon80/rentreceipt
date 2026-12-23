import test from "node:test";
import assert from "node:assert/strict";
import {
  sha256Hex, createLedger, appendEvent, verifyChain, deriveState,
  arrears, exportLedger, importAndVerify, tamperCopy, sampleLedger, revenueModel
} from "../core.js";

test("sha256 matches the published abc vector", () => {
  assert.equal(sha256Hex("abc"), "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
  assert.equal(sha256Hex(""), "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855");
});

test("sample ledger verifies end to end", () => {
  const ledger = sampleLedger();
  const check = verifyChain(ledger.events);
  assert.equal(check.ok, true);
  assert.equal(ledger.events.length, 11);
  assert.match(ledger.events[1].code, /^RR-[0-9A-F]{4}-[0-9A-F]{4}$/);
});

test("editing an old amount breaks verification at that event", () => {
  const ledger = sampleLedger();
  const tampered = tamperCopy(ledger, 1, 90000);
  const check = verifyChain(tampered.events);
  assert.equal(check.ok, false);
  assert.equal(check.brokenAt, 1);
});

test("removing an event breaks the chain", () => {
  const ledger = sampleLedger();
  const cut = { lease: ledger.lease, events: ledger.events.filter(e => e.seq !== 4) };
  assert.equal(verifyChain(cut.events).ok, false);
});

test("derived state tracks confirmed, claimed and disputed money", () => {
  const state = deriveState(sampleLedger());
  assert.equal(state.confirmedTotal, 540000);
  assert.equal(state.claimedTotal, 180000);
  assert.equal(state.disputedTotal, 0);
  assert.equal(state.monthsConfirmed, 3);
  assert.equal(state.awaitingLandlord, 1);
  assert.deepEqual(state.periodsPaid, ["2026-09", "2026-10", "2026-11"]);
});

test("a fresh dispute moves money out of confirmed view until resolved", () => {
  let ledger = sampleLedger();
  ledger = appendEvent(ledger, { type: "dispute_raised", actor: "landlord", at: "2026-12-03", ref: "10", note: "December not seen yet" });
  const state = deriveState(ledger);
  assert.equal(state.openDisputes, 1);
  assert.equal(state.disputedTotal, 180000);
  assert.equal(verifyChain(ledger.events).ok, true);
});

test("arrears compares rent due with confirmed payments only", () => {
  const result = arrears(sampleLedger(), "2026-12");
  assert.equal(result.monthsDue, 4);
  assert.equal(result.due, 720000);
  assert.equal(result.balance, 180000);
  assert.equal(result.status, "in arrears");
});

test("export then import verifies, edited export is rejected", () => {
  const text = exportLedger(sampleLedger());
  const good = importAndVerify(text);
  assert.equal(good.ok, true);
  assert.equal(good.state.confirmedTotal, 540000);
  const edited = text.replace('"amount": 180000', '"amount": 80000');
  const bad = importAndVerify(edited);
  assert.equal(bad.ok, false);
  assert.equal(importAndVerify("not json").ok, false);
  assert.equal(importAndVerify("{}").ok, false);
});

test("invalid payments are refused before they enter the chain", () => {
  const ledger = createLedger({ unit: "U", tenant: "T", landlord: "L", monthlyRent: 100, currency: "NGN", startDate: "2027-01-01" });
  assert.throws(() => appendEvent(ledger, { type: "payment_claimed", actor: "tenant", at: "2027-01-02", period: "2027-01", amount: 0 }));
  assert.throws(() => appendEvent(ledger, { type: "payment_claimed", actor: "tenant", at: "2027-01-02", period: "Jan", amount: 100 }));
  assert.throws(() => appendEvent(ledger, { type: "made_up", actor: "tenant", at: "2027-01-02" }));
});

test("revenue model maths is plain and checkable", () => {
  assert.deepEqual(revenueModel(1000, 500), { monthly: 500000, yearly: 6000000, perUnitYear: 6000 });
});
