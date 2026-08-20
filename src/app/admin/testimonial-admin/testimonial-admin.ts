import {
  ChangeDetectorRef,
  Component,
  OnInit
} from '@angular/core';

import {
  HttpClient,
  HttpEventType,
  HttpHeaders
} from '@angular/common/http';

import {
  FormsModule
} from '@angular/forms';
import { environment } from '../../../environments/environment';

interface Testimonial {
  _id: string;
  customerName: string;
  eventType: string;
  review: string;
  photoUrl: string;
  photoKey: string;
  displayOrder: number;
  active: boolean;
}


interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}


@Component({
  selector: 'app-testimonial-admin',

  standalone: true,

  imports: [
    FormsModule
  ],

  templateUrl: './testimonial-admin.html',
  styleUrl: './testimonial-admin.css'
})
export class TestimonialAdmin implements OnInit {

  private apiUrl =
  `${environment.apiUrl}/testimonials`;

  testimonials: Testimonial[] = [];


  customerName = '';

  eventType = '';

  review = '';

  displayOrder = 0;


  selectedFile: File | null = null;

  preview = '';


  uploading = false;

  processing = false;

  loading = false;

  uploadProgress = 0;


  successMessage = '';

  errorMessage = '';


  constructor(
    private http: HttpClient,
    private cdr: ChangeDetectorRef
  ) {}


  ngOnInit(): void {

    this.loadTestimonials();

  }


  /* =========================================
     LOAD TESTIMONIALS
  ========================================= */

  loadTestimonials(): void {

    this.loading = true;

    this.errorMessage = '';


    this.http
      .get<
        ApiResponse<Testimonial[]>
      >(
        `${this.apiUrl}/admin`,
        {
          headers:
            this.getAuthHeaders()
        }
      )
      .subscribe({

        next: (response) => {

          this.testimonials =
            response.data;

          this.loading = false;

          this.cdr.detectChanges();

        },

        error: (error) => {

          this.loading = false;

          this.errorMessage =
            error?.error?.message ||
            'Unable to load testimonials.';

          this.cdr.detectChanges();

        }

      });

  }


  /* =========================================
     CHOOSE PHOTO
  ========================================= */

  choosePhoto(
    event: Event
  ): void {

    const input =
      event.target as HTMLInputElement;

    const file =
      input.files?.[0];

    if (!file) {
      return;
    }

    this.selectedFile = file;

    this.uploadProgress = 0;

    this.successMessage = '';

    this.errorMessage = '';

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
     CREATE TESTIMONIAL
  ========================================= */

  addTestimonial(): void {

    this.successMessage = '';

    this.errorMessage = '';

    this.uploadProgress = 0;

    this.processing = false;


    if (
      !this.customerName.trim() ||
      !this.review.trim()
    ) {

      this.errorMessage =
        'Customer name and review are required.';

      return;

    }


    const formData =
      new FormData();


    formData.append(
      'customerName',
      this.customerName.trim()
    );


    formData.append(
      'eventType',
      this.eventType.trim()
    );


    formData.append(
      'review',
      this.review.trim()
    );


    formData.append(
      'displayOrder',
      String(
        this.displayOrder
      )
    );


    if (this.selectedFile) {

      formData.append(
        'photo',
        this.selectedFile
      );

    }


    this.uploading = true;

    this.cdr.detectChanges();


    this.http
      .post<
        ApiResponse<Testimonial>
      >(
        this.apiUrl,
        formData,
        {
          headers:
            this.getAuthHeaders(),

          observe:
            'events',

          reportProgress:
            true
        }
      )
      .subscribe({

        next: (event) => {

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

              if (
                this.uploadProgress >= 100
              ) {

                this.processing = true;

              }

            }

            this.cdr.detectChanges();

          }


          if (
            event.type ===
            HttpEventType.Response
          ) {

            this.uploadProgress = 100;

            this.uploading = false;

            this.processing = false;

            this.successMessage =
              'Testimonial created successfully.';

            this.customerName = '';

            this.eventType = '';

            this.review = '';

            this.displayOrder = 0;

            this.selectedFile = null;

            this.preview = '';

            this.cdr.detectChanges();

            this.loadTestimonials();

          }

        },


        error: (error) => {

          this.uploading = false;

          this.processing = false;

          this.uploadProgress = 0;

          this.errorMessage =
            error?.error?.message ||
            'Unable to create testimonial.';

          this.cdr.detectChanges();

        }

      });

  }


  /* =========================================
     ACTIVE / INACTIVE
  ========================================= */

  toggleActive(
    testimonial: Testimonial
  ): void {

    this.successMessage = '';

    this.errorMessage = '';


    this.http
      .put<
        ApiResponse<Testimonial>
      >(
        `${this.apiUrl}/${testimonial._id}`,

        {
          active:
            !testimonial.active
        },

        {
          headers:
            this.getAuthHeaders()
        }
      )
      .subscribe({

        next: (response) => {

          testimonial.active =
            response.data.active;

          this.successMessage =
            testimonial.active
              ? 'Testimonial enabled successfully.'
              : 'Testimonial disabled successfully.';

          this.cdr.detectChanges();

        },

        error: (error) => {

          this.errorMessage =
            error?.error?.message ||
            'Unable to update testimonial.';

          this.cdr.detectChanges();

        }

      });

  }


  /* =========================================
     UPDATE ORDER
  ========================================= */

  updateOrder(
    testimonial: Testimonial
  ): void {

    this.successMessage = '';

    this.errorMessage = '';


    this.http
      .put<
        ApiResponse<Testimonial>
      >(
        `${this.apiUrl}/${testimonial._id}`,

        {
          displayOrder:
            testimonial.displayOrder
        },

        {
          headers:
            this.getAuthHeaders()
        }
      )
      .subscribe({

        next: () => {

          this.successMessage =
            'Display order updated.';

          this.loadTestimonials();

        },

        error: (error) => {

          this.errorMessage =
            error?.error?.message ||
            'Unable to update order.';

          this.cdr.detectChanges();

        }

      });

  }


  /* =========================================
     DELETE TESTIMONIAL
  ========================================= */

  deleteTestimonial(
    testimonial: Testimonial
  ): void {

    const confirmed =
      confirm(
        `Delete testimonial from "${testimonial.customerName}"?`
      );


    if (!confirmed) {
      return;
    }


    this.successMessage = '';

    this.errorMessage = '';


    this.http
      .delete<
        ApiResponse<unknown>
      >(
        `${this.apiUrl}/${testimonial._id}`,
        {
          headers:
            this.getAuthHeaders()
        }
      )
      .subscribe({

        next: () => {

          this.successMessage =
            'Testimonial deleted successfully.';

          this.loadTestimonials();

        },

        error: (error) => {

          this.errorMessage =
            error?.error?.message ||
            'Unable to delete testimonial.';

          this.cdr.detectChanges();

        }

      });

  }


  /* =========================================
     AUTH HEADER
  ========================================= */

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