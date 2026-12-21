
import {
  Component,
  OnInit,
  inject,
  signal,
} from "@angular/core";

import { RouterLink } from "@angular/router";

import { CmsApi } from "../../core/services/cms-api.service";

import { LanguageService } from "../../core/services/language.service";

import { PackageItem } from "../../core/models/cms.models";

/* ==========================================
   PACKAGES HERO BACKGROUND TYPES
========================================== */

interface PackagesHeroBackground {
  type?: string;
  imageUrl?: string;
  mobileImageUrl?: string;
  position?: string;
  overlayOpacity?: number;
}

interface PackagesCmsSection {
  type?: string;
  active?: boolean;
  background?: PackagesHeroBackground;
}

interface PackagesCmsPage {
  sections?: PackagesCmsSection[];
}

@Component({
  selector: "app-packages-page",

  standalone: true,

  imports: [RouterLink],

  templateUrl: "./packages-page.html",

  styleUrls: [
    "./packages-page.css",
    "./packages-page.responsive.css",
  ],
})
export class PackagesPage implements OnInit {

  private api = inject(CmsApi);

  readonly lang = inject(LanguageService);

  /* Existing individual packages */
  readonly items = signal<PackageItem[]>([]);

  /* Common Packages page hero */
  readonly heroBackground =
    signal<PackagesHeroBackground | null>(null);

  ngOnInit() {
    this.loadPackages();
    this.loadPackagesHero();
  }

  /* ========================================
     EXISTING PACKAGE LIST
  ======================================== */

  private loadPackages() {
    this.api.packages().subscribe({
      next: (data) => {
        this.items.set(data);
      },
      error: () => {},
    });
  }

  /* ========================================
     COMMON PACKAGES HERO FROM CMS
  ======================================== */

  private loadPackagesHero() {
    this.api.page("packages").subscribe({
      next: (page) => {
        const cmsPage =
          page as PackagesCmsPage;

        const hero = cmsPage.sections?.find(
          (section) =>
            section.type === "hero" &&
            section.active !== false
        );

        this.heroBackground.set(
          hero?.background || null
        );
      },

      error: () => {
        this.heroBackground.set(null);
      },
    });
  }

  /* ========================================
     HERO BACKGROUND HELPERS
  ======================================== */

  heroImage(): string {
    return this.heroBackground()?.imageUrl || "";
  }

  heroMobileImage(): string {
    return (
      this.heroBackground()?.mobileImageUrl ||
      this.heroImage()
    );
  }

  heroPosition(): string {
    return (
      this.heroBackground()?.position || "center"
    );
  }

  heroOverlay(): number {
    const value = Number(
      this.heroBackground()?.overlayOpacity ?? 40
    );

    if (!Number.isFinite(value)) {
      return 0.4;
    }

    return Math.min(100, Math.max(0, value)) / 100;
  }
}
