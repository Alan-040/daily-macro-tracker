# ⚡ Daily Macro Tracker (`MacroPulse`) — Progressive Web App (PWA)

A responsive, installable **Progressive Web App (PWA)** built with **React 18**, **Vite**, and **Tailwind CSS**. Optimized for lean muscle hypertrophy and daily nutrition tracking, installable on **Android** and **iOS** completely free, and ready for one-click deployment to **Vercel**.

---

## 📱 Mobile App & PWA Features

### 1. Progressive Web App (PWA)
- **Web App Manifest (`public/manifest.json`):** Configured with application name **"Daily Macro Tracker"**, `standalone` display mode, `#080d1a` background, and `#0b0f19` theme color.
- **Service Worker (`public/sw.js`):** Offline precaching of static shell, assets, and icons; network-first navigation fallback for seamless offline page refreshes.
- **Multi-Resolution Icons:**
  - `icon-192.png` & `icon-512.png` (Standard Android icons)
  - `icon-maskable-192.png` & `icon-maskable-512.png` (Android adaptive maskable icons)
  - `apple-touch-icon.png` (180x180 for iOS Safari home screen)
  - `favicon-32x32.png` & `favicon-16x16.png` & `favicon.svg`
- **In-App Install Banner & Guide:** Dynamic `beforeinstallprompt` hook with one-click install button + interactive guide for Android (Chrome) and iOS (Safari).

### 2. Android & iOS Mobile Support
- **Android (Chrome):** Installs as a standalone native-like application with no browser URL bar, custom splash screen, and full offline access.
- **iPhone (Safari):** Apple touch icons, apple mobile web app metadata, `standalone` mode, and notch/dynamic island safe-area padding (`env(safe-area-inset-top)`).
- **In-App Installation Guide:** Accessible at any time from the top navigation or footer.

### 3. Data Persistence & Backup (IndexedDB + JSON Backup)
- **Persistent Storage:** Uses **IndexedDB** (`MacroPulseDB`) with dual-write to **LocalStorage**.
- **Data Durability:** Closing or updating the app does NOT clear food entries, targets, or daily logs.
- **JSON Backup System:** Export your entire database to a `.json` file and restore it on any device via the **Import Backup** tool in the Goals settings modal.

---

## 🎯 Daily Nutrition Targets (Customizable)

- **Calories:** `2,550 kcal`
- **Protein:** `125 g`
- **Carbohydrates:** `355 g`
- **Fat:** `70 g`
- **Fiber:** `30 g`

---

## 🚀 Free Vercel Deployment

1. Push your repository to **GitHub**:
   ```bash
   git add .
   git commit -m "feat: PWA mobile app upgrade"
   git push origin main
   ```
2. Go to [vercel.com](https://vercel.com), click **Add New Project**, and select this repository.
3. Vercel automatically detects **Vite** and uses `npm run build` with output directory `dist`.
4. Click **Deploy**. Your app will be live with free automatic HTTPS/SSL in under a minute!
5. See [DEPLOYMENT.md](file:///d:/placement-projects/macros-calculator/DEPLOYMENT.md) for full instructions.

---

## 🧪 Automated Testing

All 55 automated unit, calculation, and PWA configuration tests pass:
```bash
node test-app.js
```

---

## 🏃 Local Commands

```bash
# Run development server
npm run dev

# Build production bundle
npm run build

# Preview production build locally
npm run preview -- --port 4173 --host
```
Local preview is running at **`http://localhost:4173/`**.
