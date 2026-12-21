
import {
  Component,
  OnInit,
  OnChanges,
  inject,
  signal,
} from "@angular/core";
import { forkJoin } from "rxjs";
import { FormsModule } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";

import { CmsApi } from "../../core/services/cms-api.service";

import {
  EventItem,
  EventNode,
} from "../../core/models/cms.models";

import { MediaUploader } from "../media-uploader/media-uploader";

/* ==========================================
   FIELD INTERFACE
========================================== */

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
| "permissions"
| "json";

  options?: string[];
  required?: boolean;
}

/* ==========================================
   RESOURCE FORM SCHEMAS
========================================== */

const fields: Record<string, Field[]> = {
  media: [
    {
      key: "title",
      label: "Media Title",
      type: "translated",
    },
    {
      key: "url",
      label: "Image or Video",
      type: "image",
    },
    {
      key: "type",
      label: "Media Type",
      type: "select",
      options: ["image", "video"],
    },
    {
      key: "eventId",
      label: "Event ID (optional)",
    },
    {
      key: "nodeId",
      label: "Category ID (optional)",
    },
    {
      key: "displayOrder",
      label: "Display Order",
      type: "number",
    },
    {
      key: "featuredHome",
      label: "Show on Homepage",
      type: "checkbox",
    },
    {
      key: "active",
      label: "Published",
      type: "checkbox",
    },
  ],

  /* ========================================
     PACKAGES
  ======================================== */

  packages: [
    {
      key: "title",
      label: "Package Name",
      type: "translated",
      required: true,
    },
    {
      key: "description",
      label: "Description",
      type: "translated",
    },
    {
      key: "price",
      label: "Price ₹",
      type: "number",
    },
    {
      key: "features",
      label: "Included Services (JSON bilingual list)",
      type: "json",
    },

    
   
    // Dynamic Event and Category dropdowns
    {
      key: "eventId",
      label: "Event ID",
    },
    {
      key: "nodeId",
      label: "Category ID",
    },
    {
      key: "displayOrder",
      label: "Display Order",
      type: "number",
    },
    {
      key: "active",
      label: "Published",
      type: "checkbox",
    },
  ],

  /* ========================================
     TESTIMONIALS
  ======================================== */

  testimonials: [
    {
      key: "customerName",
      label: "Customer Name",
      required: true,
    },
    {
      key: "review",
      label: "Customer Review",
      type: "translated",
      required: true,
    },
    {
      key: "rating",
      label: "Rating (1–5)",
      type: "number",
    },
    {
      key: "imageUrl",
      label: "Customer Photo",
      type: "image",
    },
    {
      key: "videoUrl",
      label: "Customer Video",
      type: "video",
    },
    {
      key: "eventId",
      label: "Related Event ID",
    },
    {
      key: "featuredHome",
      label: "Feature on Homepage",
      type: "checkbox",
    },
    {
      key: "active",
      label: "Published",
      type: "checkbox",
    },
  ],

  /* ========================================
     ENQUIRIES
  ======================================== */

  enquiries: [
    {
      key: "name",
      label: "Customer Name",
    },
    {
      key: "phone",
      label: "Mobile",
    },
    {
      key: "email",
      label: "Email",
    },
    {
      key: "eventId",
      label: "Event ID",
    },
    {
      key: "eventDate",
      label: "Event Date",
      type: "date",
    },
    {
      key: "message",
      label: "Requirements",
      type: "textarea",
    },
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
    {
      key: "followUpAt",
      label: "Follow-up",
      type: "datetime-local",
    },
    {
      key: "notes",
      label: "Internal Notes",
      type: "textarea",
    },
  ],

  /* ========================================
     CLIENTS
  ======================================== */

  clients: [
    {
      key: "name",
      label: "Client Name",
      required: true,
    },
    {
      key: "phone",
      label: "Mobile Number",
      required: true,
    },
    {
      key: "email",
      label: "Email",
    },
    {
      key: "location",
      label: "Location",
    },
    {
      key: "eventId",
      label: "Interested Event ID",
    },
    {
      key: "notes",
      label: "Internal Notes",
      type: "textarea",
    },
    {
      key: "status",
      label: "Status",
      type: "select",
      options: [
        "new",
        "active",
        "past",
        "inactive",
      ],
    },
  ],

  /* ========================================
     BOOKINGS
  ======================================== */

  bookings: [
    {
      key: "name",
      label: "Client Name",
      required: true,
    },
    {
      key: "phone",
      label: "Mobile",
      required: true,
    },
    {
      key: "eventId",
      label: "Event ID",
    },
    {
      key: "eventDate",
      label: "Event Date",
      type: "date",
    },
    {
      key: "venue",
      label: "Venue",
    },
    {
      key: "amount",
      label: "Quoted Amount ₹",
      type: "number",
    },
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
    {
      key: "notes",
      label: "Internal Notes",
      type: "textarea",
    },
  ],

  /* ========================================
     FOLLOW UPS
  ======================================== */

  "follow-ups": [
    {
      key: "clientId",
      label: "Client ID",
    },
    {
      key: "enquiryId",
      label: "Enquiry ID",
    },
    {
      key: "assignedTo",
      label: "Assigned Admin ID",
    },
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
      options: [
        "call",
        "whatsapp",
        "meeting",
        "email",
      ],
    },
    {
      key: "status",
      label: "Status",
      type: "select",
      options: [
        "pending",
        "completed",
        "rescheduled",
        "cancelled",
      ],
    },
    {
      key: "notes",
      label: "Follow-up Notes",
      type: "textarea",
    },
  ],

  /* ========================================
     ADMIN USERS
  ======================================== */

  users: [
    {
      key: "username",
      label: "Username",
      required: true,
    },
    {
      key: "displayName",
      label: "Display Name",
    },
    {
      key: "password",
      label: "Set / Reset Password",
      type: "password",
    },
    {
      key: "role",
      label: "Role",
      type: "select",
      options: [
        "superadmin",
        "admin",
        "staff",
      ],
    },
   {
  key: "permissions",
  label: "Module Access Permissions",
  type: "permissions",
},
    {
      key: "active",
      label: "Account Enabled",
      type: "checkbox",
    },
  ],

  /* ========================================
     SITE SETTINGS
  ======================================== */


/* ========================================
   SITE SETTINGS
   Custom settings form will be rendered
   separately in the HTML.
======================================== */

settings: [],

};

/* ==========================================
   DEFAULT PACKAGE BACKGROUND
========================================== */

function defaultPackageBackground() {
  return {
    type: "image",
    imageUrl: "",
    mobileImageUrl: "",
    position: "center",
    overlayOpacity: 25,
  };
}

/* ==========================================
   COMPONENT
========================================== */

@Component({
  selector: "app-resource-manager",
  standalone: true,

  imports: [
    FormsModule,
    MediaUploader,
  ],

  templateUrl: "./resource-manager.html",

  styleUrls: [
    "./resource-manager.css",
    "./resource-manager.responsive.css",
  ],
})
export class ResourceManager implements OnInit, OnChanges {

readonly route = inject(ActivatedRoute);
readonly router = inject(Router);
readonly api = inject(CmsApi);

/* ==========================================
   SITE SETTINGS — ADMIN FORM DATA
========================================== */

readonly siteSettingsTab = signal("company");
readonly siteSettingsLoading = signal(false);
readonly siteSettingsSaving = signal(false);
readonly siteSettingsMessage = signal("");

siteSettings: Record<string, any> = {
  company: {
    name: {
      en: "AAAM EVENTS",
      ta: ""
    },
    tagline: {
      en: "",
      ta: ""
    },
    address: {
      en: "",
      ta: ""
    }
  },

  contact: {
    phone: "",
    whatsapp: "",
    email: "",
    workingHours: ""
  },

  social: {
    instagram: "",
    facebook: "",
    youtube: ""
  },

  branding: {
    logoUrl: "",
    footerLogoUrl: "",
    faviconUrl: ""
  }
};

private siteSettingIds: Record<string, string> = {};


/* ==========================================
   ADMIN USER — PERMISSION MODULES
========================================== */

readonly permissionModules = [
  { key: "dashboard", label: "Dashboard" },
  { key: "events", label: "Events Management" },
  { key: "pages", label: "Website Pages" },
  { key: "media", label: "Media Library" },
  { key: "packages", label: "Packages" },
  { key: "testimonials", label: "Testimonials" },
  { key: "enquiries", label: "Enquiries" },
  { key: "clients", label: "Clients / CRM" },
  { key: "bookings", label: "Bookings" },
  { key: "follow-ups", label: "Follow-ups" },
  { key: "spin", label: "Spin & Win" },
  { key: "settings", label: "Site Settings" },
];


  resource = "clients";

  readonly items = signal<Record<string, any>[]>([]);
  readonly followUpClients = signal<Record<string, any>[]>([]);

  readonly editing = signal(false);
  readonly busy = signal(false);
  readonly notice = signal("");
  readonly search = signal("");
  readonly followUpStatusFilter = signal("all");
readonly enquirySourceFilter = signal("all");
  readonly schema = signal<Field[]>([]);

model: Record<string, any> = {};

followUpClientName = "";
followUpClientPhone = "";

followUpDate = "";
followUpTime = "";


  /* ========================================
     PACKAGE EVENT / CATEGORY DROPDOWNS
  ======================================== */

  readonly packageEvents = signal<EventItem[]>([]);
  readonly packageCategories = signal<EventNode[]>([]);

  readonly loadingPackageEvents = signal(false);
  readonly loadingPackageCategories = signal(false);

  readonly packageDropdownError = signal("");

  /* ========================================
     INITIALIZATION
  ======================================== */

  ngOnInit() {
    this.resource =
      this.route.snapshot.data["resource"] || "clients";

    this.init();
  }

  ngOnChanges() {
    this.init();
  }

  init() {
    this.schema.set(fields[this.resource] || []);
 if (this.resource === "settings") {
    this.loadSiteSettings();
    return;
  }
    this.load();

if (this.resource === "follow-ups") {
  const clientId = this.route.snapshot.queryParamMap.get("clientId");

  if (clientId) {
    this.api.adminGet<Record<string, any>>("clients", clientId)
      .subscribe({
      next: (client) => {
  this.add();

  this.model.clientId = client._id;
  this.model.method = "call";
  this.model.status = "pending";

  this.followUpClientName = client.name || "";
  this.followUpClientPhone = client.phone || "";
},
        error: (e) => {
          this.notice.set(
            e?.error?.message || "Unable to load customer details."
          );
        },
      });
  }
}


if (this.resource === "bookings") {
  const clientId = this.route.snapshot.queryParamMap.get("clientId");

  if (clientId) {
    this.api.adminGet<Record<string, any>>("clients", clientId)
      .subscribe({
        next: (client) => {
          this.add();

          this.model.name = client.name || "";
          this.model.phone = client.phone || "";
          this.model.eventId =
            typeof client.eventId === "string"
              ? client.eventId
              : client.eventId?._id || "";

          this.model.clientId = client._id;
          this.model.status = "requested";
        },
        error: (e) => {
          this.notice.set(
            e?.error?.message || "Unable to load customer details."
          );
        }
      });
  }
}



if (
  this.resource === "packages" ||
  this.resource === "testimonials" ||
  this.resource === "clients" ||
  this.resource === "enquiries" ||
  this.resource === "bookings"
) {
  this.loadPackageEvents();
}

  }

/* ==========================================
   SITE SETTINGS — LOAD FROM MONGODB
========================================== */

loadSiteSettings() {
  this.siteSettingsLoading.set(true);
  this.siteSettingsMessage.set("");

  this.api.adminList<Record<string, any>>("settings")
    .subscribe({
      next: (records) => {
        this.siteSettingIds = {};

        const keys: Record<string, string> = {
          "company.profile": "company",
          "contact.details": "contact",
          "social.links": "social",
          "branding.assets": "branding"
        };

        for (const record of records) {
          const section = keys[record.key];

          if (!section) continue;

          this.siteSettingIds[record.key] = record._id;

          if (
            record.value &&
            typeof record.value === "object" &&
            !Array.isArray(record.value)
          ) {
            const current = this.siteSettings[section];

            this.siteSettings[section] = {
              ...current,
              ...record.value,

              ...(section === "company"
                ? {
                    name: {
                      ...current.name,
                      ...(record.value.name || {})
                    },
                    tagline: {
                      ...current.tagline,
                      ...(record.value.tagline || {})
                    },
                    address: {
                      ...current.address,
                      ...(record.value.address || {})
                    }
                  }
                : {})
            };
          }
        }

        this.siteSettingsLoading.set(false);
      },

      error: (error) => {
        this.siteSettingsLoading.set(false);
        this.siteSettingsMessage.set(
          error?.error?.message ||
          "Unable to load site settings."
        );
      }
    });
}

/* ==========================================
   SITE SETTINGS — SAVE TO MONGODB
========================================== */

saveSiteSettings() {
  if (this.siteSettingsSaving() || this.siteSettingsLoading()) {
    return;
  }

  this.siteSettingsSaving.set(true);
  this.siteSettingsMessage.set("");

  const sections = [
    { key: "company.profile", name: "company" },
    { key: "contact.details", name: "contact" },
    { key: "social.links", name: "social" },
    { key: "branding.assets", name: "branding" }
  ];

  const requests = sections.map((section) => {
    const payload = {
      key: section.key,
      value: this.siteSettings[section.name],
      active: true
    };

    const existingId = this.siteSettingIds[section.key];

    return existingId
      ? this.api.adminUpdate<Record<string, any>>(
          "settings",
          existingId,
          payload
        )
      : this.api.adminCreate<Record<string, any>>(
          "settings",
          payload
        );
  });

  forkJoin(requests).subscribe({
   
next: () => {
  this.siteSettingsSaving.set(false);

  // Reload saved values and MongoDB record IDs
  this.loadSiteSettings();

  // Display the confirmation message
  this.siteSettingsMessage.set(
    "Site settings saved successfully."
  );
},


    error: (error) => {
      this.siteSettingsSaving.set(false);
      this.siteSettingsMessage.set(
        error?.error?.message ||
        "Some settings could not be saved."
      );
      // Refresh the records before another save attempt.
      this.loadSiteSettings();
    }
  });
}


  /* ========================================
     LOAD RESOURCE RECORDS
  ======================================== */

  load() {
    if (!this.resource) {
      return;
    }

    this.api
      .adminList<Record<string, any>>(this.resource)
      .subscribe({
       
next: (items) => {
  this.items.set(items);
  if (this.resource === "follow-ups") {
  this.api.adminList<Record<string, any>>("clients").subscribe({
    next: (clients) => {
      this.followUpClients.set(clients);
    },
    error: () => {
      this.followUpClients.set([]);
    },
  });
}

  if (this.resource === "clients") {
    const clientId =
      this.route.snapshot.queryParamMap.get("clientId");

    if (clientId) {
      const client = items.find(
        (item) => item["_id"] === clientId
      );

      if (client) {
        this.edit(client);
      } else {
        this.notice.set(
          "The selected customer could not be found in Clients / CRM."
        );
      }
    }
  }
},


        error: (e) => {
          this.notice.set(
            e?.error?.message ||
              "Admin API not available yet."
          );
        },
      });
  }

  /* ========================================
     SEARCH
  ======================================== */

 

get filtered() {
  const q = this.search().toLowerCase().trim();

  const selectedStatus = this.followUpStatusFilter();
  const selectedSource = this.enquirySourceFilter();

  return this.items().filter((item) => {

    // Existing search
    const matchesSearch = JSON.stringify(item)
      .toLowerCase()
      .includes(q);

    // Existing Follow-up status filter
    const matchesStatus =
      this.resource !== "follow-ups" ||
      selectedStatus === "all" ||
      item["status"] === selectedStatus;

    // New Enquiry source filter
    const source = String(
      item["source"] || "website"
    ).toLowerCase();

    const matchesSource =
      this.resource !== "enquiries" ||
      selectedSource === "all" ||
      (selectedSource === "spin-wheel"
        ? source === "spin-wheel"
        : selectedSource === "website"
          ? source !== "spin-wheel"
          : source === selectedSource);

    return matchesSearch &&
      matchesStatus &&
      matchesSource;
  });
}


  /* ========================================
     LOAD PACKAGE EVENTS
  ======================================== */

  loadPackageEvents() {
    this.loadingPackageEvents.set(true);
    this.packageDropdownError.set("");

    this.api.adminList<EventItem>("events").subscribe({
      next: (events) => {
        this.packageEvents.set(events);
        this.loadingPackageEvents.set(false);
      },

      error: (e) => {
        this.loadingPackageEvents.set(false);

        this.packageDropdownError.set(
          e?.error?.message ||
            "Unable to load events."
        );
      },
    });
  }

  /* ========================================
     LOAD PACKAGE CATEGORIES
  ======================================== */

  loadPackageCategories(eventId: string) {
    this.packageCategories.set([]);
    this.packageDropdownError.set("");

    if (!eventId) {
      this.loadingPackageCategories.set(false);
      return;
    }

    this.loadingPackageCategories.set(true);

    this.api
      .adminList<EventNode>(
        `events/${eventId}/categories`
      )
      .subscribe({
        next: (categories) => {

          if (this.model.eventId !== eventId) {
            return;
          }

          this.packageCategories.set(categories);

          this.loadingPackageCategories.set(false);
        },

        error: (e) => {

          if (this.model.eventId !== eventId) {
            return;
          }

          this.loadingPackageCategories.set(false);

          this.packageDropdownError.set(
            e?.error?.message ||
              "Unable to load event categories."
          );
        },
      });
  }

  /* ========================================
     PACKAGE EVENT CHANGE
  ======================================== */

 
onPackageEventChange(eventId: string) {
  this.model.eventId = eventId;

  // Only Packages have a Category dropdown
  if (this.resource === "packages") {
    this.model.nodeId = "";
    this.loadPackageCategories(eventId);
  }
}

/* ==========================================
   ADMIN USER — PERMISSION SELECTION
========================================== */

hasPermission(
  module: string,
  action: "read" | "write"
): boolean {
  if (this.model.role === "superadmin") {
    return true;
  }

  const permissions: string[] =
    Array.isArray(this.model.permissions)
      ? this.model.permissions
      : [];

  return (
    permissions.includes(`${module}:${action}`) ||
    permissions.includes(`${module}:*`)
  );
}

setPermission(
  module: string,
  action: "read" | "write",
  checked: boolean
): void {
  if (this.model.role === "superadmin") {
    return;
  }

  const permissions = new Set<string>(
    Array.isArray(this.model.permissions)
      ? this.model.permissions
      : []
  );

  const readKey = `${module}:read`;
  const writeKey = `${module}:write`;

  // Normalize wildcard permissions into explicit permissions.
  if (permissions.delete(`${module}:*`)) {
    permissions.add(readKey);
    permissions.add(writeKey);
  }

  if (checked) {
    permissions.add(`${module}:${action}`);

    // Editing requires viewing the same module.
    if (action === "write") {
      permissions.add(readKey);
    }
  } else {
    permissions.delete(`${module}:${action}`);

    // Removing view permission also removes edit permission.
    if (action === "read") {
      permissions.delete(writeKey);
    }
  }

  this.model.permissions = Array.from(permissions);
}


  /* ========================================
     ADD RECORD
  ======================================== */

  add() {
    this.model = {};
 if (this.resource === "follow-ups") {
    this.followUpDate = "";
    this.followUpTime = "";
  }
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
    if (this.resource === "users") {
  this.model.role = "staff";
  this.model.permissions = [];
}

    /* MEDIA LIBRARY */

    if (this.resource === "media") {
      this.model.type = "image";
    }

    /* PACKAGES */

    if (this.resource === "packages") {

      // Package card image
      this.model.imageUrl = "";

      // Package background image settings
      this.model.background =
        defaultPackageBackground();

      this.packageCategories.set([]);

      this.packageDropdownError.set("");

      if (!this.packageEvents().length) {
        this.loadPackageEvents();
      }
    }

    this.notice.set("");

    this.editing.set(true);
  }

  /* ========================================
     EDIT RECORD
  ======================================== */

  edit(item: Record<string, any>) {

    this.model = JSON.parse(
      JSON.stringify(item)
    );
if (this.resource === "follow-ups") {
  if (this.model.dueAt) {
    const date = new Date(this.model.dueAt);

    const pad = (n: number) =>
      String(n).padStart(2, "0");

    this.followUpDate =
      `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

    this.followUpTime =
      `${pad(date.getHours())}:${pad(date.getMinutes())}`;
  } else {
    this.followUpDate = "";
    this.followUpTime = "";
  }
}
if (this.resource === "bookings" && this.model.eventDate) {
  this.model.eventDate =
    String(this.model.eventDate).slice(0, 10);
}

    for (const f of this.schema()) {

      if (
        f.type === "translated" &&
        !this.model[f.key]
      ) {
        this.model[f.key] = {
          en: "",
          ta: "",
        };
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
if (this.resource === "users") {
  this.model.permissions = Array.isArray(
    this.model.permissions
  )
    ? [...this.model.permissions]
    : [];
}
    /* PACKAGES */

    if (this.resource === "packages") {

      // Preserve existing package card image
      this.model.imageUrl =
        this.model.imageUrl || "";

      // Preserve existing background values
      this.model.background = {
        ...defaultPackageBackground(),
        ...(this.model.background || {}),
      };

      // Restore Event ID
      this.model.eventId =
        typeof this.model.eventId === "string"
          ? this.model.eventId
          : this.model.eventId?._id || "";

      // Restore Category ID
      this.model.nodeId =
        typeof this.model.nodeId === "string"
          ? this.model.nodeId
          : this.model.nodeId?._id || "";

      this.loadPackageCategories(
        this.model.eventId
      );

      if (!this.packageEvents().length) {
        this.loadPackageEvents();
      }
    }

    this.notice.set("");

    this.editing.set(true);
  }

  /* ========================================
     MEDIA UPLOADER CALLBACK
  ======================================== */

  setValue(key: string, value: unknown) {
    this.model[key] = value;
  }

  /* ========================================
     PACKAGE BACKGROUND UPLOAD CALLBACK

     Called by the MediaUploader HTML.
     Uploaded files continue through the
     existing Cloudflare R2 API.
  ======================================== */

  setPackageBackgroundUrl(
    key: "imageUrl" | "mobileImageUrl",
    url: string
  ) {
    if (this.resource !== "packages") {
      return;
    }

    this.model.background = {
      ...defaultPackageBackground(),
      ...(this.model.background || {}),
      type: "image",
      [key]: url,
    };
  }

  /* ========================================
     SAVE RECORD
  ======================================== */

  save() {

    /* REQUIRED FIELD VALIDATION */

    for (const f of this.schema()) {
      if (
  f.required &&
  !(this.resource === "follow-ups" && f.key === "dueAt")
) {

        const fieldValue =
          this.model[f.key];

        if (
          !fieldValue ||
          (
            f.type === "translated" &&
            (!fieldValue.en || !fieldValue.ta)
          )
        ) {
          this.notice.set(
            `${f.label} is required`
          );
          return;
        }
      }
    }

    const value = {
      ...this.model,
    };

if (this.resource === "users") {
  value.permissions = Array.isArray(this.model.permissions)
    ? [...new Set(this.model.permissions)]
    : [];
}
/* ========================================
   FOLLOW-UPS — DATE, TIME & ID VALIDATION
======================================== */

if (this.resource === "follow-ups") {

  // Date and time must both be selected
  if (!this.followUpDate || !this.followUpTime) {
    this.notice.set(
      "Please select both the follow-up date and time."
    );
    return;
  }

  // Combine separate date and time fields
  const selectedDate = new Date(
    `${this.followUpDate}T${this.followUpTime}`
  );

  if (Number.isNaN(selectedDate.getTime())) {
    this.notice.set("Please select a valid follow-up date and time.");
    return;
  }

  // Store the date and time in MongoDB
  value.dueAt = selectedDate.toISOString();

  // Remove empty optional MongoDB IDs
  for (const key of ["clientId", "enquiryId", "assignedTo"]) {
    if (!value[key]) {
      delete value[key];
    }
  }

  // Every follow-up must belong to a customer or enquiry
  if (!value.clientId && !value.enquiryId) {
    this.notice.set(
      "Please select a customer before saving the follow-up."
    );
    return;
  }
}

if (this.resource === "bookings") {
  // Event is optional
  if (!value.eventId || !String(value.eventId).trim()) {
    delete value.eventId;
  }

  // Avoid saving an empty date
  if (!value.eventDate) {
    delete value.eventDate;
  }

  // Preserve the linked CRM customer
  if (!value.clientId) {
    delete value.clientId;
  }
}

    // ENQUIRIES — Optional Event ID
if (this.resource === "enquiries") {
  if (
    typeof value.eventId !== "string" ||
    !value.eventId.trim()
  ) {
    delete value.eventId;
  } else {
    value.eventId = value.eventId.trim();
  }
}
// CLIENTS / CRM — optional Event ID
if (this.resource === "clients") {
  if (
    typeof value.eventId !== "string" ||
    !value.eventId.trim()
  ) {
    delete value.eventId;
  } else {
    value.eventId = value.eventId.trim();
  }
}
/* TESTIMONIALS — OPTIONAL EVENT */

if (this.resource === "testimonials") {
  if (!value.eventId) {
    delete value.eventId;
  }
}

    /* ======================================
       MEDIA LIBRARY VALIDATION
    ====================================== */

    if (this.resource === "media") {

      if (
        typeof value.eventId !== "string" ||
        !value.eventId.trim()
      ) {
        delete value.eventId;
      } else {
        value.eventId =
          value.eventId.trim();
      }

      if (
        typeof value.nodeId !== "string" ||
        !value.nodeId.trim()
      ) {
        delete value.nodeId;
      } else {
        value.nodeId =
          value.nodeId.trim();
      }

      if (
        !["image", "video"].includes(
          value.type
        )
      ) {
        this.notice.set(
          "Please select Image or Video."
        );
        return;
      }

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

    /* ======================================
       PACKAGES VALIDATION
    ====================================== */

    if (this.resource === "packages") {

      if (!value.eventId) {
        this.notice.set(
          "Please select an Event."
        );
        return;
      }

      // Category is optional
      if (!value.nodeId) {
        delete value.nodeId;
      } else {

        const belongsToEvent =
          this.packageCategories().some(
            (category) =>
              category._id === value.nodeId &&
              category.eventId === value.eventId
          );

        if (!belongsToEvent) {
          this.notice.set(
            "Please select a valid category for this Event."
          );
          return;
        }
      }

      /* PACKAGE CARD IMAGE */

      value.imageUrl =
        typeof this.model.imageUrl === "string"
          ? this.model.imageUrl.trim()
          : "";

      /* PACKAGE BACKGROUND SETTINGS */

      const currentBackground = {
        ...defaultPackageBackground(),
        ...(this.model.background || {}),
      };

      const opacity = Number(
        currentBackground.overlayOpacity
      );

      value.background = {
        ...currentBackground,

        type: "image",

        imageUrl:
          typeof currentBackground.imageUrl === "string"
            ? currentBackground.imageUrl.trim()
            : "",

        mobileImageUrl:
          typeof currentBackground.mobileImageUrl === "string"
            ? currentBackground.mobileImageUrl.trim()
            : "",

        position:
          ["center", "top", "bottom"].includes(
            currentBackground.position
          )
            ? currentBackground.position
            : "center",

        overlayOpacity:
          Number.isFinite(opacity)
            ? Math.min(
                100,
                Math.max(0, opacity)
              )
            : 0,
      };
    }

    /* ======================================
       JSON FIELD HANDLING
    ====================================== */

    for (const f of this.schema()) {

      if (
        f.type === "json" &&
        typeof value[f.key] === "string"
      ) {
        try {
          value[f.key] =
            JSON.parse(value[f.key]);
        } catch {
          this.notice.set(
            `Invalid JSON in ${f.label}`
          );
          return;
        }
      }
    }

    /* PASSWORD HANDLING */

    if (!value.password) {
      delete value.password;
    }

    /* ======================================
       CREATE / UPDATE API REQUEST
    ====================================== */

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

        this.notice.set(
          "Saved successfully."
        );
      },

      error: (e) => {
        this.busy.set(false);

        this.notice.set(
          e?.error?.message ||
            "Unable to save."
        );
      },
    });
  }

viewClient(item: Record<string, any>) {
  const clientId = item.clientId?._id || item.clientId;

  if (!clientId) {
    this.notice.set("No customer profile is linked to this enquiry.");
    return;
  }

  this.router.navigate(["/admin/clients"], {
    queryParams: { clientId },
  });
}

createBooking(item: Record<string, any>) {
  if (!item["_id"]) return;

  this.router.navigate(["/admin/bookings"], {
    queryParams: {
      clientId: item["_id"],
    },
  });
}

createFollowUp(item: Record<string, any>) {
  if (!item["_id"]) return;

  this.router.navigate(["/admin/follow-ups"], {
    queryParams: {
      clientId: item["_id"],
    },
  });
}


convertToClient(item: Record<string, any>) {
  if (!item._id || this.busy()) return;

  if (!confirm(`Convert ${item.name || "this enquiry"} to a Client?`)) {
    return;
  }

  this.busy.set(true);
  this.notice.set("");

  this.api.convertEnquiryToClient(item._id).subscribe({
    next: (result) => {
      this.busy.set(false);
      this.load();

    
this.notice.set(
  result.alreadyLinked
    ? "This enquiry is already connected to a customer in Clients / CRM."
    : result.created
      ? "Customer added to Clients / CRM successfully. You can now manage their details and create bookings."
      : "This customer already exists in Clients / CRM. The enquiry has been connected to their existing profile without creating a duplicate."
);

    },
    error: (e) => {
      this.busy.set(false);
      this.notice.set(
        e?.error?.message || "Unable to convert enquiry to Client."
      );
    },
  });
}


  /* ========================================
     DELETE RECORD
  ======================================== */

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
      .adminDelete(
        this.resource,
        item._id
      )
      .subscribe({

        next: () => {
          this.load();
        },

        error: (e) => {
          this.notice.set(
            e?.error?.message ||
              "Delete failed."
          );
        },
      });
  }

  /* ========================================
     PAGE LABELS
  ======================================== */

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

  /* ========================================
     RECORD HEADING
  ======================================== */


heading(item: Record<string, any>) {
  if (this.resource === "follow-ups") {
    const clientId =
      typeof item.clientId === "string"
        ? item.clientId
        : item.clientId?._id;

    const client = this.followUpClients().find(
      (c) => c._id === clientId
    );

    if (client) {
      return `${client.name} — ${client.phone}`;
    }

    return "Customer follow-up";
  }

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
