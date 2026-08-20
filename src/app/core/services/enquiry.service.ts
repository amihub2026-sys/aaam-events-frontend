import { Injectable } from '@angular/core';

import {
  HttpClient,
  HttpHeaders
} from '@angular/common/http';

import {
  Observable
} from 'rxjs';

import {
  environment
} from '../../../environments/environment';


/* =========================================
   BOOKING INTERFACE
========================================= */

export interface BookingEnquiry {

  _id: string;

  name: string;

  phone: string;

  email: string;

  eventType: string;

  eventDate: string | null;

  venue: string;

  guests: number | null;

  message: string;

  status:
    | 'NEW'
    | 'CONTACTED'
    | 'FOLLOW_UP'
    | 'CONFIRMED'
    | 'CLOSED';

  createdAt: string;

  updatedAt: string;
}


/* =========================================
   REFERENCE PHOTO
========================================= */

export interface ReferencePhoto {

  url: string;

  key: string;

  originalName: string;

  mimeType: string;

}


/* =========================================
   CUSTOMIZE INTERFACE
========================================= */

export interface CustomizeEnquiry {

  _id: string;

  name: string;

  phone: string;

  email: string;

  eventType: string;

  eventDate: string | null;

  venue: string;

  guests: number | null;

  requirements: string[];

  message: string;

  referencePhotos: ReferencePhoto[];

  status:
    | 'NEW'
    | 'CONTACTED'
    | 'FOLLOW_UP'
    | 'CONFIRMED'
    | 'CLOSED';

  createdAt: string;

  updatedAt: string;
}


/* =========================================
   CONTACT INTERFACE
========================================= */

export interface ContactEnquiry {

  _id: string;

  name: string;

  phone: string;

  email: string;

  subject: string;

  message: string;

  status:
    | 'NEW'
    | 'READ'
    | 'CLOSED';

  createdAt: string;

  updatedAt: string;
}


/* =========================================
   API RESPONSE
========================================= */

interface ApiResponse<T> {

  success: boolean;

  data: T;

  message?: string;

}


/* =========================================
   SERVICE
========================================= */

@Injectable({
  providedIn: 'root'
})
export class EnquiryService {

  private apiUrl =
    environment.apiUrl;


  constructor(
    private http: HttpClient
  ) {}


  /* =========================================
     PUBLIC - SUBMIT BOOKING
  ========================================= */

  submitBooking(
    data: {
      name: string;
      phone: string;
      email?: string;
      eventType: string;
      eventDate?: string;
      venue?: string;
      guests?: number | null;
      message?: string;
    }
  ): Observable<
    ApiResponse<BookingEnquiry>
  > {

    return this.http.post<
      ApiResponse<BookingEnquiry>
    >(
      `${this.apiUrl}/bookings`,
      data
    );

  }


  /* =========================================
     ADMIN - GET BOOKINGS
  ========================================= */

  getBookings():
    Observable<
      ApiResponse<BookingEnquiry[]>
    > {

    return this.http.get<
      ApiResponse<BookingEnquiry[]>
    >(
      `${this.apiUrl}/bookings`,
      {
        headers:
          this.getAuthHeaders()
      }
    );

  }


  /* =========================================
     ADMIN - GET CUSTOMIZE REQUESTS
  ========================================= */

  getCustomizeRequests():
    Observable<
      ApiResponse<CustomizeEnquiry[]>
    > {

    return this.http.get<
      ApiResponse<CustomizeEnquiry[]>
    >(
      `${this.apiUrl}/customize`,
      {
        headers:
          this.getAuthHeaders()
      }
    );

  }


  /* =========================================
     ADMIN - GET CONTACT MESSAGES
  ========================================= */

  getContactMessages():
    Observable<
      ApiResponse<ContactEnquiry[]>
    > {

    return this.http.get<
      ApiResponse<ContactEnquiry[]>
    >(
      `${this.apiUrl}/contact`,
      {
        headers:
          this.getAuthHeaders()
      }
    );

  }


  /* =========================================
     BOOKING STATUS
  ========================================= */

  updateBookingStatus(
    id: string,
    status: BookingEnquiry['status']
  ): Observable<
    ApiResponse<BookingEnquiry>
  > {

    return this.http.patch<
      ApiResponse<BookingEnquiry>
    >(
      `${this.apiUrl}/bookings/${id}/status`,
      {
        status
      },
      {
        headers:
          this.getAuthHeaders()
      }
    );

  }


  /* =========================================
     CUSTOMIZE STATUS
  ========================================= */

  updateCustomizeStatus(
    id: string,
    status: CustomizeEnquiry['status']
  ): Observable<
    ApiResponse<CustomizeEnquiry>
  > {

    return this.http.patch<
      ApiResponse<CustomizeEnquiry>
    >(
      `${this.apiUrl}/customize/${id}/status`,
      {
        status
      },
      {
        headers:
          this.getAuthHeaders()
      }
    );

  }


  /* =========================================
     CONTACT STATUS
  ========================================= */

  updateContactStatus(
    id: string,
    status: ContactEnquiry['status']
  ): Observable<
    ApiResponse<ContactEnquiry>
  > {

    return this.http.patch<
      ApiResponse<ContactEnquiry>
    >(
      `${this.apiUrl}/contact/${id}/status`,
      {
        status
      },
      {
        headers:
          this.getAuthHeaders()
      }
    );

  }


  /* =========================================
     DELETE CUSTOMIZE REQUEST
  ========================================= */

  deleteCustomizeRequest(
    id: string
  ): Observable<
    ApiResponse<unknown>
  > {

    return this.http.delete<
      ApiResponse<unknown>
    >(
      `${this.apiUrl}/customize/${id}`,
      {
        headers:
          this.getAuthHeaders()
      }
    );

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