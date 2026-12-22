
import {
  Component,
  OnInit,
  Input,
  inject,
  signal,
} from "@angular/core";

import { RouterLink } from "@angular/router";

import { CmsApi } from "../../core/services/cms-api.service";
import { LanguageService } from "../../core/services/language.service";

import {
  CmsPage,
  EventItem,
  MediaItem,
  Testimonial,
} from "../../core/models/cms.models";

import { SectionRenderer } from "../../shared/section-renderer/section-renderer";
import { ShowcaseGallery } from "../../shared/showcase-gallery/showcase-gallery";
import { SpinWheel } from "../../shared/spin-wheel/spin-wheel";
import { RevealDirective } from "../../shared/reveal/reveal.directive";

@Component({
  selector: "app-home",
  standalone: true,
  imports: [
    RouterLink,
    SectionRenderer,
    ShowcaseGallery,
    SpinWheel,
    RevealDirective,
  ],
  templateUrl: "./home.html",
  styleUrls: ["./home.css", "./home.responsive.css"],
})
export class Home implements OnInit {
  readonly api = inject(CmsApi);
  readonly lang = inject(LanguageService);

  // NEW: Admin can supply an unsaved preview page.
  // Normal website visits leave this as null.
  @Input() previewPage: CmsPage | null = null;

  readonly page = signal<CmsPage | null>(null);
  readonly featured = signal<EventItem[]>([]);
  readonly gallery = signal<MediaItem[]>([]);
  readonly testimonials = signal<Testimonial[]>([]);
  readonly error = signal("");

/* ==========================================
   CLIENT EXPERIENCES — MEDIA SWITCHER
========================================== */

// Store the selected media for each testimonial.
// 0 = customer photo, 1 = customer video when both exist.
readonly testimonialMediaIndex = signal<Record<string, number>>({});

// Determine which media to display.
getTestimonialMediaIndex(testimonial: Testimonial): number {
  const key = testimonial._id;

  const selected = this.testimonialMediaIndex()[key] ?? 0;

  return testimonial.imageUrl && testimonial.videoUrl
    ? selected
    : 0;
}

// Change between photo and video.
changeTestimonialMedia(
  testimonial: Testimonial,
  direction: number
): void {
  if (!testimonial.imageUrl || !testimonial.videoUrl) {
    return;
  }

  const key = testimonial._id;
  const current = this.getTestimonialMediaIndex(testimonial);

  this.testimonialMediaIndex.update((state) => ({
    ...state,
    [key]: (current + direction + 2) % 2
  }));
}

  ngOnInit() {
    // Only load the published homepage CMS data
    // when this is not an Admin draft preview.
    if (!this.previewPage) {
      this.api.page("home").subscribe({
        next: (p) => this.page.set(p),
        error: () =>
          this.error.set("Homepage CMS API is not available yet."),
      });
    }

    // Continue loading the real featured events.
    this.api.events({
      featured: "true",
      limit: "6",
    }).subscribe({
      next: (e) =>
        this.featured.set(
          e.filter((x) => x.active !== false).slice(0, 6)
        ),
      error: () => {},
    });

    // Continue loading the real homepage gallery.
    this.api.media({
      featuredHome: "true",
    }).subscribe({
      next: (m) => this.gallery.set(m),
      error: () => {},
    });

    // Continue loading the real testimonials.
    this.api.testimonials({
      featuredHome: "true",
    }).subscribe({
      next: (t) => this.testimonials.set(t),
      error: () => {},
    });
  }

  // Use unsaved Admin content when previewing.
  // Otherwise use the public homepage content.
  get activePage(): CmsPage | null {
    return this.previewPage ?? this.page();
  }

  get hero() {
    return this.activePage?.sections.find(
      (s) => s.type === "hero" && s.active
    );
  }

  get customSections() {
    return (
      this.activePage?.sections
        .filter((s) => s.type !== "hero" && s.active)
        .sort((a, b) => a.displayOrder - b.displayOrder) || []
    );
  }
}
