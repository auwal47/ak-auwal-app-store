import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  APP_CATEGORIES,
  APP_LIMITS,
  type AppCategory,
  type AppComment,
  type AppFormPayload,
  type AppListing,
  COMMENT_LIMITS,
  type CommentFormPayload,
  ENQUIRY_LIMITS,
  type EnquiryFormPayload,
  type EnquiryStatus,
  isSafeAssetUrl,
  type ProjectEnquiry,
} from '../types';

function toMillis(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  if (typeof val === 'number') return val;
  return Date.now();
}

function generateId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now()}_${rand}`;
}

function mapDocToApp(id: string, data: Record<string, unknown>): AppListing {
  const rawCategory = String(data.category || 'Others') as AppCategory;
  const category = APP_CATEGORIES.includes(rawCategory) ? rawCategory : 'Others';
  return {
    id,
    name: String(data.name || ''),
    category,
    shortDescription: String(data.shortDescription || ''),
    description: String(data.description || ''),
    version: String(data.version || '1.0.0'),
    fileSize: String(data.fileSize || ''),
    developer: String(data.developer || 'AK AUWAL'),
    iconUrl: String(data.iconUrl || ''),
    apkUrl: String(data.apkUrl || ''),
    screenshots: Array.isArray(data.screenshots)
      ? data.screenshots.filter((s): s is string => typeof s === 'string').slice(0, APP_LIMITS.screenshotsMax)
      : [],
    featured: Boolean(data.featured),
    published: Boolean(data.published),
    ownerId: String(data.ownerId || ''),
    createdAtMs: toMillis(data.createdAt),
    updatedAtMs: toMillis(data.updatedAt),
  };
}

function mapDocToEnquiry(id: string, data: Record<string, unknown>): ProjectEnquiry {
  const rawStatus = String(data.status || 'new');
  const status: EnquiryStatus =
    rawStatus === 'contacted' || rawStatus === 'archived' ? rawStatus : 'new';
  return {
    id,
    fullName: String(data.fullName || ''),
    whatsappPhone: String(data.whatsappPhone || ''),
    appType: String(data.appType || ''),
    ideaDescription: String(data.ideaDescription || ''),
    estimatedBudget: String(data.estimatedBudget || ''),
    additionalRequirements: String(data.additionalRequirements || ''),
    status,
    createdAtMs: toMillis(data.createdAt),
  };
}

export function validateAppForm(input: AppFormPayload): string | null {
  const name = input.name.trim();
  const shortDesc = input.shortDescription.trim();
  const desc = input.description.trim();
  const version = input.version.trim();
  const fileSize = input.fileSize.trim();
  const developer = input.developer.trim();
  const iconUrl = input.iconUrl.trim();
  const apkUrl = input.apkUrl.trim();

  if (name.length < APP_LIMITS.nameMin || name.length > APP_LIMITS.nameMax) {
    return `App name must be between ${APP_LIMITS.nameMin} and ${APP_LIMITS.nameMax} characters.`;
  }
  if (!APP_CATEGORIES.includes(input.category)) {
    return 'Please select a valid category.';
  }
  if (
    shortDesc.length < APP_LIMITS.shortDescriptionMin ||
    shortDesc.length > APP_LIMITS.shortDescriptionMax
  ) {
    return `Short description must be between ${APP_LIMITS.shortDescriptionMin} and ${APP_LIMITS.shortDescriptionMax} characters.`;
  }
  if (desc.length < APP_LIMITS.descriptionMin || desc.length > APP_LIMITS.descriptionMax) {
    return `Full description must be between ${APP_LIMITS.descriptionMin} and ${APP_LIMITS.descriptionMax} characters.`;
  }
  if (
    version.length < APP_LIMITS.versionMin ||
    version.length > APP_LIMITS.versionMax ||
    !/^[a-zA-Z0-9._\-\s]+$/.test(version)
  ) {
    return 'Version may contain letters, numbers, dots, spaces, underscores, or hyphens (e.g., 1.0.0).';
  }
  if (fileSize.length < APP_LIMITS.fileSizeMin || fileSize.length > APP_LIMITS.fileSizeMax) {
    return 'Please enter the APK file size (e.g., 14.5 MB).';
  }
  if (developer.length < APP_LIMITS.developerMin || developer.length > APP_LIMITS.developerMax) {
    return `Developer name must be between ${APP_LIMITS.developerMin} and ${APP_LIMITS.developerMax} characters.`;
  }
  if (iconUrl && (!isSafeAssetUrl(iconUrl) || iconUrl.length > APP_LIMITS.urlMax)) {
    return 'App icon URL must be a valid http(s) link or uploaded file.';
  }
  if (!apkUrl || !isSafeAssetUrl(apkUrl) || apkUrl.length > APP_LIMITS.urlMax) {
    return 'Please upload an APK file or provide a valid http(s) APK download link.';
  }
  if (input.screenshots.length > APP_LIMITS.screenshotsMax) {
    return `Maximum ${APP_LIMITS.screenshotsMax} screenshots allowed.`;
  }
  for (const shot of input.screenshots) {
    if (!isSafeAssetUrl(shot) || shot.length > APP_LIMITS.urlMax) {
      return 'All screenshot URLs must be valid http(s) links or uploaded images.';
    }
  }
  return null;
}

export async function fetchPublishedApps(): Promise<AppListing[]> {
  const path = 'apps';
  try {
    const q = query(collection(db, path), where('published', '==', true), limit(50));
    const snap = await getDocs(q);
    const list = snap.docs.map((d) => mapDocToApp(d.id, d.data() as Record<string, unknown>));
    return list.sort((a, b) => {
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      return b.createdAtMs - a.createdAtMs;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllAppsForOwner(): Promise<AppListing[]> {
  const path = 'apps';
  try {
    const q = query(collection(db, path), limit(100));
    const snap = await getDocs(q);
    const list = snap.docs.map((d) => mapDocToApp(d.id, d.data() as Record<string, unknown>));
    return list.sort((a, b) => b.updatedAtMs - a.updatedAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createAppListing(input: AppFormPayload, ownerUid: string): Promise<string> {
  const validationError = validateAppForm(input);
  if (validationError) throw new Error(validationError);

  const id = generateId('app');
  const path = `apps/${id}`;
  const cleanScreenshots = input.screenshots
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, APP_LIMITS.screenshotsMax);

  try {
    await setDoc(doc(db, 'apps', id), {
      name: input.name.trim().slice(0, APP_LIMITS.nameMax),
      category: input.category,
      shortDescription: input.shortDescription.trim().slice(0, APP_LIMITS.shortDescriptionMax),
      description: input.description.trim().slice(0, APP_LIMITS.descriptionMax),
      version: input.version.trim().slice(0, APP_LIMITS.versionMax),
      fileSize: input.fileSize.trim().slice(0, APP_LIMITS.fileSizeMax),
      developer: input.developer.trim().slice(0, APP_LIMITS.developerMax),
      iconUrl: input.iconUrl.trim().slice(0, APP_LIMITS.urlMax),
      apkUrl: input.apkUrl.trim().slice(0, APP_LIMITS.urlMax),
      screenshots: cleanScreenshots,
      featured: Boolean(input.featured),
      published: Boolean(input.published),
      ownerId: ownerUid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateAppListing(appId: string, input: AppFormPayload): Promise<void> {
  const validationError = validateAppForm(input);
  if (validationError) throw new Error(validationError);

  const path = `apps/${appId}`;
  const cleanScreenshots = input.screenshots
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, APP_LIMITS.screenshotsMax);

  try {
    await updateDoc(doc(db, 'apps', appId), {
      name: input.name.trim().slice(0, APP_LIMITS.nameMax),
      category: input.category,
      shortDescription: input.shortDescription.trim().slice(0, APP_LIMITS.shortDescriptionMax),
      description: input.description.trim().slice(0, APP_LIMITS.descriptionMax),
      version: input.version.trim().slice(0, APP_LIMITS.versionMax),
      fileSize: input.fileSize.trim().slice(0, APP_LIMITS.fileSizeMax),
      developer: input.developer.trim().slice(0, APP_LIMITS.developerMax),
      iconUrl: input.iconUrl.trim().slice(0, APP_LIMITS.urlMax),
      apkUrl: input.apkUrl.trim().slice(0, APP_LIMITS.urlMax),
      screenshots: cleanScreenshots,
      featured: Boolean(input.featured),
      published: Boolean(input.published),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteAppListing(appId: string): Promise<void> {
  const path = `apps/${appId}`;
  try {
    await deleteDoc(doc(db, 'apps', appId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function validateEnquiryForm(input: EnquiryFormPayload): string | null {
  const fullName = input.fullName.trim();
  const phone = input.whatsappPhone.trim();
  const appType = input.appType.trim();
  const idea = input.ideaDescription.trim();
  const budget = input.estimatedBudget.trim();
  const reqs = input.additionalRequirements.trim();

  if (fullName.length < ENQUIRY_LIMITS.fullNameMin || fullName.length > ENQUIRY_LIMITS.fullNameMax) {
    return 'Please enter your full name (at least 2 characters).';
  }
  if (
    phone.length < ENQUIRY_LIMITS.phoneMin ||
    phone.length > ENQUIRY_LIMITS.phoneMax ||
    !/^[+0-9\s\-()]{7,30}$/.test(phone)
  ) {
    return 'Please enter a valid WhatsApp phone number (e.g., +234 916 804 1310).';
  }
  if (appType.length < ENQUIRY_LIMITS.appTypeMin || appType.length > ENQUIRY_LIMITS.appTypeMax) {
    return 'Please specify the type of Android app you want.';
  }
  if (idea.length < ENQUIRY_LIMITS.ideaMin || idea.length > ENQUIRY_LIMITS.ideaMax) {
    return 'Please describe your app idea (at least 10 characters).';
  }
  if (budget.length > ENQUIRY_LIMITS.budgetMax) {
    return 'Estimated budget is too long.';
  }
  if (reqs.length > ENQUIRY_LIMITS.requirementsMax) {
    return 'Additional requirements must be under 2,000 characters.';
  }
  return null;
}

export async function submitProjectEnquiry(
  input: EnquiryFormPayload,
  elapsedMs: number,
  honeypot: string,
): Promise<string> {
  const validationError = validateEnquiryForm(input);
  if (validationError) throw new Error(validationError);

  const guardRes = await fetch('/api/validate-enquiry', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...input,
      elapsedMs,
      website: honeypot,
    }),
  });

  if (!guardRes.ok) {
    const errBody = (await guardRes.json().catch(() => ({}))) as { error?: string };
    throw new Error(errBody.error || 'Could not verify your request. Please try again.');
  }

  const id = generateId('enq');
  const path = `enquiries/${id}`;
  try {
    await setDoc(doc(db, 'enquiries', id), {
      fullName: input.fullName.trim().slice(0, ENQUIRY_LIMITS.fullNameMax),
      whatsappPhone: input.whatsappPhone.trim().slice(0, ENQUIRY_LIMITS.phoneMax),
      appType: input.appType.trim().slice(0, ENQUIRY_LIMITS.appTypeMax),
      ideaDescription: input.ideaDescription.trim().slice(0, ENQUIRY_LIMITS.ideaMax),
      estimatedBudget: input.estimatedBudget.trim().slice(0, ENQUIRY_LIMITS.budgetMax),
      additionalRequirements: input.additionalRequirements.trim().slice(0, ENQUIRY_LIMITS.requirementsMax),
      status: 'new',
      createdAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchEnquiriesForOwner(): Promise<ProjectEnquiry[]> {
  const path = 'enquiries';
  try {
    const q = query(collection(db, path), limit(100));
    const snap = await getDocs(q);
    const list = snap.docs.map((d) => mapDocToEnquiry(d.id, d.data() as Record<string, unknown>));
    return list.sort((a, b) => b.createdAtMs - a.createdAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateEnquiryStatus(enquiryId: string, status: EnquiryStatus): Promise<void> {
  const path = `enquiries/${enquiryId}`;
  try {
    await updateDoc(doc(db, 'enquiries', enquiryId), { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteEnquiry(enquiryId: string): Promise<void> {
  const path = `enquiries/${enquiryId}`;
  try {
    await deleteDoc(doc(db, 'enquiries', enquiryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export interface UploadResult {
  url: string;
  filename: string;
  sizeBytes: number;
  formattedSize: string;
}

export async function uploadAssetFile(
  file: File,
  kind: 'icon' | 'screenshot' | 'apk',
  idToken: string,
): Promise<UploadResult> {
  const formData = new FormData();
  formData.append('kind', kind);
  formData.append('file', file);

  const response = await fetch(`/api/upload?kind=${encodeURIComponent(kind)}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${idToken}`,
    },
    body: formData,
  });

  const payload = (await response.json().catch(() => ({}))) as Partial<UploadResult> & { error?: string };
  if (!response.ok || !payload.url) {
    throw new Error(payload.error || 'File upload failed.');
  }

  return {
    url: payload.url,
    filename: payload.filename || file.name,
    sizeBytes: payload.sizeBytes || file.size,
    formattedSize: payload.formattedSize || '',
  };
}

export async function fetchAppComments(appId: string): Promise<AppComment[]> {
  const path = `apps/${appId}/comments`;
  try {
    const q = query(collection(db, 'apps', appId, 'comments'), limit(50));
    const snap = await getDocs(q);
    const items: AppComment[] = snap.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      const rawRating = Number(data.rating);
      const rating = Number.isInteger(rawRating) && rawRating >= 1 && rawRating <= 5 ? rawRating : 5;
      return {
        id: d.id,
        authorName: String(data.authorName || ''),
        commentText: String(data.commentText || ''),
        rating,
        createdAtMs: toMillis(data.createdAt),
      };
    });
    return items.sort((a, b) => b.createdAtMs - a.createdAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export function validateCommentForm(input: CommentFormPayload): string | null {
  const authorName = input.authorName.trim();
  const commentText = input.commentText.trim();
  if (authorName.length < COMMENT_LIMITS.authorMin || authorName.length > COMMENT_LIMITS.authorMax) {
    return `Please enter your name (${COMMENT_LIMITS.authorMin} to ${COMMENT_LIMITS.authorMax} characters).`;
  }
  if (commentText.length < COMMENT_LIMITS.textMin || commentText.length > COMMENT_LIMITS.textMax) {
    return `Comment must be between ${COMMENT_LIMITS.textMin} and ${COMMENT_LIMITS.textMax} characters.`;
  }
  if (!Number.isInteger(input.rating) || input.rating < 1 || input.rating > 5) {
    return 'Please select a star rating from 1 to 5.';
  }
  return null;
}

export async function submitAppComment(
  appId: string,
  input: CommentFormPayload,
  elapsedMs: number,
  honeypot: string,
): Promise<AppComment> {
  const validationError = validateCommentForm(input);
  if (validationError) throw new Error(validationError);

  const guardRes = await fetch('/api/validate-comment', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...input,
      elapsedMs,
      website: honeypot,
    }),
  });

  if (!guardRes.ok) {
    const errBody = (await guardRes.json().catch(() => ({}))) as { error?: string };
    throw new Error(errBody.error || 'Could not post comment. Please try again.');
  }

  const commentId = generateId('cmt');
  const path = `apps/${appId}/comments/${commentId}`;
  const authorName = input.authorName.trim().slice(0, COMMENT_LIMITS.authorMax);
  const commentText = input.commentText.trim().slice(0, COMMENT_LIMITS.textMax);

  try {
    await setDoc(doc(db, 'apps', appId, 'comments', commentId), {
      authorName,
      commentText,
      rating: input.rating,
      createdAt: serverTimestamp(),
    });
    return {
      id: commentId,
      authorName,
      commentText,
      rating: input.rating,
      createdAtMs: Date.now(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteAppComment(appId: string, commentId: string): Promise<void> {
  const path = `apps/${appId}/comments/${commentId}`;
  try {
    await deleteDoc(doc(db, 'apps', appId, 'comments', commentId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

