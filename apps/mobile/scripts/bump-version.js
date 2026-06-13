#!/usr/bin/env node
// ═══════════════════════════════════════════════════
// 100Hospital — Version Bump Script
// ═══════════════════════════════════════════════════
// Usage: node scripts/bump-version.js [major|minor|patch]
// Default: patch

const fs = require('fs');
const path = require('path');

const PROJECT_ROOT = path.resolve(__dirname, '..');

// Read current version from package.json
const packageJsonPath = path.join(PROJECT_ROOT, 'package.json');
const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
const currentVersion = packageJson.version;

// Parse version
const [major, minor, patch] = currentVersion.split('.').map(Number);

// Determine bump type
const bumpType = process.argv[2] || 'patch';

let newVersion;
switch (bumpType) {
    case 'major':
        newVersion = `${major + 1}.0.0`;
        break;
    case 'minor':
        newVersion = `${major}.${minor + 1}.0`;
        break;
    case 'patch':
        newVersion = `${major}.${minor}.${patch + 1}`;
        break;
    default:
        console.error('Invalid bump type. Use: major, minor, or patch');
        process.exit(1);
}

const newVersionCode = major * 10000 + minor * 100 + patch + 1;

console.log(`📦 Bumping version: ${currentVersion} → ${newVersion}`);
console.log(`🔢 New versionCode: ${newVersionCode}`);

// Update package.json
packageJson.version = newVersion;
fs.writeFileSync(packageJsonPath, JSON.stringify(packageJson, null, 2) + '\n');
console.log('✅ Updated package.json');

// Update app.json
const appJsonPath = path.join(PROJECT_ROOT, 'app.json');
const appJson = JSON.parse(fs.readFileSync(appJsonPath, 'utf8'));
appJson.expo.version = newVersion;
appJson.expo.android.versionCode = newVersionCode;
fs.writeFileSync(appJsonPath, JSON.stringify(appJson, null, 2) + '\n');
console.log('✅ Updated app.json');

// Update android/app/build.gradle
const buildGradlePath = path.join(PROJECT_ROOT, 'android', 'app', 'build.gradle');
let buildGradle = fs.readFileSync(buildGradlePath, 'utf8');
buildGradle = buildGradle.replace(
    /versionCode \d+/,
    `versionCode ${newVersionCode}`
);
buildGradle = buildGradle.replace(
    /versionName "[\d.]+"/,
    `versionName "${newVersion}"`
);
fs.writeFileSync(buildGradlePath, buildGradle);
console.log('✅ Updated android/app/build.gradle');

// Update android/app/src/main/res/values/strings.xml (app name stays same)
console.log('');
console.log('═══════════════════════════════════════');
console.log(`🎉 Version bumped to ${newVersion} (versionCode: ${newVersionCode})`);
console.log('');
console.log('Next steps:');
console.log('  1. Test the build: eas build --platform android --profile preview');
console.log('  2. Build production AAB: eas build --platform android --profile production');
console.log('  3. Submit to Play Store: eas submit --platform android --profile production');
console.log('═══════════════════════════════════════');