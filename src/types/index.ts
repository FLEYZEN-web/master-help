export type ServiceCategoryId =
  | "plumbing"
  | "electrical"
  | "household"
  | "windows-doors"
  | "other";

export interface ServiceItem {
  id: string;
  category: ServiceCategoryId;
  name: string;
  priceFrom: number | null; // null means "договорная" (negotiable)
  priceLabel?: string; // optional override e.g. "договорная" or "бесплатно"
  unit?: string;
  description: string;
  isPopular?: boolean;
  isActive: boolean;
}

export interface SiteSettings {
  brandName: string;
  domain: string;
  tagline: string;
  phonePrimary: string;
  phonePrimaryRaw: string;
  phoneSecondary: string;
  phoneSecondaryRaw: string;
  email: string;
  consumerEmail: string;
  workHours: string;
  region: string;
  urgentArrivalMinutes: string;
  minPriceByn: number;
  telegramBotToken: string;
  telegramChatId: string;
  telegramContactUrl?: string;
  viberContactUrl?: string;
  eripServiceCode: string;
  eripAccountNumber: string;
  legalEntity: {
    name: string;
    unp: string;
    registration: string;
    address: string;
    iban: string;
    bank: string;
    bic: string;
    regulatorPhone: string;
    hiringPhone: string;
    hiringHours: string;
  };
}

export type LeadStatus = "new" | "in_progress" | "completed" | "cancelled";

export interface LeadRecord {
  id: string;
  name: string;
  phone: string;
  service?: string;
  district?: string;
  message?: string;
  sourcePage: string;
  createdAt: string;
  status: LeadStatus;
  telegramSent: boolean;
  telegramError?: string;
  hasPhoto?: boolean;
  photoFilename?: string;
}

export interface SeoServicePage {
  slug: string;
  navTitle: string;
  h1: string;
  metaTitle: string;
  metaDescription: string;
  priceFrom: number;
  shortDescription: string;
  introText: string;
  categoryFilter: ServiceCategoryId | "all";
  featuredKeywords: string[];
  image: string;
  highlights: string[];
  faq: { question: string; answer: string }[];
}
