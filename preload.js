const { contextBridge, ipcRenderer } = require('electron');

// 暴露安全的 API 给渲染进程
contextBridge.exposeInMainWorld('electronAPI', {
    // 装备相关
    getItems: () => ipcRenderer.invoke('get-items'),
    saveItem: (item) => ipcRenderer.invoke('save-item', item),
    deleteItem: (id) => ipcRenderer.invoke('delete-item', id),
    batchDeleteItems: (ids) => ipcRenderer.invoke('batch-delete-items', ids),

    // 价格记录相关
    getPriceRecords: () => ipcRenderer.invoke('get-price-records'),
    savePriceRecord: (record) => ipcRenderer.invoke('save-price-record', record),
    deletePriceRecord: (id) => ipcRenderer.invoke('delete-price-record', id),

    // 账号相关
    getAccounts: () => ipcRenderer.invoke('get-accounts'),
    saveAccounts: (accounts) => ipcRenderer.invoke('save-accounts', accounts),

    // 设置相关
    getSettings: () => ipcRenderer.invoke('get-settings'),
    saveSettings: (settings) => ipcRenderer.invoke('save-settings', settings),

    // 图片相关
    selectImage: () => ipcRenderer.invoke('select-image'),
    getImages: () => ipcRenderer.invoke('get-images'),
    getImagePath: (filename) => ipcRenderer.invoke('get-image-path', filename),
    deleteImage: (filename) => ipcRenderer.invoke('delete-image', filename),
});
