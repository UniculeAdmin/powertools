const fs = require('fs');
const path = require('path');

const DIST_DIR = path.join(__dirname, 'dist');
const ASSETS_DIRS = ['images', 'admin'];
const ROOT_FILES = ['index.html', 'style.css', 'script.js', 'vite.svg'];

function copyFile(src, dest) {
    fs.copyFileSync(src, dest);
    console.log(`Copied ${src} -> ${dest}`);
}

function copyDir(src, dest) {
    if (!fs.existsSync(dest)) {
        fs.mkdirSync(dest, { recursive: true });
    }
    const entries = fs.readdirSync(src, { withFileTypes: true });

    for (const entry of entries) {
        const srcPath = path.join(src, entry.name);
        const destPath = path.join(dest, entry.name);

        if (entry.isDirectory()) {
            copyDir(srcPath, destPath);
        } else {
            copyFile(srcPath, destPath);
        }
    }
}

function build() {
    console.log('Starting Build...');

    // 1. Clean dist
    if (fs.existsSync(DIST_DIR)) {
        console.log('Cleaning existing dist...');
        fs.rmSync(DIST_DIR, { recursive: true, force: true });
    }
    fs.mkdirSync(DIST_DIR);

    // 2. Copy Root Files
    console.log('Copying root files...');
    for (const file of ROOT_FILES) {
        if (fs.existsSync(path.join(__dirname, file))) {
            copyFile(path.join(__dirname, file), path.join(DIST_DIR, file));
        } else {
            console.warn(`Warning: ${file} not found.`);
        }
    }

    // 3. Copy Directories
    console.log('Copying directories...');
    for (const dir of ASSETS_DIRS) {
        const srcPath = path.join(__dirname, dir);
        const destPath = path.join(DIST_DIR, dir);
        if (fs.existsSync(srcPath)) {
            copyDir(srcPath, destPath);
        } else {
            console.warn(`Warning: Directory ${dir} not found.`);
        }
    }

    console.log('Build Complete! Files are in /dist');
}

build();
