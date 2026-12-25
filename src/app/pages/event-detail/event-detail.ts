
import {
  Component,
  OnInit,
  DestroyRef,
  inject,
  signal,
  computed,
} from "@angular/core";

import {
  ActivatedRoute,
  RouterLink,
} from "@angular/router";

import {
  switchMap,
  of,
  forkJoin,
  catchError,
} from "rxjs";

import {
  takeUntilDestroyed
} from "@angular/core/rxjs-interop";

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

/* EXISTING PACKAGE IMAGE FIELDS */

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

  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(CmsApi);
  private readonly destroyRef = inject(DestroyRef);

  readonly lang = inject(LanguageService);

  /* EVENT DATA */

  readonly event = signal<EventItem | null>(null);

  readonly nodes = signal<EventNode[]>([]);

  readonly media = signal<MediaItem[]>([]);

  readonly packages = signal<PackageItem[]>([]);

  readonly reviews = signal<Testimonial[]>([]);

  readonly status = signal("");

  /* NEW: LOGO LOADING STATE */

  readonly loading = signal(true);

  /* CATEGORY IMAGE VIEWER */

  readonly selectedImage = signal<string | null>(null);

  openImage(url: string): void {
    if (!url) return;

    this.selectedImage.set(url);
  }

  closeImage(): void {
    this.selectedImage.set(null);
  }

  /* EXISTING EVENT HERO IMAGE */

  readonly heroImage = computed(
    () =>
      this.event()?.heroImageUrl ||
      this.event()?.background?.imageUrl ||
      "",
  );

  /* RESET PAGE BEFORE LOADING ANOTHER EVENT */

  private resetPage(): void {

    this.loading.set(true);

    this.status.set("");

    this.event.set(null);

    this.nodes.set([]);

    this.media.set([]);

    this.packages.set([]);

    this.reviews.set([]);

    this.selectedImage.set(null);
  }

  /* LOAD COMPLETE EVENT FROM EXISTING API */

  ngOnInit(): void {

    this.route.paramMap
      .pipe(

        switchMap((params) => {

          this.resetPage();

          const slug = params.get("slug");

          if (!slug) {
            this.status.set("Event not found.");
            return of(null);
          }

          return this.api.event(slug).pipe(

            switchMap((event) => {

              if (!event) {
                this.status.set("Event not found.");
                return of(null);
              }

              /*
               * Use the existing API methods.
               * Load event categories, gallery,
               * packages and reviews together.
               *
               * Optional content errors will not
               * prevent the main event from loading.
               */

              return forkJoin({

                event: of(event),

                nodes: this.api.nodes(event._id).pipe(
                  catchError(() => of([] as EventNode[]))
                ),

                media: this.api.media({
                  eventId: event._id
                }).pipe(
                  catchError(() => of([] as MediaItem[]))
                ),

                packages: this.api.packages({
                  eventId: event._id
                }).pipe(
                  catchError(() => of([] as PackageItem[]))
                ),

                reviews: this.api.testimonials({
                  eventId: event._id
                }).pipe(
                  catchError(() => of([] as Testimonial[]))
                ),

              });

            }),

            catchError(() => {

              this.status.set(
                "Unable to load this event. Please refresh the page."
              );

              return of(null);
            })

          );

        }),

        takeUntilDestroyed(this.destroyRef)

      )

      .subscribe({

        next: (result) => {

          if (result) {

            this.event.set(result.event);

            /* ACTIVE ROOT CATEGORIES */

            this.nodes.set(
              result.nodes
                .filter(
                  (node) =>
                    node.active !== false &&
                    !node.parentId
                )
                .sort(
                  (a, b) =>
                    a.displayOrder - b.displayOrder
                )
            );

            /* GALLERY */

            this.media.set(result.media);

            /* PACKAGES */

            this.packages.set(result.packages);

            /* REVIEWS */

            this.reviews.set(result.reviews);

            this.status.set("");

          }

          /* REMOVE LOGO LOADER */

          this.loading.set(false);

        },

        error: () => {

          this.loading.set(false);

          this.status.set(
            "Unable to load this event. Please refresh the page."
          );

        }

      });

  }

  /* PACKAGE BACKGROUND IMAGE */

  packageBackground(p: PackageItem): string {

    const pkg = p as PackageWithImages;

    return (
      pkg.background?.imageUrl ||
      pkg.imageUrl ||
      ""
    );

  }

  /* MOBILE BACKGROUND IMAGE */

  packageMobileBackground(p: PackageItem): string {

    const pkg = p as PackageWithImages;

    return pkg.background?.mobileImageUrl || "";

  }

  /* BACKGROUND POSITION */

  packageBackgroundPosition(p: PackageItem): string {

    const pkg = p as PackageWithImages;

    const position =
      pkg.background?.position || "center";

    return ["top", "center", "bottom"].includes(position)
      ? position
      : "center";

  }

  /* BACKGROUND OVERLAY OPACITY */

  packageOverlay(p: PackageItem): number {

    const pkg = p as PackageWithImages;

    const raw = Number(
      pkg.background?.overlayOpacity ?? 45
    );

    if (!Number.isFinite(raw)) {
      return 0.45;
    }

    return Math.max(
      0,
      Math.min(100, raw)
    ) / 100;

  }

}
