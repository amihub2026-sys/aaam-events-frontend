
import {
  Component,
  Input,
  OnInit,
  OnChanges,
  inject,
  signal,
} from "@angular/core";
import { FormsModule } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { CmsApi } from "../../core/services/cms-api.service";
import { MediaUploader } from "../media-uploader/media-uploader";

interface Field {
  key: string;
  label: string;
  type?:
    | "text"
    | "textarea"
    | "translated"
    | "number"
    | "date"
    | "datetime-local"
    | "checkbox"
    | "select"
    | "image"
    | "video"
    | "password"
    | "json";
  options?: string[];
  required?: boolean;
}

const fields: Record<string, Field[]> = {
  media: [
    { key: "title", label: "Media Title", type: "translated" },
    { key: "url", label: "Image or Video", type: "image" },
    {
      key: "type",
      label: "Media Type",
      type: "select",
      options: ["image", "video"],
    },
    { key: "eventId", label: "Event ID (optional)" },
    { key: "nodeId", label: "Category ID (optional)" },
    { key: "displayOrder", label: "Display Order", type: "number" },
    { key: "featuredHome", label: "Show on Homepage", type: "checkbox" },
    { key: "active", label: "Published", type: "checkbox" },
  ],

  packages: [
    {
      key: "title",
      label: "Package Name",
      type: "translated",
      required: true,
    },
    { key: "description", label: "Description", type: "translated" },
    { key: "price", label: "Price ₹", type: "number" },
    {
      key: "features",
      label: "Included Services (JSON bilingual list)",
      type: "json",
    },
    { key: "eventId", label: "Event ID" },
    { key: "nodeId", label: "Category ID" },
    { key: "displayOrder", label: "Display Order", type: "number" },
    { key: "active", label: "Published", type: "checkbox" },
  ],

  testimonials: [
    { key: "customerName", label: "Customer Name", required: true },
    {
      key: "review",
      label: "Customer Review",
      type: "translated",
      required: true,
    },
    { key: "rating", label: "Rating (1–5)", type: "number" },
    { key: "imageUrl", label: "Customer Photo", type: "image" },
    { key: "videoUrl", label: "Customer Video", type: "video" },
    { key: "eventId", label: "Related Event ID" },
    { key: "featuredHome", label: "Feature on Homepage", type: "checkbox" },
    { key: "active", label: "Published", type: "checkbox" },
  ],

  enquiries: [
    { key: "name", label: "Customer Name" },
    { key: "phone", label: "Mobile" },
    { key: "email", label: "Email" },
    { key: "eventId", label: "Event ID" },
    { key: "eventDate", label: "Event Date", type: "date" },
    { key: "message", label: "Requirements", type: "textarea" },
    {
      key: "status",
      label: "Lead Status",
      type: "select",
      options: [
        "new",
        "contacted",
        "followup",
        "quoted",
        "confirmed",
        "closed",
      ],
    },
    { key: "followUpAt", label: "Follow-up", type: "datetime-local" },
    { key: "notes", label: "Internal Notes", type: "textarea" },
  ],

  clients: [
    { key: "name", label: "Client Name", required: true },
    { key: "phone", label: "Mobile Number", required: true },
    { key: "email", label: "Email" },
    { key: "location", label: "Location" },
    { key: "eventId", label: "Interested Event ID" },
    { key: "notes", label: "Internal Notes", type: "textarea" },
    {
      key: "status",
      label: "Status",
      type: "select",
      options: ["new", "active", "past", "inactive"],
    },
  ],

  bookings: [
    { key: "name", label: "Client Name", required: true },
    { key: "phone", label: "Mobile", required: true },
    { key: "eventId", label: "Event ID" },
    { key: "eventDate", label: "Event Date", type: "date" },
    { key: "venue", label: "Venue" },
    { key: "amount", label: "Quoted Amount ₹", type: "number" },
    {
      key: "status",
      label: "Status",
      type: "select",
      options: [
        "requested",
        "confirmed",
        "in-progress",
        "completed",
        "cancelled",
      ],
    },
    { key: "notes", label: "Internal Notes", type: "textarea" },
  ],

  "follow-ups": [
    { key: "clientId", label: "Client ID" },
    { key: "enquiryId", label: "Enquiry ID" },
    { key: "assignedTo", label: "Assigned Admin ID" },
    {
      key: "dueAt",
      label: "Follow-up Date",
      type: "datetime-local",
      required: true,
    },
    {
      key: "method",
      label: "Method",
      type: "select",
      options: ["call", "whatsapp", "meeting", "email"],
    },
    {
      key: "status",
      label: "Status",
      type: "select",
      options: ["pending", "completed", "rescheduled", "cancelled"],
    },
    { key: "notes", label: "Follow-up Notes", type: "textarea" },
  ],

  users: [
    { key: "username", label: "Username", required: true },
    { key: "displayName", label: "Display Name" },
    { key: "password", label: "Set / Reset Password", type: "password" },
    {
      key: "role",
      label: "Role",
      type: "select",
      options: ["superadmin", "admin", "staff"],
    },
    {
      key: "permissions",
      label: "Module Permissions (JSON array)",
      type: "json",
    },
    { key: "active", label: "Account Enabled", type: "checkbox" },
  ],

  settings: [
    { key: "key", label: "Setting Key", required: true },
    { key: "value", label: "Setting Value / Bilingual JSON", type: "json" },
    { key: "active", label: "Enabled", type: "checkbox" },
  ],
};

@Component({
  selector: "app-resource-manager",
  standalone: true,
  imports: [FormsModule, MediaUploader],
  templateUrl: "./resource-manager.html",
  styleUrls: [
    "./resource-manager.css",
    "./resource-manager.responsive.css",
  ],
})
export class ResourceManager implements OnInit, OnChanges {
  readonly route = inject(ActivatedRoute);
  resource = "clients";
  readonly api = inject(CmsApi);
  readonly items = signal<Record<string, any>[]>([]);
  readonly editing = signal(false);
  readonly busy = signal(false);
  readonly notice = signal("");
  readonly search = signal("");

  model: Record<string, any> = {};
  readonly schema = signal<Field[]>([]);

  ngOnInit() {
    this.resource = this.route.snapshot.data["resource"] || "clients";
    this.init();
  }

  ngOnChanges() {
    this.init();
  }

  init() {
    this.schema.set(fields[this.resource] || []);
    this.load();
  }

  load() {
    if (!this.resource) return;

    this.api
      .adminList<Record<string, any>>(this.resource)
      .subscribe({
        next: (items) => this.items.set(items),
        error: (e) =>
          this.notice.set(
            e?.error?.message || "Admin API not available yet."
          ),
      });
  }

  get filtered() {
    const q = this.search().toLowerCase().trim();

    return this.items().filter((x) =>
      JSON.stringify(x).toLowerCase().includes(q)
    );
  }

  add() {
    this.model = {};

    for (const f of this.schema()) {
      this.model[f.key] =
        f.type === "translated"
          ? { en: "", ta: "" }
          : f.type === "checkbox"
            ? false
            : f.type === "number"
              ? 0
              : f.type === "json"
                ? "[]"
                : "";
    }

    this.model.active = true;

    // Default new media records to image.
    if (this.resource === "media") {
      this.model.type = "image";
    }

    this.notice.set("");
    this.editing.set(true);
  }

  edit(item: Record<string, any>) {
    this.model = JSON.parse(JSON.stringify(item));

    for (const f of this.schema()) {
      if (f.type === "translated" && !this.model[f.key]) {
        this.model[f.key] = { en: "", ta: "" };
      }

      if (f.type === "json") {
        this.model[f.key] = JSON.stringify(
          this.model[f.key] ?? [],
          null,
          2
        );
      }
    }

    delete this.model.password;
    this.editing.set(true);
  }

  setValue(key: string, value: unknown) {
    this.model[key] = value;
  }

  save() {
    for (const f of this.schema()) {
      if (f.required) {
        const value = this.model[f.key];

        if (
          !value ||
          (f.type === "translated" && (!value.en || !value.ta))
        ) {
          this.notice.set(`${f.label} is required`);
          return;
        }
      }
    }

    const value = { ...this.model };

    // ==========================================
    // MEDIA LIBRARY VALIDATION FIX
    // ==========================================
    if (this.resource === "media") {
      // Empty optional IDs must not be sent as
      // invalid MongoDB ObjectId values.
      if (
        typeof value.eventId !== "string" ||
        !value.eventId.trim()
      ) {
        delete value.eventId;
      } else {
        value.eventId = value.eventId.trim();
      }

      if (
        typeof value.nodeId !== "string" ||
        !value.nodeId.trim()
      ) {
        delete value.nodeId;
      } else {
        value.nodeId = value.nodeId.trim();
      }

      // Ensure a valid media type is selected.
      if (!["image", "video"].includes(value.type)) {
        this.notice.set("Please select Image or Video.");
        return;
      }

      // Do not save a media record without
      // a successfully uploaded file URL.
      if (
        typeof value.url !== "string" ||
        !value.url.trim()
      ) {
        this.notice.set(
          "Please upload an image or video before saving."
        );
        return;
      }
    }

    // ==========================================
    // EXISTING JSON FIELD HANDLING
    // ==========================================
    for (const f of this.schema()) {
      if (
        f.type === "json" &&
        typeof value[f.key] === "string"
      ) {
        try {
          value[f.key] = JSON.parse(value[f.key]);
        } catch {
          this.notice.set(`Invalid JSON in ${f.label}`);
          return;
        }
      }
    }

    if (!value.password) {
      delete value.password;
    }

    this.busy.set(true);

    const req = value._id
      ? this.api.adminUpdate<Record<string, any>>(
          this.resource,
          value._id,
          value
        )
      : this.api.adminCreate<Record<string, any>>(
          this.resource,
          value
        );

    req.subscribe({
      next: () => {
        this.busy.set(false);
        this.editing.set(false);
        this.load();
        this.notice.set("Saved successfully.");
      },
      error: (e) => {
        this.busy.set(false);
        this.notice.set(
          e?.error?.message || "Unable to save."
        );
      },
    });
  }

  delete(item: Record<string, any>) {
    if (
      !confirm(
        `Delete ${
          item.name ||
          item.title?.en ||
          item.username ||
          "this record"
        }?`
      )
    ) {
      return;
    }

    this.api
      .adminDelete(this.resource, item._id)
      .subscribe({
        next: () => this.load(),
        error: (e) =>
          this.notice.set(
            e?.error?.message || "Delete failed."
          ),
      });
  }

  label() {
    return (
      (
        {
          "follow-ups": "Follow-ups",
          users: "Admin User Management",
          settings: "Site Settings",
          media: "Media Library",
          testimonials: "Testimonials",
          enquiries: "Enquiries",
          clients: "Client CRM",
          bookings: "Bookings",
          packages: "Packages",
        } as Record<string, string>
      )[this.resource] || this.resource
    );
  }

  heading(item: Record<string, any>) {
    return (
      item.name ||
      item.title?.en ||
      item.customerName ||
      item.username ||
      item.key ||
      item.phone ||
      item._id ||
      "Record"
    );
  }
}
