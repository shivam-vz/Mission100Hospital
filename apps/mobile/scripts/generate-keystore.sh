#!/bin/bash
# ═══════════════════════════════════════════════════════════════
# 100Hospital — Generate Release Keystore for Play Store Signing
# ═══════════════════════════════════════════════════════════════
#
# This script generates a keystore file for signing Android releases.
# The keystore is required for Play Store deployment.
#
# IMPORTANT: Store the keystore and passwords securely!
# - Never commit the keystore to version control
# - Keep a backup in a secure location (e.g., encrypted cloud storage)
# - If you lose the keystore, you CANNOT update your app on Play Store
#
# Usage: ./scripts/generate-keystore.sh

set -e

KEYSTORE_DIR="android/app"
KEYSTORE_NAME="mission100-release-key.jks"
KEYSTORE_PATH="$KEYSTORE_DIR/$KEYSTORE_NAME"
PROPERTIES_PATH="$KEYSTORE_DIR/keystore.properties"

echo "🔐 Generating release keystore for 100Hospital..."
echo ""

# Check if keytool is available
if ! command -v keytool &> /dev/null; then
    echo "❌ keytool not found. Please install Java JDK first."
    exit 1
fi

# Check if keystore already exists
if [ -f "$KEYSTORE_PATH" ]; then
    echo "⚠️  Keystore already exists at $KEYSTORE_PATH"
    echo "   If you need to regenerate, delete the existing file first."
    echo "   WARNING: Regenerating will make it impossible to update the existing Play Store app!"
    exit 1
fi

# Prompt for passwords
read -sp "Enter keystore password (min 6 chars): " STORE_PASS
echo ""
read -sp "Enter key alias password (min 6 chars): " KEY_PASS
echo ""

if [ ${#STORE_PASS} -lt 6 ] || [ ${#KEY_PASS} -lt 6 ]; then
    echo "❌ Passwords must be at least 6 characters."
    exit 1
fi

# Generate the keystore
echo "📦 Creating keystore..."
keytool -genkeypair \
    -v \
    -storetype JKS \
    -keystore "$KEYSTORE_PATH" \
    -alias "mission100" \
    -keyalg RSA \
    -keysize 2048 \
    -validity 10000 \
    -storepass "$STORE_PASS" \
    -keypass "$KEY_PASS" \
    -dname "CN=Mission100, OU=Healthcare, O=Mission100 Health, L=Mumbai, ST=Maharashtra, C=IN"

echo ""
echo "✅ Keystore generated successfully at: $KEYSTORE_PATH"

# Create keystore.properties for Gradle
echo "📝 Creating keystore.properties..."
cat > "$PROPERTIES_PATH" << EOF
# ═══ Release Signing Configuration ═══
# IMPORTANT: DO NOT commit this file to version control!
# Add keystore.properties to .gitignore

MYAPP_UPLOAD_STORE_FILE=$KEYSTORE_NAME
MYAPP_UPLOAD_STORE_PASSWORD=$STORE_PASS
MYAPP_UPLOAD_KEY_ALIAS=mission100
MYAPP_UPLOAD_KEY_PASSWORD=$KEY_PASS
EOF

echo "✅ keystore.properties created at: $PROPERTIES_PATH"

# Add keystore.properties to .gitignore if not already there
if ! grep -q "keystore.properties" "android/app/.gitignore" 2>/dev/null; then
    echo "📝 Adding keystore.properties to .gitignore..."
    # Create or update .gitignore in the android/app directory
    cat >> "android/app/.gitignore" << EOF

# Release signing keystore and properties (NEVER commit these!)
keystore.properties
*.jks
EOF
    echo "✅ Updated .gitignore"
fi

echo ""
echo "═══════════════════════════════════════════════════"
echo "🎉 Setup complete! Next steps:"
echo ""
echo "  1. BACKUP your keystore file to a SECURE location:"
echo "     → Copy $KEYSTORE_PATH to encrypted cloud storage"
echo ""
echo "  2. For local release builds, add this to android/app/build.gradle"
echo "     The keystore.properties will be auto-loaded on next build."
echo ""
echo "  3. For EAS Build, upload the keystore using:"
echo "     → eas credentials"
echo ""
echo "  4. Build a release AAB:"
echo "     → eas build --platform android --profile production"
echo ""
echo "═══════════════════════════════════════════════════"