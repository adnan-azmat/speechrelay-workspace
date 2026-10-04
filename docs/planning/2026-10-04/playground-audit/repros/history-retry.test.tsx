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

it("audit: successful older-session retry clears the failure", async () => {
  const session = { session_id: "first", started_at: "2026-10-04T00:00:00Z", audio_seconds: 12, retention_seconds: 2592000, has_transcript: true, has_audio: true };
  const snapshot = { ok: true as const, sessions: [session], sync: "complete" as const, syncProgress: { status: "complete" as const, inserted: 0 }, nextCursor: "cursor-a" };
  const fetchRead = vi.fn().mockResolvedValueOnce(new Response(null, {status:503})).mockResolvedValueOnce(Response.json({ sessions: [{...session,session_id:"older"}], sync:"complete", sync_progress:{status:"complete",inserted:0},next_cursor:null }));
  vi.stubGlobal("fetch", fetchRead);
  const view = mount(() => HistoryPanel({storageLive:true,initialHistory:snapshot}));
  view.button("Load older sessions").props.onClick!();
  await view.settle();
  expect(view.text()).toContain("Could not refresh session history.");
  view.button("Load older sessions").props.onClick!();
  await view.settle();
  expect(view.nodes().filter(node=>node.type===DeleteSession)).toHaveLength(2);
  console.log("AUDIT two rows loaded after retry; stale failure present:",view.text().includes("Could not refresh session history."));
  expect(view.text()).not.toContain("Could not refresh session history.");
});
