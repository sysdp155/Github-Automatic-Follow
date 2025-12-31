// Background script for GitHub Auto Follower
// Handles extension lifecycle and communication between components

class BackgroundService {
  constructor() {
    this.init();
  }
  
  init() {
    // Handle extension installation
    chrome.runtime.onInstalled.addListener((details) => {
      if (details.reason === 'install') {
        this.onInstall();
      } else if (details.reason === 'update') {
        this.onUpdate(details.previousVersion);
      }
    });
    
    // Handle messages from content scripts and popup
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
      this.handleMessage(message, sender, sendResponse);
      return true; // Keep message channel open for async responses
    });
    
    // Handle tab updates to reset state when navigating away from GitHub
    chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
      if (changeInfo.status === 'complete' && tab.url) {
        this.handleTabUpdate(tabId, tab.url);
      }
    });
  }
  
  onInstall() {
    console.log('GitHub Auto Follower installed');
    
    // Initialize storage with default values
    chrome.storage.local.set({
      followCount: 0,
      isRunning: false,
      availableCount: 0
    });
    
    // Open welcome page or show notification
    chrome.action.setBadgeText({ text: 'NEW' });
    chrome.action.setBadgeBackgroundColor({ color: '#2da44e' });
    
    // Clear badge after 5 seconds
    setTimeout(() => {
      chrome.action.setBadgeText({ text: '' });
    }, 5000);
  }
  
  onUpdate(previousVersion) {
    console.log(`GitHub Auto Follower updated from ${previousVersion}`);
    
    // Reset running state on update to prevent issues
    chrome.storage.local.set({
      isRunning: false
    });
  }
  
  async handleMessage(message, sender, sendResponse) {
    try {
      switch (message.type) {
        case 'statusUpdate':
          await this.handleStatusUpdate(message.data);
          sendResponse({ success: true });
          break;
          
        case 'resetState':
          await this.resetState();
          sendResponse({ success: true });
          break;
          
        default:
          sendResponse({ success: false, error: 'Unknown message type' });
      }
    } catch (error) {
      console.error('Error handling message:', error);
      sendResponse({ success: false, error: error.message });
    }
  }
  
  async handleStatusUpdate(data) {
    // Update badge based on status
    if (data.isRunning) {
      chrome.action.setBadgeText({ text: '▶' });
      chrome.action.setBadgeBackgroundColor({ color: '#2da44e' });
    } else {
      chrome.action.setBadgeText({ text: '' });
    }
    
    // Update storage
    const updates = {};
    if (data.followCount !== undefined) updates.followCount = data.followCount;
    if (data.isRunning !== undefined) updates.isRunning = data.isRunning;
    if (data.availableCount !== undefined) updates.availableCount = data.availableCount;
    
    if (Object.keys(updates).length > 0) {
      await chrome.storage.local.set(updates);
    }
  }
  
  async handleTabUpdate(tabId, url) {
    // If user navigates away from GitHub, stop the process
    if (!url.includes('github.com')) {
      const result = await chrome.storage.local.get(['isRunning']);
      if (result.isRunning) {
        await chrome.storage.local.set({ isRunning: false });
        chrome.action.setBadgeText({ text: '' });
        
        // Try to notify content script to stop
        try {
          await chrome.tabs.sendMessage(tabId, { type: 'stopFollowing' });
        } catch (error) {
          // Content script might not be available, that's ok
        }
      }
    }
  }
  
  async resetState() {
    await chrome.storage.local.set({
      followCount: 0,
      isRunning: false,
      availableCount: 0
    });
    
    chrome.action.setBadgeText({ text: '' });
  }
}

// Initialize background service
new BackgroundService();