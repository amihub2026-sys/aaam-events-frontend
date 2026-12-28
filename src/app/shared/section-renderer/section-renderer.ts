import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  DoCheck,
  ElementRef,
  Input,
  OnDestroy,
  QueryList,
  ViewChildren,
  inject,
  signal,
} from "@angular/core";

import { RouterLink } from "@angular/router";

import {
  PageSection,
} from "../../core/models/cms.models";

import { LanguageService } from "../../core/services/language.service";

import { ShowcaseGallery } from "../showcase-gallery/showcase-gallery";

import { RevealDirective } from "../reveal/reveal.directive";

@Component({
  selector: "app-section-renderer",
  standalone: true,

  imports: [
    RouterLink,
    ShowcaseGallery,
    RevealDirective,
  ],

  templateUrl: "./section-renderer.html",

  styleUrls: [
    "./section-renderer.css",
    "./section-renderer.responsive.css",
  ],
})
export class SectionRenderer
  implements DoCheck, AfterViewInit, OnDestroy {

  @Input({ required: true })
  sections: PageSection[] = [];

  readonly language = inject(LanguageService);
private readonly cdr = inject(ChangeDetectorRef);
  /* ==========================================
     FAQ ACCORDION
  ========================================== */

  readonly openedFaq = signal<string | null>(null);

  toggleFaq(sectionIndex: number, itemIndex: number): void {
    const key = `${sectionIndex}-${itemIndex}`;

    this.openedFaq.update((current) =>
      current === key ? null : key
    );
  }

  isFaqOpen(sectionIndex: number, itemIndex: number): boolean {
    return (
      this.openedFaq() === `${sectionIndex}-${itemIndex}`
    );
  }

  /* ==========================================
     BACKGROUND APPEARANCE
     EXISTING FUNCTIONALITY PRESERVED
  ========================================== */

  bg(s: PageSection) {
    const b = s.background;

    if (!b) {
      return {};
    }

    return {
      "background-image":
        b.type === "image" && b.imageUrl
          ? `url("${b.imageUrl.replace(/"/g, "")}")`
          : undefined,

      "background-color":
        b.type === "color"
          ? b.color
          : undefined,

      "background-position":
        b.position || "center",
    };
  }

  /* ==========================================
     INTERNAL / EXTERNAL BUTTON LINKS
  ========================================== */

  isExternalLink(url?: string): boolean {
    return /^https?:\/\//i.test((url || "").trim());
  }

  isValidButtonLink(url?: string): boolean {
    const value = (url || "").trim();

    if (!value) {
      return false;
    }

    return (
      this.isExternalLink(value) ||
      (
        !/^[a-z][a-z0-9+.-]*:/i.test(value) &&
        !value.startsWith("//")
      )
    );
  }

  internalLink(url?: string): string {
    const value = (url || "").trim();

    if (!value) {
      return "/";
    }

    return value.startsWith("/")
      ? value
      : `/${value}`;
  }

  /* ==========================================
     VIDEO SECTION
  ========================================== */

 
/* ==========================================
   VIDEO SECTION — PLAYABLE VIDEO URL
========================================== */

getSectionVideoUrl(section: PageSection): string {

  // First priority: dedicated Admin video upload
  if (section.videoUrl?.trim()) {
    return section.videoUrl.trim();
  }

  // Second priority: existing video media
  const uploadedVideo = section.media?.find(
    (media) =>
      media.type === "video" &&
      !!media.url
  );

  if (uploadedVideo?.url) {
    return uploadedVideo.url;
  }

  // Fallback: old background video
  return section.background?.videoUrl || "";
}

  getSectionVideoPoster(section: PageSection): string {
    return (
      section.background?.posterUrl ||
      section.imageUrl ||
      ""
    );
  }


  /* ==========================================
     ANIMATED STATS — START WHEN VISIBLE
  ========================================== */

  @ViewChildren("statsGrid", { read: ElementRef })
  statsGrids!: QueryList<ElementRef<HTMLElement>>;

  readonly statsValues = signal<Record<string, string>>({});

  private statTimers: ReturnType<typeof setInterval>[] = [];

  private statsObserver?: IntersectionObserver;

  private statsGridSubscription?: {
    unsubscribe(): void;
  };

  private lastStatsSignature = "";

  private startedStats = new Set<number>();

  private statsTargets = new Map<
    number,
    Array<{
      key: string;
      target: number;
      suffix: string;
    }>
  >();

  ngDoCheck(): void {
    const signature = JSON.stringify(
      this.sections.map((section, sectionIndex) => ({
        sectionIndex,
        type: section.type,
        active: section.active,
        values:
          section.type === "stats"
            ? (section.items || []).map((item) => ({
                en: item.title?.en || "",
                ta: item.title?.ta || "",
              }))
            : [],
      }))
    );

    if (signature === this.lastStatsSignature) {
      return;
    }

    this.lastStatsSignature = signature;

    this.prepareStats();

    if (this.statsGrids) {
      this.observeStatsGrids();
    }
  }

  ngAfterViewInit(): void {
    this.observeStatsGrids();

    this.statsGridSubscription =
      this.statsGrids.changes.subscribe(() => {
        this.observeStatsGrids();
      });
  }

  private prepareStats(): void {
    this.clearStatTimers();

    this.statsObserver?.disconnect();
    this.startedStats.clear();
    this.statsTargets.clear();

    const initialValues: Record<string, string> = {};

    this.sections.forEach((section, sectionIndex) => {
      if (
        section.type !== "stats" ||
        section.active === false
      ) {
        return;
      }

      const counters: Array<{
        key: string;
        target: number;
        suffix: string;
      }> = [];

      (section.items || []).forEach((item, itemIndex) => {
        const key = `${sectionIndex}-${itemIndex}`;

        const rawValue =
          this.language.t(item.title).trim();

        const match = rawValue.match(/^([\d,]+)(.*)$/);

        if (!match) {
          initialValues[key] = rawValue;
          return;
        }

        const target = Number(
          match[1].replace(/,/g, "")
        );

        if (!Number.isFinite(target)) {
          initialValues[key] = rawValue;
          return;
        }

        const suffix = match[2];

        initialValues[key] = `0${suffix}`;

        counters.push({
          key,
          target,
          suffix,
        });
      });

      this.statsTargets.set(sectionIndex, counters);
    });

    this.statsValues.set(initialValues);

    // Server-side rendering: display final values.
    if (typeof window === "undefined") {
      this.statsTargets.forEach((_, sectionIndex) => {
        this.setFinalStats(sectionIndex);
      });
    }
  }

  private observeStatsGrids(): void {
    if (typeof window === "undefined" || !this.statsGrids) {
      return;
    }

    this.statsObserver?.disconnect();

    if (!("IntersectionObserver" in window)) {
      this.statsTargets.forEach((_, sectionIndex) => {
        this.startStats(sectionIndex);
      });
      return;
    }

    this.statsObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) {
            return;
          }

          const element = entry.target as HTMLElement;

          const sectionIndex = Number(
            element.dataset["sectionIndex"]
          );

          if (!Number.isInteger(sectionIndex)) {
            return;
          }

          this.statsObserver?.unobserve(element);

          this.startStats(sectionIndex);
        });
      },
      {
        threshold: 0.15,
      }
    );

    this.statsGrids.forEach((grid) => {
      const element = grid.nativeElement;

      const sectionIndex = Number(
        element.dataset["sectionIndex"]
      );

      if (
        Number.isInteger(sectionIndex) &&
        !this.startedStats.has(sectionIndex)
      ) {
        this.statsObserver?.observe(element);
      }
    });
  }

  private startStats(sectionIndex: number): void {
    
    if (this.startedStats.has(sectionIndex)) {
      return;
    }

    const counters = this.statsTargets.get(sectionIndex);

    if (!counters?.length) {
      return;
    }

    this.startedStats.add(sectionIndex);

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reducedMotion) {
      this.setFinalStats(sectionIndex);
      return;
    }

    const duration = 2000;
    const startTime = performance.now();

    const timer = setInterval(() => {
      const elapsed = performance.now() - startTime;

      const progress = Math.min(
        elapsed / duration,
        1
      );

      const easedProgress =
        1 - Math.pow(1 - progress, 3);

      this.statsValues.update((values) => {
        const updated = { ...values };

        counters.forEach((counter) => {
          const number = Math.round(
            counter.target * easedProgress
          );

          updated[counter.key] =
            `${number.toLocaleString("en-IN")}${counter.suffix}`;
        });

        return updated;
      });

      this.cdr.markForCheck();

      if (progress >= 1) {
        clearInterval(timer);
      }
    }, 30);

    this.statTimers.push(timer);
  }

  private setFinalStats(sectionIndex: number): void {
    const counters =
      this.statsTargets.get(sectionIndex) || [];

    this.statsValues.update((values) => {
      const updated = { ...values };

      counters.forEach((counter) => {
        updated[counter.key] =
          `${counter.target.toLocaleString("en-IN")}${counter.suffix}`;
      });

      return updated;
    });

    this.cdr.markForCheck();
  }

  statValue(
    sectionIndex: number,
    itemIndex: number,
    fallback: string
  ): string {
    const key = `${sectionIndex}-${itemIndex}`;

    return this.statsValues()[key] ?? fallback;
  }

  private clearStatTimers(): void {
    this.statTimers.forEach((timer) => {
      clearInterval(timer);
    });

    this.statTimers = [];
  }

  ngOnDestroy(): void {
    this.clearStatTimers();
    this.statsObserver?.disconnect();
    this.statsGridSubscription?.unsubscribe();
  }
  }