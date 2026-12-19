import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react";
import type { TimelineLaneContent, TimelineNote } from "./types";
import { clamp, formatTimelineTime } from "./time";
import { editTimelineNote, type TimelineNoteEditKind } from "./noteEdit";

export type NoteLaneProps = Omit<Extract<TimelineLaneContent, { type: "notes" }>, "type"> & { duration: number };
type Drag = { original: TimelineNote; kind: TimelineNoteEditKind; x: number; y: number;
  width: number; pitchPixels: number; pointerId: number; element: HTMLButtonElement };

function changed(a: TimelineNote, b: TimelineNote) {
  return a.start !== b.start || a.end !== b.end || a.value !== b.value;
}

/** Shared note geometry and interaction. No audio analysis, tick clock or host mutations. */
export function NoteLane({ items, duration, valueScale = "frequency", editable = false,
  selectedId, timeStepSeconds = 0.01, onSelect, onEdit }: NoteLaneProps) {
  const host = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);
  const draft = useRef<TimelineNote | null>(null);
  const [preview, setPreview] = useState<TimelineNote | null>(null);
  const midi = valueScale === "midi";
  const valid = useMemo(() => items.filter(item => Number.isFinite(item.start) &&
    Number.isFinite(item.value) && (midi ? Number.isInteger(item.value) && item.value >= 0 && item.value <= 127 : item.value > 0)), [items, midi]);
  const identities = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of valid) if (item.id) counts.set(item.id, (counts.get(item.id) ?? 0) + 1);
    return counts;
  }, [valid]);
  const [low, high] = useMemo(() => {
    let min = Infinity, max = -Infinity;
    for (const item of valid) { min = Math.min(min, item.value); max = Math.max(max, item.value); }
    if (!valid.length) return [0, 12];
    if (!midi) return [Math.log2(Math.max(20, min)), Math.log2(Math.max(100, max))];
    const centre = (min + max) / 2;
    const spread = Math.max(12, max - min + 6);
    const bottom = clamp(Math.floor(centre - spread / 2), 0, Math.max(0, 127 - spread));
    return [bottom, Math.min(127, bottom + spread)];
  }, [valid, midi]);
  const enabled = midi && editable && !!onEdit;

  function cancel() {
    const active = drag.current;
    drag.current = null; draft.current = null; setPreview(null);
    if (active?.element.hasPointerCapture?.(active.pointerId)) active.element.releasePointerCapture(active.pointerId);
  }
  useEffect(() => { cancel(); }, [items, duration, enabled]);

  function begin(event: PointerEvent<HTMLButtonElement>, item: TimelineNote, kind: TimelineNoteEditKind) {
    if (event.button !== 0) return;
    event.stopPropagation();
    if (item.id) onSelect?.(item.id);
    if (!enabled || !item.id || identities.get(item.id) !== 1 || !item.end || item.end <= item.start) return;
    event.preventDefault();
    event.currentTarget.focus();
    const rect = host.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) return;
    drag.current = { original: item, kind, x: event.clientX, y: event.clientY,
      width: rect.width, pitchPixels: rect.height * 0.84 / Math.max(1, high - low),
      pointerId: event.pointerId, element: event.currentTarget };
    draft.current = item;
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function move(event: PointerEvent<HTMLButtonElement>) {
    const active = drag.current;
    if (!active || active.pointerId !== event.pointerId) return;
    event.stopPropagation();
    const item = editTimelineNote(active.original, {
      kind: active.kind,
      deltaSeconds: (event.clientX - active.x) / active.width * duration,
      deltaPitch: Math.round((active.y - event.clientY) / active.pitchPixels),
    }, { duration });
    draft.current = item; setPreview(item);
  }
  function end(event: PointerEvent<HTMLButtonElement>) {
    const active = drag.current, item = draft.current;
    if (!active || active.pointerId !== event.pointerId) return;
    event.stopPropagation();
    cancel();
    if (item && changed(active.original, item)) onEdit?.(item, active.kind);
  }
  function key(event: KeyboardEvent<HTMLButtonElement>, item: TimelineNote, kind: TimelineNoteEditKind) {
    if (event.key === "Escape") { event.stopPropagation(); cancel(); return; }
    if (!enabled || event.altKey || event.ctrlKey || event.metaKey) return;
    let seconds = 0, pitch = 0;
    const step = (Number.isFinite(timeStepSeconds) && timeStepSeconds > 0 ? timeStepSeconds : 0.01) * (event.shiftKey ? 0.1 : 1);
    if (event.key === "ArrowLeft") seconds = -step;
    else if (event.key === "ArrowRight") seconds = step;
    else if (kind === "move" && event.key === "ArrowUp") pitch = 1;
    else if (kind === "move" && event.key === "ArrowDown") pitch = -1;
    else return;
    event.preventDefault(); event.stopPropagation();
    if (item.id) onSelect?.(item.id);
    const action = pitch ? "pitch" : kind;
    const result = editTimelineNote(item, { kind: action, deltaSeconds: seconds, deltaPitch: pitch }, { duration });
    if (changed(item, result)) onEdit?.(result, action);
  }
  return <div ref={host} className={`rts-note-lane ${midi ? "rts-midi-notes" : "rts-frequency-notes"}`}>
    {valid.map((original, index) => {
      const item = preview && preview.id === original.id && original.id ? preview : original;
      const normalised = ((midi ? item.value : Math.log2(item.value)) - low) / Math.max(0.01, high - low);
      const endTime = item.end && item.end > item.start ? item.end : item.start + 0.12;
      const style = { left: `${clamp(item.start / Math.max(duration, 1e-9), 0, 1) * 100}%`,
        width: `${Math.max(0.04, (endTime - item.start) / Math.max(duration, 1e-9) * 100)}%`,
        top: midi ? `${8 + (1 - normalised) * 84}%` : `${8 + (1 - normalised) * 72}px` };
      const label = item.label ?? (midi ? `MIDI ${item.value}` : `${item.value.toFixed(1)} Hz`);
      const title = item.title ?? `${label} · ${formatTimelineTime(item.start)}–${formatTimelineTime(endTime)}`;
      const identifiable = !!item.id && identities.get(item.id) === 1;
      const interactive = identifiable && (!!onSelect || enabled);
      const canEdit = enabled && identifiable && typeof item.end === "number" && item.end > item.start;
      const className = `rts-note ${midi ? "rts-midi-note" : ""} ${selectedId && item.id === selectedId ? "rts-note-selected" : ""} ${item.className ?? ""}`;
      if (!interactive) return <span key={`${item.id ?? item.start}-${index}`} className={className} style={style} title={title} />;
      const handlers = (kind: TimelineNoteEditKind) => ({
        onPointerDown: (event: PointerEvent<HTMLButtonElement>) => begin(event, original, kind),
        onPointerMove: move, onPointerUp: end, onPointerCancel: cancel, onLostPointerCapture: cancel,
        onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => key(event, original, kind),
        onClick: (event: MouseEvent<HTMLButtonElement>) => { event.stopPropagation(); onSelect?.(item.id!); },
      });
      return <span key={item.id} className={`${className} rts-note-interactive`} style={style} title={title}>
        <button type="button" className="rts-note-body" aria-label={`Select ${label}`} aria-pressed={item.id === selectedId} {...handlers("move")}>{label}</button>
        {canEdit && <><button type="button" className="rts-note-edge rts-note-start" aria-label={`Resize start of ${label}`} {...handlers("start")} />
          <button type="button" className="rts-note-edge rts-note-end" aria-label={`Resize end of ${label}`} {...handlers("end")} /></>}
      </span>;
    })}
  </div>;
}
