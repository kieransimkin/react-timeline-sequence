# Controlled MIDI note editing

Development API on `feature/editable-note-lanes`; this document does not claim a published npm release.

`type: "notes"` retains the existing logarithmic frequency display unless the host supplies `valueScale: "midi"`. MIDI values are integers from 0 through 127. The original frequency renderer remains read-only by default; existing note arrays require no migration.

Opt into editing with `valueScale: "midi"`, `editable: true`, unique nonempty `id` values, and `onEdit`. Selection is controlled with `selectedId` and `onSelect`. The component previews a gesture locally and emits one commit on pointer release. It never mutates the provided items. Replacing the items array, disabling editing, Escape, or pointer cancellation cancels the current gesture.

```tsx
const [notes, setNotes] = useState([{ id: "n1", start: 1, end: 2, value: 60 }]);
const [selectedId, setSelectedId] = useState<string | null>(null);
const content = {
  type: "notes" as const, valueScale: "midi" as const,
  items: notes, editable: true, selectedId,
  onSelect: setSelectedId,
  onEdit: (note: TimelineNote, kind: TimelineNoteEditKind) => {
    setNotes(items => items.map(item => item.id === note.id ? note : item));
  },
};
```

Drag a note body to move in time and pitch. Drag either edge to resize. Focus the note body and use Left/Right for time or Up/Down for one semitone. Focus an edge and use Left/Right to resize. The default keyboard time step is 0.01 seconds; Shift makes it one tenth of `timeStepSeconds`. Buttons remain keyboard selectable with Enter/Space. Editable note buttons do not seek the transport or start playback.

`onEdit(item, kind)` supplies `kind: "move" | "start" | "end" | "pitch"`. This lets score editors preserve tick duration when moving across tempo changes. Times are seconds on the shared source timeline. The host owns score ticks, tempo conversion, musical quantization, undo/redo, validation, and persistence. A host with revision-scoped IDs must reject stale revisions and replace its items after an accepted edit. For asynchronous saves, disable editing while a command is pending.

The reusable pure `editTimelineNote` helper bounds notes to `[0, duration]`, clamps MIDI pitch, retains other item fields, and prevents zero-length resize. It permits overlaps and polyphony. Its minimum duration defaults to one millisecond; imported shorter notes retain their duration when moved. Notes without valid unique IDs remain display-only. Frequency mode does not silently reinterpret values as MIDI pitches.

Run the reproducible example with `npm run demo:notes`, then open `/examples/note-editing/`. The fixture contains overlapping notes and pitch 0. The example keeps state in the page only; it neither synthesizes audio nor saves a project. Automated DOM tests exercise keyboard edits, pointer commit/cancellation, item replacement, and the legacy frequency display.
