// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NoteLane, type NoteLaneProps } from "../src/NoteLane";

const notes = [{ id: "n1", start: 1, end: 2, value: 60, label: "C4" }];
let container: HTMLDivElement, root: Root;
beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  container = document.createElement("div"); document.body.append(container); root = createRoot(container);
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({ x: 0, y: 0, width: 1000, height: 200, top: 0, left: 0, right: 1000, bottom: 200, toJSON() {} });
  HTMLElement.prototype.setPointerCapture = vi.fn();
  HTMLElement.prototype.hasPointerCapture = () => false;
  HTMLElement.prototype.releasePointerCapture = vi.fn();
});
afterEach(() => { act(() => root.unmount()); container.remove(); vi.restoreAllMocks(); });
function render(props: Partial<NoteLaneProps> = {}) {
  act(() => root.render(<NoteLane items={notes} duration={10} valueScale="midi" {...props} />));
}
function pointer(element: Element, type: string, x: number, y = 100) {
  const event = new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0 });
  Object.defineProperty(event, "pointerId", { value: 1 });
  act(() => element.dispatchEvent(event));
}
function keyboard(element: Element, key: string, shiftKey = false) {
  act(() => element.dispatchEvent(new KeyboardEvent("keydown", { key, shiftKey, bubbles: true, cancelable: true })));
}
describe("note lane interaction", () => {
  it("keeps old frequency notes read-only, and includes MIDI zero only in explicit MIDI mode", () => {
    const values = [{ start: 0, end: 1, value: 0 }, { start: 1, end: 2, value: 440 }];
    render({ items: values, valueScale: "frequency" });
    expect(container.querySelectorAll(".rts-note")).toHaveLength(1);
    expect(container.querySelector(".rts-note")?.getAttribute("title")).toContain("440.0 Hz");
    expect(container.querySelector("button")).toBeNull();
    render({ items: values, valueScale: "midi" });
    expect(container.querySelectorAll(".rts-note")).toHaveLength(1);
    expect(container.querySelector(".rts-note")?.getAttribute("title")).toContain("MIDI 0");
  });
  it("commits a zoom-width-relative drag once, preserving the original until commit", () => {
    const onEdit = vi.fn(), onSelect = vi.fn(); render({ editable: true, onEdit, onSelect });
    const button = container.querySelector(".rts-note-body")!;
    pointer(button, "pointerdown", 100); pointer(button, "pointermove", 200, 86);
    expect(onEdit).not.toHaveBeenCalled(); expect(notes[0].start).toBe(1);
    pointer(button, "pointerup", 200, 86);
    expect(onSelect).toHaveBeenCalledWith("n1");
    expect(onEdit).toHaveBeenCalledExactlyOnceWith({ ...notes[0], start: 2, end: 3, value: 61 }, "move");
  });
  it("cancels pointer capture loss and refreshed revisions without committing stale items", () => {
    const onEdit = vi.fn(); render({ editable: true, onEdit });
    let button = container.querySelector(".rts-note-body")!;
    pointer(button, "pointerdown", 100); pointer(button, "pointermove", 200);
    pointer(button, "pointercancel", 200); pointer(button, "pointerup", 200);
    expect(onEdit).not.toHaveBeenCalled();
    pointer(button, "pointerdown", 100); pointer(button, "pointermove", 200);
    render({ items: notes.map(item => ({ ...item })), editable: true, onEdit });
    button = container.querySelector(".rts-note-body")!; pointer(button, "pointerup", 200);
    expect(onEdit).not.toHaveBeenCalled();
  });
  it("supports accessible keyboard pitch and separate edge resize callbacks", () => {
    const onEdit = vi.fn(); render({ editable: true, onEdit, selectedId: "n1" });
    const body = container.querySelector(".rts-note-body")!;
    expect(body.getAttribute("aria-pressed")).toBe("true");
    keyboard(body, "ArrowUp");
    expect(onEdit).toHaveBeenLastCalledWith({ ...notes[0], value: 61 }, "pitch");
    keyboard(container.querySelector(".rts-note-end")!, "ArrowRight", true);
    expect(onEdit).toHaveBeenLastCalledWith({ ...notes[0], end: 2.001 }, "end");
    keyboard(container.querySelector(".rts-note-start")!, "ArrowLeft");
    expect(onEdit).toHaveBeenLastCalledWith({ ...notes[0], start: 0.99 }, "start");
  });
  it("requires opt-in editing and unique identities", () => {
    const onEdit = vi.fn(), onSelect = vi.fn(); render({ onEdit, onSelect });
    keyboard(container.querySelector("button")!, "ArrowUp");
    expect(onEdit).not.toHaveBeenCalled();
    expect(container.querySelector(".rts-note-edge")).toBeNull();
    render({ items: [...notes, ...notes], editable: true, onEdit, onSelect });
    expect(container.querySelector("button")).toBeNull();
  });
});
