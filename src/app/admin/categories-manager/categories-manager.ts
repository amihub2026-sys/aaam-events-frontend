import { Component, OnInit, inject, signal } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { ActivatedRoute, RouterLink } from "@angular/router";
import { CmsApi } from "../../core/services/cms-api.service";
import {
  EventItem,
  EventNode,
  ServiceItem,
} from "../../core/models/cms.models";
import { MediaUploader } from "../media-uploader/media-uploader";
const blank = (eventId: string, parentId: string | null): EventNode => ({
  _id: "",
  eventId,
  parentId,
  slug: "",
  title: { en: "", ta: "" },
  description: { en: "", ta: "" },
  imageUrl: "",
  background: {
    type: "image",
    imageUrl: "",
    position: "center",
    overlayOpacity: 0,
  },
  displayOrder: 0,
  active: true,
  services: [],
});
@Component({
  selector: "app-categories-manager",
  standalone: true,
  imports: [FormsModule, RouterLink, MediaUploader],
  templateUrl: "./categories-manager.html",
  styleUrls: [
    "./categories-manager.css",
    "./categories-manager.responsive.css",
  ],
})
export class CategoriesManager implements OnInit {
  private api = inject(CmsApi);
  private route = inject(ActivatedRoute);
  readonly event = signal<EventItem | null>(null);
  readonly nodes = signal<EventNode[]>([]);
  readonly editMode = signal(false);
  readonly notice = signal("");
  readonly busy = signal(false);
  model = blank("", null);
  ngOnInit() {
    const id = this.route.snapshot.paramMap.get("eventId") || "";
    this.api
      .adminGet<EventItem>("events", id)
      .subscribe({ next: (e) => this.event.set(e), error: () => {} });
    this.load(id);
  }
  load(id: string) {
    this.api
      .adminList<EventNode>(`events/${id}/categories`)
      .subscribe({
        next: (n) => this.nodes.set(n),
        error: (e) =>
          this.notice.set(e?.error?.message || "Category API unavailable."),
      });
  }
  add(parentId: string | null = null) {
    this.model = blank(this.event()?._id || "", parentId);
    this.editMode.set(true);
    this.notice.set("");
  }
  edit(n: EventNode) {
    this.model = JSON.parse(JSON.stringify(n));
    this.model.description ||= { en: "", ta: "" };
    this.model.background ||= { type: "image" };
    this.model.services ||= [];
    this.editMode.set(true);
  }
  addService() {
    this.model.services = [
      ...(this.model.services || []),
      {
        title: { en: "", ta: "" },
        description: { en: "", ta: "" },
        active: true,
        displayOrder: (this.model.services || []).length,
      },
    ];
  }
  removeService(index: number) {
    this.model.services?.splice(index, 1);
  }
  save() {
    if (!this.model.title.en.trim() || !this.model.title.ta.trim()) {
      this.notice.set("Enter category names in both languages.");
      return;
    }
    this.busy.set(true);
    const resource = `events/${this.model.eventId}/categories`;
    const req = this.model._id
      ? this.api.adminUpdate<EventNode>(resource, this.model._id, this.model)
      : this.api.adminCreate<EventNode>(resource, this.model);
    req.subscribe({
      next: () => {
        this.editMode.set(false);
        this.busy.set(false);
        this.load(this.model.eventId);
        this.notice.set("Category saved.");
      },
      error: (e) => {
        this.notice.set(e?.error?.message || "Save failed.");
        this.busy.set(false);
      },
    });
  }
  remove(n: EventNode) {
    if (!confirm("Delete category and its linked content?")) return;
    this.api
      .adminDelete(`events/${n.eventId}/categories`, n._id)
      .subscribe({
        next: () => this.load(n.eventId),
        error: (e) => this.notice.set(e?.error?.message || "Delete failed"),
      });
  }
  parentTitle(n: EventNode) {
    return (
      this.nodes().find((x) => x._id === n.parentId)?.title.en ||
      "Root category"
    );
  }
}
