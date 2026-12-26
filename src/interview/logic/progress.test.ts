import { describe, expect, it } from "vitest";
import { studyRoute, type ItemRef, type StudyItem } from "../content";
import { emptyData, type AppData } from "../storage/schema";
import { nextStepAfter } from "./progress";

const T = "2026-12-25T10:00:00.000Z";

/** A learner who finished these steps. */
function finished(items: ItemRef[]): AppData {
  const data = emptyData();
  for (const { kind, id } of items) {
    if (kind === "question") data.questions[id] = { status: "known", updatedAt: T };
    else data.challenges[id] = { passed: true, updatedAt: T };
  }
  return data;
}

describe("the step after a finished one", () => {
  const station = studyRoute.filter(({ topic }) => topic === "closures");
  const challenges = station.filter(({ kind }) => kind === "challenge");
  const nextStation = studyRoute[studyRoute.indexOf(station[station.length - 1]) + 1];
  const idOf = (item: StudyItem | null) => item?.id;

  it("is the next new one at the same station, also when it comes earlier there", () => {
    expect(challenges.length).toBeGreaterThan(1);
    expect(idOf(nextStepAfter(challenges[0], finished([challenges[0]])))).toBe(challenges[1].id);
    expect(idOf(nextStepAfter(challenges[0], finished(challenges)))).toBe(station[0].id);
  });

  it("is at the next station when this one has nothing new", () => {
    expect(idOf(nextStepAfter(challenges[0], finished(station)))).toBe(nextStation.id);
    const missedOne = finished(station);
    missedOne.questions[station[0].id] = { status: "unknown", updatedAt: T, review: { step: 0, dueOn: "2026-12-26" } };
    expect(idOf(nextStepAfter(challenges[0], missedOne))).toBe(nextStation.id);
  });

  it("is at the beginning after the last station, then one to review, then nothing", () => {
    const last = studyRoute[studyRoute.length - 1];
    expect(idOf(nextStepAfter(last, finished(studyRoute.filter(({ topic }) => topic === last.topic))))).toBe(studyRoute[0].id);
    const all = finished(studyRoute);
    expect(nextStepAfter(last, all)).toBeNull();
    all.questions[station[0].id] = { status: "unknown", updatedAt: T };
    expect(idOf(nextStepAfter(last, all))).toBe(station[0].id);
  });
});
