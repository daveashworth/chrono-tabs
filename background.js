chrome.tabs.onActivated.addListener(async (activeInfo) => {
  // Small delay to avoid conflicts with user dragging or Chrome's internal tab operations
  setTimeout(async () => {
    try {
      const tabs = await chrome.tabs.query({ windowId: activeInfo.windowId });
      const rightmostIndex = tabs.length - 1;
      
      const activeTab = tabs.find(tab => tab.id === activeInfo.tabId);
      if (activeTab && activeTab.index !== rightmostIndex) {
        await chrome.tabs.move(activeInfo.tabId, { index: -1 });
      }
    } catch (error) {
      // Silently ignore if tab can't be moved (user dragging, tab closed, etc.)
    }
  }, 250);
});
