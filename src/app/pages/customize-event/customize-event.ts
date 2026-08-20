import {
  ChangeDetectorRef,
  Component
} from '@angular/core';

import {
  FormsModule
} from '@angular/forms';

import {
  HttpClient,
  HttpEventType
} from '@angular/common/http';

import {
  EVENTS
} from '../../core/data/events.data';

import { environment } from '../../../environments/environment';
@Component({
  selector: 'app-customize-event',
  standalone: true,
  imports: [
    FormsModule
  ],
  templateUrl: './customize-event.html',
  styleUrl: './customize-event.css'
})
export class CustomizeEvent {

  events = EVENTS;

  sent = false;

  submitting = false;

  processing = false;

  uploadProgress = 0;

  errorMessage = '';

  selectedFiles: File[] = [];


  model: any = {

    name: '',

    phone: '',

    email: '',

    eventType: '',

    eventDate: '',

    venue: '',

    guests: null,

    message: '',

    requirements: []

  };


  options = [
    'Decoration',
    'Food Stalls',
    'Entertainment',
    'Photography',
    'Welcome Setup',
    'Entry Concept',
    'Complete Management',
    'Other'
  ];


  private apiUrl = `${environment.apiUrl}/customize`;


  constructor(
    private http: HttpClient,
    private cdr: ChangeDetectorRef
  ) {}


  /* =========================================
     REQUIREMENTS
  ========================================= */

  toggle(
    value: string,
    event: Event
  ): void {

    const checked =
      (event.target as HTMLInputElement).checked;

    if (checked) {

      this.model.requirements = [
        ...this.model.requirements,
        value
      ];

    } else {

      this.model.requirements =
        this.model.requirements.filter(
          (item: string) =>
            item !== value
        );

    }

  }


  /* =========================================
     REFERENCE PHOTOS
  ========================================= */

  chooseFiles(
    event: Event
  ): void {

    const input =
      event.target as HTMLInputElement;

    if (!input.files?.length) {
      return;
    }

    this.selectedFiles =
      Array.from(input.files).slice(0, 8);

    this.uploadProgress = 0;

    this.errorMessage = '';

  }


  /* =========================================
     SUBMIT
  ========================================= */

  submit(): void {

    this.errorMessage = '';

    this.uploadProgress = 0;

    this.processing = false;


    if (
      !this.model.name ||
      !this.model.phone ||
      !this.model.eventType
    ) {

      this.errorMessage =
        'Please enter name, phone number and event type.';

      return;

    }


    const formData =
      new FormData();


    formData.append(
      'name',
      this.model.name
    );


    formData.append(
      'phone',
      this.model.phone
    );


    formData.append(
      'email',
      this.model.email || ''
    );


    formData.append(
      'eventType',
      this.model.eventType
    );


    if (this.model.eventDate) {

      formData.append(
        'eventDate',
        this.model.eventDate
      );

    }


    formData.append(
      'venue',
      this.model.venue || ''
    );


    if (
      this.model.guests !== null &&
      this.model.guests !== ''
    ) {

      formData.append(
        'guests',
        String(this.model.guests)
      );

    }


    formData.append(
      'requirements',
      JSON.stringify(
        this.model.requirements
      )
    );


    formData.append(
      'message',
      this.model.message || ''
    );


    this.selectedFiles.forEach(
      file => {

        formData.append(
          'referencePhotos',
          file
        );

      }
    );


    this.submitting = true;

    this.cdr.detectChanges();


    this.http
      .post(
        this.apiUrl,
        formData,
        {
          observe: 'events',
          reportProgress: true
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

            this.submitting = false;

            this.processing = false;

            this.uploadProgress = 100;

            this.sent = true;

            this.cdr.detectChanges();

          }

        },


        error: (error) => {

          this.submitting = false;

          this.processing = false;

          this.uploadProgress = 0;

          this.errorMessage =
            error?.error?.message ||
            'Unable to send customize request. Please try again.';

          this.cdr.detectChanges();

        }

      });

  }

}