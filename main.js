const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');

const isDev = process.env.NODE_ENV === 'development';

// 数据文件路径 - 使用绝对路径
const PROJECT_DIR = 'E:\\i love\\d2r-gear';
const DATA_DIR = path.join(PROJECT_DIR, 'data');
const IMAGES_DIR = path.join(PROJECT_DIR, 'images');

// 确保数据目录存在
if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
}
if (!fs.existsSync(IMAGES_DIR)) {
    fs.mkdirSync(IMAGES_DIR, { recursive: true });
}

// 数据文件路径
const ITEMS_FILE = path.join(DATA_DIR, 'items.json');
const PRICE_RECORDS_FILE = path.join(DATA_DIR, 'price-records.json');
const ACCOUNTS_FILE = path.join(DATA_DIR, 'accounts.json');
const SETTINGS_FILE = path.join(DATA_DIR, 'settings.json');

// 读取 JSON 文件
function readJsonFile(filePath, defaultValue = []) {
    try {
        if (fs.existsSync(filePath)) {
            const data = fs.readFileSync(filePath, 'utf-8');
            return JSON.parse(data);
        }
    } catch (error) {
        console.error(`读取文件失败 ${filePath}:`, error);
    }
    return defaultValue;
}

// 写入 JSON 文件
function writeJsonFile(filePath, data) {
    try {
        fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
        return true;
    } catch (error) {
        console.error(`写入文件失败 ${filePath}:`, error);
        return false;
    }
}

// 初始化数据文件
function initDataFiles() {
    if (!fs.existsSync(ITEMS_FILE)) {
        writeJsonFile(ITEMS_FILE, []);
    }
    if (!fs.existsSync(PRICE_RECORDS_FILE)) {
        writeJsonFile(PRICE_RECORDS_FILE, []);
    }
    if (!fs.existsSync(ACCOUNTS_FILE)) {
        writeJsonFile(ACCOUNTS_FILE, { dd: '', tr: '' });
    }
    if (!fs.existsSync(SETTINGS_FILE)) {
        writeJsonFile(SETTINGS_FILE, {});
    }
}

let mainWindow;

function createWindow() {
    // 生产模式下 preload.js 与 main.js 在同一目录
    const preloadPath = path.join(__dirname, 'preload.js');

    mainWindow = new BrowserWindow({
        width: 1400,
        height: 900,
        minWidth: 1024,
        minHeight: 768,
        webPreferences: {
            preload: preloadPath,
            nodeIntegration: false,
            contextIsolation: true,
        },
    });

    if (isDev) {
        mainWindow.loadURL('http://localhost:5173');
        mainWindow.webContents.openDevTools();
    } else {
        mainWindow.loadFile(path.join(__dirname, 'dist', 'index.html'));
    }

    mainWindow.on('closed', () => {
        mainWindow = null;
    });
}

app.whenReady().then(() => {
    initDataFiles();
    createWindow();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

// ==================== IPC 处理程序 ====================

// 获取所有装备
ipcMain.handle('get-items', () => {
    return readJsonFile(ITEMS_FILE, []);
});

// 保存装备
ipcMain.handle('save-item', (event, item) => {
    const items = readJsonFile(ITEMS_FILE, []);
    if (item.id) {
        const index = items.findIndex(i => i.id === item.id);
        if (index !== -1) {
            items[index] = { ...items[index], ...item, updatedAt: new Date().toISOString() };
        } else {
            items.push(item);
        }
    } else {
        item.id = Date.now().toString(36) + Math.random().toString(36).substr(2);
        item.createdAt = new Date().toISOString();
        item.updatedAt = item.createdAt;
        items.push(item);
    }
    writeJsonFile(ITEMS_FILE, items);
    return item;
});

// 删除装备
ipcMain.handle('delete-item', (event, id) => {
    let items = readJsonFile(ITEMS_FILE, []);
    const item = items.find(i => i.id === id);
    if (item) {
        // 删除关联的图片
        if (item.image) {
            const imagePath = path.join(IMAGES_DIR, path.basename(item.image));
            if (fs.existsSync(imagePath)) {
                fs.unlinkSync(imagePath);
            }
        }
        items = items.filter(i => i.id !== id);
        writeJsonFile(ITEMS_FILE, items);
        return true;
    }
    return false;
});

// 批量删除装备
ipcMain.handle('batch-delete-items', (event, ids) => {
    let items = readJsonFile(ITEMS_FILE, []);
    items = items.filter(i => !ids.includes(i.id));
    writeJsonFile(ITEMS_FILE, items);
    return true;
});

// 获取所有价格记录
ipcMain.handle('get-price-records', () => {
    return readJsonFile(PRICE_RECORDS_FILE, []);
});

// 保存价格记录
ipcMain.handle('save-price-record', (event, record) => {
    const records = readJsonFile(PRICE_RECORDS_FILE, []);
    if (record.id) {
        const index = records.findIndex(r => r.id === record.id);
        if (index !== -1) {
            records[index] = { ...records[index], ...record, updatedAt: new Date().toISOString() };
        } else {
            records.push(record);
        }
    } else {
        record.id = Date.now().toString(36) + Math.random().toString(36).substr(2);
        record.createdAt = new Date().toISOString();
        record.updatedAt = record.createdAt;
        records.push(record);
    }
    writeJsonFile(PRICE_RECORDS_FILE, records);
    return record;
});

// 删除价格记录
ipcMain.handle('delete-price-record', (event, id) => {
    let records = readJsonFile(PRICE_RECORDS_FILE, []);
    records = records.filter(r => r.id !== id);
    writeJsonFile(PRICE_RECORDS_FILE, records);
    return true;
});

// 获取账号配置
ipcMain.handle('get-accounts', () => {
    return readJsonFile(ACCOUNTS_FILE, { dd: '', tr: '' });
});

// 保存账号配置
ipcMain.handle('save-accounts', (event, accounts) => {
    writeJsonFile(ACCOUNTS_FILE, accounts);
    return true;
});

// 获取设置
ipcMain.handle('get-settings', () => {
    return readJsonFile(SETTINGS_FILE, {});
});

// 保存设置
ipcMain.handle('save-settings', (event, settings) => {
    writeJsonFile(SETTINGS_FILE, settings);
    return true;
});

// 选择图片文件
ipcMain.handle('select-image', async () => {
    const result = await dialog.showOpenDialog(mainWindow, {
        title: '选择装备图片',
        filters: [
            { name: '图片文件', extensions: ['jpg', 'jpeg', 'png', 'gif', 'webp'] },
        ],
        properties: ['openFile'],
    });

    if (!result.canceled && result.filePaths.length > 0) {
        const sourcePath = result.filePaths[0];
        const fileName = `${Date.now()}_${path.basename(sourcePath)}`;
        const destPath = path.join(IMAGES_DIR, fileName);

        try {
            fs.copyFileSync(sourcePath, destPath);
            return { success: true, path: fileName };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }
    return { success: false, canceled: true };
});

// 获取图片列表
ipcMain.handle('get-images', () => {
    try {
        const files = fs.readdirSync(IMAGES_DIR);
        return files.filter(f => /\.(jpg|jpeg|png|gif|webp)$/i.test(f));
    } catch (error) {
        return [];
    }
});

// 删除图片
ipcMain.handle('delete-image', (event, filename) => {
    try {
        const imagePath = path.join(IMAGES_DIR, filename);
        if (fs.existsSync(imagePath)) {
            fs.unlinkSync(imagePath);
            return true;
        }
    } catch (error) {
        console.error('删除图片失败:', error);
    }
    return false;
});

// 获取图片完整路径（用于显示）
ipcMain.handle('get-image-path', (event, filename) => {
    const fullPath = path.join(IMAGES_DIR, filename);
    // 返回 file://协议路径以便在浏览器中显示
    return 'file:///' + fullPath.replace(/\\/g, '/');
});
