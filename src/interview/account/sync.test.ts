import { describe, expect, it } from "vitest";
import { stableJson } from "../storage/merge";
import { emptyData, type AppData } from "../storage/schema";
import { cleanAddress, returnAddress } from "./arrival";
import { AccountError, type AccountBackend, type AccountCopy } from "./backend";
import { newRecord, type AccountRecord } from "./record";
import { fingerprint, syncOnce, SyncStopped, syncedPart, type SyncDevice } from "./sync";

const USER = { id: "u1", email: "learner@example.com" };
const NOTE = "question:js-equality";
const at = (minute: number) => new Date(Date.UTC(2026, 11, 20, 10, minute)).toISOString();

/** An account in memory with the same promises as the database: versions, and one save at a time. */
class FakeAccount {
  copy: AccountCopy | null = null;
  saves = 0;
  backend(before: Partial<AccountBackend> = {}): AccountBackend {
    const wait = () => Promise.resolve();
    return {
      startSignIn: wait,
      signOut: wait,
      deleteAccount: wait,
      finishSignIn: async () => USER,
      loadVersion: async () => this.copy?.version ?? null,
      load: async () => structuredClone(this.copy),
      save: async (data, replaces) => {
        await wait();
        if ((this.copy?.version ?? null) !== replaces) return null;
        this.saves++;
        this.copy = { version: (replaces ?? 0) + 1, data: JSON.parse(JSON.stringify(data)) };
        return this.copy.version;
      },
      ...before,
    };
  }
}

class Device implements SyncDevice {
  data: AppData = emptyData();
  record: AccountRecord | null = newRecord(USER);
  constructor(public backend: AccountBackend) {}
  read = () => this.data;
  update = (change: (data: AppData) => AppData) => void (this.data = change(this.data));
  readRecord = () => this.record;
  writeRecord = (record: AccountRecord) => void (this.record = record);
  note(text: string, minute: number) {
    this.data = { ...this.data, notes: { ...this.data.notes, [NOTE]: { text, updatedAt: at(minute) } } };
  }
  answer(id: string, minute: number) {
    this.data = { ...this.data, questions: { ...this.data.questions, [id]: { status: "known", updatedAt: at(minute) } } };
  }
  sync = () => syncOnce(this);
}

function twoDevices() {
  const account = new FakeAccount();
  return { account, phone: new Device(account.backend()), laptop: new Device(account.backend()) };
}
const same = (a: Device, b: Device) => stableJson(syncedPart(a.data)) === stableJson(syncedPart(b.data));

describe("syncing", () => {
  it("joins what each device had, and then saves only when something changed", async () => {
    const { account, phone, laptop } = twoDevices();
    phone.answer("a", 1);
    phone.note("from the phone", 1);
    laptop.answer("b", 2);
    laptop.note("from the laptop", 2);
    await phone.sync();
    await laptop.sync();
    await phone.sync();
    expect(same(phone, laptop)).toBe(true);
    expect(Object.keys(phone.data.questions).sort()).toEqual(["a", "b"]);
    expect(phone.data.notes[NOTE].text).toContain("from the phone");
    expect(phone.data.notes[NOTE].text).toContain("from the laptop");
    const { saves } = account;
    await phone.sync();
    await laptop.sync();
    expect(account.saves).toBe(saves);
  });

  it("does not bring back a note that was cleared on another device", async () => {
    const { phone, laptop } = twoDevices();
    phone.note("old", 1);
    await phone.sync();
    await laptop.sync();
    laptop.note("", 2);
    await laptop.sync();
    phone.answer("a", 3);
    await phone.sync();
    expect(phone.data.notes[NOTE].text).toBe("");
    await laptop.sync();
    expect(same(phone, laptop)).toBe(true);
  });

  it("two devices that save at the same moment both keep their work", async () => {
    const { phone, laptop } = twoDevices();
    await phone.sync();
    await laptop.sync();
    phone.answer("a", 1);
    laptop.answer("b", 1);
    await Promise.all([phone.sync(), laptop.sync()]);
    await phone.sync();
    await laptop.sync();
    expect(same(phone, laptop)).toBe(true);
    expect(Object.keys(phone.data.questions).sort()).toEqual(["a", "b"]);
  });

  it("many devices with changes in any order end with the same data", async () => {
    const account = new FakeAccount();
    const devices = Array.from({ length: 4 }, () => new Device(account.backend()));
    let seed = 7;
    const random = (n: number) => (seed = (seed * 1103515245 + 12345) % 2 ** 31) % n;
    for (let step = 0; step < 300; step++) {
      const device = devices[random(4)];
      const what = random(4);
      if (what === 0) device.answer(`q${random(6)}`, step);
      else if (what === 1) device.note(random(3) ? `text ${step}` : "", step);
      else await device.sync();
    }
    for (const device of [...devices, ...devices]) await device.sync();
    for (const device of devices) expect(same(device, devices[0])).toBe(true);
  });

  it("writes nothing for a learner who signs out while a request is on its way", async () => {
    const { account, phone } = twoDevices();
    phone.note("from the account", 1);
    await phone.sync();
    const shared: Device = new Device(
      account.backend({
        load: async () => {
          shared.record = null;
          return structuredClone(account.copy);
        },
      })
    );
    await expect(shared.sync()).rejects.toThrow(SyncStopped);
    expect(shared.data).toEqual(emptyData());
  });

  it("never overwrites the account from a page that is older than the saved data", async () => {
    const { account, phone } = twoDevices();
    account.copy = { version: 3, data: { ...emptyData(), version: 99 } };
    phone.answer("a", 1);
    await expect(phone.sync()).rejects.toEqual(new AccountError("newer-site"));
    expect(account.copy.version).toBe(3);
  });

  it("the theme and a running interview stay on their device", () => {
    const data: AppData = { ...emptyData(), prefs: { theme: "dark", updatedAt: at(1) } };
    expect(syncedPart(data)).not.toHaveProperty("prefs");
    expect(syncedPart(data)).not.toHaveProperty("mockSession");
    expect(fingerprint(data)).toBe(fingerprint(emptyData()));
  });
});

describe("the address around a sign-in", () => {
  it("loses only what the sign-in added", () => {
    expect(cleanAddress("https://site.test/ar/search?q=a&code=123#x")).toBe("https://site.test/ar/search?q=a#x");
    expect(cleanAddress("https://site.test/en?error=access_denied&error_description=No#error=access_denied")).toBe("https://site.test/en");
  });

  it("the way back is the page the learner is on, whatever its parameters say", () => {
    const back = new URL(returnAddress("https://site.test/en/search?q=a&redirect_to=https://evil.test&code=1#part"));
    expect(back.origin + back.pathname).toBe("https://site.test/en/search");
    expect(back.searchParams.has("code")).toBe(false);
  });
});
