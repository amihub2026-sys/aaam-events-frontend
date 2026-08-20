import {
  ChangeDetectorRef,
  Component
} from '@angular/core';

import {
  FormsModule
} from '@angular/forms';

import {
  EVENTS
} from '../../core/data/events.data';

import {
  EnquiryService
} from '../../core/services/enquiry.service';


@Component({
  selector: 'app-booking',
  standalone: true,
  imports: [
    FormsModule
  ],
  templateUrl: './booking.html',
  styleUrl: './booking.css'
})
export class Booking {

  events = EVENTS;

  sent = false;

  submitting = false;

  errorMessage = '';


  model: any = {

    name: '',

    phone: '',

    email: '',

    eventType: '',

    eventDate: '',

    venue: '',

    guests: null,

    message: ''

  };


  constructor(
    private enquiry: EnquiryService,
    private cdr: ChangeDetectorRef
  ) {}


  submit(): void {

    this.errorMessage = '';

    if (
      !this.model.name ||
      !this.model.phone ||
      !this.model.eventType
    ) {

      this.errorMessage =
        'Please enter name, phone number and event type.';

      return;

    }


    this.submitting = true;

    this.cdr.detectChanges();


    this.enquiry
      .submitBooking({

        name:
          this.model.name,

        phone:
          this.model.phone,

        email:
          this.model.email,

        eventType:
          this.model.eventType,

        eventDate:
          this.model.eventDate || undefined,

        venue:
          this.model.venue,

        guests:
          this.model.guests,

        message:
          this.model.message

      })
      .subscribe({

        next: () => {

          this.submitting = false;

          this.sent = true;

          this.cdr.detectChanges();

        },

        error: (error) => {

          this.submitting = false;

          this.errorMessage =
            error?.error?.message ||
            'Unable to send booking enquiry. Please try again.';

          this.cdr.detectChanges();

        }

      });

  }

}