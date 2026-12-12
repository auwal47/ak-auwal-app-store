<<<<<<< HEAD
# AK AUWAL APP STORE

**"Your Idea. My Creativity. Your Own App."**

AK AUWAL APP STORE is a full-stack, mobile-first Android application marketplace and custom Android development studio built with React, TypeScript, Tailwind CSS, Express, and Firebase (Firestore + Google Authentication).

---

## Architecture & Security Roadmap

1. **Frontend Storefront (`src/`)**
   - Public marketplace displaying published Android apps with real-time search, category filtering (`Business`, `Education`, `Games`, `Productivity`, `Tools`, `Entertainment`, `Others`), featured releases, screenshot lightbox, and direct APK download links.
   - Custom Android development showcase and validated Customer Project Request Form with WhatsApp handoff (`+234 916 804 1310`).
2. **Backend Express Server (`server.ts`)**
   - Verifies Firebase ID tokens using `firebase-admin/auth` (`verifyIdToken`) and enforces verified owner email authorization (`OWNER_EMAIL`).
   - Handles multipart uploads (`POST /api/upload`) for app icons, screenshots, and `.apk` packages into `uploads/` with MIME/extension checks, size limits, and path traversal protection.
   - Serves `.apk` files with `application/vnd.android.package-archive` headers for seamless installation on Android browsers.
   - Provides rate-limited anti-spam validation (`POST /api/validate-enquiry`) for customer project requests.
3. **Database & Rules (`firebase-blueprint.json`, `firestore.rules`)**
   - `/apps/{appId}`: Publicly readable only when `published == true`; create, update, and delete restricted strictly to the verified store owner.
   - `/enquiries/{enquiryId}`: Customers can create valid enquiries (`status == 'new'`); reading, updating status, and deleting enquiries are restricted strictly to the verified store owner.

---

## Running Locally

1. Install dependencies:
   ```bash
   npm install
   ```
2. Ensure `firebase-applet-config.json` is present (already provisioned) and configure optional environment overrides in `.env` based on `.env.example`:
   ```env
   OWNER_EMAIL="auwalhashimsaad47@gmail.com"
   ```
3. Start the full-stack server (Express + Vite on port 3000):
   ```bash
   npm run dev
   ```
4. Build for production:
   ```bash
   npm run build
   npm start
   ```

---

## Setting Up & Managing the Owner Account (From Your Android Phone)

- **Owner Authentication**: Your store uses Firebase Google Sign-In with `auwalhashimsaad47@gmail.com` configured as the verified owner in `firestore.rules` and `server.ts`. Never store passwords in source code.
- **Adding Apps from Android**:
  1. Open your published website in Chrome on your Android phone.
  2. Tap the menu icon (`☰`) and select **Owner Admin Dashboard**.
  3. Sign in with Google using `auwalhashimsaad47@gmail.com`.
  4. Tap **Add New App**, upload your `.apk` file (or paste a permanent download link like a GitHub Releases URL), upload your app icon and screenshots from your Android gallery, and tap **Publish Application**.
- **Note on File Persistence**: Uploaded files saved to `/uploads/` live on the active application server. If you deploy to ephemeral cloud containers (such as Cloud Run), host long-term `.apk` files on GitHub Releases or cloud storage and paste the direct download link into the **APK Download Link** field so downloads always remain available across container restarts.
