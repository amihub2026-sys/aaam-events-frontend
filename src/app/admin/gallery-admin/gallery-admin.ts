import {
  ChangeDetectorRef,
  Component,
  OnInit
} from '@angular/core';

import { FormsModule } from '@angular/forms';

import {
  GalleryStoreService
} from '../../core/services/gallery-store.service';

import {
  GalleryPhoto
} from '../../core/models/site.models';

import {
  EVENTS
} from '../../core/data/events.data';


@Component({
  selector: 'app-gallery-admin',

  standalone: true,

  imports: [
    FormsModule
  ],

  templateUrl: './gallery-admin.html',
  styleUrl: './gallery-admin.css'
})
export class GalleryAdmin implements OnInit {

  photos: GalleryPhoto[] = [];

  filtered: GalleryPhoto[] = [];

  events = EVENTS;

  sectionFilter = 'ALL';

  eventFilter = 'ALL';

  loading = false;

  errorMessage = '';

  successMessage = '';


  constructor(
    private store: GalleryStoreService,
    private cdr: ChangeDetectorRef
  ) {}


  ngOnInit(): void {

    this.loadPhotos();

  }


  /* =========================================
     LOAD ALL ADMIN PHOTOS
  ========================================= */

  loadPhotos(): void {

    this.loading = true;

    this.errorMessage = '';

    this.store
      .loadAdminGallery()
      .subscribe({

        next: (response) => {

          this.photos =
            response.data;

          this.applyFilters();

          this.loading = false;

          this.cdr.detectChanges();

        },

        error: (error) => {

          this.loading = false;

          this.errorMessage =
            error?.error?.message ||
            'Unable to load gallery photos.';

          this.cdr.detectChanges();

        }

      });

  }


  /* =========================================
     FILTER
  ========================================= */

  applyFilters(): void {

    this.filtered =
      this.photos.filter(photo => {

        const sectionMatch =
          this.sectionFilter === 'ALL' ||
          photo.section === this.sectionFilter;

        const eventMatch =
          this.eventFilter === 'ALL' ||
          photo.eventType === this.eventFilter;

        return (
          sectionMatch &&
          eventMatch
        );

      });

  }


  /* =========================================
     ACTIVE / INACTIVE
  ========================================= */

  toggleActive(
    photo: GalleryPhoto
  ): void {

    this.errorMessage = '';

    this.successMessage = '';

    this.store
      .updatePhoto(
        photo._id,
        {
          active:
            !photo.active
        }
      )
      .subscribe({

        next: (response) => {

          photo.active =
            response.data.active;

          this.successMessage =
            photo.active
              ? 'Photo enabled successfully.'
              : 'Photo disabled successfully.';

          this.applyFilters();

          this.cdr.detectChanges();

        },

        error: (error) => {

          this.errorMessage =
            error?.error?.message ||
            'Unable to update photo.';

          this.cdr.detectChanges();

        }

      });

  }


  /* =========================================
     UPDATE DISPLAY ORDER
  ========================================= */

  updateOrder(
    photo: GalleryPhoto
  ): void {

    this.errorMessage = '';

    this.successMessage = '';

    this.store
      .updatePhoto(
        photo._id,
        {
          displayOrder:
            photo.displayOrder
        }
      )
      .subscribe({

        next: () => {

          this.successMessage =
            'Display order updated.';

          this.loadPhotos();

        },

        error: (error) => {

          this.errorMessage =
            error?.error?.message ||
            'Unable to update display order.';

          this.cdr.detectChanges();

        }

      });

  }


  /* =========================================
     DELETE PHOTO
  ========================================= */

  deletePhoto(
    photo: GalleryPhoto
  ): void {

    const confirmed =
      confirm(
        `Delete "${photo.title}"?`
      );

    if (!confirmed) {
      return;
    }

    this.errorMessage = '';

    this.successMessage = '';

    this.store
      .deletePhoto(
        photo._id
      )
      .subscribe({

        next: () => {

          this.successMessage =
            'Photo deleted successfully.';

          this.loadPhotos();

        },

        error: (error) => {

          this.errorMessage =
            error?.error?.message ||
            'Unable to delete photo.';

          this.cdr.detectChanges();

        }

      });

  }

}