/* global chrome, console */
chrome.action.onClicked.addListener(async (tab) => {
  if (!tab.id || !/^https?:\/\//.test(tab.url ?? '')) return;
  try {
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ['overlay.js'],
    });
  } catch (error) {
    console.error('No se pudo mostrar la guía en esta pestaña:', error);
  }
});
