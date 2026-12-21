import { Component, OnInit, inject, signal } from "@angular/core";
import { ActivatedRoute, RouterLink } from "@angular/router";
import { combineLatest } from "rxjs";
import { CmsApi } from "../../core/services/cms-api.service";
import { LanguageService } from "../../core/services/language.service";
import {
  EventItem,
  EventNode,
  MediaItem,
  PackageItem,
} from "../../core/models/cms.models";
import { ShowcaseGallery } from "../../shared/showcase-gallery/showcase-gallery";
import { LeadForm } from "../../shared/lead-form/lead-form";
@Component({
  selector: "app-category-detail",
  standalone: true,
  imports: [RouterLink, ShowcaseGallery, LeadForm],
  templateUrl: "./category-detail.html",
  styleUrls: ["./category-detail.css", "./category-detail.responsive.css"],
})
export class CategoryDetail implements OnInit {
  readonly api = inject(CmsApi);
  readonly route = inject(ActivatedRoute);
  readonly lang = inject(LanguageService);
  readonly event = signal<EventItem | null>(null);
  readonly node = signal<EventNode | null>(null);
  readonly children = signal<EventNode[]>([]);
  readonly media = signal<MediaItem[]>([]);
  readonly packages = signal<PackageItem[]>([]);
  ngOnInit() {
    this.route.paramMap.subscribe((params) => {
      const eventSlug = params.get("slug");
      const nodeSlug = params.get("nodeSlug");
      if (!eventSlug || !nodeSlug) return;
      this.api.event(eventSlug).subscribe({
        next: (e) => {
          this.event.set(e);
          this.api.node(e._id, nodeSlug).subscribe({
            next: (n) => {
              this.node.set(n);
              this.load(e._id, n._id);
            },
            error: () => this.node.set(null),
          });
        },
        error: () => this.event.set(null),
      });
    });
  }
  private load(eventId: string, nodeId: string) {
    this.api
      .nodes(eventId, nodeId)
      .subscribe({
        next: (n) =>
          this.children.set(
            n.filter((x) => x.active !== false && x.parentId === nodeId),
          ),
        error: () => {},
      });
    this.api
      .media({ nodeId })
      .subscribe({ next: (m) => this.media.set(m), error: () => {} });
    this.api
      .packages({ nodeId })
      .subscribe({ next: (p) => this.packages.set(p), error: () => {} });
  }
}
