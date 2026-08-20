import {
  ChangeDetectorRef,
  Component,
  OnInit
} from '@angular/core';

import {
  FormsModule
} from '@angular/forms';

import {
  EnquiryService,
  BookingEnquiry,
  CustomizeEnquiry,
  ContactEnquiry
} from '../../core/services/enquiry.service';


type EnquiryTab =
  | 'ALL'
  | 'BOOKING'
  | 'CUSTOMIZE'
  | 'CONTACT';


interface AdminEnquiryItem {

  _id: string;

  type:
    | 'BOOKING'
    | 'CUSTOMIZE'
    | 'CONTACT';

  name: string;

  phone: string;

  email: string;

  eventType: string;

  eventDate: string | null;

  venue: string;

  guests: number | null;

  subject: string;

  message: string;

  requirements: string[];

  referencePhotos: {
    url: string;
    key: string;
    originalName: string;
    mimeType: string;
  }[];

  status: string;

  createdAt: string;

}


@Component({
  selector: 'app-enquiries',

  standalone: true,

  imports: [
    FormsModule
  ],

  templateUrl: './enquiries.html',
  styleUrl: './enquiries.css'
})
export class Enquiries implements OnInit {

  items: AdminEnquiryItem[] = [];

  filteredItems: AdminEnquiryItem[] = [];

  activeTab: EnquiryTab = 'ALL';

  loading = false;

  errorMessage = '';

  successMessage = '';


  constructor(
    private enquiryService: EnquiryService,
    private cdr: ChangeDetectorRef
  ) {}


  ngOnInit(): void {

    this.loadAll();

  }


  /* =========================================
     LOAD EVERYTHING
  ========================================= */

  loadAll(): void {

    this.loading = true;

    this.errorMessage = '';

    this.successMessage = '';

    this.items = [];

    this.filteredItems = [];


    let completed = 0;

    let failed = 0;


    const finished = () => {

      completed++;


      if (completed === 3) {

        this.items.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() -
            new Date(a.createdAt).getTime()
        );

        this.applyTab(
          this.activeTab
        );

        this.loading = false;


        if (failed === 3) {

          this.errorMessage =
            'Unable to load enquiries.';

        } else if (failed > 0) {

          this.errorMessage =
            'Some enquiry sections could not be loaded.';

        }


        this.cdr.detectChanges();

      }

    };


    /* =====================================
       BOOKINGS
    ===================================== */

    this.enquiryService
      .getBookings()
      .subscribe({

        next: (response) => {

          const bookings =
            response.data.map(
              (item: BookingEnquiry):
              AdminEnquiryItem => ({

                _id: item._id,

                type: 'BOOKING',

                name: item.name,

                phone: item.phone,

                email: item.email,

                eventType: item.eventType,

                eventDate: item.eventDate,

                venue: item.venue,

                guests: item.guests,

                subject: '',

                message: item.message,

                requirements: [],

                referencePhotos: [],

                status: item.status,

                createdAt: item.createdAt

              })
            );


          this.items.push(
            ...bookings
          );

          finished();

        },

        error: () => {

          failed++;

          finished();

        }

      });


    /* =====================================
       CUSTOMIZE REQUESTS
    ===================================== */

    this.enquiryService
      .getCustomizeRequests()
      .subscribe({

        next: (response) => {

          const requests =
            response.data.map(
              (item: CustomizeEnquiry):
              AdminEnquiryItem => ({

                _id: item._id,

                type: 'CUSTOMIZE',

                name: item.name,

                phone: item.phone,

                email: item.email,

                eventType: item.eventType,

                eventDate: item.eventDate,

                venue: item.venue,

                guests: item.guests,

                subject: '',

                message: item.message,

                requirements:
                  item.requirements || [],

                referencePhotos:
                  item.referencePhotos || [],

                status: item.status,

                createdAt: item.createdAt

              })
            );


          this.items.push(
            ...requests
          );

          finished();

        },

        error: () => {

          failed++;

          finished();

        }

      });


    /* =====================================
       CONTACT MESSAGES
    ===================================== */

    this.enquiryService
      .getContactMessages()
      .subscribe({

        next: (response) => {

          const contacts =
            response.data.map(
              (item: ContactEnquiry):
              AdminEnquiryItem => ({

                _id: item._id,

                type: 'CONTACT',

                name: item.name,

                phone: item.phone,

                email: item.email,

                eventType: '',

                eventDate: null,

                venue: '',

                guests: null,

                subject: item.subject,

                message: item.message,

                requirements: [],

                referencePhotos: [],

                status: item.status,

                createdAt: item.createdAt

              })
            );


          this.items.push(
            ...contacts
          );

          finished();

        },

        error: () => {

          failed++;

          finished();

        }

      });

  }


  /* =========================================
     FILTER TABS
  ========================================= */

  applyTab(
    tab: EnquiryTab
  ): void {

    this.activeTab = tab;


    if (tab === 'ALL') {

      this.filteredItems =
        [...this.items];

      return;

    }


    this.filteredItems =
      this.items.filter(
        item =>
          item.type === tab
      );

  }


  /* =========================================
     COUNTS
  ========================================= */

  count(
    type: EnquiryTab
  ): number {

    if (type === 'ALL') {
      return this.items.length;
    }


    return this.items.filter(
      item =>
        item.type === type
    ).length;

  }


  /* =========================================
     STATUS OPTIONS
  ========================================= */

  getStatusOptions(
    item: AdminEnquiryItem
  ): string[] {

    if (
      item.type === 'CONTACT'
    ) {

      return [
        'NEW',
        'READ',
        'CLOSED'
      ];

    }


    return [
      'NEW',
      'CONTACTED',
      'FOLLOW_UP',
      'CONFIRMED',
      'CLOSED'
    ];

  }


  /* =========================================
     UPDATE STATUS
  ========================================= */

  updateStatus(
    item: AdminEnquiryItem,
    status: string
  ): void {

    this.errorMessage = '';

    this.successMessage = '';


    if (
      item.type === 'BOOKING'
    ) {

      this.enquiryService
        .updateBookingStatus(
          item._id,
          status as BookingEnquiry['status']
        )
        .subscribe({

          next: () => {

            item.status = status;

            this.successMessage =
              'Booking status updated.';

            this.cdr.detectChanges();

          },

          error: (error) => {

            this.handleStatusError(
              error
            );

          }

        });

      return;

    }


    if (
      item.type === 'CUSTOMIZE'
    ) {

      this.enquiryService
        .updateCustomizeStatus(
          item._id,
          status as CustomizeEnquiry['status']
        )
        .subscribe({

          next: () => {

            item.status = status;

            this.successMessage =
              'Customize request status updated.';

            this.cdr.detectChanges();

          },

          error: (error) => {

            this.handleStatusError(
              error
            );

          }

        });

      return;

    }


    this.enquiryService
      .updateContactStatus(
        item._id,
        status as ContactEnquiry['status']
      )
      .subscribe({

        next: () => {

          item.status = status;

          this.successMessage =
            'Contact status updated.';

          this.cdr.detectChanges();

        },

        error: (error) => {

          this.handleStatusError(
            error
          );

        }

      });

  }


  /* =========================================
     DELETE CUSTOMIZE REQUEST
  ========================================= */

  deleteCustomize(
    item: AdminEnquiryItem
  ): void {

    if (
      item.type !== 'CUSTOMIZE'
    ) {
      return;
    }


    const confirmed =
      confirm(
        `Delete customize request from "${item.name}"?`
      );


    if (!confirmed) {
      return;
    }


    this.enquiryService
      .deleteCustomizeRequest(
        item._id
      )
      .subscribe({

        next: () => {

          this.items =
            this.items.filter(
              enquiry =>
                !(
                  enquiry._id === item._id &&
                  enquiry.type === 'CUSTOMIZE'
                )
            );


          this.applyTab(
            this.activeTab
          );


          this.successMessage =
            'Customize request deleted.';


          this.cdr.detectChanges();

        },

        error: (error) => {

          this.errorMessage =
            error?.error?.message ||
            'Unable to delete customize request.';

          this.cdr.detectChanges();

        }

      });

  }


  /* =========================================
     DATE FORMAT
  ========================================= */

  formatDate(
    value: string | null
  ): string {

    if (!value) {
      return 'Not set';
    }


    const date =
      new Date(value);


    if (
      Number.isNaN(
        date.getTime()
      )
    ) {
      return value;
    }


    return date.toLocaleDateString(
      'en-IN',
      {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      }
    );

  }


  /* =========================================
     ERROR
  ========================================= */

  private handleStatusError(
    error: any
  ): void {

    this.errorMessage =
      error?.error?.message ||
      'Unable to update status.';

    this.cdr.detectChanges();

  }

}