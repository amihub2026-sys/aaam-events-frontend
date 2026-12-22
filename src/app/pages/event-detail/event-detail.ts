
import {
  Component,
  OnInit,
  inject,
  signal,
  computed,
} from "@angular/core";

import {
  ActivatedRoute,
  RouterLink,
} from "@angular/router";

import { switchMap, of } from "rxjs";

import { CmsApi } from "../../core/services/cms-api.service";

import { LanguageService } from "../../core/services/language.service";

import {
  EventItem,
  EventNode,
  MediaItem,
  PackageItem,
  Testimonial,
} from "../../core/models/cms.models";

import { SectionRenderer } from "../../shared/section-renderer/section-renderer";

import { ShowcaseGallery } from "../../shared/showcase-gallery/showcase-gallery";

import { LeadForm } from "../../shared/lead-form/lead-form";

import { RevealDirective } from "../../shared/reveal/reveal.directive";

/* Package image fields added to MongoDB */
type PackageWithImages = PackageItem & {
  imageUrl?: string;
  background?: {
    type?: string;
    imageUrl?: string;
    mobileImageUrl?: string;
    position?: string;
    overlayOpacity?: number;
  };
};

@Component({
  selector: "app-event-detail",

  standalone: true,

  imports: [
    RouterLink,
    SectionRenderer,
    ShowcaseGallery,
    LeadForm,
    RevealDirective,
  ],

  templateUrl: "./event-detail.html",

  styleUrls: [
    "./event-detail.css",
    "./event-detail.responsive.css",
  ],
})
export class EventDetail implements OnInit {
  private route = inject(ActivatedRoute);
  private api = inject(CmsApi);

  readonly lang = inject(LanguageService);

  readonly event = signal<EventItem | null>(null);

  readonly nodes = signal<EventNode[]>([]);
  readonly media = signal<MediaItem[]>([]);

  readonly packages = signal<PackageItem[]>([]);

  readonly reviews = signal<Testimonial[]>([]);

  readonly status = signal("");

/* ========================================
   CATEGORY IMAGE VIEWER
======================================== */

readonly selectedImage = signal<string | null>(null);

openImage(url: string): void {
  if (!url) return;
  this.selectedImage.set(url);
}

closeImage(): void {
  this.selectedImage.set(null);
}


  /* Existing event hero image */
  readonly heroImage = computed(
    () =>
      this.event()?.heroImageUrl ||
      this.event()?.background?.imageUrl ||
      "",
  );

  ngOnInit() {
    this.route.paramMap
      .pipe(
        switchMap((p) => {
          const slug = p.get("slug");

          return slug
            ? this.api.event(slug)
            : of(null);
        }),
      )
      .subscribe({
        next: (e) => {
          this.event.set(e);

          if (e) {
            this.load(e._id);
          }
        },

        error: () => {
          this.status.set("Event not found.");
        },
      });
  }

  private load(id: string) {
    this.api.nodes(id).subscribe({
      next: (n) => {
        this.nodes.set(
          n
            .filter(
              (x) =>
                x.active !== false &&
                !x.parentId,
            )
            .sort(
              (a, b) =>
                a.displayOrder - b.displayOrder,
            ),
        );
      },

      error: () => {},
    });

    this.api.media({ eventId: id }).subscribe({
      next: (m) => this.media.set(m),
      error: () => {},
    });

    this.api.packages({ eventId: id }).subscribe({
      next: (p) => this.packages.set(p),
      error: () => {},
    });

    this.api.testimonials({ eventId: id }).subscribe({
      next: (t) => this.reviews.set(t),
      error: () => {},
    });
  }

  /* ========================================
     PACKAGE BACKGROUND IMAGE
  ======================================== */

  packageBackground(p: PackageItem): string {
    const pkg = p as PackageWithImages;

    return (
      pkg.background?.imageUrl ||
      pkg.imageUrl ||
      ""
    );
  }

  /* ========================================
     MOBILE BACKGROUND IMAGE
  ======================================== */

  packageMobileBackground(p: PackageItem): string {
    const pkg = p as PackageWithImages;

    return pkg.background?.mobileImageUrl || "";
  }

  /* ========================================
     BACKGROUND POSITION
  ======================================== */

  packageBackgroundPosition(p: PackageItem): string {
    const pkg = p as PackageWithImages;

    const position = pkg.background?.position || "center";

    return ["top", "center", "bottom"].includes(position)
      ? position
      : "center";
  }

  /* ========================================
     BACKGROUND OVERLAY OPACITY
  ======================================== */

  packageOverlay(p: PackageItem): number {
    const pkg = p as PackageWithImages;

    const raw = Number(
      pkg.background?.overlayOpacity ?? 45
    );

    if (!Number.isFinite(raw)) {
      return 0.45;
    }

    return Math.max(0, Math.min(100, raw)) / 100;
  }
}
