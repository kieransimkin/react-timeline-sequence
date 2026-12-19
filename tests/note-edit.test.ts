import { describe, expect, it } from "vitest";
import { editTimelineNote } from "../src/noteEdit";

const note = { id: "n1", start: 1, end: 2, value: 60, label: "C4", velocity: 96 };
describe("controlled MIDI note edits", () => {
  it("moves the complete note and preserves host metadata without mutation", () => {
    expect(editTimelineNote(note, { kind: "move", deltaSeconds: 0.5, deltaPitch: 2 }, { duration: 4 }))
      .toEqual({ ...note, start: 1.5, end: 2.5, value: 62 });
    expect(note).toEqual({ id: "n1", start: 1, end: 2, value: 60, label: "C4", velocity: 96 });
  });
  it("clamps move at both ends while retaining duration", () => {
    expect(editTimelineNote(note, { kind: "move", deltaSeconds: -8 }, { duration: 4 })).toMatchObject({ start: 0, end: 1 });
    expect(editTimelineNote(note, { kind: "move", deltaSeconds: 8 }, { duration: 4 })).toMatchObject({ start: 3, end: 4 });
  });
  it("resizes one edge and keeps a positive duration", () => {
    expect(editTimelineNote(note, { kind: "start", deltaSeconds: 8 }, { duration: 4 })).toMatchObject({ start: 1.999, end: 2 });
    expect(editTimelineNote(note, { kind: "end", deltaSeconds: -8 }, { duration: 4 })).toMatchObject({ start: 1, end: 1.001 });
  });
  it("includes both MIDI endpoints and does not change time for a pitch edit", () => {
    expect(editTimelineNote(note, { kind: "pitch", deltaPitch: -200, deltaSeconds: 2 }, { duration: 4 })).toMatchObject({ start: 1, end: 2, value: 0 });
    expect(editTimelineNote(note, { kind: "pitch", deltaPitch: 200 }, { duration: 4 })).toMatchObject({ value: 127 });
  });
  it("rejects nonfinite and invalid source geometry", () => {
    expect(editTimelineNote(note, { kind: "move", deltaSeconds: NaN }, { duration: 4 })).toEqual(note);
    expect(editTimelineNote(note, { kind: "move", deltaSeconds: 1 }, { duration: 0 })).toEqual(note);
    const invalid = { ...note, end: 0 };
    expect(editTimelineNote(invalid, { kind: "end", deltaSeconds: 1 }, { duration: 4 })).toEqual(invalid);
  });
  it("preserves a sub-millisecond imported note on move", () => {
    const tiny = { ...note, end: 1.0001 };
    expect(editTimelineNote(tiny, { kind: "move", deltaSeconds: 0.5 }, { duration: 4 })).toMatchObject({ start: 1.5, end: 1.5001 });
  });
});
