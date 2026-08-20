import {
  ChangeDetectorRef,
  Component,
  OnInit
} from '@angular/core';

import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
interface EventPackage {
  _id: string;
  name: string;
  subtitle: string;
  items: string[];
  displayOrder: number;
  active: boolean;
}

interface PackageResponse {
  success: boolean;
  data: EventPackage[];
}

@Component({
  selector: 'app-packages',
  standalone: true,
  imports: [
    RouterLink
  ],
  templateUrl: './packages.html',
  styleUrl: './packages.css'
})
export class Packages implements OnInit {

  packages: EventPackage[] = [];

  loading = false;

  errorMessage = '';

  private apiUrl = `${environment.apiUrl}/packages`;

  constructor(
    private http: HttpClient,
    private cdr: ChangeDetectorRef
  ) {}


  ngOnInit(): void {

    this.loadPackages();

  }


  loadPackages(): void {

    this.loading = true;

    this.errorMessage = '';

    this.http
      .get<PackageResponse>(
        this.apiUrl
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

}