export type Locale = "en" | "ta";
export interface Translated {
  en: string;
  ta: string;
}
export interface Background {
  type?: "image" | "video" | "color" | "none";
  imageUrl?: string;
  mobileImageUrl?: string;
  videoUrl?: string;
  posterUrl?: string;
  color?: string;
  overlayOpacity?: number;
  position?: string;
  effect?: "none" | "parallax" | "zoom" | "fade";
}
export interface PageSection {
  _id?: string;
  id?: string;
  pageKey: string;
  type: string;
  title: Translated;
  subtitle?: Translated;
  body?: Translated;
  items?: Array<{
  title: Translated;
  body?: Translated;
  imageUrl?: string;

  // Optional individual button for Cards and Services
  buttonText?: Translated;
  buttonUrl?: string;
}>;
   media?: MediaItem[];
  background?: Background;
  imageUrl?: string;
  // Playable video uploaded for a Video section
videoUrl?: string;
  imagePosition?: "left" | "right";
  buttonText?: Translated;
  buttonUrl?: string;
  displayOrder: number;
  active: boolean;
  settings?: Record<string, unknown>;
}
export interface CmsPage {
  _id?: string;
  pageKey: string;
  title: Translated;
  sections: PageSection[];
  active?: boolean;
  updatedAt?: string;
}
export interface EventNode {
  _id: string;
  eventId: string;
  parentId?: string | null;
  slug: string;
  title: Translated;
  description?: Translated;
  imageUrl?: string;
  background?: Background;
  displayOrder: number;
  active: boolean;
  services?: ServiceItem[];
}
export interface ServiceItem {
  _id?: string;
  title: Translated;
  description?: Translated;
  imageUrl?: string;
  active?: boolean;
  displayOrder?: number;
}
export interface EventItem {
  _id: string;
  slug: string;
  title: Translated;
  subtitle?: Translated;
  description?: Translated;
  imageUrl?: string;
  heroImageUrl?: string;
  featuredImageUrl?: string;
  background?: Background;
  featured?: boolean;
  featuredOrder?: number;
  active: boolean;
  displayOrder: number;
  sections?: PageSection[];
}
export interface MediaItem {
  _id: string;
  url: string;
  thumbnailUrl?: string;
  type: "image" | "video";
  title?: Translated;
  caption?: Translated;
  eventId?: string;
  nodeId?: string;
  active?: boolean;
  displayOrder?: number;
}
export interface PackageItem {
  _id: string;
  title: Translated;
  description?: Translated;
  features?: Translated[];
  price?: number;
  eventId?: string;
  nodeId?: string;
  active?: boolean;
  displayOrder?: number;
}
export interface Testimonial {
  _id: string;
  customerName: string;
  review: Translated;
  rating?: number;
  imageUrl?: string;
  videoUrl?: string;
  eventId?: string;
  featuredHome?: boolean;
  active?: boolean;
  displayOrder?: number;
}
export interface SpinPrize {
  id: string;
  label: Translated;
  color: string;
  weight?: number;
  active?: boolean;
}
export interface SpinCampaign {
  _id?: string;
  active: boolean;
  title: Translated;
  description?: Translated;
  mascotUrl?: string;
  maxSpins: number;
  prizes: SpinPrize[];
  terms?: Translated;
  startAt?: string;
  endAt?: string;
}
export interface SpinOutcome {
  prize: SpinPrize;
  reference: string;
  remaining: number;
  claimUrl?: string;
}
export interface Lead {
  _id?: string;
  name: string;
  phone: string;
  email?: string;
  eventId?: string;
  eventName?: string;
  eventDate?: string;
  message?: string;
  source?: string;
  status?: string;
  followUpAt?: string;
  notes?: string;
  createdAt?: string;
}
export interface AdminUser {
  _id: string;
  username: string;
  displayName?: string;
  role: "superadmin" | "admin" | "staff";
  active: boolean;
  permissions?: string[];
}
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  pagination?: { page: number; total: number; limit: number };
}
