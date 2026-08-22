import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  ViewChild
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


export class Home implements OnInit, AfterViewInit, OnDestroy {

  events =
    EVENTS.slice(0, 6);


  testimonials:
    Testimonial[] = [];


  testimonialsLoading =
    false;


  testimonialsError =
    '';

expandedTestimonialId: string | null = null;
  private testimonialsApi =
    `${environment.apiUrl}/testimonials`;


  // =====================================
  // WHY AAAM COUNTERS
  // Only 1000+ and 360° will animate
  // =====================================

  @ViewChild('whySection')
  whySection!: ElementRef<HTMLElement>;


  eventConceptsCount = 0;

  supportCount = 0;


  counterStarted = false;


  private counterObserver?:
    IntersectionObserver;


  constructor(
    private http: HttpClient,
    private cdr: ChangeDetectorRef
  ) {}


  ngOnInit(): void {

    this.loadTestimonials();

  }


  // =====================================
  // TESTIMONIALS
  // =====================================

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

toggleTestimonial(id: string): void {

  if (this.expandedTestimonialId === id) {
    this.expandedTestimonialId = null;
  } else {
    this.expandedTestimonialId = id;
  }

}
  // =====================================
  // START WHEN WHY AAAM ENTERS SCREEN
  // =====================================

  ngAfterViewInit(): void {

    if (!this.whySection) {
      return;
    }


    this.counterObserver =
      new IntersectionObserver(

        (entries) => {

          const entry =
            entries[0];


          if (
            entry.isIntersecting &&
            !this.counterStarted
          ) {

            this.counterStarted =
              true;


            this.startCounters();


            this.counterObserver
              ?.disconnect();

          }

        },

        {
          threshold: 0.35
        }

      );


    this.counterObserver.observe(
      this.whySection.nativeElement
    );

  }


  // =====================================
  // ONLY TWO COUNTERS
  // =====================================

  private startCounters(): void {

    // 0 → 1000+
    this.animateCounter(
      1000,
      1800,
      (value) => {
        this.eventConceptsCount =
          value;
      }
    );


    // 0 → 360°
    this.animateCounter(
      360,
      1600,
      (value) => {
        this.supportCount =
          value;
      }
    );

  }


  // =====================================
  // COUNTER ANIMATION
  // =====================================

  private animateCounter(
    target: number,
    duration: number,
    updateValue: (value: number) => void
  ): void {

    const startTime =
      performance.now();


    const animate =
      (currentTime: number) => {

        const elapsed =
          currentTime - startTime;


        const progress =
          Math.min(
            elapsed / duration,
            1
          );


        // Smooth counter ending
        const easedProgress =
          1 -
          Math.pow(
            1 - progress,
            3
          );


        const currentValue =
          Math.floor(
            target * easedProgress
          );


        updateValue(
          currentValue
        );


        this.cdr.detectChanges();


        if (progress < 1) {

          requestAnimationFrame(
            animate
          );

        } else {

          updateValue(
            target
          );

          this.cdr.detectChanges();

        }

      };


    requestAnimationFrame(
      animate
    );

  }


  // =====================================
  // CLEANUP
  // =====================================

  ngOnDestroy(): void {

    this.counterObserver
      ?.disconnect();

  }

}