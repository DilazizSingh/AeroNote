// Capacitor Mobile API Shim (preload/main bridge replacement)
(function () {
  const Plugins = window.Capacitor?.Plugins || {};
  const Filesystem = Plugins.Filesystem;
  const Browser = Plugins.Browser;

  // CSS overrides for mobile
  const style = document.createElement('style');
  style.innerHTML = `
    /* Hide window controls on mobile */
    .mobile #titlebar .window-controls { display: none !important; }
    .mobile #titlebar .drag-region { -webkit-app-region: no-drag !important; padding-left: 16px !important; }
    
    /* Dialog / Picker styles */
    .aeronote-picker-overlay {
      position: fixed;
      top: 0; left: 0; right: 0; bottom: 0;
      background: rgba(10, 10, 15, 0.85);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      z-index: 10000;
      display: flex;
      align-items: center;
      justify-content: center;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
      color: #fff;
      opacity: 0;
      transition: opacity 0.25s cubic-bezier(0.4, 0, 0.2, 1);
    }
    .aeronote-picker-container {
      width: 90%;
      max-width: 500px;
      height: 80%;
      max-height: 600px;
      background: rgba(22, 22, 26, 0.85);
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 16px;
      display: flex;
      flex-direction: column;
      box-shadow: 0 20px 40px rgba(0,0,0,0.6);
      overflow: hidden;
      transform: scale(0.95);
      transition: transform 0.25s cubic-bezier(0.4, 0, 0.2, 1);
    }
    .aeronote-picker-header {
      padding: 16px 20px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .aeronote-picker-title {
      font-size: 16px;
      font-weight: 600;
      color: var(--accent-color, #ff3344);
    }
    .aeronote-picker-close {
      background: none;
      border: none;
      color: #8a8a93;
      cursor: pointer;
      padding: 4px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: background 0.2s, color 0.2s;
    }
    .aeronote-picker-close:hover {
      background: rgba(255, 255, 255, 0.08);
      color: #fff;
    }
    .aeronote-picker-search {
      padding: 12px 20px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.06);
    }
    .aeronote-picker-search input {
      width: 100%;
      background: rgba(0, 0, 0, 0.2);
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 8px;
      padding: 8px 12px;
      color: #fff;
      font-size: 14px;
      outline: none;
      font-family: inherit;
    }
    .aeronote-picker-search input:focus {
      border-color: var(--accent-color, #ff3344);
    }
    .aeronote-picker-list {
      flex: 1;
      overflow-y: auto;
      padding: 12px;
      list-style: none;
      margin: 0;
    }
    .aeronote-picker-item {
      padding: 12px;
      border-radius: 8px;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 12px;
      border: 1px solid transparent;
      transition: background 0.2s, border-color 0.2s;
      margin-bottom: 4px;
    }
    .aeronote-picker-item:hover {
      background: rgba(255, 255, 255, 0.04);
    }
    .aeronote-picker-item.selected {
      background: rgba(255, 51, 68, 0.12);
      border-color: rgba(255, 51, 68, 0.3);
    }
    .aeronote-picker-item-icon {
      width: 30px;
      height: 30px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 6px;
      background: rgba(255, 255, 255, 0.04);
      color: var(--accent-color, #ff3344);
    }
    .aeronote-picker-item-info {
      display: flex;
      flex-direction: column;
      gap: 2px;
      min-width: 0;
      flex: 1;
    }
    .aeronote-picker-item-name {
      font-weight: 500;
      font-size: 14px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .aeronote-picker-item-path {
      font-size: 11px;
      color: #8a8a93;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .aeronote-picker-footer {
      padding: 16px 20px;
      border-top: 1px solid rgba(255, 255, 255, 0.08);
      display: flex;
      justify-content: flex-end;
      gap: 12px;
    }
    .aeronote-picker-btn {
      padding: 8px 16px;
      border-radius: 8px;
      border: none;
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      transition: background 0.2s;
      font-family: inherit;
    }
    .aeronote-picker-btn.secondary {
      background: rgba(255, 255, 255, 0.06);
      color: #fff;
    }
    .aeronote-picker-btn.secondary:hover {
      background: rgba(255, 255, 255, 0.1);
    }
    .aeronote-picker-btn.primary {
      background: var(--accent-color, #ff3344);
      color: #fff;
    }
    .aeronote-picker-btn.primary:hover {
      background: rgba(255, 51, 68, 0.85);
    }
    .aeronote-picker-empty {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      height: 100%;
      color: #8a8a93;
      font-size: 14px;
      gap: 8px;
      text-align: center;
      padding: 40px 20px;
    }
  `;
  document.head.appendChild(style);

  // Initialize body mobile class on DOM load
  document.addEventListener('DOMContentLoaded', () => {
    document.body.classList.add('mobile');
  });

  // Get note category style like in main.js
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
        if (cleanText.length > 0) hasText = true;
        if ((data.scribblePaths && data.scribblePaths.length > 0) || 
            (data.scribbleImages && data.scribbleImages.length > 0)) {
          hasScribble = true;
        }
      } catch (e) {
        const cleanText = content.replace(/<[^>]*>/g, '').trim();
        if (cleanText.length > 0) hasText = true;
      }
    } else {
      const hasPathsMatch = content.includes('<!-- aeronote-vector-paths:') && !content.includes('<!-- aeronote-vector-paths: [] -->');
      if (hasPathsMatch) hasScribble = true;

      let cleanContent = content;
      cleanContent = cleanContent.replace(/<!-- aeronote-vector-paths:.*?-->/gs, '');
      cleanContent = cleanContent.replace(/<!-- aeronote-layers:.*?-->/gs, '');
      cleanContent = cleanContent.replace(/<!-- aeronote-num-pages:.*?-->/gs, '');
      cleanContent = cleanContent.replace(/<!-- aeronote-template-type:.*?-->/gs, '');
      cleanContent = cleanContent.replace(/<!-- aeronote-template-spacing:.*?-->/gs, '');
      cleanContent = cleanContent.replace(/!\[Handwritten Note\]\(.*?\)/g, '');
      cleanContent = cleanContent.replace(/<[^>]*>/g, '');
      if (cleanContent.trim().length > 0) hasText = true;
    }

    if (hasText && hasScribble) return 'miscellaneous';
    if (hasScribble) return 'scribble';
    return 'text';
  }

  // Scan all notes helper
  async function scanDirRecursive(dirPath, fileList = []) {
    try {
      const normalizedPath = dirPath === '/' ? '' : dirPath;
      const res = await Filesystem.readdir({ path: normalizedPath, directory: 'DOCUMENTS' });
      for (const file of res.files) {
        const fullPath = (normalizedPath === '' ? '' : normalizedPath + '/') + file.name;
        if (file.name === '.aeronote-bin') continue;
        if (file.name.startsWith('.')) continue;

        if (file.type === 'directory') {
          const ignored = ['node_modules', 'bin', 'obj', 'dist', 'out'];
          if (ignored.includes(file.name.toLowerCase())) continue;
          await scanDirRecursive(fullPath, fileList);
        } else {
          const ext = file.name.split('.').pop().toLowerCase();
          if (['aeronote', 'md', 'txt', 'html', 'htm'].includes(ext)) {
            let noteType = 'text';
            try {
              const read = await Filesystem.readFile({
                path: fullPath,
                directory: 'DOCUMENTS',
                encoding: 'utf8'
              });
              noteType = getNoteType(read.data, ext);
            } catch (e) {}
            fileList.push({
              name: file.name,
              path: fullPath,
              relativePath: fullPath,
              size: file.size,
              mtime: file.mtime,
              isDirectory: false,
              noteType: noteType
            });
          }
        }
      }
    } catch (e) {
      console.error('Scan error:', e);
    }
    return fileList;
  }

  // Custom Fullscreen Dialog UI helper
  function showCustomPicker(title, items, onSelect, placeholderText = 'Search...') {
    return new Promise((resolve) => {
      const overlay = document.createElement('div');
      overlay.className = 'aeronote-picker-overlay';
      
      const container = document.createElement('div');
      container.className = 'aeronote-picker-container';
      
      let selectedItem = null;

      const header = document.createElement('div');
      header.className = 'aeronote-picker-header';
      header.innerHTML = `
        <div class="aeronote-picker-title">${title}</div>
        <button class="aeronote-picker-close">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      `;

      const searchContainer = document.createElement('div');
      searchContainer.className = 'aeronote-picker-search';
      const searchInput = document.createElement('input');
      searchInput.type = 'text';
      searchInput.placeholder = placeholderText;
      searchContainer.appendChild(searchInput);

      const list = document.createElement('ul');
      list.className = 'aeronote-picker-list';

      const renderList = (filter = '') => {
        list.innerHTML = '';
        const filtered = items.filter(item => 
          item.name.toLowerCase().includes(filter.toLowerCase())
        );

        if (filtered.length === 0) {
          list.innerHTML = `
            <div class="aeronote-picker-empty">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
              <span>No items found</span>
            </div>
          `;
          return;
        }

        filtered.forEach(item => {
          const li = document.createElement('li');
          li.className = 'aeronote-picker-item';
          if (selectedItem === item) li.classList.add('selected');

          let icon = '';
          if (item.isDirectory) {
            icon = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>`;
          } else {
            icon = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline></svg>`;
          }

          li.innerHTML = `
            <div class="aeronote-picker-item-icon">${icon}</div>
            <div class="aeronote-picker-item-info">
              <span class="aeronote-picker-item-name">${item.name}</span>
              <span class="aeronote-picker-item-path">${item.path || '/'}</span>
            </div>
          `;
          
          li.addEventListener('click', () => {
            selectedItem = item;
            document.querySelectorAll('.aeronote-picker-item').forEach(el => el.classList.remove('selected'));
            li.classList.add('selected');
          });

          li.addEventListener('dblclick', () => {
            selectedItem = item;
            closePicker(selectedItem);
          });

          list.appendChild(li);
        });
      };

      const footer = document.createElement('div');
      footer.className = 'aeronote-picker-footer';
      
      const btnCancel = document.createElement('button');
      btnCancel.className = 'aeronote-picker-btn secondary';
      btnCancel.textContent = 'Cancel';
      
      const btnConfirm = document.createElement('button');
      btnConfirm.className = 'aeronote-picker-btn primary';
      btnConfirm.textContent = 'Select';

      footer.appendChild(btnCancel);
      footer.appendChild(btnConfirm);

      container.appendChild(header);
      container.appendChild(searchContainer);
      container.appendChild(list);
      container.appendChild(footer);
      overlay.appendChild(container);
      document.body.appendChild(overlay);

      // Animation in
      setTimeout(() => {
        overlay.style.opacity = '1';
        container.style.transform = 'scale(1)';
      }, 10);

      renderList();

      searchInput.addEventListener('input', (e) => {
        renderList(e.target.value);
      });

      const closePicker = (result) => {
        overlay.style.opacity = '0';
        container.style.transform = 'scale(0.95)';
        setTimeout(() => {
          document.body.removeChild(overlay);
          resolve(result);
        }, 250);
      };

      header.querySelector('.aeronote-picker-close').addEventListener('click', () => closePicker(null));
      btnCancel.addEventListener('click', () => closePicker(null));
      btnConfirm.addEventListener('click', () => closePicker(selectedItem));
    });
  }

  // File picker overlay
  async function selectFileFromModal() {
    const files = await scanDirRecursive('/');
    const selection = await showCustomPicker('Open AeroNote File', files, null, 'Search notes...');
    if (!selection) return null;
    
    try {
      const read = await Filesystem.readFile({
        path: selection.path,
        directory: 'DOCUMENTS',
        encoding: 'utf8'
      });
      return { filePath: selection.path, content: read.data };
    } catch (e) {
      console.error(e);
      return null;
    }
  }

  // Folder picker overlay
  async function selectFolderFromModal() {
    // Collect directories recursively
    const dirs = [{ name: 'AeroNote Documents (Root)', path: '/', isDirectory: true }];
    async function scanDirs(dirPath) {
      try {
        const normalizedPath = dirPath === '/' ? '' : dirPath;
        const res = await Filesystem.readdir({ path: normalizedPath, directory: 'DOCUMENTS' });
        for (const file of res.files) {
          if (file.type === 'directory' && !file.name.startsWith('.')) {
            const fullPath = (normalizedPath === '' ? '' : normalizedPath + '/') + file.name;
            dirs.push({ name: file.name, path: fullPath, isDirectory: true });
            await scanDirs(fullPath);
          }
        }
      } catch (e) {}
    }
    await scanDirs('/');
    const selection = await showCustomPicker('Select Directory', dirs, null, 'Search folders...');
    return selection ? selection.path : null;
  }

  // Standard custom HTML prompt replacing save-file dialog
  function promptFileName(defaultName = 'untitled.aeronote') {
    return window.appPrompt ? window.appPrompt('Enter file name:', defaultName, 'Save As') : Promise.resolve(window.prompt('Enter file name:', defaultName));
  }

  // Core API Shim
  window.api = {
    isDesktop: false,
    isMobile: true,

    loadContent: async () => {
      try {
        const read = await Filesystem.readFile({
          path: 'draft.md',
          directory: 'DOCUMENTS',
          encoding: 'utf8'
        });
        return read.data;
      } catch (e) {
        return '';
      }
    },

    saveContent: async (content) => {
      try {
        await Filesystem.writeFile({
          path: 'draft.md',
          directory: 'DOCUMENTS',
          data: content,
          encoding: 'utf8'
        });
        return { success: true };
      } catch (e) {
        return { success: false, error: e.message };
      }
    },

    openFileDialog: async () => {
      return await selectFileFromModal();
    },

    saveFileDialog: async (content, defaultPath = '') => {
      const defaultFilename = defaultPath.split(/[/\\]/).pop() || 'untitled.aeronote';
      const filename = await promptFileName(defaultFilename);
      if (!filename) return null;

      try {
        await Filesystem.writeFile({
          path: filename,
          directory: 'DOCUMENTS',
          data: content,
          encoding: 'utf8'
        });
        return { filePath: filename };
      } catch (e) {
        return { error: e.message };
      }
    },

    writeFile: async (filePath, content) => {
      try {
        await Filesystem.writeFile({
          path: filePath,
          directory: 'DOCUMENTS',
          data: content,
          encoding: 'utf8',
          recursive: true
        });
        return { success: true, filePath };
      } catch (e) {
        return { success: false, error: e.message };
      }
    },

    exportPdf: async (htmlContent) => {
      const filename = await promptFileName('document.pdf');
      if (!filename) return null;
      
      try {
        // Emulate export via jsPDF html method
        const { jsPDF } = window.jspdf;
        // Temporary iframe helper to isolate Katex and HTML styling safely
        const iframe = document.createElement('iframe');
        iframe.style.position = 'fixed';
        iframe.style.top = '-10000px';
        document.body.appendChild(iframe);
        
        const doc = iframe.contentDocument || iframe.contentWindow.document;
        doc.open();
        doc.write(htmlContent);
        doc.close();

        // Let KaTeX or other styles render briefly
        await new Promise(r => setTimeout(r, 300));
        
        const pdf = new jsPDF('p', 'mm', 'a4');
        const pageWidth = pdf.internal.pageSize.getWidth();
        
        await pdf.html(doc.body, {
          x: 10,
          y: 10,
          width: pageWidth - 20,
          windowWidth: 800
        });

        document.body.removeChild(iframe);

        // Export as Base64 string to write to Capacitor Filesystem
        const pdfBase64 = pdf.output('datauristring').split(',')[1];
        
        await Filesystem.writeFile({
          path: filename,
          directory: 'DOCUMENTS',
          data: pdfBase64
        });

        if (window.appAlert) {
          await window.appAlert(`PDF Saved successfully to: Documents/${filename}`, 'Export Complete');
        } else {
          alert(`PDF Saved successfully to: Documents/${filename}`);
        }

        return { success: true, filePath: filename };
      } catch (e) {
        console.error('PDF export error:', e);
        return { success: false, error: e.message };
      }
    },

    getSystemPlaces: async () => {
      return {
        drives: [],
        places: [
          { name: 'AeroNote Documents', path: '/' }
        ]
      };
    },

    selectFolder: async () => {
      return await selectFolderFromModal();
    },

    readFolder: async (folderPath) => {
      try {
        const normalizedPath = folderPath === '/' ? '' : folderPath;
        const res = await Filesystem.readdir({ path: normalizedPath, directory: 'DOCUMENTS' });
        const list = [];
        for (const file of res.files) {
          const fullPath = (normalizedPath === '' ? '' : normalizedPath + '/') + file.name;
          const isDirectory = file.type === 'directory';
          let noteType = 'text';

          if (!isDirectory) {
            const ext = file.name.split('.').pop().toLowerCase();
            if (['aeronote', 'md', 'txt', 'html', 'htm'].includes(ext)) {
              try {
                const read = await Filesystem.readFile({
                  path: fullPath,
                  directory: 'DOCUMENTS',
                  encoding: 'utf8'
                });
                noteType = getNoteType(read.data, ext);
              } catch (e) {}
            }
          }

          list.push({
            name: file.name,
            path: fullPath,
            isDirectory,
            size: file.size,
            mtime: file.mtime,
            noteType
          });
        }
        return list;
      } catch (e) {
        console.error('Read folder error:', e);
        return [];
      }
    },

    createNewFile: async (folderPath, fileName) => {
      try {
        const baseFolder = folderPath === '/' ? '' : folderPath;
        const filePath = (baseFolder === '' ? '' : baseFolder + '/') + fileName;
        
        try {
          await Filesystem.stat({ path: filePath, directory: 'DOCUMENTS' });
          return { success: false, error: 'File already exists' };
        } catch (e) {}

        await Filesystem.writeFile({
          path: filePath,
          directory: 'DOCUMENTS',
          data: '',
          encoding: 'utf8'
        });
        return { success: true, filePath };
      } catch (e) {
        return { success: false, error: e.message };
      }
    },

    readFileByPath: async (filePath) => {
      try {
        const read = await Filesystem.readFile({
          path: filePath,
          directory: 'DOCUMENTS',
          encoding: 'utf8'
        });
        return { success: true, content: read.data };
      } catch (e) {
        return { success: false, error: e.message };
      }
    },

    scanAllNotes: async (rootPath) => {
      return await scanDirRecursive(rootPath || '/');
    },

    // RECYCLE BIN IMPLEMENTATION
    moveBinMetadata: async (binDir, newItem) => {
      const metaPath = binDir + '/metadata.json';
      let metadata = { deletedFiles: [] };
      try {
        const read = await Filesystem.readFile({
          path: metaPath,
          directory: 'DOCUMENTS',
          encoding: 'utf8'
        });
        metadata = JSON.parse(read.data);
      } catch (e) {}

      if (!Array.isArray(metadata.deletedFiles)) {
        metadata.deletedFiles = [];
      }

      metadata.deletedFiles.push(newItem);

      await Filesystem.writeFile({
        path: metaPath,
        directory: 'DOCUMENTS',
        data: JSON.stringify(metadata, null, 2),
        encoding: 'utf8'
      });
    },

    moveToBin: async (filePath, rootPath) => {
      try {
        const normalizedRoot = rootPath === '/' ? '' : rootPath;
        const binDir = (normalizedRoot === '' ? '' : normalizedRoot + '/') + '.aeronote-bin';
        
        // Ensure bin directory exists
        try {
          await Filesystem.mkdir({ path: binDir, directory: 'DOCUMENTS', recursive: true });
        } catch(e) {}

        const timestamp = Date.now();
        const originalName = filePath.split(/[/\\]/).pop();
        const deletedFileName = `${timestamp}-${originalName}`;
        const destPath = binDir + '/' + deletedFileName;

        // Move the file
        await Filesystem.rename({
          from: filePath,
          to: destPath,
          directory: 'DOCUMENTS'
        });

        // Add metadata
        const id = timestamp.toString() + Math.random().toString(36).substring(2, 6);
        await window.api.moveBinMetadata(binDir, {
          id,
          originalName,
          originalRelativePath: filePath,
          deletedFileName,
          deletedAt: timestamp
        });

        return { success: true };
      } catch (e) {
        console.error(e);
        return { success: false, error: e.message };
      }
    },

    getBinFiles: async (rootPath) => {
      try {
        const normalizedRoot = rootPath === '/' ? '' : rootPath;
        const binDir = (normalizedRoot === '' ? '' : normalizedRoot + '/') + '.aeronote-bin';
        const metaPath = binDir + '/metadata.json';
        
        let metadata = { deletedFiles: [] };
        try {
          const read = await Filesystem.readFile({
            path: metaPath,
            directory: 'DOCUMENTS',
            encoding: 'utf8'
          });
          metadata = JSON.parse(read.data);
        } catch (e) {
          return [];
        }

        if (!Array.isArray(metadata.deletedFiles)) return [];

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

        // Purge expired files
        for (const file of expiredFiles) {
          try {
            await Filesystem.deleteFile({
              path: binDir + '/' + file.deletedFileName,
              directory: 'DOCUMENTS'
            });
          } catch(e) {}
        }

        if (expiredFiles.length > 0) {
          metadata.deletedFiles = activeFiles;
          await Filesystem.writeFile({
            path: metaPath,
            directory: 'DOCUMENTS',
            data: JSON.stringify(metadata, null, 2),
            encoding: 'utf8'
          });
        }

        return activeFiles;
      } catch (e) {
        return [];
      }
    },

    restoreFile: async (id, rootPath) => {
      try {
        const normalizedRoot = rootPath === '/' ? '' : rootPath;
        const binDir = (normalizedRoot === '' ? '' : normalizedRoot + '/') + '.aeronote-bin';
        const metaPath = binDir + '/metadata.json';

        const read = await Filesystem.readFile({
          path: metaPath,
          directory: 'DOCUMENTS',
          encoding: 'utf8'
        });
        const metadata = JSON.parse(read.data);
        const idx = metadata.deletedFiles.findIndex(f => f.id === id);
        if (idx === -1) return { success: false, error: 'File not found in bin' };

        const fileInfo = metadata.deletedFiles[idx];
        const srcPath = binDir + '/' + fileInfo.deletedFileName;
        const destPath = fileInfo.originalRelativePath;

        // Ensure parent directory of restore destination exists
        const parentDir = destPath.includes('/') ? destPath.substring(0, destPath.lastIndexOf('/')) : '';
        if (parentDir !== '') {
          try {
            await Filesystem.mkdir({ path: parentDir, directory: 'DOCUMENTS', recursive: true });
          } catch(e) {}
        }

        // Rename back
        await Filesystem.rename({
          from: srcPath,
          to: destPath,
          directory: 'DOCUMENTS'
        });

        // Remove from metadata
        metadata.deletedFiles.splice(idx, 1);
        await Filesystem.writeFile({
          path: metaPath,
          directory: 'DOCUMENTS',
          data: JSON.stringify(metadata, null, 2),
          encoding: 'utf8'
        });

        return { success: true };
      } catch (e) {
        return { success: false, error: e.message };
      }
    },

    deletePermanently: async (id, rootPath) => {
      try {
        const normalizedRoot = rootPath === '/' ? '' : rootPath;
        const binDir = (normalizedRoot === '' ? '' : normalizedRoot + '/') + '.aeronote-bin';
        const metaPath = binDir + '/metadata.json';

        const read = await Filesystem.readFile({
          path: metaPath,
          directory: 'DOCUMENTS',
          encoding: 'utf8'
        });
        const metadata = JSON.parse(read.data);
        const idx = metadata.deletedFiles.findIndex(f => f.id === id);
        if (idx === -1) return { success: false, error: 'File not found in bin' };

        const fileInfo = metadata.deletedFiles[idx];
        const srcPath = binDir + '/' + fileInfo.deletedFileName;

        try {
          await Filesystem.deleteFile({ path: srcPath, directory: 'DOCUMENTS' });
        } catch(e) {}

        metadata.deletedFiles.splice(idx, 1);
        await Filesystem.writeFile({
          path: metaPath,
          directory: 'DOCUMENTS',
          data: JSON.stringify(metadata, null, 2),
          encoding: 'utf8'
        });

        return { success: true };
      } catch (e) {
        return { success: false, error: e.message };
      }
    },

    emptyBin: async (rootPath) => {
      try {
        const normalizedRoot = rootPath === '/' ? '' : rootPath;
        const binDir = (normalizedRoot === '' ? '' : normalizedRoot + '/') + '.aeronote-bin';
        const metaPath = binDir + '/metadata.json';

        let metadata = { deletedFiles: [] };
        try {
          const read = await Filesystem.readFile({
            path: metaPath,
            directory: 'DOCUMENTS',
            encoding: 'utf8'
          });
          metadata = JSON.parse(read.data);
        } catch (e) {}

        if (Array.isArray(metadata.deletedFiles)) {
          for (const file of metadata.deletedFiles) {
            try {
              await Filesystem.deleteFile({
                path: binDir + '/' + file.deletedFileName,
                directory: 'DOCUMENTS'
              });
            } catch(e) {}
          }
        }

        // Blank metadata
        await Filesystem.writeFile({
          path: metaPath,
          directory: 'DOCUMENTS',
          data: JSON.stringify({ deletedFiles: [] }, null, 2),
          encoding: 'utf8'
        });

        return { success: true };
      } catch (e) {
        return { success: false, error: e.message };
      }
    },

    cleanOldBinFiles: async (rootPath) => {
      await window.api.getBinFiles(rootPath);
      return { success: true };
    },

    // POP-OUT & EXTERNAL BROWSERS
    openInBrowserWindow: (url) => {
      if (Browser) {
        Browser.open({ url });
      } else {
        window.open(url, '_blank');
      }
    },

    window: {
      minimize: () => {},
      maximize: () => {},
      close: () => {}
    }
  };
})();
