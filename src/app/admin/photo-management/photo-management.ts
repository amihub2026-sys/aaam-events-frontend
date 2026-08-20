import {
  ChangeDetectorRef,
  Component,
  OnInit
} from '@angular/core';

import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';

import {
  HttpEventType
} from '@angular/common/http';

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
  selector: 'app-photo-management',
  standalone: true,
  imports: [
    FormsModule
  ],
  templateUrl: './photo-management.html',
  styleUrl: './photo-management.css'
})
export class PhotoManagement implements OnInit {

  events = EVENTS;

  section: 'HOME' | 'ABOUT' | 'EVENT' = 'EVENT';

  eventType = 'wedding-traditional';

  title = '';

  preview = '';

  selectedFile: File | null = null;

  photos: GalleryPhoto[] = [];

  uploading = false;

  processing = false;

  loadingPhotos = false;

  uploadProgress = 0;

  uploadMessage = '';

  errorMessage = '';


  constructor(
    private route: ActivatedRoute,
    private store: GalleryStoreService,
    private cdr: ChangeDetectorRef
  ) {}


  ngOnInit(): void {

    this.section =
      this.route.snapshot.data['section'] || 'EVENT';

    this.refresh();

  }


  /* =========================================
     CHOOSE PHOTO
  ========================================= */

  choose(event: Event): void {

    const input =
      event.target as HTMLInputElement;

    const file =
      input.files?.[0];

    if (!file) {
      return;
    }

    this.selectedFile = file;

    this.uploadProgress = 0;

    this.uploadMessage = '';

    this.errorMessage = '';

    this.processing = false;

    const reader =
      new FileReader();

    reader.onload = () => {

      this.preview =
        reader.result as string;

      this.cdr.detectChanges();

    };

    reader.readAsDataURL(file);

  }


  /* =========================================
     UPLOAD PHOTO
  ========================================= */

  add(): void {

    this.errorMessage = '';

    this.uploadMessage = '';

    this.uploadProgress = 0;

    this.processing = false;

    if (!this.selectedFile) {

      this.errorMessage =
        'Please choose a photo.';

      this.cdr.detectChanges();

      return;

    }

    this.uploading = true;

    this.cdr.detectChanges();


    this.store.uploadPhotos(

      [this.selectedFile],

      this.section,

      this.eventType,

      this.title ||
        this.selectedFile.name ||
        'AAAM Event',

      this.title ||
        'AAAM Event Photo',

      1

    )
    .subscribe({

      next: (event) => {

        /* =====================================
           UPLOAD PROGRESS
        ===================================== */

        if (
          event.type ===
          HttpEventType.UploadProgress
        ) {

          if (event.total) {

            this.uploadProgress =
              Math.round(
                (event.loaded /
                  event.total) * 100
              );

            if (this.uploadProgress >= 100) {
              this.processing = true;
            }

          }

          this.cdr.detectChanges();

        }


        /* =====================================
           FINAL RESPONSE
        ===================================== */

        if (
          event.type ===
          HttpEventType.Response
        ) {

          this.uploadProgress = 100;

          this.uploading = false;

          this.processing = false;

          this.uploadMessage =
            'Photo uploaded successfully.';

          this.title = '';

          this.preview = '';

          this.selectedFile = null;

          this.cdr.detectChanges();

          this.refresh();

        }

      },


      error: (error) => {

        this.uploading = false;

        this.processing = false;

        this.uploadProgress = 0;

        this.errorMessage =
          error?.error?.message ||
          'Photo upload failed.';

        this.cdr.detectChanges();

      }

    });

  }


  /* =========================================
     LOAD PHOTOS
  ========================================= */

  refresh(): void {

    this.loadingPhotos = true;

    this.errorMessage = '';

    this.cdr.detectChanges();


    this.store
      .loadAdminGallery(

        this.section,

        this.section === 'EVENT'
          ? this.eventType
          : undefined

      )
      .subscribe({

        next: (response) => {

          this.photos =
            response.data;

          this.loadingPhotos = false;

          this.cdr.detectChanges();

        },

        error: (error) => {

          this.loadingPhotos = false;

          this.errorMessage =
            error?.error?.message ||
            'Unable to load photos.';

          this.cdr.detectChanges();

        }

      });

  }


  /* =========================================
     EVENT CATEGORY CHANGE
  ========================================= */

  eventChanged(): void {

    this.refresh();

  }


  /* =========================================
     DELETE PHOTO
  ========================================= */

  remove(id: string): void {

    const confirmed =
      confirm(
        'Delete this photo?'
      );

    if (!confirmed) {
      return;
    }

    this.loadingPhotos = true;

    this.cdr.detectChanges();


    this.store
      .deletePhoto(id)
      .subscribe({

        next: () => {

          this.loadingPhotos = false;

          this.cdr.detectChanges();

          this.refresh();

        },

        error: (error) => {

          this.loadingPhotos = false;

          this.errorMessage =
            error?.error?.message ||
            'Unable to delete photo.';

          this.cdr.detectChanges();

        }

      });

  }

}