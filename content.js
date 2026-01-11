// Content script for showing confirmation dialog
let isDialogShowing = false;

// Listen for messages from background script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === 'RELEASE_DETECTED' && !isDialogShowing) {
    showConfirmationDialog(request.url, request.timestamp);
  }
});

// Show confirmation dialog to user
function showConfirmationDialog(url, timestamp) {
  isDialogShowing = true;
  
  // Create dialog container
  const dialogContainer = document.createElement('div');
  dialogContainer.id = 'auto-refresh-dialog';
  dialogContainer.innerHTML = `
    <div class="auto-refresh-dialog-overlay">
      <div class="auto-refresh-dialog-box">
        <div class="auto-refresh-dialog-header">
          <h3>🔄 Website Release Detected</h3>
        </div>
        <div class="auto-refresh-dialog-content">
          <p><strong>Changes detected on:</strong></p>
          <p class="url-text">${url}</p>
          <p class="timestamp-text">Detected at: ${new Date(timestamp).toLocaleString()}</p>
          <p>Would you like to hard refresh the page to see the latest changes?</p>
        </div>
        <div class="auto-refresh-dialog-buttons">
          <button id="auto-refresh-yes" class="auto-refresh-btn auto-refresh-btn-yes">
            Yes, Refresh Now
          </button>
          <button id="auto-refresh-no" class="auto-refresh-btn auto-refresh-btn-no">
            No, Keep Current
          </button>
          <button id="auto-refresh-remind" class="auto-refresh-btn auto-refresh-btn-remind">
            Remind Me Later
          </button>
        </div>
      </div>
    </div>
  `;
  
  // Add styles
  const style = document.createElement('style');
  style.textContent = `
    .auto-refresh-dialog-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background-color: rgba(0, 0, 0, 0.5);
      z-index: 999999;
      display: flex;
      justify-content: center;
      align-items: center;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }
    
    .auto-refresh-dialog-box {
      background: white;
      border-radius: 12px;
      padding: 24px;
      max-width: 450px;
      width: 90%;
      box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
      animation: slideIn 0.3s ease-out;
    }
    
    @keyframes slideIn {
      from {
        opacity: 0;
        transform: translateY(-20px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }
    
    .auto-refresh-dialog-header h3 {
      margin: 0 0 16px 0;
      color: #2563eb;
      font-size: 18px;
      font-weight: 600;
    }
    
    .auto-refresh-dialog-content {
      margin-bottom: 24px;
    }
    
    .auto-refresh-dialog-content p {
      margin: 8px 0;
      color: #374151;
      font-size: 14px;
      line-height: 1.5;
    }
    
    .url-text {
      background-color: #f3f4f6;
      padding: 8px 12px;
      border-radius: 6px;
      font-family: 'Courier New', monospace;
      font-size: 12px;
      word-break: break-all;
      color: #1f2937;
    }
    
    .timestamp-text {
      font-size: 12px;
      color: #6b7280;
    }
    
    .auto-refresh-dialog-buttons {
      display: flex;
      gap: 12px;
      flex-wrap: wrap;
    }
    
    .auto-refresh-btn {
      flex: 1;
      min-width: 120px;
      padding: 10px 16px;
      border: none;
      border-radius: 8px;
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s ease;
    }
    
    .auto-refresh-btn-yes {
      background-color: #2563eb;
      color: white;
    }
    
    .auto-refresh-btn-yes:hover {
      background-color: #1d4ed8;
      transform: translateY(-1px);
    }
    
    .auto-refresh-btn-no {
      background-color: #f3f4f6;
      color: #374151;
    }
    
    .auto-refresh-btn-no:hover {
      background-color: #e5e7eb;
    }
    
    .auto-refresh-btn-remind {
      background-color: #fef3c7;
      color: #92400e;
    }
    
    .auto-refresh-btn-remind:hover {
      background-color: #fde68a;
    }
    
    .auto-refresh-btn:active {
      transform: translateY(0);
    }
  `;
  
  // Add to page
  document.head.appendChild(style);
  document.body.appendChild(dialogContainer);
  
  // Add event listeners
  document.getElementById('auto-refresh-yes').addEventListener('click', () => {
    handleUserResponse('yes', url);
  });
  
  document.getElementById('auto-refresh-no').addEventListener('click', () => {
    handleUserResponse('no', url);
  });
  
  document.getElementById('auto-refresh-remind').addEventListener('click', () => {
    handleUserResponse('remind', url);
  });
  
  // Close dialog when clicking overlay
  dialogContainer.querySelector('.auto-refresh-dialog-overlay').addEventListener('click', (e) => {
    if (e.target === dialogContainer.querySelector('.auto-refresh-dialog-overlay')) {
      handleUserResponse('no', url);
    }
  });
  
  // Auto-close after 30 seconds
  setTimeout(() => {
    if (isDialogShowing) {
      handleUserResponse('remind', url);
    }
  }, 30000);
}

// Handle user response
function handleUserResponse(response, url) {
  const dialog = document.getElementById('auto-refresh-dialog');
  const style = document.querySelector('style[data-auto-refresh="true"]');
  
  if (dialog) {
    dialog.remove();
  }
  
  if (style) {
    style.remove();
  }
  
  isDialogShowing = false;
  
  // Send response to background script
  if (response === 'yes') {
    chrome.runtime.sendMessage({
      type: 'HARD_REFRESH_CONFIRMED',
      url: url
    });
  } else if (response === 'remind') {
    // Show notification to remind user
    chrome.runtime.sendMessage({
      type: 'SHOW_REMINDER',
      url: url
    });
  }
}

// Initialize on page load
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    // Page is ready
  });
} else {
  // Page is already loaded
}
