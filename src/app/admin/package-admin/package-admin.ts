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
  FormsModule
} from '@angular/forms';

import { environment } from '../../../environments/environment';
interface EventPackage {
  _id: string;
  name: string;
  subtitle: string;
  items: string[];
  displayOrder: number;
  active: boolean;
}


interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}


@Component({
  selector: 'app-package-admin',

  standalone: true,

  imports: [
    FormsModule
  ],

  templateUrl: './package-admin.html',
  styleUrl: './package-admin.css'
})
export class PackageAdmin implements OnInit {

  private apiUrl = `${environment.apiUrl}/packages`;


  packages: EventPackage[] = [];


  name = '';

  subtitle = '';

  itemsText = '';

  displayOrder = 0;


  loading = false;

  saving = false;

  errorMessage = '';

  successMessage = '';


  constructor(
    private http: HttpClient,
    private cdr: ChangeDetectorRef
  ) {}


  ngOnInit(): void {

    this.loadPackages();

  }


  /* =========================================
     LOAD PACKAGES
  ========================================= */

  loadPackages(): void {

    this.loading = true;

    this.errorMessage = '';


    this.http
      .get<
        ApiResponse<EventPackage[]>
      >(
        `${this.apiUrl}/admin`,
        {
          headers:
            this.getAuthHeaders()
        }
      )
      .subscribe({

        next: (response) => {

          this.packages =
            response.data;

          this.loading = false;

          this.cdr.detectChanges();

        },

        error: (error) => {

          this.loading = false;

          this.errorMessage =
            error?.error?.message ||
            'Unable to load packages.';

          this.cdr.detectChanges();

        }

      });

  }


  /* =========================================
     CREATE PACKAGE
  ========================================= */

  addPackage(): void {

    this.errorMessage = '';

    this.successMessage = '';


    if (!this.name.trim()) {

      this.errorMessage =
        'Package name is required.';

      return;

    }


    const items =
      this.itemsText
        .split('\n')
        .map(item =>
          item.trim()
        )
        .filter(Boolean);


    this.saving = true;


    this.http
      .post<
        ApiResponse<EventPackage>
      >(
        this.apiUrl,

        {
          name:
            this.name.trim(),

          subtitle:
            this.subtitle.trim(),

          items,

          displayOrder:
            this.displayOrder,

          active:
            true
        },

        {
          headers:
            this.getAuthHeaders()
        }
      )
      .subscribe({

        next: () => {

          this.saving = false;

          this.successMessage =
            'Package created successfully.';

          this.name = '';

          this.subtitle = '';

          this.itemsText = '';

          this.displayOrder = 0;

          this.cdr.detectChanges();

          this.loadPackages();

        },

        error: (error) => {

          this.saving = false;

          this.errorMessage =
            error?.error?.message ||
            'Unable to create package.';

          this.cdr.detectChanges();

        }

      });

  }


  /* =========================================
     TOGGLE ACTIVE
  ========================================= */

  toggleActive(
    pack: EventPackage
  ): void {

    this.errorMessage = '';

    this.successMessage = '';


    this.http
      .put<
        ApiResponse<EventPackage>
      >(
        `${this.apiUrl}/${pack._id}`,

        {
          active:
            !pack.active
        },

        {
          headers:
            this.getAuthHeaders()
        }
      )
      .subscribe({

        next: (response) => {

          pack.active =
            response.data.active;

          this.successMessage =
            pack.active
              ? 'Package enabled successfully.'
              : 'Package disabled successfully.';

          this.cdr.detectChanges();

        },

        error: (error) => {

          this.errorMessage =
            error?.error?.message ||
            'Unable to update package.';

          this.cdr.detectChanges();

        }

      });

  }


  /* =========================================
     UPDATE ORDER
  ========================================= */

  updateOrder(
    pack: EventPackage
  ): void {

    this.errorMessage = '';

    this.successMessage = '';


    this.http
      .put<
        ApiResponse<EventPackage>
      >(
        `${this.apiUrl}/${pack._id}`,

        {
          displayOrder:
            pack.displayOrder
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

          this.loadPackages();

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
     DELETE PACKAGE
  ========================================= */

  deletePackage(
    pack: EventPackage
  ): void {

    const confirmed =
      confirm(
        `Delete "${pack.name}"?`
      );


    if (!confirmed) {
      return;
    }


    this.errorMessage = '';

    this.successMessage = '';


    this.http
      .delete<
        ApiResponse<unknown>
      >(
        `${this.apiUrl}/${pack._id}`,
        {
          headers:
            this.getAuthHeaders()
        }
      )
      .subscribe({

        next: () => {

          this.successMessage =
            'Package deleted successfully.';

          this.loadPackages();

        },

        error: (error) => {

          this.errorMessage =
            error?.error?.message ||
            'Unable to delete package.';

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