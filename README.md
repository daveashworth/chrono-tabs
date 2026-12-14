# Chrono Tabs

A Chrome extension that keeps your tabs in the order you used them. Whenever you switch to a tab, it moves to the right end of the window, so your most recently used tabs sit on the right and the ones you haven't touched in a while drift to the left.

- Pinned tabs stay where they are.
- A tab in a tab group stays in its group: the whole group moves to the right end, with that tab last in it.
- Flicking through tabs quickly (for example with Ctrl+Tab) only moves the tab you stop on.
- If you are dragging a tab when it would move, Chrono Tabs waits until you let go and tries again.

It only uses Chrome's `tabs` and `tabGroups` permissions. It reads no page content and sends nothing anywhere.

## Download

Clone the repository:

```sh
git clone https://github.com/daveashworth/chrono-tabs.git
```

Or download it without Git: on the GitHub page, click **Code → Download ZIP**, then unzip it.

Put the folder somewhere permanent first. Chrome loads the extension from that folder each time it starts, so moving or deleting it removes the extension.

## Install

No build step is needed.

1. Open `chrome://extensions` in Chrome.
2. Turn on **Developer mode** (top right).
3. Click **Load unpacked** and select the `chrono-tabs` folder, the one that contains `manifest.json`.
4. Chrono Tabs appears in the list. It works right away in every window.

The same steps work in other Chromium browsers such as Brave, Edge, and Arc.

## Use

Just switch tabs as usual. There is no button or settings page. To turn it off, toggle it off on `chrome://extensions`.

## Update

Pull the latest version (or download the ZIP again into the same folder), then click the reload icon on the Chrono Tabs card on `chrome://extensions`.
