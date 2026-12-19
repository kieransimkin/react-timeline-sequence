import { useState } from "react";
import { createRoot } from "react-dom/client";
import { TimelineSequence, type TimelineNote, type TimelineNoteEditKind } from "../../src";

function Example() {
  const [notes, setNotes] = useState<TimelineNote[]>([
    { id: "c", start: 0.5, end: 2, value: 60, label: "C4" },
    { id: "e", start: 1, end: 3, value: 64, label: "E4" },
    { id: "g", start: 2, end: 4, value: 67, label: "G4" },
  ]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [last, setLast] = useState("Select a note. Drag its body/edges, or use the arrow keys.");
  function edit(note: TimelineNote, kind: TimelineNoteEditKind) {
    setNotes(items => items.map(item => item.id === note.id ? note : item));
    setLast(`${kind}: ${JSON.stringify(note)}`);
  }
  return <main style={{ height: 620, padding: 24, color: "white", fontFamily: "system-ui" }}>
    <h1>Controlled MIDI note lanes</h1><p>{last}</p>
    <div style={{ height: 440 }}><TimelineSequence audioSrc="" duration={8} laneControls wheelNavigation title="Shared note editing example" subtitle="Local state only; no audio synthesis" lanes={[
      { id: "score", title: "Editable score", content: { type: "notes", items: notes, valueScale: "midi", editable: true, selectedId, onSelect: setSelectedId, onEdit: edit } },
      { id: "zero", title: "MIDI pitch zero", content: { type: "notes", valueScale: "midi", items: [{ start: 1, end: 2, value: 0 }] } },
    ]} /></div>
  </main>;
}
createRoot(document.getElementById("root")!).render(<Example />);
