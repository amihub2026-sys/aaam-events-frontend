
import {
  Component,
  OnInit,
  inject,
  signal,
} from "@angular/core";

import { FormsModule } from "@angular/forms";

import { CmsApi } from "../../core/services/cms-api.service";

import {
  CmsPage,
  PageSection,
} from "../../core/models/cms.models";

import { MediaUploader } from "../media-uploader/media-uploader";

import { SectionRenderer } from "../../shared/section-renderer/section-renderer";

import { Home } from "../../pages/home/home";

/* ======================================
   AAAM EVENTS — PAGE BUILDER
====================================== */

type PreviewDevice = "desktop" | "tablet" | "mobile";

type PreviewLanguage = "en" | "ta";

type PreviewMode = "section" | "page";

/* ======================================
   CREATE EMPTY SECTION
====================================== */

const blankSection = (
  pageKey: string,
  order: number,
  type = "text",
): PageSection => ({
  pageKey,
  type,

  title: {
    en: "",
    ta: "",
  },

  subtitle: {
    en: "",
    ta: "",
  },

  body: {
    en: "",
    ta: "",
  },

  items: [],
  media: [],

  background: {
    type: "none",
    imageUrl: "",
    mobileImageUrl: "",
    videoUrl: "",
    posterUrl: "",
    color: "#ffffff",
    overlayOpacity: 0,
    position: "center",
    effect: "none",
  },

  imageUrl: "",
  imagePosition: "right",

  /* Dedicated playable video for Video sections */
  videoUrl: "",

  buttonText: {
    en: "",
    ta: "",
  },

  buttonUrl: "",

  displayOrder: order,
  active: true,
});

/* ======================================
   COMPONENT
====================================== */

@Component({
  selector: "app-page-builder",
  standalone: true,

  imports: [
    FormsModule,
    MediaUploader,
    SectionRenderer,
    Home,
  ],

  templateUrl: "./page-builder.html",

  styleUrls: [
    "./page-builder.css",
    "./page-builder.responsive.css",
  ],
})
export class PageBuilder implements OnInit {

  readonly api = inject(CmsApi);

  /* ======================================
     WEBSITE PAGES
  ====================================== */

  readonly available = [
    "home",
    "about",
    "events",
    "gallery",
    "packages",
    "plan-your-event",
    "contact",
  ];

  /* ======================================
     SECTION TYPES
  ====================================== */

  readonly types = [
    "hero",
    "text",
    "image-text",
    "cards",
    "services",
    "gallery",
    "stats",
    "video",
    "faq",
    "cta",
  ];

  /* ======================================
     PAGE STATE
  ====================================== */

  pageKey = "home";

  readonly page = signal<CmsPage | null>({
    pageKey: "home",

    title: {
      en: "",
      ta: "",
    },

    sections: [],
  });

  readonly editIndex = signal<number | null>(null);

  readonly busy = signal(false);

  readonly notice = signal("");

  /* ======================================
     PREVIEW STATE
  ====================================== */

  readonly previewOpen = signal(false);

  readonly previewMode = signal<PreviewMode>("section");

  readonly previewDevice = signal<PreviewDevice>("desktop");

  readonly previewLanguage = signal<PreviewLanguage>("en");

  /* ======================================
     INITIALIZE
  ====================================== */

  ngOnInit(): void {
    this.load();
  }

  /* ======================================
     LOAD PAGE
  ====================================== */

  load(): void {
    this.previewOpen.set(false);
    this.notice.set("");

    this.api.adminGet<CmsPage>(
      "pages",
      this.pageKey,
    ).subscribe({
      next: (p) => {
        p.sections ||= [];

        this.page.set(p);
        this.editIndex.set(null);
      },

      error: () => {
        this.page.set({
          pageKey: this.pageKey,

          title: {
            en: "",
            ta: "",
          },

          sections: [],
        });

        this.editIndex.set(null);

        this.notice.set(
          "Page record not found. Add sections and save to create it.",
        );
      },
    });
  }

  /* ======================================
     GET SECTIONS
  ====================================== */

  get sections(): PageSection[] {
    return this.page()?.sections || [];
  }

  /* ======================================
     CURRENT EDITED SECTION
  ====================================== */

  get current(): PageSection | null {
    const index = this.editIndex();

    if (index === null) {
      return null;
    }

    return this.sections[index] || null;
  }

/* ======================================
   IMAGE DISPLAY MODE
   Preserve existing section settings
====================================== */

setImageFit(
  section: PageSection,
  mode: string
): void {
  section.settings = {
    ...(section.settings || {}),
    imageFit: mode === "contain" ? "contain" : "cover",
  };
}




  /* ======================================
     ADD SECTION
  ====================================== */

  add(type: string): void {
    const currentPage = this.page();

    if (!currentPage) {
      return;
    }

    currentPage.sections.push(
      blankSection(
        this.pageKey,
        currentPage.sections.length,
        type,
      ),
    );

    this.editIndex.set(
      currentPage.sections.length - 1,
    );
  }

  /* ======================================
     MOVE SECTION
  ====================================== */

  move(index: number, direction: number): void {
    const sections = this.sections;
    const target = index + direction;

    if (target < 0 || target >= sections.length) {
      return;
    }

    [sections[index], sections[target]] = [
      sections[target],
      sections[index],
    ];

    sections.forEach((section, position) => {
      section.displayOrder = position;
    });

    const selectedIndex = this.editIndex();

    if (selectedIndex === index) {
      this.editIndex.set(target);
    } else if (selectedIndex === target) {
      this.editIndex.set(index);
    }
  }

  /* ======================================
     REMOVE SECTION
  ====================================== */

  remove(index: number): void {
    if (!confirm("Remove this page section?")) {
      return;
    }

    this.sections.splice(index, 1);

    this.sections.forEach((section, position) => {
      section.displayOrder = position;
    });

    this.editIndex.set(null);
  }

  /* ======================================
     ADD SECTION ITEM
  ====================================== */

  addItem(): void {
    const section = this.current;

    if (!section) {
      return;
    }

    section.items ??= [];

    section.items.push({
      title: {
        en: "",
        ta: "",
      },

      body: {
        en: "",
        ta: "",
      },

      imageUrl: "",

      /* Individual button for Cards and Services */
      buttonText: {
        en: "",
        ta: "",
      },

      buttonUrl: "",
    });
  }

  /* ======================================
     REMOVE SECTION ITEM
  ====================================== */

  removeItem(index: number): void {
    this.current?.items?.splice(index, 1);
  }

  /* ======================================
     ADD IMAGE / VIDEO
  ====================================== */

  addMedia(type: "image" | "video"): void {
    this.current?.media?.push({
      _id: `draft-${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 8)}`,

      type,

      url: "",

      title: {
        en: "",
        ta: "",
      },

      caption: {
        en: "",
        ta: "",
      },
    });
  }

  /* ======================================
     REMOVE IMAGE / VIDEO
  ====================================== */

  removeMedia(index: number): void {
    this.current?.media?.splice(index, 1);
  }

  /* ======================================
     OPEN SECTION PREVIEW
  ====================================== */

  previewSection(): void {
    if (!this.current) {
      this.notice.set(
        "Please select a section to preview.",
      );
      return;
    }

    this.previewMode.set("section");
    this.previewOpen.set(true);
  }

  /* ======================================
     OPEN FULL PAGE PREVIEW
  ====================================== */

  previewFullPage(): void {
    if (!this.page()) {
      return;
    }

    this.previewMode.set("page");
    this.previewOpen.set(true);
  }

  /* ======================================
     CLOSE PREVIEW
  ====================================== */

  closePreview(): void {
    this.previewOpen.set(false);
  }

  /* ======================================
     PREVIEW DEVICE
  ====================================== */

  setPreviewDevice(device: PreviewDevice): void {
    this.previewDevice.set(device);
  }

  /* ======================================
     PREVIEW LANGUAGE
  ====================================== */

  setPreviewLanguage(language: PreviewLanguage): void {
    this.previewLanguage.set(language);
  }

  /* ======================================
     CONTENT FOR PREVIEW
  ====================================== */

  get previewSections(): PageSection[] {
    if (this.previewMode() === "section") {
      return this.current ? [this.current] : [];
    }

    return [...this.sections]
      .filter((section) => section.active !== false)
      .sort(
        (a, b) =>
          (a.displayOrder ?? 0) -
          (b.displayOrder ?? 0),
      );
  }

  /* ======================================
     SAVE PAGE
  ====================================== */

  save(): void {
    const currentPage = this.page();

    if (!currentPage) {
      return;
    }

    this.busy.set(true);
    this.notice.set("");

    this.api.adminUpdate<CmsPage>(
      "pages",
      this.pageKey,
      currentPage,
    ).subscribe({
      next: () => {
        this.notice.set(
          "Page saved successfully.",
        );

        this.busy.set(false);
        this.editIndex.set(null);
        this.load();
      },

      error: (error) => {
        this.notice.set(
          error?.error?.message ||
            "Save failed. Please check the API.",
        );

        this.busy.set(false);
      },
    });
  }
}
