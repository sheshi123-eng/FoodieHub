const localStorageService = {
  // Get data from Local Storage
  getItem(key, fallback = null) {
    try {
      const data = localStorage.getItem(key);

      if (data === null) {
        return fallback;
      }

      return JSON.parse(data);
    } catch (error) {
      console.error("Error reading Local Storage:", error);
      return fallback;
    }
  },

  // Save data to Local Storage
  setItem(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.error("Error saving to Local Storage:", error);
      return false;
    }
  },

  // Remove data from Local Storage
  removeItem(key) {
    try {
      localStorage.removeItem(key);
      return true;
    } catch (error) {
      console.error("Error removing Local Storage data:", error);
      return false;
    }
  },
};

export default localStorageService;