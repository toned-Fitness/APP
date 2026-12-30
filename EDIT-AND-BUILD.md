# Edit the app and make the APK

## Where to edit (plain text files, any editor such as VS Code)
| To change | File |
|---|---|
| Home page, schedules, milestones | public/extra.js |
| Shop design, fonts, input shapes, phone login | public/ui.js |
| Shop management, memberships | public/shop.js |
| Gym branding and QR | public/brand.js |
| Coach diet and training | public/coach.js |
| Meal plan, Ramadan, progress | public/pro.js |
| Barcode, photo, voice | public/scan.js |
| Main screens and colors | public/index.html |
| AI prompts and limits | src/worker.js |

The APK opens your live website, so after editing you only redeploy to Cloudflare. No new APK is needed.

## Build the APK on GitHub
1. Upload this whole folder to your GitHub repository (keep the .github folder).
2. Open Actions, choose "Build APK", press "Run workflow".
3. When it finishes, download "TONED-apk", unzip it and install app-debug.apk on your phone.

## Change the address, name or ID
Edit android-app/capacitor.config.json, then run the build again. Choose the final appId before publishing: it cannot change on Google Play.

## Or build on your computer (needs Node 22 and Android Studio)
    cd android-app
    npm install
    npx cap add android
    sh permissions.sh
    npx cap sync android
    npx cap open android

This is a test APK. Google Play needs a signed release build (AAB).
