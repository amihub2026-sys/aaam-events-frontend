import {
  ChangeDetectorRef,
  Component,
  OnInit
} from '@angular/core';

import {
  HttpClient,
  HttpHeaders
} from '@angular/common/http';

import {
  RouterLink
} from '@angular/router';

import {
  forkJoin
} from 'rxjs';

import {
  GalleryStoreService
} from '../../core/services/gallery-store.service';

import {
  EnquiryService
} from '../../core/services/enquiry.service';
import { environment } from '../../../environments/environment';

interface SimpleApiResponse<T> {
  success: boolean;
  data: T;
}


@Component({
  selector: 'app-dashboard',
  standalone: true,

  imports: [
    RouterLink
  ],

  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard implements OnInit {

  loading = false;

  errorMessage = '';


  homePhotos = 0;

  aboutPhotos = 0;

  eventPhotos = 0;

  totalGalleryPhotos = 0;

  bookings = 0;

  customizeRequests = 0;

  packages = 0;

  testimonials = 0;


  constructor(
    private galleryStore: GalleryStoreService,
    private enquiryService: EnquiryService,
    private http: HttpClient,
    private cdr: ChangeDetectorRef
  ) {}


  ngOnInit(): void {

    this.loadDashboard();

  }


  loadDashboard(): void {

    this.loading = true;

    this.errorMessage = '';

    const headers =
      this.getAuthHeaders();


    forkJoin({

      gallery:
        this.galleryStore.loadAdminGallery(),

      bookings:
        this.enquiryService.getBookings(),

      customize:
        this.enquiryService.getCustomizeRequests(),

      packages:
        this.http.get<
          SimpleApiResponse<any[]>
        >(
          `${environment.apiUrl}/packages/admin`,
          {
            headers
          }
        ),

      testimonials:
        this.http.get<
          SimpleApiResponse<any[]>
        >(
          `${environment.apiUrl}/testimonials/admin`,
          {
            headers
          }
        )

    })
    .subscribe({

      next: (response) => {

        const photos =
          response.gallery.data;


        this.homePhotos =
          photos.filter(
            photo =>
              photo.section === 'HOME'
          ).length;


        this.aboutPhotos =
          photos.filter(
            photo =>
              photo.section === 'ABOUT'
          ).length;


        this.eventPhotos =
          photos.filter(
            photo =>
              photo.section === 'EVENT'
          ).length;


        this.totalGalleryPhotos =
          photos.length;


        this.bookings =
          response.bookings.data.length;


        this.customizeRequests =
          response.customize.data.length;


        this.packages =
          response.packages.data.length;


        this.testimonials =
          response.testimonials.data.length;


        this.loading = false;

        this.cdr.detectChanges();

      },


      error: (error) => {

        this.loading = false;

        this.errorMessage =
          error?.error?.message ||
          'Unable to load dashboard data.';

        this.cdr.detectChanges();

      }

    });

  }


  private getAuthHeaders():
    HttpHeaders {

    const token =
      localStorage.getItem(
        'aaam_admin_token'
      );


    return new HttpHeaders({

      Authorization:
        token
          ? `Bearer ${token}`
          : ''

    });

  }

}