class PopupController {
  constructor() {
    this.startBtn = document.getElementById('startBtn');
    this.stopBtn = document.getElementById('stopBtn');
    this.statusEl = document.getElementById('status');
    this.followCountEl = document.getElementById('followCount');
    this.availableCountEl = document.getElementById('availableCount');
    this.progressFillEl = document.getElementById('progressFill');
    this.pageInfoEl = document.getElementById('pageInfo');
    
    this.init();
  }
  
  async init() {
    // Bind event listeners
    this.startBtn.addEventListener('click', () => this.startFollowing());
    this.stopBtn.addEventListener('click', () => this.stopFollowing());
    
    // Check if we're on GitHub
    await this.checkCurrentPage();
    
    // Load current state
    await this.loadState();
    
    // Listen for updates from content script
    chrome.runtime.onMessage.addListener((message) => {
      if (message.type === 'statusUpdate') {
        this.updateUI(message.data);
      }
    });
  }
  
  async checkCurrentPage() {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (tab.url && tab.url.includes('github.com')) {
        this.pageInfoEl.textContent = 'GitHub ✓';
        this.startBtn.disabled = false;
        
        // Debug: Send debug message to content script
        chrome.tabs.sendMessage(tab.id, { type: 'debugPage' }).catch(() => {
          console.log('Could not send debug message - content script may not be ready');
        });
        
      } else {
        this.pageInfoEl.textContent = 'Not GitHub';
        this.startBtn.disabled = true;
        this.statusEl.textContent = 'Navigate to GitHub';
      }
    } catch (error) {
      console.error('Error checking page:', error);
      this.pageInfoEl.textContent = 'Unknown';
      this.startBtn.disabled = true;
    }
  }
  
  async loadState() {
    try {
      const result = await chrome.storage.local.get(['isRunning', 'followCount', 'availableCount']);
      
      if (result.isRunning) {
        this.setRunningState(true);
        this.statusEl.textContent = 'Running...';
      }
      
      if (result.followCount !== undefined) {
        this.updateFollowCount(result.followCount);
      }
      
      if (result.availableCount !== undefined) {
        this.availableCountEl.textContent = result.availableCount;
      }
      
      // Request current status from content script
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (tab.id) {
        chrome.tabs.sendMessage(tab.id, { type: 'getStatus' }).catch(() => {
          // Content script might not be ready, that's ok
        });
      }
    } catch (error) {
      console.error('Error loading state:', error);
    }
  }
  
  async startFollowing() {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      
      if (!tab.url || !tab.url.includes('github.com')) {
        this.statusEl.textContent = 'Please go to GitHub first';
        return;
      }
      
      this.statusEl.textContent = 'Starting...';
      
      // Send message to content script
      const response = await chrome.tabs.sendMessage(tab.id, { type: 'startFollowing' });
      
      if (response && response.success) {
        this.setRunningState(true);
        this.statusEl.textContent = 'Running...';
        await chrome.storage.local.set({ isRunning: true });
      } else {
        this.statusEl.textContent = response?.message || 'No follow buttons found';
        this.setRunningState(false);
      }
    } catch (error) {
      console.error('Error:', error);
      this.statusEl.textContent = 'Error - refresh page and try again';
      this.setRunningState(false);
    }
  }
  
  async stopFollowing() {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      
      if (tab.id) {
        chrome.tabs.sendMessage(tab.id, { type: 'stopFollowing' }).catch(() => {
          // Content script might not be available
        });
      }
      
      this.setRunningState(false);
      this.statusEl.textContent = 'Stopped';
      await chrome.storage.local.set({ isRunning: false });
    } catch (error) {
      console.error('Error stopping:', error);
    }
  }
  
  setRunningState(isRunning) {
    this.startBtn.disabled = isRunning;
    this.stopBtn.disabled = !isRunning;
  }
  
  updateUI(data) {
    if (data.status) {
      this.statusEl.textContent = data.status;
    }
    
    if (data.followCount !== undefined) {
      this.updateFollowCount(data.followCount);
    }
    
    if (data.availableCount !== undefined) {
      this.availableCountEl.textContent = data.availableCount;
    }
    
    if (data.isRunning !== undefined) {
      this.setRunningState(data.isRunning);
    }
  }
  
  updateFollowCount(count) {
    this.followCountEl.textContent = `${count} / 20`;
    const progress = (count / 20) * 100;
    this.progressFillEl.style.width = `${Math.min(progress, 100)}%`;
  }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  new PopupController();
});