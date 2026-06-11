const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const os = require('os');


let mainWindow;
const DRAFT_FILE_PATH = path.join(__dirname, 'draft.md');

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1050,
    height: 750,
    minWidth: 800,
    minHeight: 600,
    frame: false, // Make window frameless
    backgroundColor: '#141416', // Rich dark color before render
    icon: path.join(__dirname, 'assets', 'icon.ico'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      webviewTag: true
    }
  });

  mainWindow.loadFile('index.html');

  // Open devtools if debugging (optional)
  // mainWindow.webContents.openDevTools();

  mainWindow.on('closed', function () {
    mainWindow = null;
  });
}

// App startup
app.whenReady().then(() => {
  createWindow();

  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', function () {
  if (process.platform !== 'darwin') app.quit();
});

// IPC handlers for File Operations
ipcMain.handle('load-content', async () => {
  try {
    if (fs.existsSync(DRAFT_FILE_PATH)) {
      return fs.readFileSync(DRAFT_FILE_PATH, 'utf-8');
    }
    return '';
  } catch (error) {
    console.error('Error loading content:', error);
    return '';
  }
});

ipcMain.handle('save-content', async (event, content) => {
  try {
    fs.writeFileSync(DRAFT_FILE_PATH, content, 'utf-8');
    return { success: true };
  } catch (error) {
    console.error('Error saving content:', error);
    return { success: false, error: error.message };
  }
});

// Open File Dialog
ipcMain.handle('open-file-dialog', async () => {
  try {
    const { canceled, filePaths } = await dialog.showOpenDialog(mainWindow, {
      title: 'Open File',
      properties: ['openFile'],
      filters: [
        { name: 'AeroNote Files', extensions: ['aeronote'] },
        { name: 'All Supported Files', extensions: ['aeronote', 'md', 'txt', 'html', 'htm'] },
        { name: 'Markdown Files', extensions: ['md'] },
        { name: 'Plain Text Files', extensions: ['txt'] },
        { name: 'HTML Files', extensions: ['html', 'htm'] }
      ]
    });
    
    if (canceled || filePaths.length === 0) {
      return null;
    }
    
    const filePath = filePaths[0];
    const content = fs.readFileSync(filePath, 'utf-8');
    return { filePath, content };
  } catch (error) {
    console.error('Error in open-file-dialog:', error);
    return { error: error.message };
  }
});

// Save As File Dialog
ipcMain.handle('save-file-dialog', async (event, content, defaultPath = '') => {
  try {
    const { canceled, filePath } = await dialog.showSaveDialog(mainWindow, {
      title: 'Save File As',
      defaultPath: defaultPath || 'untitled.aeronote',
      filters: [
        { name: 'AeroNote Files', extensions: ['aeronote'] },
        { name: 'Markdown Files', extensions: ['md'] },
        { name: 'Plain Text Files', extensions: ['txt'] },
        { name: 'HTML Files', extensions: ['html'] }
      ]
    });
    
    if (canceled || !filePath) {
      return null;
    }
    
    fs.writeFileSync(filePath, content, 'utf-8');
    return { filePath };
  } catch (error) {
    console.error('Error in save-file-dialog:', error);
    return { error: error.message };
  }
});

// Direct Write to File
ipcMain.handle('write-file', async (event, filePath, content) => {
  try {
    fs.writeFileSync(filePath, content, 'utf-8');
    return { success: true };
  } catch (error) {
    console.error('Error in write-file:', error);
    return { success: false, error: error.message };
  }
});

// Export PDF Document
ipcMain.handle('export-pdf', async (event, htmlContent) => {
  try {
    const { canceled, filePath } = await dialog.showSaveDialog(mainWindow, {
      title: 'Export to PDF',
      defaultPath: 'document.pdf',
      filters: [
        { name: 'PDF Files', extensions: ['pdf'] }
      ]
    });
    
    if (canceled || !filePath) {
      return null;
    }
    
    // Create temporary browser window to render HTML and print it
    let printWindow = new BrowserWindow({
      show: false,
      webPreferences: {
        nodeIntegration: false,
        contextIsolation: true
      }
    });
    
    await printWindow.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(htmlContent));
    
    const pdfData = await printWindow.webContents.printToPDF({
      printBackground: true,
      margins: {
        top: 0,
        bottom: 0,
        left: 0,
        right: 0
      }
    });
    
    fs.writeFileSync(filePath, pdfData);
    printWindow.close();
    return { success: true, filePath };
  } catch (error) {
    console.error('Error in export-pdf:', error);
    return { success: false, error: error.message };
  }
});

// IPC handler to query Windows drives and standard user directories
ipcMain.handle('get-system-places', async () => {
  try {
    const homedir = os.homedir();
    const username = os.userInfo().username || 'User';
    
    // Find active drives on Windows
    const drives = [];
    for (let charCode = 65; charCode <= 90; charCode++) {
      const drive = String.fromCharCode(charCode) + ':\\';
      try {
        if (fs.existsSync(drive)) {
          drives.push({
            name: charCode === 67 ? 'Windows (C:)' : `Drive (${String.fromCharCode(charCode)}:)`,
            path: drive
          });
        }
      } catch (e) {}
    }

    const places = [];
    const rawPlaces = [
      { name: username, path: homedir },
      { name: 'Desktop', path: path.join(homedir, 'Desktop') },
      { name: 'Downloads', path: path.join(homedir, 'Downloads') },
      { name: 'Documents', path: path.join(homedir, 'Documents') },
      { name: 'Music', path: path.join(homedir, 'Music') },
      { name: 'Pictures', path: path.join(homedir, 'Pictures') },
      { name: 'Videos', path: path.join(homedir, 'Videos') }
    ];

    for (const p of rawPlaces) {
      if (fs.existsSync(p.path)) {
        places.push(p);
      }
    }

    return { drives, places };
  } catch (error) {
    console.error('Error getting system places:', error);
    return { drives: [], places: [] };
  }
});

// IPC handlers for directories and files inside the sidebar library
ipcMain.handle('select-folder', async () => {
  try {
    const { canceled, filePaths } = await dialog.showOpenDialog(mainWindow, {
      title: 'Select Folder',
      properties: ['openDirectory']
    });
    if (canceled || filePaths.length === 0) {
      return null;
    }
    return filePaths[0];
  } catch (error) {
    console.error('Error selecting folder:', error);
    return null;
  }
});

ipcMain.handle('read-folder', async (event, folderPath) => {
  try {
    if (!folderPath || !fs.existsSync(folderPath)) {
      return [];
    }
    const items = fs.readdirSync(folderPath);
    const list = [];
    for (const item of items) {
      const fullPath = path.join(folderPath, item);
      try {
        const stats = fs.statSync(fullPath);
        const isDirectory = stats.isDirectory();
        let noteType = null;
        if (!isDirectory) {
          const ext = item.split('.').pop().toLowerCase();
          if (['aeronote', 'md', 'txt', 'html', 'htm'].includes(ext)) {
            try {
              const content = fs.readFileSync(fullPath, 'utf-8');
              noteType = getNoteType(content, ext);
            } catch (e) {
              noteType = 'text';
            }
          }
        }
        list.push({
          name: item,
          path: fullPath,
          isDirectory: isDirectory,
          size: stats.size,
          mtime: stats.mtimeMs,
          noteType: noteType
        });
      } catch (e) {
        // ignore permission/system errors
      }
    }
    return list;
  } catch (error) {
    console.error('Error reading folder:', error);
    return [];
  }
});

ipcMain.handle('create-new-file', async (event, folderPath, fileName) => {
  try {
    const filePath = path.join(folderPath, fileName);
    if (fs.existsSync(filePath)) {
      return { success: false, error: 'File already exists' };
    }
    fs.writeFileSync(filePath, '', 'utf-8');
    return { success: true, filePath };
  } catch (error) {
    console.error('Error creating file:', error);
    return { success: false, error: error.message };
  }
});

ipcMain.handle('read-file-by-path', async (event, filePath) => {
  try {
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, 'utf-8');
      return { success: true, content };
    }
    return { success: false, error: 'File does not exist' };
  } catch (error) {
    console.error('Error reading file by path:', error);
    return { success: false, error: error.message };
  }
});

// IPC handlers for Window Controls
ipcMain.on('window-minimize', () => {
  if (mainWindow) {
    mainWindow.minimize();
  }
});

ipcMain.on('window-maximize', () => {
  if (mainWindow) {
    if (mainWindow.isMaximized()) {
      mainWindow.unmaximize();
    } else {
      mainWindow.maximize();
    }
  }
});

ipcMain.on('window-close', () => {
  if (mainWindow) {
    mainWindow.close();
  }
});

// IPC handler for opening URL in a separate browser window (pop-out)
ipcMain.on('open-in-browser-window', (event, url) => {
  const { BrowserWindow } = require('electron');
  const popWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 600,
    minHeight: 400,
    backgroundColor: '#141416',
    icon: path.join(__dirname, 'assets', 'icon.ico'),
    webPreferences: {
      webviewTag: true,
      nodeIntegration: false,
      contextIsolation: true
    }
  });
  popWindow.loadURL(url);
  popWindow.setMenu(null);
});

function getNoteType(content, ext) {
  if (!content || content.trim() === '') {
    return 'text';
  }

  let hasText = false;
  let hasScribble = false;

  if (ext === 'aeronote') {
    try {
      const data = JSON.parse(content);
      const text = data.textContent || '';
      const cleanText = text.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim();
      if (cleanText.length > 0) {
        hasText = true;
      }
      if ((data.scribblePaths && data.scribblePaths.length > 0) || 
          (data.scribbleImages && data.scribbleImages.length > 0)) {
        hasScribble = true;
      }
    } catch (e) {
      const cleanText = content.replace(/<[^>]*>/g, '').trim();
      if (cleanText.length > 0) {
        hasText = true;
      }
    }
  } else {
    // Legacy files (.md, .txt, .html, .htm)
    const hasPathsMatch = content.includes('<!-- aeronote-vector-paths:') && !content.includes('<!-- aeronote-vector-paths: [] -->');
    if (hasPathsMatch) {
      hasScribble = true;
    }

    let cleanContent = content;
    cleanContent = cleanContent.replace(/<!-- aeronote-vector-paths:.*?-->/gs, '');
    cleanContent = cleanContent.replace(/<!-- aeronote-layers:.*?-->/gs, '');
    cleanContent = cleanContent.replace(/<!-- aeronote-num-pages:.*?-->/gs, '');
    cleanContent = cleanContent.replace(/<!-- aeronote-template-type:.*?-->/gs, '');
    cleanContent = cleanContent.replace(/<!-- aeronote-template-spacing:.*?-->/gs, '');
    cleanContent = cleanContent.replace(/!\[Handwritten Note\]\(.*?\)/g, '');
    cleanContent = cleanContent.replace(/<[^>]*>/g, '');
    
    if (cleanContent.trim().length > 0) {
      hasText = true;
    }
  }

  if (hasText && hasScribble) {
    return 'miscellaneous';
  } else if (hasScribble) {
    return 'scribble';
  } else {
    return 'text';
  }
}

// Recursive folder scanner for Dashboard notes
function scanDirRecursive(dirPath, rootPath, fileList = []) {
  if (!fs.existsSync(dirPath)) return fileList;
  
  // Ignore recycle bin folder and common system/dependency folders
  const binDirName = '.aeronote-bin';
  const ignoredFolders = ['node_modules', 'appdata', 'local settings', 'application data', 'bin', 'obj', 'dist', 'out'];
  
  try {
    const items = fs.readdirSync(dirPath);
    for (const item of items) {
      if (item.startsWith('.') && item !== binDirName) continue;
      // Skip the recycle bin folder entirely during normal note scanning
      if (item === binDirName) continue;
      
      const itemLower = item.toLowerCase();
      if (ignoredFolders.includes(itemLower)) continue;
      
      const fullPath = path.join(dirPath, item);
      const stats = fs.statSync(fullPath);
      
      if (stats.isDirectory()) {
        scanDirRecursive(fullPath, rootPath, fileList);
      } else {
        const ext = item.split('.').pop().toLowerCase();
        if (['aeronote', 'md', 'txt', 'html', 'htm'].includes(ext)) {
          let noteType = 'text';
          try {
            const content = fs.readFileSync(fullPath, 'utf-8');
            noteType = getNoteType(content, ext);
          } catch (e) {
            noteType = 'text';
          }
          fileList.push({
            name: item,
            path: fullPath,
            relativePath: path.relative(rootPath, fullPath),
            size: stats.size,
            mtime: stats.mtimeMs,
            isDirectory: false,
            noteType: noteType
          });
        }
      }
    }
  } catch (e) {
    console.error('Error scanning dir recursively:', dirPath, e);
  }
  return fileList;
}

// IPC handler to scan all notebook files
ipcMain.handle('scan-all-notes', async (event, rootPath) => {
  try {
    if (!rootPath || !fs.existsSync(rootPath) || rootPath === 'virtual://this-pc') {
      return [];
    }
    return scanDirRecursive(rootPath, rootPath);
  } catch (error) {
    console.error('Error in scan-all-notes:', error);
    return [];
  }
});

// IPC handler to move a file to the Recycle Bin
ipcMain.handle('move-to-bin', async (event, filePath, rootPath) => {
  try {
    if (!filePath || !fs.existsSync(filePath)) {
      return { success: false, error: 'File does not exist' };
    }
    const binDir = path.join(rootPath, '.aeronote-bin');
    if (!fs.existsSync(binDir)) {
      fs.mkdirSync(binDir, { recursive: true });
    }
    
    const timestamp = Date.now();
    const originalName = path.basename(filePath);
    const deletedFileName = `${timestamp}-${originalName}`;
    const destPath = path.join(binDir, deletedFileName);
    
    // Move the file to recycle bin folder
    fs.renameSync(filePath, destPath);
    
    // Update metadata JSON file
    const metaPath = path.join(binDir, 'metadata.json');
    let metadata = { deletedFiles: [] };
    if (fs.existsSync(metaPath)) {
      try {
        metadata = JSON.parse(fs.readFileSync(metaPath, 'utf-8'));
      } catch (e) {
        metadata = { deletedFiles: [] };
      }
    }
    if (!Array.isArray(metadata.deletedFiles)) {
      metadata.deletedFiles = [];
    }
    
    const id = timestamp.toString() + Math.random().toString(36).substring(2, 6);
    metadata.deletedFiles.push({
      id,
      originalName,
      originalRelativePath: path.relative(rootPath, filePath),
      deletedFileName,
      deletedAt: timestamp
    });
    
    fs.writeFileSync(metaPath, JSON.stringify(metadata, null, 2), 'utf-8');
    return { success: true };
  } catch (error) {
    console.error('Error in move-to-bin:', error);
    return { success: false, error: error.message };
  }
});

// IPC handler to read recycle bin files (with automatic 10-day purge)
ipcMain.handle('get-bin-files', async (event, rootPath) => {
  try {
    if (!rootPath || rootPath === 'virtual://this-pc') return [];
    const binDir = path.join(rootPath, '.aeronote-bin');
    const metaPath = path.join(binDir, 'metadata.json');
    if (!fs.existsSync(metaPath)) {
      return [];
    }
    let metadata = { deletedFiles: [] };
    try {
      metadata = JSON.parse(fs.readFileSync(metaPath, 'utf-8'));
    } catch (e) {
      return [];
    }
    if (!Array.isArray(metadata.deletedFiles)) {
      return [];
    }
    
    const TEN_DAYS_MS = 10 * 24 * 60 * 60 * 1000;
    const now = Date.now();
    const activeFiles = [];
    const expiredFiles = [];
    
    for (const file of metadata.deletedFiles) {
      if (now - file.deletedAt > TEN_DAYS_MS) {
        expiredFiles.push(file);
      } else {
        activeFiles.push(file);
      }
    }
    
    // Purge expired files from disk
    for (const file of expiredFiles) {
      const p = path.join(binDir, file.deletedFileName);
      if (fs.existsSync(p)) {
        try {
          fs.unlinkSync(p);
        } catch (e) {
          console.error('Failed to unlink expired bin file:', e);
        }
      }
    }
    
    if (expiredFiles.length > 0) {
      metadata.deletedFiles = activeFiles;
      fs.writeFileSync(metaPath, JSON.stringify(metadata, null, 2), 'utf-8');
    }
    
    return activeFiles;
  } catch (error) {
    console.error('Error in get-bin-files:', error);
    return [];
  }
});

// IPC handler to restore a deleted file
ipcMain.handle('restore-file', async (event, id, rootPath) => {
  try {
    const binDir = path.join(rootPath, '.aeronote-bin');
    const metaPath = path.join(binDir, 'metadata.json');
    if (!fs.existsSync(metaPath)) {
      return { success: false, error: 'Recycle bin empty' };
    }
    
    let metadata = JSON.parse(fs.readFileSync(metaPath, 'utf-8'));
    const idx = metadata.deletedFiles.findIndex(f => f.id === id);
    if (idx === -1) {
      return { success: false, error: 'File not found in bin' };
    }
    
    const fileInfo = metadata.deletedFiles[idx];
    const srcPath = path.join(binDir, fileInfo.deletedFileName);
    const destPath = path.join(rootPath, fileInfo.originalRelativePath);
    
    if (!fs.existsSync(srcPath)) {
      // Clean stale metadata
      metadata.deletedFiles.splice(idx, 1);
      fs.writeFileSync(metaPath, JSON.stringify(metadata, null, 2), 'utf-8');
      return { success: false, error: 'File copy does not exist on disk' };
    }
    
    // Recreate original parent folders if missing
    const destDir = path.dirname(destPath);
    if (!fs.existsSync(destDir)) {
      fs.mkdirSync(destDir, { recursive: true });
    }
    
    // Move back
    fs.renameSync(srcPath, destPath);
    
    // Remove metadata
    metadata.deletedFiles.splice(idx, 1);
    fs.writeFileSync(metaPath, JSON.stringify(metadata, null, 2), 'utf-8');
    
    return { success: true };
  } catch (error) {
    console.error('Error in restore-file:', error);
    return { success: false, error: error.message };
  }
});

// IPC handler to delete permanently a single file from the bin
ipcMain.handle('delete-permanently', async (event, id, rootPath) => {
  try {
    const binDir = path.join(rootPath, '.aeronote-bin');
    const metaPath = path.join(binDir, 'metadata.json');
    if (!fs.existsSync(metaPath)) {
      return { success: false, error: 'Recycle bin empty' };
    }
    
    let metadata = JSON.parse(fs.readFileSync(metaPath, 'utf-8'));
    const idx = metadata.deletedFiles.findIndex(f => f.id === id);
    if (idx === -1) {
      return { success: false, error: 'File not found in bin' };
    }
    
    const fileInfo = metadata.deletedFiles[idx];
    const srcPath = path.join(binDir, fileInfo.deletedFileName);
    
    if (fs.existsSync(srcPath)) {
      fs.unlinkSync(srcPath);
    }
    
    metadata.deletedFiles.splice(idx, 1);
    fs.writeFileSync(metaPath, JSON.stringify(metadata, null, 2), 'utf-8');
    
    return { success: true };
  } catch (error) {
    console.error('Error in delete-permanently:', error);
    return { success: false, error: error.message };
  }
});

// IPC handler to empty the Recycle Bin
ipcMain.handle('empty-bin', async (event, rootPath) => {
  try {
    const binDir = path.join(rootPath, '.aeronote-bin');
    const metaPath = path.join(binDir, 'metadata.json');
    if (fs.existsSync(metaPath)) {
      let metadata = { deletedFiles: [] };
      try {
        metadata = JSON.parse(fs.readFileSync(metaPath, 'utf-8'));
      } catch (e) {}
      
      if (Array.isArray(metadata.deletedFiles)) {
        for (const file of metadata.deletedFiles) {
          const srcPath = path.join(binDir, file.deletedFileName);
          if (fs.existsSync(srcPath)) {
            try {
              fs.unlinkSync(srcPath);
            } catch (e) {
              console.error('Error unlinking file during empty bin:', e);
            }
          }
        }
      }
    }
    
    // Save blank metadata
    const metadata = { deletedFiles: [] };
    fs.writeFileSync(metaPath, JSON.stringify(metadata, null, 2), 'utf-8');
    return { success: true };
  } catch (error) {
    console.error('Error in empty-bin:', error);
    return { success: false, error: error.message };
  }
});

// IPC handler to clean old bin files (>10 days) on command
ipcMain.handle('clean-old-bin-files', async (event, rootPath) => {
  try {
    if (!rootPath || rootPath === 'virtual://this-pc') return { success: true };
    const binDir = path.join(rootPath, '.aeronote-bin');
    const metaPath = path.join(binDir, 'metadata.json');
    if (!fs.existsSync(metaPath)) {
      return { success: true };
    }
    
    let metadata = { deletedFiles: [] };
    try {
      metadata = JSON.parse(fs.readFileSync(metaPath, 'utf-8'));
    } catch (e) {
      return { success: true };
    }
    if (!Array.isArray(metadata.deletedFiles)) {
      return { success: true };
    }
    
    const TEN_DAYS_MS = 10 * 24 * 60 * 60 * 1000;
    const now = Date.now();
    const activeFiles = [];
    const expiredFiles = [];
    
    for (const file of metadata.deletedFiles) {
      if (now - file.deletedAt > TEN_DAYS_MS) {
        expiredFiles.push(file);
      } else {
        activeFiles.push(file);
      }
    }
    
    for (const file of expiredFiles) {
      const p = path.join(binDir, file.deletedFileName);
      if (fs.existsSync(p)) {
        try {
          fs.unlinkSync(p);
        } catch (e) {}
      }
    }
    
    if (expiredFiles.length > 0) {
      metadata.deletedFiles = activeFiles;
      fs.writeFileSync(metaPath, JSON.stringify(metadata, null, 2), 'utf-8');
    }
    return { success: true };
  } catch (error) {
    console.error('Error in clean-old-bin-files:', error);
    return { success: false, error: error.message };
  }
});

// Get default notes directory in the AeroNote root directory
ipcMain.handle('get-default-notes-directory', async () => {
  try {
    const rootDir = app.getAppPath();
    const notesDir = path.join(rootDir, 'notes directory');
    if (!fs.existsSync(notesDir)) {
      fs.mkdirSync(notesDir, { recursive: true });
    }
    return notesDir;
  } catch (error) {
    console.error('Error getting default notes directory:', error);
    try {
      const fallbackDir = path.join(os.homedir(), 'AeroNoteNotes');
      if (!fs.existsSync(fallbackDir)) {
        fs.mkdirSync(fallbackDir, { recursive: true });
      }
      return fallbackDir;
    } catch (e) {
      return '';
    }
  }
});


