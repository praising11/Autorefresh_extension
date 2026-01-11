// Popup script for managing extension settings
let currentSettings = {
    enabled: true,
    checkInterval: 30,
    whitelist: []
};

// Initialize popup
document.addEventListener('DOMContentLoaded', () => {
    loadSettings();
    setupEventListeners();
    updateStats();
});

// Load settings from storage
function loadSettings() {
    chrome.storage.local.get(['enabled', 'checkInterval', 'whitelist', 'stats'], (result) => {
        currentSettings = {
            enabled: result.enabled !== undefined ? result.enabled : true,
            checkInterval: result.checkInterval !== undefined ? result.checkInterval : 30,
            whitelist: result.whitelist || []
        };
        
        // Update UI
        document.getElementById('enableToggle').checked = currentSettings.enabled;
        document.getElementById('checkInterval').value = currentSettings.checkInterval;
        updateWhitelistDisplay();
    });
}

// Setup event listeners
function setupEventListeners() {
    // Toggle enable/disable
    document.getElementById('enableToggle').addEventListener('change', (e) => {
        currentSettings.enabled = e.target.checked;
    });
    
    // Check interval change
    document.getElementById('checkInterval').addEventListener('input', (e) => {
        const value = parseInt(e.target.value);
        if (value >= 5 && value <= 300) {
            currentSettings.checkInterval = value;
        }
    });
    
    // Add to whitelist
    document.getElementById('addWhitelist').addEventListener('click', addToWhitelist);
    document.getElementById('whitelistInput').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addToWhitelist();
        }
    });
    
    // Save settings
    document.getElementById('saveSettings').addEventListener('click', saveSettings);
    
    // Reset settings
    document.getElementById('resetSettings').addEventListener('click', resetSettings);
}

// Add website to whitelist
function addToWhitelist() {
    const input = document.getElementById('whitelistInput');
    const website = input.value.trim();
    
    if (!website) {
        showNotification('Please enter a website URL', 'error');
        return;
    }
    
    // Clean up the URL
    let cleanWebsite = website;
    if (!website.startsWith('http')) {
        cleanWebsite = 'https://' + website;
    }
    
    try {
        const url = new URL(cleanWebsite);
        const domain = url.hostname;
        
        if (currentSettings.whitelist.includes(domain)) {
            showNotification('Website already in whitelist', 'error');
            return;
        }
        
        currentSettings.whitelist.push(domain);
        input.value = '';
        updateWhitelistDisplay();
        showNotification('Website added to whitelist', 'success');
        
    } catch (error) {
        showNotification('Invalid website URL', 'error');
    }
}

// Remove website from whitelist
function removeFromWhitelist(index) {
    currentSettings.whitelist.splice(index, 1);
    updateWhitelistDisplay();
    showNotification('Website removed from whitelist', 'success');
}

// Update whitelist display
function updateWhitelistDisplay() {
    const listContainer = document.getElementById('whitelistList');
    
    if (currentSettings.whitelist.length === 0) {
        listContainer.innerHTML = '<div style="text-align: center; color: #9ca3af; padding: 20px; font-size: 13px;">No websites whitelisted</div>';
        return;
    }
    
    listContainer.innerHTML = currentSettings.whitelist.map((website, index) => `
        <div class="whitelist-item">
            <span class="whitelist-item-text">${website}</span>
            <button class="whitelist-item-remove" onclick="removeFromWhitelist(${index})">×</button>
        </div>
    `).join('');
}

// Save settings to storage
function saveSettings() {
    chrome.storage.local.set({
        enabled: currentSettings.enabled,
        checkInterval: currentSettings.checkInterval,
        whitelist: currentSettings.whitelist
    }, () => {
        showNotification('Settings saved successfully', 'success');
        
        // Notify background script of changes
        chrome.runtime.sendMessage({
            type: 'SETTINGS_UPDATED',
            settings: currentSettings
        });
    });
}

// Reset settings to defaults
function resetSettings() {
    if (confirm('Are you sure you want to reset all settings to defaults?')) {
        currentSettings = {
            enabled: true,
            checkInterval: 30,
            whitelist: []
        };
        
        chrome.storage.local.set({
            enabled: true,
            checkInterval: 30,
            whitelist: [],
            stats: { monitoredCount: 0, changesCount: 0 }
        }, () => {
            loadSettings();
            updateStats();
            showNotification('Settings reset to defaults', 'success');
        });
    }
}

// Update statistics display
function updateStats() {
    chrome.storage.local.get(['stats'], (result) => {
        const stats = result.stats || { monitoredCount: 0, changesCount: 0 };
        document.getElementById('monitoredCount').textContent = stats.monitoredCount;
        document.getElementById('changesCount').textContent = stats.changesCount;
    });
}

// Show notification
function showNotification(message, type = 'success') {
    const notification = document.getElementById('notification');
    notification.textContent = message;
    notification.className = `notification ${type} show`;
    
    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}

// Make removeFromWhitelist available globally
window.removeFromWhitelist = removeFromWhitelist;
