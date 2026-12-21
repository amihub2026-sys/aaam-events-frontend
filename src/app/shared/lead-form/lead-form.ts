import { Component, Input, inject, signal } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { CmsApi } from "../../core/services/cms-api.service";
import { LanguageService } from "../../core/services/language.service";
@Component({
  selector: "app-lead-form",
  standalone: true,
  imports: [FormsModule],
  templateUrl: "./lead-form.html",
  styleUrls: ["./lead-form.css", "./lead-form.responsive.css"],
})
export class LeadForm {
  @Input() eventId = "";
  @Input() eventName = "";
  @Input() nodeId = "";
  readonly api = inject(CmsApi);
  readonly lang = inject(LanguageService);
  readonly busy = signal(false);
  readonly message = signal("");
  name = "";
  phone = "";
  email = "";
  eventDate = "";
  venue = "";
  requirements = "";
  submit() {
    if (!this.name.trim() || !/^[6-9]\d{9}$/.test(this.phone)) {
      this.message.set(
        "Please enter your name and a valid 10-digit Indian mobile number.",
      );
      return;
    }
    this.busy.set(true);
    this.message.set("");

this.api
  .createEnquiry({
    name: this.name.trim(),
    phone: this.phone.trim(),
    email: this.email.trim(),
    ...(this.eventId.trim()
      ? { eventId: this.eventId.trim() }
      : {}),
    eventName: this.eventName.trim(),
    ...(this.eventDate
      ? { eventDate: this.eventDate }
      : {}),
    message: [this.venue, this.requirements]
      .filter(Boolean)
      .join(" | "),
    source: "website",
  })

      .subscribe({
        next: () => {
          this.message.set(
            this.lang.lang() === "ta"
              ? "உங்கள் கோரிக்கை பெறப்பட்டது"
              : "Thank you! We received your enquiry.",
          );
          this.requirements = "";
          this.busy.set(false);
        },
        error: () => {
          this.message.set("Unable to send your enquiry. Please try again.");
          this.busy.set(false);
        },
      });
  }
}
