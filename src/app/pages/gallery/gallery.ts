import {
  Component,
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
  styleUrl: './gallery.css'
})
export class Gallery implements OnInit {

  photos: GalleryPhoto[] = [];

  filtered: GalleryPhoto[] = [];

  filter = 'ALL';

  selected: GalleryPhoto | null = null;

  loading = false;

  errorMessage = '';


  filters = [
    'ALL',
    'HOME',
    'ABOUT',
    'wedding-traditional',
    'celebrations',
    'corporate',
    'food-stalls',
    'entertainment',
    'decoration',
    'photography'
  ];


  constructor(
    private store: GalleryStoreService
  ) {}


  ngOnInit(): void {

    this.loadGallery();

  }


  loadGallery(): void {

    this.loading = true;

    this.store
      .loadPublicGallery()
      .subscribe({

        next: (response) => {

          this.photos =
            response.data;

          this.apply(
            this.filter
          );

          this.loading =
            false;

        },

        error: (error) => {

          this.loading =
            false;

          this.errorMessage =
            error?.error?.message ||
            'Unable to load gallery.';

        }

      });

  }


  apply(filter: string): void {

    this.filter = filter;

    if (filter === 'ALL') {

      this.filtered =
        this.photos;

      return;

    }

    this.filtered =
      this.photos.filter(photo =>

        photo.section === filter ||
        photo.eventType === filter

      );

  }

}