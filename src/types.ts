export type AppCategory =
  | 'Business'
  | 'Education'
  | 'Games'
  | 'Productivity'
  | 'Tools'
  | 'Entertainment'
  | 'Others';

export const APP_CATEGORIES: AppCategory[] = [
  'Business',
  'Education',
  'Games',
  'Productivity',
  'Tools',
  'Entertainment',
  'Others',
];

export type EnquiryStatus = 'new' | 'contacted' | 'archived';

export interface AppListing {
  id: string;
  name: string;
  category: AppCategory;
  shortDescription: string;
  description: string;
  version: string;
  fileSize: string;
  developer: string;
  iconUrl: string;
  apkUrl: string;
  screenshots: string[];
  featured: boolean;
  published: boolean;
  ownerId: string;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface AppFormPayload {
  name: string;
  category: AppCategory;
  shortDescription: string;
  description: string;
  version: string;
  fileSize: string;
  developer: string;
  iconUrl: string;
  apkUrl: string;
  screenshots: string[];
  featured: boolean;
  published: boolean;
}

export interface ProjectEnquiry {
  id: string;
  fullName: string;
  whatsappPhone: string;
  appType: string;
  ideaDescription: string;
  estimatedBudget: string;
  additionalRequirements: string;
  status: EnquiryStatus;
  createdAtMs: number;
}

export interface EnquiryFormPayload {
  fullName: string;
  whatsappPhone: string;
  appType: string;
  ideaDescription: string;
  estimatedBudget: string;
  additionalRequirements: string;
}

export interface AppComment {
  id: string;
  authorName: string;
  commentText: string;
  rating: number;
  createdAtMs: number;
}

export interface CommentFormPayload {
  authorName: string;
  commentText: string;
  rating: number;
}

export const CONTACT_EMAIL = 'auwalhashimsaad47@gmail.com';
export const OWNER_EMAIL = 'auwalhashimsaad47@gmail.com';
export const ALLOWED_OWNER_EMAILS = [
  'auwalhashimsaad47@gmail.com',
  '1auwalhashimsaad47@gmail.com',
] as const;

export function isOwnerEmail(email?: string | null): boolean {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  return (ALLOWED_OWNER_EMAILS as readonly string[]).includes(normalized);
}

export const WHATSAPP_BASE_URL = 'https://wa.me/2349168041310';
export const WHATSAPP_DISPLAY_NUMBER = '+234 916 804 1310';

export function buildWhatsAppUrl(message: string): string {
  return `${WHATSAPP_BASE_URL}?text=${encodeURIComponent(message)}`;
}

export const APP_LIMITS = {
  nameMin: 2,
  nameMax: 100,
  shortDescriptionMin: 5,
  shortDescriptionMax: 220,
  descriptionMin: 10,
  descriptionMax: 4000,
  versionMin: 1,
  versionMax: 40,
  fileSizeMin: 1,
  fileSizeMax: 40,
  developerMin: 2,
  developerMax: 100,
  urlMax: 1000,
  screenshotsMax: 6,
} as const;

export const ENQUIRY_LIMITS = {
  fullNameMin: 2,
  fullNameMax: 120,
  phoneMin: 7,
  phoneMax: 30,
  appTypeMin: 2,
  appTypeMax: 80,
  ideaMin: 10,
  ideaMax: 3000,
  budgetMax: 100,
  requirementsMax: 2000,
} as const;

export const COMMENT_LIMITS = {
  authorMin: 2,
  authorMax: 60,
  textMin: 3,
  textMax: 1000,
} as const;

export function isSafeAssetUrl(raw: string): boolean {
  const val = raw.trim();
  if (!val) return false;
  if (val.startsWith('/uploads/')) return true;
  try {
    const parsed = new URL(val);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}
