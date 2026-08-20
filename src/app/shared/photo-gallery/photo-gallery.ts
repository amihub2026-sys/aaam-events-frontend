import {
  Component,
  Input,
  OnInit
} from '@angular/core';

import {
  GalleryStoreService
} from '../../core/services/gallery-store.service';

import {
  GalleryPhoto
} from '../../core/models/site.models';


@Component({
  selector: 'app-photo-gallery',

  standalone: true,

  templateUrl:
    './photo-gallery.html',

  styleUrl:
    './photo-gallery.css'
})
export class PhotoGallery implements OnInit {

  @Input()
  eventType = '';

  @Input()
  section:
    'HOME' |
    'ABOUT' |
    'EVENT' = 'EVENT';

  photos:
    GalleryPhoto[] = [];

  selected:
    GalleryPhoto | null = null;

  loading = false;

  errorMessage = '';


  constructor(
    private store:
      GalleryStoreService
  ) {}


  ngOnInit(): void {

    this.loadPhotos();

  }


  loadPhotos(): void {

    this.loading = true;

    this.errorMessage = '';


    this.store
      .loadPublicGallery(

        this.section,

        this.section === 'EVENT'
          ? this.eventType
          : undefined

      )
      .subscribe({

        next: (
          response
        ) => {

          this.photos =
            response.data;

          this.loading =
            false;

        },


        error: (
          error
        ) => {

          this.loading =
            false;

          this.errorMessage =
            error?.error?.message ||
            'Unable to load gallery photos.';

        }

      });

  }

}