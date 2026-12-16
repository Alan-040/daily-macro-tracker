# 🚀 Deployment & Installation Guide: Daily Macro Tracker PWA

This guide provides step-by-step instructions to deploy your **Daily Macro Tracker** online for **100% free** with automatic HTTPS, and install it as a standalone mobile app on **Android** and **iOS**.

---

## 🌐 1. Free Deployment on Vercel

The application is already configured with `vercel.json` for SPA routing and PWA caching.

### Option A: Via GitHub & Vercel Dashboard (Recommended)

1. **Initialize Git & Push to GitHub:**
   ```bash
   git init
   git add .
   git commit -m "feat: Daily Macro Tracker PWA release"
   # Create a free repository on GitHub and run:
   git remote add origin https://github.com/<your-username>/<repo-name>.git
   git branch -M main
   git push -u origin main
   ```

2. **Deploy on Vercel (Free):**
   - Go to [vercel.com](https://vercel.com) and sign in with GitHub.
   - Click **"Add New..."** → **"Project"**.
   - Select your `macros-calculator` repository from the list.
   - Vercel automatically detects:
     - **Framework Preset:** Vite
     - **Build Command:** `npm run build`
     - **Output Directory:** `dist`
   - Click **"Deploy"**.
   - Within ~30 seconds, your application will be live at `https://<your-project-name>.vercel.app` with free automatic SSL/HTTPS!

---

### Option B: Via Vercel CLI (Direct Terminal Deployment)

If you have or want to use the Vercel CLI:
```bash
# 1. Login to Vercel (free)
npx vercel login

# 2. Deploy directly
npx vercel --prod
```
Answer the prompts (defaults are pre-configured in `vercel.json`).

---

## 📱 2. How to Install on Mobile Devices (Free)

Once published online at your HTTPS URL (e.g. `https://your-macro-tracker.vercel.app`):

### 🤖 Android (Google Chrome)
1. Open your live URL in **Google Chrome** on your Android phone.
2. An **"Install Daily Macro Tracker"** banner will appear at the bottom. Tap **Install**.
3. *Alternative:* Tap the Chrome **three-dots menu (⋮)** in the top right → Select **"Install app"** or **"Add to Home screen"**.
4. The custom icon will be added to your home screen. When opened, it runs in **standalone mode** with **no browser address bar** and full offline functionality!

---

### 🍏 iPhone & iPad (Apple Safari)
1. Open your live URL in **Safari** on your iPhone.
2. Tap the **Share** button (the square with an arrow pointing upward ⬆) in the bottom toolbar.
3. Scroll down the share sheet and tap **"Add to Home Screen"** (+ icon).
4. Confirm the name **"Macro Tracker"** and tap **Add** in the top-right corner.
5. The app icon will appear on your iOS home screen with the custom icon and launch in full-screen standalone mode with safe-area notch support!

---

## 🔒 3. Data Safety & Backup (JSON Export/Import)

- **Local Persistence:** All meal checklists, targets, custom foods, favorites, and history are stored permanently in your device's **IndexedDB** and **LocalStorage**.
- **Offline Access:** The Service Worker precaches the application shell. You can log meals with airplane mode or no internet.
- **Backup & Migration:**
  - Click the **"Edit Goals"** (gear/target) icon in the navigation.
  - Under **Data Backup & Transfer**, click **"Export Backup (JSON)"** to download a snapshot of all your entries.
  - On a new phone or browser, click **"Import Backup"** and select the JSON file to restore your entire history instantly!
