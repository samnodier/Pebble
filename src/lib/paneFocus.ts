/**
 * Vim-mode pane focus: Ctrl+h / Ctrl+l move keyboard focus between the folder
 * sidebar, the message list and the open message, like window moves in Vim.
 * Panes are found in the DOM, so a pane that isn't rendered is skipped.
 */
const PANES: ReadonlyArray<{ root: string; targets: string[] }> = [
  { root: ".app-sidebar", targets: [".sidebar-btn[aria-current='page']", ".sidebar-btn:not(:disabled)"] },
  { root: "#inbox-list-pane", targets: ["[data-row-id][tabindex='0']", "[data-row-id]"] },
  // The reader's scroll area takes focus itself, so arrows / Space scroll the mail.
  { root: ".reader-body, .thread-reader__messages", targets: [] },
];

/** Move focus one pane left (-1) or right (1). Returns whether focus moved. */
export function focusAdjacentPane(dir: 1 | -1): boolean {
  const active = document.activeElement;
  const roots = PANES.map((pane) => document.querySelector<HTMLElement>(pane.root));
  let current = roots.findIndex((root) => !!root && root.contains(active));
  // Focus is outside every pane (e.g. on <body>): treat it as the message list.
  if (current < 0) current = 1;
  for (let i = current + dir; i >= 0 && i < PANES.length; i += dir) {
    const root = roots[i];
    if (!root) continue;
    const target = PANES[i].targets.map((s) => root.querySelector<HTMLElement>(s)).find(Boolean) ?? root;
    target.focus();
    if (document.activeElement === target) return true;
  }
  return false;
}

/** j / k (or ↓ / ↑) inside the sidebar: focus the next / previous folder. */
export function moveInSidebar(target: EventTarget | null, dir: 1 | -1): boolean {
  if (!(target instanceof Element)) return false;
  const sidebar = target.closest(".app-sidebar");
  if (!sidebar) return false;
  const items = Array.from(sidebar.querySelectorAll<HTMLElement>(".sidebar-btn:not(:disabled)"));
  if (!items.length) return false;
  const from = items.indexOf(target.closest<HTMLElement>(".sidebar-btn") as HTMLElement);
  items[from < 0 ? 0 : Math.max(0, Math.min(items.length - 1, from + dir))].focus();
  return true;
}
