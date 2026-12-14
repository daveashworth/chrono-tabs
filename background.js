// Chrono Tabs: moves the tab you settle on to the right end of its window,
// so tabs read from least to most recently used.

const SETTLE_MS = 250; // wait for the user to stop switching tabs
const RETRY_MS = 300; // wait before retrying while a tab is being dragged
const MAX_ATTEMPTS = 10;
const NO_GROUP = -1; // chrome.tabGroups.TAB_GROUP_ID_NONE

// One pending move per window, so quick switching only moves the final tab.
const pending = new Map();

chrome.tabs.onActivated.addListener(({ tabId, windowId }) => {
  schedule(tabId, windowId, SETTLE_MS, 1);
});

chrome.windows.onRemoved.addListener((windowId) => {
  clearTimeout(pending.get(windowId));
  pending.delete(windowId);
});

function schedule(tabId, windowId, delay, attempt) {
  clearTimeout(pending.get(windowId));
  pending.set(windowId, setTimeout(() => {
    pending.delete(windowId);
    moveToEnd(tabId, windowId, attempt);
  }, delay));
}

async function moveToEnd(tabId, windowId, attempt) {
  try {
    const tab = await chrome.tabs.get(tabId);
    // Pinned tabs keep their order; a tab that lost focus or changed windows is stale.
    if (tab.pinned || !tab.active || tab.windowId !== windowId) return;

    if (tab.groupId === NO_GROUP) {
      if (!(await hasTabAfter(windowId, tab.index))) return;
      await chrome.tabs.move(tabId, { index: -1 });
      return;
    }

    // Grouped tab: move it to the end of its group, then the group to the end
    // of the window, so it stays in its group.
    const group = await chrome.tabs.query({ windowId, groupId: tab.groupId });
    const lastInGroup = Math.max(...group.map((t) => t.index));
    if (tab.index !== lastInGroup) {
      await chrome.tabs.move(tabId, { index: lastInGroup });
    }
    if (await hasTabAfter(windowId, lastInGroup)) {
      await chrome.tabGroups.move(tab.groupId, { index: -1 });
    }
  } catch (error) {
    // Chrome refuses edits while the user drags a tab; try again shortly unless
    // a newer activation in this window has replaced this one.
    const dragging = /dragging/i.test(error?.message ?? "");
    if (dragging && attempt < MAX_ATTEMPTS && !pending.has(windowId)) {
      schedule(tabId, windowId, RETRY_MS, attempt + 1);
    }
    // Other errors mean the tab or window closed; nothing to do.
  }
}

// Asks for at most one tab instead of every tab in the window.
async function hasTabAfter(windowId, index) {
  const next = await chrome.tabs.query({ windowId, index: index + 1 });
  return next.length > 0;
}
