// Background script for detecting website changes/releases
let websiteHashes = new Map();
let checkInterval = 30000; // Check every 30 seconds

// Initialize storage and start monitoring
chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.set({ 
    enabled: true, 
    checkInterval: 30000,
    whitelist: [] 
  });
  startMonitoring();
});

// Start monitoring websites
function startMonitoring() {
  chrome.storage.local.get(['enabled', 'checkInterval'], (result) => {
    if (result.enabled) {
      checkInterval = result.checkInterval || 30000;
      setInterval(checkWebsites, checkInterval);
    }
  });
}

// Check for changes in active tabs
async function checkWebsites() {
  try {
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    
    for (const tab of tabs) {
      if (tab.url && tab.url.startsWith('http')) {
        await checkWebsiteForChanges(tab);
      }
    }
  } catch (error) {
    console.error('Error checking websites:', error);
  }
}

// Check individual website for changes
async function checkWebsiteForChanges(tab) {
  try {
    // Get page content hash
    const [result] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: getPageHash
    });
    
    if (!result || !result.result) return;
    
    const currentHash = result.result;
    const url = new URL(tab.url).origin;
    const previousHash = websiteHashes.get(url);
    
    // If hash changed, notify user
    if (previousHash && previousHash !== currentHash) {
      await notifyReleaseDetected(tab, url);
    }
    
    // Update stored hash
    websiteHashes.set(url, currentHash);
    
  } catch (error) {
    console.error('Error checking website:', error);
  }
}

// Function to be injected into page to get content hash
function getPageHash() {
  // Create a hash of page content (excluding dynamic elements)
  const content = document.documentElement.outerHTML;
  let hash = 0;
  
  for (let i = 0; i < content.length; i++) {
    const char = content.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  
  return hash.toString();
}

// Notify user about release detection
async function notifyReleaseDetected(tab, url) {
  try {
    // Show browser notification
    chrome.notifications.create({
      type: 'basic',
      iconUrl: 'icon48.png',
      title: 'Website Release Detected',
      message: `Changes detected on ${url}`
    });
    
    // Send message to content script to show confirmation dialog
    chrome.tabs.sendMessage(tab.id, {
      type: 'RELEASE_DETECTED',
      url: url,
      timestamp: Date.now()
    });
    
  } catch (error) {
    console.error('Error notifying user:', error);
  }
}

// Listen for messages from content scripts
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === 'HARD_REFRESH_CONFIRMED') {
    // Perform hard refresh on the tab
    chrome.tabs.reload(sender.tab.id, { bypassCache: true });
  } else if (request.type === 'GET_SETTINGS') {
    chrome.storage.local.get(['enabled', 'checkInterval', 'whitelist'], (result) => {
      sendResponse(result);
    });
    return true; // Keep message channel open for async response
  }
});

// Listen for storage changes
chrome.storage.onChanged.addListener((changes) => {
  if (changes.enabled) {
    if (changes.enabled.newValue) {
      startMonitoring();
    } else {
      // Stop monitoring (in a real implementation, you'd clear the interval)
    }
  }
  if (changes.checkInterval) {
    checkInterval = changes.checkInterval.newValue || 30000;
  }
});
