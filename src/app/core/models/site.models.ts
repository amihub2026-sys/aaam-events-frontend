export interface EventCategory {
  slug: string;
  title: string;
  eyebrow: string;
  intro: string;
  heroImage: string;
  programs: string[];
}
export interface GalleryPhoto {
  _id: string;

  title: string;

  altText: string;

  section: 'HOME' | 'ABOUT' | 'EVENT';

  eventType: string;

  imageUrl: string;

  imageKey: string;

  displayOrder: number;

  active: boolean;

  createdAt?: string;

  updatedAt?: string;
}
export interface Enquiry {
  name: string;
  phone: string;
  email?: string;
  eventType: string;
  eventDate?: string;
  venue?: string;
  guests?: number | null;
  requirements?: string[];
  message?: string;
}
