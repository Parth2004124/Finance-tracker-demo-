const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbze2CkkviBuCJ5SLvKtyoDaYXB1-VahrndTu6uvQbzl5HFloVON7k4qs2-G_gUemo5u0g/exec';

export const StorageService = {
  /**
   * Save data to Google Sheets via Apps Script
   * @param {string} type - The calculator type (e.g., 'emi', 'expenses')
   * @param {object} data - The data object to save
   */
  async save(type, data) {
    try {
      localStorage.setItem(`fin_app_${type}`, JSON.stringify(data));

      const payload = {
        action: 'SAVE', // Uppercase to match script
        type: type,
        data: data,
        timestamp: new Date().toISOString()
      };

      // Always POST
      const response = await fetch(APPS_SCRIPT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        console.warn('Network response was not ok, data saved locally only.');
      }

      return true;
    } catch (error) {
      console.error('Save failed:', error);
      return false;
    }
  },

  /**
   * Load data
   * @param {string} type 
   */
  async load(type) {
    // 1. Local Storage (Speed)
    const localData = localStorage.getItem(`fin_app_${type}`);
    let parsedLocal = null;
    if (localData) {
      parsedLocal = JSON.parse(localData);
    }

    // 2. Cloud Refresh
    try {
      // The backend handles GET in doPost, so we must POST
      const payload = {
        action: 'GET',
        type: type
      };

      const response = await fetch(APPS_SCRIPT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        const cloudData = await response.json();

        // Backend returns the data array directly or an object with status
        // Based on user's script: "return json(result);" where result is [row, row...]
        // OR "return json({ status: 'error' ... })"

        if (Array.isArray(cloudData)) {
          localStorage.setItem(`fin_app_${type}`, JSON.stringify(cloudData));
          return cloudData;
        } else if (cloudData && cloudData.status === 'error') {
          console.warn('Cloud error:', cloudData.message);
        }
      }
    } catch (error) {
      console.warn('Cloud load failed, using local data:', error);
    }

    return parsedLocal || null;
  }
};
