const fs = require('fs');
const path = require('path');

const srcDir = path.join(__dirname, 'src');
const rootDir = path.dirname(__dirname);

// Helper to copy directory recursively
function copyFolderSync(from, to) {
  if (!fs.existsSync(to)) {
    fs.mkdirSync(to, { recursive: true });
  }
  fs.readdirSync(from).forEach(element => {
    const stat = fs.lstatSync(path.join(from, element));
    if (stat.isDirectory()) {
      copyFolderSync(path.join(from, element), path.join(to, element));
    } else {
      fs.copyFileSync(path.join(from, element), path.join(to, element));
    }
  });
}

// 1. Create mobile/src if not exists
if (!fs.existsSync(srcDir)) {
  fs.mkdirSync(srcDir, { recursive: true });
}

// 2. Copy assets folder
console.log('Copying assets...');
copyFolderSync(path.join(rootDir, 'assets'), path.join(srcDir, 'assets'));

// 3. Copy styles.css
console.log('Copying styles.css...');
fs.copyFileSync(path.join(rootDir, 'styles.css'), path.join(srcDir, 'styles.css'));

// 4. Copy index.html and modify it
console.log('Copying index.html and adapting for mobile...');
let indexHtml = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');

// Insert Capacitor scripts right before renderer.js script tag
const rendererScriptTag = '<script src="renderer.js"></script>';
const mobileScripts = `
  <!-- Capacitor Mobile Shims -->
  <script src="capacitor.js"></script>
  <script src="jspdf.umd.min.js"></script>
  <script src="mobile-api.js"></script>
  
`;
indexHtml = indexHtml.replace(rendererScriptTag, mobileScripts + rendererScriptTag);

// Ensure viewport meta has fit-to-screen and no-scaling if needed, or check existing
indexHtml = indexHtml.replace(
  '<meta name="viewport" content="width=device-width, initial-scale=1.0">',
  '<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover, user-scalable=no">'
);

fs.writeFileSync(path.join(srcDir, 'index.html'), indexHtml, 'utf8');

// 5. Copy renderer.js and modify it
console.log('Copying renderer.js and adapting for mobile...');
let rendererJs = fs.readFileSync(path.join(rootDir, 'renderer.js'), 'utf8');

// Wrap window control calls in guards or check if api exists
rendererJs = rendererJs.replace(
  "btnMinimize.addEventListener('click', () => {\n  window.api.window.minimize();\n});",
  "btnMinimize.addEventListener('click', () => {\n  if (window.api.isDesktop) {\n    window.api.window.minimize();\n  }\n});"
);
rendererJs = rendererJs.replace(
  "btnMaximize.addEventListener('click', () => {\n  window.api.window.maximize();\n});",
  "btnMaximize.addEventListener('click', () => {\n  if (window.api.isDesktop) {\n    window.api.window.maximize();\n  }\n});"
);
rendererJs = rendererJs.replace(
  "btnClose.addEventListener('click', () => {\n  window.api.window.close();\n});",
  "btnClose.addEventListener('click', () => {\n  if (window.api.isDesktop) {\n    window.api.window.close();\n  }\n});"
);

fs.writeFileSync(path.join(srcDir, 'renderer.js'), rendererJs, 'utf8');

// 6. Copy jsPDF from node_modules
console.log('Copying jsPDF...');
const jspdfSrc = path.join(rootDir, 'mobile', 'node_modules', 'jspdf', 'dist', 'jspdf.umd.min.js');
if (fs.existsSync(jspdfSrc)) {
  fs.copyFileSync(jspdfSrc, path.join(srcDir, 'jspdf.umd.min.js'));
  console.log('jsPDF copied successfully.');
} else {
  // If we are running before npm install, we will copy it when npm install completes
  console.log('jsPDF not found in node_modules yet. Will be copied after npm install.');
}
