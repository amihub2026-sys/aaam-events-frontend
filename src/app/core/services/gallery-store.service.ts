import { Injectable } from '@angular/core';

import {
  HttpClient,
  HttpEvent,
  HttpHeaders
} from '@angular/common/http';

import {
  BehaviorSubject,
  Observable,
  tap
} from 'rxjs';

import {
  GalleryPhoto
} from '../models/site.models';


interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}


@Injectable({
  providedIn: 'root'
})
export class GalleryStoreService {

  private apiUrl =
    'http://localhost:5000/api/gallery';

  private subject =
    new BehaviorSubject<GalleryPhoto[]>([]);

  photos$ =
    this.subject.asObservable();


  constructor(
    private http: HttpClient
  ) {}


  /* =========================================
     PUBLIC GALLERY
  ========================================= */

  loadPublicGallery(
    section?: 'HOME' | 'ABOUT' | 'EVENT',
    eventType?: string
  ): Observable<ApiResponse<GalleryPhoto[]>> {

    const params: string[] = [];

    if (section) {
      params.push(
        `section=${encodeURIComponent(section)}`
      );
    }

    if (eventType) {
      params.push(
        `eventType=${encodeURIComponent(eventType)}`
      );
    }

    const query =
      params.length
        ? `?${params.join('&')}`
        : '';

    return this.http
      .get<ApiResponse<GalleryPhoto[]>>(
        `${this.apiUrl}${query}`
      )
      .pipe(
        tap(response => {
          if (response.success) {
            this.subject.next(response.data);
          }
        })
      );
  }


  /* =========================================
     ADMIN GALLERY
  ========================================= */

  loadAdminGallery(
    section?: 'HOME' | 'ABOUT' | 'EVENT',
    eventType?: string
  ): Observable<ApiResponse<GalleryPhoto[]>> {

    const params: string[] = [];

    if (section) {
      params.push(
        `section=${encodeURIComponent(section)}`
      );
    }

    if (eventType) {
      params.push(
        `eventType=${encodeURIComponent(eventType)}`
      );
    }

    const query =
      params.length
        ? `?${params.join('&')}`
        : '';

    return this.http.get<
      ApiResponse<GalleryPhoto[]>
    >(
      `${this.apiUrl}/admin${query}`,
      {
        headers: this.getAuthHeaders()
      }
    )
    .pipe(
      tap(response => {
        if (response.success) {
          this.subject.next(response.data);
        }
      })
    );
  }


  /* =========================================
     UPLOAD PHOTOS WITH PROGRESS
  ========================================= */

  uploadPhotos(
    files: File[],
    section: 'HOME' | 'ABOUT' | 'EVENT',
    eventType: string,
    title: string,
    altText: string,
    displayOrder: number
  ): Observable<
    HttpEvent<ApiResponse<GalleryPhoto[]>>
  > {

    const formData =
      new FormData();


    files.forEach(file => {

      formData.append(
        'files',
        file
      );

    });


    formData.append(
      'section',
      section
    );

    formData.append(
      'title',
      title
    );

    formData.append(
      'altText',
      altText
    );

    formData.append(
      'displayOrder',
      String(displayOrder)
    );


    if (section === 'EVENT') {

      formData.append(
        'eventType',
        eventType
      );

    }


    return this.http.post<
      ApiResponse<GalleryPhoto[]>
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
    );

  }


  /* =========================================
     UPDATE PHOTO
  ========================================= */

  updatePhoto(
    id: string,
    data: Partial<GalleryPhoto>
  ): Observable<
    ApiResponse<GalleryPhoto>
  > {

    return this.http.put<
      ApiResponse<GalleryPhoto>
    >(
      `${this.apiUrl}/${id}`,
      data,
      {
        headers:
          this.getAuthHeaders()
      }
    );

  }


  /* =========================================
     DELETE PHOTO
  ========================================= */

  deletePhoto(
    id: string
  ): Observable<
    ApiResponse<unknown>
  > {

    return this.http.delete<
      ApiResponse<unknown>
    >(
      `${this.apiUrl}/${id}`,
      {
        headers:
          this.getAuthHeaders()
      }
    );

  }


  /* =========================================
     LOCAL SUBJECT HELPERS
  ========================================= */

  getCurrentPhotos():
    GalleryPhoto[] {

    return this.subject.value;

  }


  clear(): void {

    this.subject.next([]);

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