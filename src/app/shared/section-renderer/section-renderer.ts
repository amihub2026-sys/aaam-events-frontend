import {
  ChangeDetectorRef,
  Component,
  DoCheck,
  Input,
  OnDestroy,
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
export class SectionRenderer implements DoCheck, OnDestroy {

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
     ANIMATED STATS
  ========================================== */

  readonly statsValues =
    signal<Record<string, string>>({});

  private statTimers: ReturnType<typeof setInterval>[] = [];


private lastStatsSignature = "";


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
}



  private prepareStats(): void {

    this.clearStatTimers();

    const initialValues: Record<string, string> = {};

    const counters: Array<{
      key: string;
      target: number;
      suffix: string;
    }> = [];

    this.sections.forEach((section, sectionIndex) => {

      if (
        section.type !== "stats" ||
        section.active === false
      ) {
        return;
      }

      (section.items || []).forEach((item, itemIndex) => {

        const key = `${sectionIndex}-${itemIndex}`;

        const rawTitle = this.language.t(item.title).trim();

        // Examples: 500+, 1,000+, 10+
        const match = rawTitle.match(
          /^([\d,]+)(.*)$/
        );

        if (!match) {
          initialValues[key] = rawTitle;
          return;
        }

        const target = Number(
          match[1].replace(/,/g, "")
        );

        if (!Number.isFinite(target)) {
          initialValues[key] = rawTitle;
          return;
        }

        initialValues[key] = `0${match[2]}`;

        counters.push({
          key,
          target,
          suffix: match[2],
        });

      });

    });

    this.statsValues.set(initialValues);

    if (typeof window === "undefined") {
      const finalValues = { ...initialValues };

      counters.forEach((counter) => {
        finalValues[counter.key] =
          `${counter.target.toLocaleString("en-IN")}${counter.suffix}`;
      });

      this.statsValues.set(finalValues);
      return;
    }

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reduceMotion) {
      const finalValues = { ...initialValues };

      counters.forEach((counter) => {
        finalValues[counter.key] =
          `${counter.target.toLocaleString("en-IN")}${counter.suffix}`;
      });

      this.statsValues.set(finalValues);
      return;
    }

    counters.forEach((counter) => {

      const duration = 1200;
      const startTime = performance.now();

   
const timer = setInterval(() => {
  const elapsed = performance.now() - startTime;
  const progress = Math.min(elapsed / duration, 1);

  const easedProgress = 1 - Math.pow(1 - progress, 3);

  const currentNumber = Math.round(
    counter.target * easedProgress
  );

  const displayValue =
    `${currentNumber.toLocaleString("en-IN")}${counter.suffix}`;

  this.statsValues.update((values) => ({
    ...values,
    [counter.key]: displayValue,
  }));

  // Ensure Angular checks the updated counter value
  this.cdr.markForCheck();

  if (progress >= 1) {
    clearInterval(timer);
  }
}, 30);


      this.statTimers.push(timer);

    });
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
  }
}
