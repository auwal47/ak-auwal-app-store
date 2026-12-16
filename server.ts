import express, { type NextFunction, type Request, type Response } from 'express';
import rateLimit from 'express-rate-limit';
import multer from 'multer';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import dotenv from 'dotenv';
import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const OWNER_EMAIL = (process.env.OWNER_EMAIL || 'auwalhashimsaad47@gmail.com').trim().toLowerCase();
const ALLOWED_OWNER_EMAILS = new Set([
  OWNER_EMAIL,
  'auwalhashimsaad47@gmail.com',
  '1auwalhashimsaad47@gmail.com',
]);

const ROOT_DIR = process.cwd();
const UPLOADS_DIR = path.resolve(ROOT_DIR, 'uploads');
const SUBFOLDERS = ['icons', 'screenshots', 'apks'] as const;

for (const folder of SUBFOLDERS) {
  fs.mkdirSync(path.join(UPLOADS_DIR, folder), { recursive: true });
}

interface FirebaseConfigFile {
  projectId?: string;
}

function loadFirebaseProjectId(): string | undefined {
  const configPath = path.resolve(ROOT_DIR, 'firebase-applet-config.json');
  if (!fs.existsSync(configPath)) return undefined;
  try {
    const raw = fs.readFileSync(configPath, 'utf-8');
    const parsed = JSON.parse(raw) as FirebaseConfigFile;
    if (parsed.projectId && parsed.projectId !== 'remixed-project-id') {
      return parsed.projectId;
    }
  } catch (err) {
    console.error('Failed to read firebase-applet-config.json:', err);
  }
  return undefined;
}

const projectId = loadFirebaseProjectId();
const adminApp = projectId
  ? getApps().length
    ? getApp()
    : initializeApp({ projectId })
  : null;
const adminAuth = adminApp ? getAuth(adminApp) : null;

interface AuthenticatedRequest extends Request {
  ownerUid?: string;
  ownerEmail?: string;
}

async function requireOwner(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  if (!adminAuth) {
    res.status(503).json({ error: 'Authentication service is not configured yet.' });
    return;
  }

  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Sign in required. Missing authorization token.' });
    return;
  }

  const idToken = authHeader.slice('Bearer '.length).trim();
  if (!idToken) {
    res.status(401).json({ error: 'Invalid authorization token.' });
    return;
  }

  try {
    const decoded = await adminAuth.verifyIdToken(idToken);
    const email = (decoded.email || '').trim().toLowerCase();
    if (!decoded.email_verified || !ALLOWED_OWNER_EMAILS.has(email)) {
      res.status(403).json({ error: 'Access denied. Only the verified store owner can perform this action.' });
      return;
    }
    req.ownerUid = decoded.uid;
    req.ownerEmail = email;
    next();
  } catch {
    res.status(401).json({ error: 'Your session has expired or is invalid. Please sign in again.' });
  }
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  const mb = kb / 1024;
  if (mb < 1024) return `${mb.toFixed(1)} MB`;
  const gb = mb / 1024;
  return `${gb.toFixed(2)} GB`;
}


const GITHUB_OWNER = 'auwal47';
const GITHUB_REPO = 'ak-auwal-app-store';
const GITHUB_RELEASE_TAG = 'app-store-assets';

class GitHubApiError extends Error {
  public status: number;

  constructor(status: number) {
    super('GitHub file storage request failed.');
    this.name = 'GitHubApiError';
    this.status = status;
  }
}

async function githubRequest(url: string, options: RequestInit = {}): Promise<any> {
  const token = process.env.GITHUB_TOKEN;
  if (!token) throw new Error('GitHub storage is not configured on the server.');

  const response = await fetch(url, {
    ...options,
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'X-GitHub-Api-Version': '2022-11-28',
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    console.error('GitHub API error:', response.status, data.message || 'Request failed');
    throw new GitHubApiError(response.status);
  }
  return data;
}

async function getGitHubRelease(): Promise<any> {
  const base = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}`;
  try {
    return await githubRequest(`${base}/releases/tags/${GITHUB_RELEASE_TAG}`);
  } catch (err) {
    if (!(err instanceof GitHubApiError) || err.status !== 404) {
      throw err;
    }

    return await githubRequest(`${base}/releases`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        tag_name: GITHUB_RELEASE_TAG,
        name: 'AK Auwal App Store Assets',
        body: 'Permanent app files, icons and screenshots for AK Auwal App Store.',
        draft: false,
        prerelease: false,
      }),
    });
  }
}

async function uploadToGitHubRelease(file: Express.Multer.File, filename: string): Promise<string> {
  const release = await getGitHubRelease();
  const uploadUrl = `https://uploads.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/releases/${release.id}/assets?name=${encodeURIComponent(filename)}`;

  const asset = await githubRequest(uploadUrl, {
    method: 'POST',
    headers: {
      'Content-Type': file.mimetype || 'application/octet-stream',
      'Content-Length': String(file.size),
    },
    body: file.buffer as unknown as BodyInit,
  });

  if (!asset.browser_download_url) {
    throw new Error('GitHub did not return a download URL.');
  }
  return asset.browser_download_url;
}

const IMAGE_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.webp']);
const IMAGE_MIMES = new Set(['image/png', 'image/jpeg', 'image/webp']);
const APK_EXTENSIONS = new Set(['.apk']);

const uploadMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 100 * 1024 * 1024, // 100 MB max (for APKs)
  },
});

const uploadRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many uploads. Please wait a few minutes and try again.' },
});

const enquiryRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 8,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests submitted from this connection. Please wait 15 minutes or message us on WhatsApp.' },
});

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', store: 'AK AUWAL APP STORE' });
  });

  // Protected Owner File Upload Route (Icons, Screenshots, APK files)
  app.post(
    '/api/upload',
    uploadRateLimiter,
    requireOwner,
    (req, res, next) => {
      uploadMiddleware.single('file')(req, res, (err) => {
        if (err instanceof multer.MulterError) {
          if (err.code === 'LIMIT_FILE_SIZE') {
            res.status(413).json({ error: 'File is too large. Maximum allowed size is 100 MB.' });
            return;
          }
          res.status(400).json({ error: err.message });
          return;
        }
        if (err) {
          res.status(400).json({ error: 'Upload failed. Please check the file and try again.' });
          return;
        }
        next();
      });
    },
    async (req: AuthenticatedRequest, res: Response) => {
      const file = req.file;
      const kindRaw = typeof req.body?.kind === 'string' ? req.body.kind : typeof req.query?.kind === 'string' ? req.query.kind : '';
      const kind = kindRaw.trim().toLowerCase();

      if (!file) {
        res.status(400).json({ error: 'No file provided.' });
        return;
      }

      if (!['icon', 'screenshot', 'apk'].includes(kind)) {
        res.status(400).json({ error: 'Invalid upload kind. Must be icon, screenshot, or apk.' });
        return;
      }

      const ext = path.extname(file.originalname || '').toLowerCase();

      if (kind === 'icon' || kind === 'screenshot') {
        if (!IMAGE_EXTENSIONS.has(ext) || !IMAGE_MIMES.has(file.mimetype)) {
          res.status(400).json({ error: 'Images must be PNG, JPG, or WebP format.' });
          return;
        }
        if (file.size > 5 * 1024 * 1024) {
          res.status(413).json({ error: 'Image size must be 5 MB or less.' });
          return;
        }
      } else if (kind === 'apk') {
        if (!APK_EXTENSIONS.has(ext)) {
          res.status(400).json({ error: 'Only .apk Android package files are allowed here.' });
          return;
        }
      }

      const folder = kind === 'icon' ? 'icons' : kind === 'screenshot' ? 'screenshots' : 'apks';
      const safeFolderDir = path.resolve(UPLOADS_DIR, folder);
      const baseName = path
        .basename(file.originalname || 'file', ext)
        .replace(/[^a-zA-Z0-9_-]/g, '_')
        .slice(0, 40) || 'app';
      const uniqueName = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}-${baseName}${ext}`;
      const destination = path.resolve(safeFolderDir, uniqueName);

      if (!destination.startsWith(safeFolderDir + path.sep)) {
        res.status(400).json({ error: 'Invalid destination path.' });
        return;
      }

      try {
        const downloadUrl = await uploadToGitHubRelease(file, uniqueName);
        res.status(201).json({
          url: downloadUrl,
          filename: uniqueName,
          sizeBytes: file.size,
          formattedSize: formatFileSize(file.size),
        });
      } catch (err) {
        console.error('Failed to save uploaded file to GitHub:', err);
        res.status(502).json({
          error: err instanceof Error ? err.message : 'Could not save file to permanent storage.',
        });
      }
    },
  );

  // Protected Owner Upload Cleanup Route
  app.delete('/api/upload', requireOwner, async (req: AuthenticatedRequest, res: Response) => {
    const url = typeof req.body?.url === 'string' ? req.body.url.trim() : '';

    try {
      if (url.startsWith('/uploads/')) {
        const relative = url.slice('/uploads/'.length);
        const targetPath = path.resolve(UPLOADS_DIR, relative);

        if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
          res.status(400).json({ error: 'Invalid file path.' });
          return;
        }

        if (fs.existsSync(targetPath)) {
          await fs.promises.unlink(targetPath);
        }
        res.json({ deleted: true });
        return;
      }

      const githubPrefix = `https://github.com/${GITHUB_OWNER}/${GITHUB_REPO}/releases/download/${GITHUB_RELEASE_TAG}/`;

      if (!url.startsWith(githubPrefix)) {
        res.status(400).json({ error: 'Only this store’s uploaded files can be removed.' });
        return;
      }

      const release = await getGitHubRelease();
      const assets = Array.isArray(release.assets) ? release.assets : [];
      const asset = assets.find((item: any) => item.browser_download_url === url);

      if (!asset) {
        res.status(404).json({ error: 'GitHub release file was not found.' });
        return;
      }

      await githubRequest(
        `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/releases/assets/${asset.id}`,
        { method: 'DELETE' },
      );

      res.json({ deleted: true });
    } catch (err) {
      console.error('Failed to remove uploaded file:', err);
      res.status(502).json({ error: 'Could not remove the uploaded file.' });
    }
  });

  // Anti-Spam & Input Validation Gate for Customer Enquiries
  app.post('/api/validate-enquiry', enquiryRateLimiter, (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown>;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ error: 'Invalid request payload.' });
      return;
    }

    // Honeypot trap
    if (typeof body.website === 'string' && body.website.trim().length > 0) {
      res.status(400).json({ error: 'Submission rejected.' });
      return;
    }

    // Minimum human interaction time check (1.2s)
    if (typeof body.elapsedMs === 'number' && body.elapsedMs < 1200) {
      res.status(429).json({ error: 'Please review your project details before submitting.' });
      return;
    }

    const fullName = typeof body.fullName === 'string' ? body.fullName.trim() : '';
    const whatsappPhone = typeof body.whatsappPhone === 'string' ? body.whatsappPhone.trim() : '';
    const appType = typeof body.appType === 'string' ? body.appType.trim() : '';
    const ideaDescription = typeof body.ideaDescription === 'string' ? body.ideaDescription.trim() : '';
    const estimatedBudget = typeof body.estimatedBudget === 'string' ? body.estimatedBudget.trim() : '';
    const additionalRequirements = typeof body.additionalRequirements === 'string' ? body.additionalRequirements.trim() : '';

    if (fullName.length < 2 || fullName.length > 120) {
      res.status(400).json({ error: 'Please enter your full name (2 to 120 characters).' });
      return;
    }
    if (!/^[+0-9\s\-()]{7,30}$/.test(whatsappPhone)) {
      res.status(400).json({ error: 'Please enter a valid WhatsApp phone number.' });
      return;
    }
    if (appType.length < 2 || appType.length > 80) {
      res.status(400).json({ error: 'Please select or enter the type of app you want.' });
      return;
    }
    if (ideaDescription.length < 10 || ideaDescription.length > 3000) {
      res.status(400).json({ error: 'Please describe your app idea (at least 10 characters).' });
      return;
    }
    if (estimatedBudget.length > 100 || additionalRequirements.length > 2000) {
      res.status(400).json({ error: 'Optional fields exceed allowed length.' });
      return;
    }

    res.json({ ok: true });
  });

  // Anti-Spam & Input Validation Gate for Visitor App Comments
  app.post('/api/validate-comment', enquiryRateLimiter, (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown>;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ error: 'Invalid comment payload.' });
      return;
    }

    if (typeof body.website === 'string' && body.website.trim().length > 0) {
      res.status(400).json({ error: 'Comment rejected.' });
      return;
    }

    if (typeof body.elapsedMs === 'number' && body.elapsedMs < 800) {
      res.status(429).json({ error: 'Please wait a moment before posting your comment.' });
      return;
    }

    const authorName = typeof body.authorName === 'string' ? body.authorName.trim() : '';
    const commentText = typeof body.commentText === 'string' ? body.commentText.trim() : '';
    const rating = typeof body.rating === 'number' ? body.rating : Number(body.rating);

    if (authorName.length < 2 || authorName.length > 60) {
      res.status(400).json({ error: 'Please enter your name (2 to 60 characters).' });
      return;
    }
    if (commentText.length < 3 || commentText.length > 1000) {
      res.status(400).json({ error: 'Comment must be between 3 and 1,000 characters.' });
      return;
    }
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      res.status(400).json({ error: 'Please select a star rating from 1 to 5.' });
      return;
    }

    res.json({ ok: true });
  });

  // Safe static serving for uploaded icons, screenshots, and APKs
  app.use(
    '/uploads',
    express.static(UPLOADS_DIR, {
      fallthrough: false,
      setHeaders: (res, filePath) => {
        res.setHeader('X-Content-Type-Options', 'nosniff');
        if (filePath.toLowerCase().endsWith('.apk')) {
          res.setHeader('Content-Type', 'application/vnd.android.package-archive');
          res.setHeader('Content-Disposition', `attachment; filename="${path.basename(filePath)}"`);
        }
      },
    }),
  );

  // Error handler for missing files in /uploads
  app.use('/uploads', (_err: Error, _req: Request, res: Response, _next: NextFunction) => {
    res.status(404).json({ error: 'Requested file not found.' });
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(ROOT_DIR, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AK AUWAL APP STORE server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
