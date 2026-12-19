import type { TimelineNote } from "./types";

export type TimelineNoteEditKind = "move" | "start" | "end" | "pitch";

export interface TimelineNoteEdit {
  kind: TimelineNoteEditKind;
  deltaSeconds?: number;
  deltaPitch?: number;
}

export interface TimelineNoteEditOptions {
  duration: number;
  minimumDuration?: number;
}

/** Seconds and MIDI pitch only; quantization, score ticks and persistence belong to the host.
 * Polyphonic/overlapping notes deliberately place no constraints on each other. */
export function editTimelineNote<T extends TimelineNote>(
  item: T, edit: TimelineNoteEdit, options: TimelineNoteEditOptions,
): T {
  const end = item.end;
  const minimum = options.minimumDuration ?? 0.001;
  const delta = edit.deltaSeconds ?? 0;
  const pitchDelta = edit.deltaPitch ?? 0;
  if (!Number.isFinite(options.duration) || options.duration <= 0 ||
      !Number.isFinite(minimum) || minimum <= 0 || minimum > options.duration ||
      !Number.isFinite(item.start) || item.start < 0 ||
      typeof end !== "number" || !Number.isFinite(end) || end <= item.start || end > options.duration ||
      !Number.isInteger(item.value) || item.value < 0 || item.value > 127 ||
      !Number.isFinite(delta) || !Number.isFinite(pitchDelta)) return { ...item };
  let start = item.start;
  let nextEnd = end;
  let value = item.value;
  // A shorter imported note may be moved without changing its duration.
  const gap = Math.min(minimum, end - start);
  if (edit.kind === "move") {
    const movement = Math.max(-start, Math.min(options.duration - end, delta));
    start += movement;
    nextEnd += movement;
  } else if (edit.kind === "start") {
    start = Math.max(0, Math.min(end - gap, start + delta));
  } else if (edit.kind === "end") {
    nextEnd = Math.max(start + gap, Math.min(options.duration, end + delta));
  }
  if (edit.kind === "move" || edit.kind === "pitch") {
    value = Math.max(0, Math.min(127, Math.round(value + pitchDelta)));
  }
  return { ...item, start, end: nextEnd, value };
}
