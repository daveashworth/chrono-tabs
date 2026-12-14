# Chrono Tabs

![Clicking tabs in Chrome: each clicked tab slides to the right end of the tab strip](docs/demo.gif)

A Chrome extension that keeps your tabs in the order you used them. Whenever you switch to a tab, it moves to the right end of the window, so your most recently used tabs sit on the right and the ones you haven't touched in a while drift to the left.

- Pinned tabs stay where they are.
- A tab in a tab group stays in its group: the whole group moves to the right end, with that tab last in it.
- Flicking through tabs quickly (for example with Ctrl+Tab) only moves the tab you stop on.
- If you are dragging a tab when it would move, Chrono Tabs waits until you let go and tries again.

It needs only Chrome's `tabGroups` permission, so Chrome shows no install warning. It can't see your tabs' addresses, titles or page content, and it sends nothing anywhere. See the [privacy policy](PRIVACY.md).

## Download

The easiest way: download **`chrono-tabs.zip`** from the [latest release](https://github.com/daveashworth/chrono-tabs/releases/latest) and unzip it. You get a `chrono-tabs` folder with just the extension in it.

Or clone the repository, which also includes the tests:

```sh
git clone https://github.com/daveashworth/chrono-tabs.git
```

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

Pull the latest version, or download the newest release zip and replace the folder's contents, then click the reload icon on the Chrono Tabs card on `chrome://extensions`.

## Run the tests

The tests load the extension into a real browser, open windows of tabs, and check the tab order after each switch: plain tabs, tab groups, pinned tabs, quick switching, and a move refused while a tab is being dragged.

You need [Node.js](https://nodejs.org) 18 or newer.

```sh
cd test
npm install
npm test
```

`npm install` also downloads Chrome for Testing (about 150 MB), because regular Chrome no longer lets automated tests load an unpacked extension. If npm skipped that download, run `npx puppeteer browsers install chrome` in `test/`. The run takes about 15 seconds in a hidden browser window and prints `PASS` or `FAIL` for each case; it exits with an error if any case fails.

## Release a new version

1. Bump `version` in `manifest.json` and commit it.
2. Tag the commit with the same version and push the tag:

   ```sh
   git tag v1.2
   git push origin v1.2
   ```

The Release workflow runs the tests, builds `chrono-tabs.zip`, and attaches it to the `v1.2` release, creating the release if it doesn't exist. It stops without publishing if a test fails or the tag doesn't match the manifest version.

The same workflow runs the tests on every push and pull request to `main`, without publishing anything.

To update the Chrome Web Store listing, upload the release's `chrono-tabs-webstore.zip` in the [Developer Dashboard](https://chrome.google.com/webstore/devconsole). The listing text, privacy answers and images are in [`store/`](store/).
