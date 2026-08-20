import {
  ChangeDetectorRef,
  Component,
  OnInit
} from '@angular/core';

import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';

import { EVENTS } from '../../core/data/events.data';

import {
  PhotoGallery
} from '../../shared/photo-gallery/photo-gallery';
import { environment } from '../../../environments/environment';

interface Testimonial {
  _id: string;
  customerName: string;
  eventType: string;
  review: string;
  photoUrl: string;
  displayOrder: number;
  active: boolean;
}

interface TestimonialResponse {
  success: boolean;
  data: Testimonial[];
}


@Component({
  selector: 'app-home',
  standalone: true,

  imports: [
    RouterLink,
    PhotoGallery
  ],

  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class Home implements OnInit {

  events =
    EVENTS.slice(0, 6);

  testimonials:
    Testimonial[] = [];

  testimonialsLoading =
    false;

  testimonialsError =
    '';


  private testimonialsApi =
  `${environment.apiUrl}/testimonials`;
  constructor(
    private http: HttpClient,
    private cdr: ChangeDetectorRef
  ) {}


  ngOnInit(): void {

    this.loadTestimonials();

  }


  loadTestimonials(): void {

    this.testimonialsLoading =
      true;

    this.testimonialsError =
      '';


    this.http
      .get<TestimonialResponse>(
        this.testimonialsApi
      )
      .subscribe({

        next: (response) => {

          this.testimonials =
            response.data;

          this.testimonialsLoading =
            false;

          this.cdr.detectChanges();

        },


        error: (error) => {

          this.testimonialsLoading =
            false;

          this.testimonialsError =
            error?.error?.message ||
            'Unable to load testimonials.';

          this.cdr.detectChanges();

        }

      });

  }

}