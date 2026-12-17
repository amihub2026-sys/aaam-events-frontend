
import { Component, OnInit, inject, signal } from "@angular/core";
import { RouterLink } from "@angular/router";

import { CmsApi } from "../../core/services/cms-api.service";
import { LanguageService } from "../../core/services/language.service";

import {
  CmsPage,
  EventItem,
} from "../../core/models/cms.models";

import { RevealDirective } from "../../shared/reveal/reveal.directive";
import { SectionRenderer } from "../../shared/section-renderer/section-renderer";

@Component({
  selector: "app-events-list",
  standalone: true,

  imports: [
    RouterLink,
    RevealDirective,
    SectionRenderer,
  ],

  templateUrl: "./events-list.html",

  styleUrls: [
    "./events-list.css",
    "./events-list.responsive.css",
  ],
})
export class EventsList implements OnInit {
  private api = inject(CmsApi);

  readonly lang = inject(LanguageService);

  readonly events = signal<EventItem[]>([]);

  readonly page = signal<CmsPage | null>(null);

  readonly status = signal("");

  ngOnInit(): void {
    // Load dynamic Events page content from Page Builder
    this.api.page("events").subscribe({
      next: (page) => {
        this.page.set(page);
      },
      error: () => {
        // Keep the events listing working even if
        // the Page Builder record does not exist.
        this.page.set(null);
      },
    });

    // Preserve the original events listing
    this.api.events().subscribe({
      next: (events) => {
        this.events.set(
          events
            .filter((event) => event.active !== false)
            .sort(
              (a, b) =>
                a.displayOrder - b.displayOrder,
            ),
        );
      },

      error: () => {
        this.status.set("Unable to load events.");
      },
    });
  }
  // Events Hero Banner from Admin Page Builder
get eventsHero() {
  return (
    this.page()?.sections.find(
      (section) =>
        section.type === "hero" &&
        section.active !== false
    ) || null
  );
}

  // Only show visible Page Builder sections
  get pageSections() {
    return (
      this.page()?.sections
        ?.filter((section) => section.active !== false)
        .sort(
          (a, b) =>
            a.displayOrder - b.displayOrder,
        ) || []
    );
  }
}
