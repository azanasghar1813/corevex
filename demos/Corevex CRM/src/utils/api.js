// Safe IPC Wrapper
export const api = {
  invoke: async (channel, ...args) => {
    if (window.api && typeof window.api.invoke === 'function') {
      try {
        return await window.api.invoke(channel, ...args);
      } catch (err) {
        console.error(`IPC Error [${channel}]:`, err);
        throw err;
      }
    } else {
      console.warn(`window.api not available for channel "${channel}". Falling back.`);
      return null;
    }
  }
};

export default api;
