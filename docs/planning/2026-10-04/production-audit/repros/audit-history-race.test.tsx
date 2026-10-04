import type { ReactElement, ReactNode } from "react";
import { afterEach, expect, it, vi } from "vitest";
import { HistoryPanel } from "@/app/dashboard/history-panel";
import { DeleteSession } from "@/app/dashboard/delete-session";
// Exercise event handlers and rerenders without a DOM dependency. Browser focus
// and layout remain separate release checks; these refs only record focus intent.
const hooks = vi.hoisted(() => ({
  slots: [] as unknown[],
  index: 0,
  effects: [] as (() => void)[],
  cleanups: [] as (() => void)[],
}));
vi.mock("react", async (original) => ({
  ...(await original<typeof import("react")>()),
  useState: (initial: unknown) => {
    const index = hooks.index++;
    if (!(index in hooks.slots))
      hooks.slots[index] = typeof initial === "function" ? initial() : initial;
    return [
      hooks.slots[index],
      (value: unknown) => {
        hooks.slots[index] =
          typeof value === "function" ? value(hooks.slots[index]) : value;
      },
    ];
  },
  useCallback: (callback: unknown, dependencies: unknown[]) => {
    const index = hooks.index++;
    const previous = hooks.slots[index] as { dependencies: unknown[]; callback: unknown } | undefined;
    if (!previous || dependencies.some((value, i) => value !== previous.dependencies[i])) {
      hooks.slots[index] = { dependencies, callback };
    }
    return (hooks.slots[index] as { callback: unknown }).callback;
  },
  useRef: (initial: unknown) => {
    const index = hooks.index++;
    return (hooks.slots[index] ??= { current: initial });
  },
  useEffect: (effect: () => void | (() => void), dependencies: unknown[]) => {
    const index = hooks.index++;
    const previous = hooks.slots[index] as unknown[] | undefined;
    if (!previous || dependencies.some((value, i) => value !== previous[i])) {
      hooks.slots[index] = dependencies;
      hooks.effects.push(() => {
        const cleanup = effect();
        if (cleanup) hooks.cleanups.push(cleanup);
      });
    }
  },
}));
type Props = {
  children?: ReactNode;
  onClick?: () => void;
  onChange?: (_event: { target: { value: string } }) => void;
  onSubmit?: (_event: { preventDefault: () => void }) => void;
  disabled?: boolean;
  "aria-disabled"?: boolean;
  value?: unknown;
  href?: string;
  ref?: { current: unknown };
};
type Element = ReactElement<Props>;
function nodes(node: ReactNode): Element[] {
  if (Array.isArray(node)) return node.flatMap(nodes);
  if (!node || typeof node !== "object" || !("props" in node)) return [];
  const element = node as Element;
  return [element, ...nodes(element.props.children)];
}
function words(node: ReactNode): string {
  if (Array.isArray(node)) return node.map(words).join(" ");
  if (node && typeof node === "object" && "props" in node)
    return words((node as Element).props.children);
  return typeof node === "string" || typeof node === "number"
    ? String(node)
    : "";
}
function mount(component: () => ReactElement) {
  hooks.slots = [];
  hooks.cleanups = [];
  let tree: ReactElement;
  const focus = vi.fn();
  function render() {
    hooks.index = 0;
    tree = component();
    for (const node of nodes(tree))
      if (node.props.ref) node.props.ref.current = { focus };
    hooks.effects.splice(0).forEach((effect) => effect());
  }
  render();
  return {
    render,
    focus,
    text: () => words(tree),
    all: (type: string) => nodes(tree).filter((node) => node.type === type),
    button: (label: string) =>
      nodes(tree).find(
        (node) => node.type === "button" && words(node) === label,
      )!,
    nodes: () => nodes(tree),
    async settle() {
      for (let i = 0; i < 40; i++) await Promise.resolve();
      render();
    },
  };
}

afterEach(() => {
  hooks.cleanups.splice(0).forEach((cleanup) => cleanup());
  vi.unstubAllGlobals();
});

it("audit: a delayed read must not restore a confirmed deleted row", async () => {
  const session = {
    session_id: "audit-session-a",
    started_at: "2026-10-04T00:00:00Z",
    audio_seconds: 12,
    retention_seconds: 2592000,
    has_transcript: true,
    has_audio: true,
  };
  const snapshot = {
    ok: true as const,
    sessions: [session],
    sync: "complete" as const,
    syncProgress: { status: "complete" as const, inserted: 0 },
    nextCursor: null,
  };
  let deliver!: (_response: Response) => void;
  const fetchRead = vi.fn(() => new Promise<Response>((resolve) => { deliver = resolve; }));
  vi.stubGlobal("fetch", fetchRead);
  const view = mount(() => HistoryPanel({ storageLive: true, initialHistory: snapshot }));
  const rowCount = () => view.nodes().filter((node) => node.type === DeleteSession).length;
  expect(rowCount()).toBe(1);
  const request = view.button("Check again").props.onClick!();
  expect(fetchRead).toHaveBeenCalledExactlyOnceWith("/api/sessions");
  const deleteControl = view.nodes().find((node) => node.type === DeleteSession)!;
  // Use the actual callback supplied by HistoryPanel. This boundary represents
  // the child having received 204, and avoids claiming a live DELETE occurred.
  (deleteControl.props as unknown as { onDeleted: (_outcome: "deleted") => void }).onDeleted("deleted");
  await view.settle();
  expect(rowCount()).toBe(0);
  expect(view.text()).toContain("Session deleted.");
  console.log("AUDIT after confirmed deletion: visible session rows =", rowCount());
  deliver(Response.json({
    sessions: [session], sync: "complete",
    sync_progress: { status: "complete", inserted: 0 }, next_cursor: null,
  }));
  await request;
  await view.settle();
  console.log("AUDIT after delayed earlier GET: visible session rows =", rowCount());
  expect(rowCount()).toBe(0);
});
