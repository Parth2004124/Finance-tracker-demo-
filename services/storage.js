const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbyFd7ErQ4IJBJDjcDezLOYPNjHzvnnM9YWjEoc8KLhC-G8cReZUM92DziMGKEEBl5w-_Q/exec';

export const StorageService = {
  /**
   * Save data to Google Sheets via Apps Script
   * @param {string} type - The calculator type (e.g., 'emi', 'expenses')
   * @param {object} data - The data object to save
   */
  async save(type, data) {
    try {
      // Optimistic update: Save to local storage first
      localStorage.setItem(`fin_app_${type}`, JSON.stringify(data));

      // Send to Google Sheets (Fire and forget, or await if critical)
      // Note: Google Apps Script Web Apps often have CORS issues with simple POST.
      // We often use 'no-cors' mode which means we can't read the response, 
      // or we use JSONP (older technique). 
      // For this implementation, we'll try a standard POST.
      // If the provided script handles CORS correctly (e.g. ContentService.createTextOutput().setMimeType(...JSON)), it should work.
      
      const payload = {
        action: 'save',
        type: type,
        data: data,
        timestamp: new Date().toISOString()
      };

      // We use text/plain because standard application/json triggers a preflight OPTIONS request
      // which many simple GAS scripts don't handle. Text/plain skips preflight.
      const response = await fetch(APPS_SCRIPT_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8', 
        },
        body: JSON.stringify(payload)
      });
      
      if (!response.ok) {
        console.warn('Network response was not ok, data saved locally only.');
      } else {
        const result = await response.json();
        console.log('Saved to cloud:', result);
      }
      
      return true;
    } catch (error) {
      console.error('Save failed:', error);
      return false; // But data is safe in localStorage
    }
  },

  /**
   * Load data
   * @param {string} type 
   */
  async load(type) {
    // 1. Try Local Storage first for speed
    const localData = localStorage.getItem(`fin_app_${type}`);
    let parsedLocal = null;
    if (localData) {
      parsedLocal = JSON.parse(localData);
    }

    // 2. Background refresh from Cloud (or primary load if local is empty)
    try {
      const url = `${APPS_SCRIPT_URL}?action=load&type=${type}`;
      const response = await fetch(url);
      
      if (response.ok) {
        const cloudData = await response.json();
        
        if (cloudData && cloudData.data) {
          // Update local cache
          localStorage.setItem(`fin_app_${type}`, JSON.stringify(cloudData.data));
          return cloudData.data;
        }
      }
    } catch (error) {
      console.warn('Cloud load failed, using local data:', error);
    }

    return parsedLocal || null;
  }
};
