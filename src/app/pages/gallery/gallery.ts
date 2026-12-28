
import {
  Component,
  HostListener,
  OnInit
} from '@angular/core';

import {
  GalleryStoreService
} from '../../core/services/gallery-store.service';

import {
  GalleryPhoto
} from '../../core/models/site.models';

@Component({
  selector: 'app-gallery',
  standalone: true,
  templateUrl: './gallery.html',
  styleUrls: [
    './gallery.css',
    './gallery.responsive.css'
  ]
})
export class Gallery implements OnInit {

  /* ==========================================
     EXISTING GALLERY DATA
  ========================================== */

  photos: GalleryPhoto[] = [];
  filtered: GalleryPhoto[] = [];

  filter = 'ALL';
  filters: string[] = ['ALL'];

  selected: GalleryPhoto | null = null;

  loading = false;
  errorMessage = '';

  /* ==========================================
     NEW GALLERY FEATURES
  ========================================== */

  searchQuery = '';

  layout: 'grid' | 'masonry' = 'grid';

  visibleCount = 12;

  selectedIndex = 0;

  constructor(
    private store: GalleryStoreService
  ) {}

  /* ==========================================
     INITIAL LOAD
  ========================================== */

  ngOnInit(): void {
    this.loadGallery();
  }

  /* ==========================================
     LOAD GALLERY FROM EXISTING API
  ========================================== */

  loadGallery(): void {

    this.loading = true;
    this.errorMessage = '';

    this.store.loadPublicGallery().subscribe({

      next: (response) => {

        this.photos = response.data || [];

        this.buildFilters();

        this.apply(this.filter);

        this.loading = false;
      },

      error: (error) => {

        this.loading = false;

        this.errorMessage =
          error?.error?.message ||
          'Unable to load gallery.';

      }

    });

  }

  /* ==========================================
     CREATE FILTERS FROM AVAILABLE DATA
  ========================================== */

  private buildFilters(): void {

    const categories = new Set<string>();

    this.photos.forEach(photo => {

      if (photo.eventType) {
        categories.add(photo.eventType);
      }

      if (photo.section) {
        categories.add(photo.section);
      }

    });

    this.filters = [
      'ALL',
      ...Array.from(categories)
        .filter(category => category !== 'ALL')
        .sort()
    ];

  }

  categoryLabel(value: string): string {

    if (value === 'ALL') {
      return 'All Moments';
    }

    return value
      .replace(/[-_]/g, ' ')
      .replace(/\b\w/g, char => char.toUpperCase());

  }

  /* ==========================================
     CATEGORY FILTER
  ========================================== */

  apply(filter: string): void {

    this.filter = filter;

    this.updateGallery();

  }

  /* ==========================================
     LIVE SEARCH
  ========================================== */

  search(value: string): void {

    this.searchQuery = value;

    this.updateGallery();

  }

  /* ==========================================
     FILTER + SEARCH COMBINED
  ========================================== */

  private updateGallery(): void {

    const query = this.searchQuery
      .trim()
      .toLowerCase();

    this.filtered = this.photos.filter(photo => {

      const matchesCategory =
        this.filter === 'ALL' ||
        photo.section === this.filter ||
        photo.eventType === this.filter;

      const searchText = [
        photo.title || '',
        photo.altText || '',
        photo.section || '',
        photo.eventType || ''
      ]
        .join(' ')
        .toLowerCase();

      const matchesSearch =
        !query || searchText.includes(query);

      return matchesCategory && matchesSearch;

    });

    this.visibleCount = 12;

    this.selected = null;

  }

  resetFilters(): void {

    this.filter = 'ALL';
    this.searchQuery = '';

    this.updateGallery();

  }

  /* ==========================================
     GRID / MASONRY SWITCH
  ========================================== */

  setLayout(value: 'grid' | 'masonry'): void {

    this.layout = value;

  }

  /* ==========================================
     LOAD MORE PHOTOS
  ========================================== */

  get visiblePhotos(): GalleryPhoto[] {

    return this.filtered.slice(0, this.visibleCount);

  }

  loadMore(): void {

    this.visibleCount += 12;

  }

  /* ==========================================
     FULL SCREEN IMAGE VIEWER
  ========================================== */

  openPhoto(photo: GalleryPhoto): void {

    this.selected = photo;

    this.selectedIndex =
      this.filtered.indexOf(photo);

  }

  closePhoto(): void {

    this.selected = null;

  }

  nextPhoto(): void {

    if (!this.selected || !this.filtered.length) {
      return;
    }

    this.selectedIndex =
      (this.selectedIndex + 1) %
      this.filtered.length;

    this.selected =
      this.filtered[this.selectedIndex];

  }

  previousPhoto(): void {

    if (!this.selected || !this.filtered.length) {
      return;
    }

    this.selectedIndex =
      (this.selectedIndex - 1 +
        this.filtered.length) %
      this.filtered.length;

    this.selected =
      this.filtered[this.selectedIndex];

  }

  /* ==========================================
     KEYBOARD CONTROLS
  ========================================== */

  @HostListener('document:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {

    if (!this.selected) {
      return;
    }

    if (event.key === 'Escape') {
      event.preventDefault();
      this.closePhoto();
    }

    if (event.key === 'ArrowRight') {
      event.preventDefault();
      this.nextPhoto();
    }

    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      this.previousPhoto();
    }

  }

}
