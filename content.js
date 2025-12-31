// GitHub Auto Follower - Simple and Working Version
console.log('GitHub Auto Follower loaded');

let isRunning = false;
let followCount = 0;
let processedButtons = new Set();

// Listen for messages from popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log('Message received:', message.type);
  
  if (message.type === 'startFollowing') {
    startAutoFollow().then(sendResponse);
    return true;
  }
  
  if (message.type === 'stopFollowing') {
    stopAutoFollow();
    sendResponse({ success: true });
  }
  
  if (message.type === 'getStatus') {
    sendResponse({ 
      success: true, 
      followCount: followCount,
      isRunning: isRunning 
    });
  }
  
  if (message.type === 'debugPage') {
    debugPage();
    sendResponse({ success: true });
  }
});

function debugPage() {
  console.log('=== DEBUG PAGE ===');
  console.log('URL:', window.location.href);
  console.log('Title:', document.title);
  
  // Find ALL elements with "follow" text
  const allElements = document.querySelectorAll('*');
  const followElements = [];
  
  allElements.forEach(el => {
    const text = el.textContent?.trim().toLowerCase() || '';
    if (text.includes('follow') && el.children.length === 0) { // Only leaf elements
      followElements.push({
        tagName: el.tagName,
        text: el.textContent?.trim(),
        className: el.className,
        parent: el.parentElement?.tagName
      });
    }
  });
  
  console.log('All elements containing "follow":', followElements);
}

async function startAutoFollow() {
  console.log('Starting auto follow...');
  
  if (isRunning) {
    return { success: false, message: 'Already running' };
  }
  
  // Find follow buttons
  const buttons = findFollowButtons();
  console.log(`Found ${buttons.length} follow buttons`);
  
  if (buttons.length === 0) {
    return { success: false, message: 'No follow buttons found' };
  }
  
  isRunning = true;
  
  // Start clicking buttons
  clickButtons(buttons);
  
  return { success: true, message: `Starting with ${buttons.length} buttons` };
}

function stopAutoFollow() {
  console.log('Stopping auto follow');
  isRunning = false;
}

function findFollowButtons() {
  const buttons = [];
  
  // Find all clickable elements that might be follow buttons
  const allElements = document.querySelectorAll('button, input[type="submit"], input[type="button"], a');
  
  console.log(`Scanning ${allElements.length} elements...`);
  
  allElements.forEach((element, index) => {
    const text = element.textContent?.trim() || '';
    const value = element.value?.trim() || '';
    const ariaLabel = element.getAttribute('aria-label') || '';
    
    // Log all elements that contain "follow" for debugging
    if (text.toLowerCase().includes('follow') || value.toLowerCase().includes('follow') || ariaLabel.toLowerCase().includes('follow')) {
      console.log(`Element ${index} with "follow":`, {
        tagName: element.tagName,
        text: text,
        value: value,
        ariaLabel: ariaLabel,
        className: element.className,
        disabled: element.disabled,
        visible: isVisible(element)
      });
    }
    
    // Check if it's a follow button (case insensitive)
    const isFollowButton = (
      text.toLowerCase() === 'follow' || 
      value.toLowerCase() === 'follow' ||
      ariaLabel.toLowerCase().includes('follow')
    ) && !text.toLowerCase().includes('unfollow') && 
        !text.toLowerCase().includes('following') &&
        !ariaLabel.toLowerCase().includes('unfollow');
    
    if (isFollowButton && !element.disabled && isVisible(element)) {
      console.log(`Found valid follow button ${index}:`, {
        text: text,
        value: value,
        ariaLabel: ariaLabel,
        tagName: element.tagName
      });
      buttons.push(element);
    }
  });
  
  console.log(`Total follow buttons found: ${buttons.length}`);
  return buttons;
}

function isVisible(element) {
  return element.offsetParent !== null && 
         element.offsetWidth > 0 && 
         element.offsetHeight > 0;
}

async function clickButtons(buttons) {
  for (let i = 0; i < buttons.length && isRunning && followCount < 20; i++) {
    const button = buttons[i];
    
    if (!isVisible(button) || button.disabled) {
      console.log('Button no longer clickable, skipping');
      continue;
    }
    
    try {
      console.log(`Clicking button ${i + 1}/${buttons.length}`);
      
      // Scroll to button
      button.scrollIntoView({ behavior: 'smooth', block: 'center' });
      await sleep(250);
      
      // Highlight button
      button.style.border = '3px solid red';
      button.style.backgroundColor = 'yellow';
      await sleep(250);
      
      // Click the button
      button.click();
      
      // Remove highlight
      button.style.border = '';
      button.style.backgroundColor = '';
      
      followCount++;
      console.log(`Followed user ${followCount}/20`);
      
      // Update popup
      updatePopup();
      
      // Wait 2 seconds before next click
      await sleep(500);
      
    } catch (error) {
      console.error('Error clicking button:', error);
    }
  }
  
  // Finished
  isRunning = false;
  console.log(`Auto-follow completed. Followed ${followCount} users.`);
  updatePopup();
}

function updatePopup() {
  chrome.runtime.sendMessage({
    type: 'statusUpdate',
    data: {
      followCount: followCount,
      isRunning: isRunning,
      status: isRunning ? `Following... (${followCount}/20)` : 'Completed'
    }
  }).catch(() => {
    // Popup might be closed
  });
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

console.log('Content script ready');