
import {
  Component,
  OnInit,
  inject,
  signal,
} from "@angular/core";

import { FormsModule } from "@angular/forms";

import { CmsApi } from "../../core/services/cms-api.service";

import {
  SpinCampaign,
  SpinPrize,
} from "../../core/models/cms.models";

import { MediaUploader } from "../media-uploader/media-uploader";

@Component({
  selector: "app-spin-manager",
  standalone: true,

  imports: [
    FormsModule,
    MediaUploader,
  ],

  templateUrl: "./spin-manager.html",

  styleUrls: [
    "./spin-manager.css",
    "./spin-manager.responsive.css",
  ],
})
export class SpinManager implements OnInit {

  private readonly api = inject(CmsApi);

  readonly busy = signal(false);
  readonly notice = signal("");

/* PRIZE POPUP STATE */

prizeModalOpen = false;

prizeDraft: SpinPrize | null = null;

editingPrizeIndex: number | null = null;

prizeModalError = "";

  /* ========================================
     CAMPAIGN DEFAULT VALUES
  ======================================== */

  campaign: SpinCampaign = {
    active: false,

    title: {
      en: "Spin & Win",
      ta: "சுழற்றி வெல்லுங்கள்",
    },

    description: {
      en: "",
      ta: "",
    },

    terms: {
      en: "",
      ta: "",
    },

    mascotUrl: "/assets/spin-girl.png",

    maxSpins: 2,

    prizes: [],
  };

  /* ========================================
     SEPARATE CAMPAIGN DATES & TIMES
  ======================================== */

  startDate = "";
  startTime = "";

  endDate = "";
  endTime = "";

  /* ========================================
     INITIALIZATION
  ======================================== */

  ngOnInit(): void {
    this.loadCampaign();
  }

  /* ========================================
     LOAD CAMPAIGN
  ======================================== */

  loadCampaign(): void {
    this.api
      .adminGet<SpinCampaign>("spin", "campaign")
      .subscribe({
        next: (data) => {

          this.campaign = {
            ...this.campaign,
            ...data,

            title: {
              en: data.title?.en || "",
              ta: data.title?.ta || "",
            },

            description: {
              en: data.description?.en || "",
              ta: data.description?.ta || "",
            },

            terms: {
              en: data.terms?.en || "",
              ta: data.terms?.ta || "",
            },

            prizes: Array.isArray(data.prizes)
              ? data.prizes
              : [],
          };

          /* RESTORE EXISTING START DATE */

          const start = this.toLocalFields(
            data.startAt
          );

          this.startDate = start.date;
          this.startTime = start.time;

          /* RESTORE EXISTING END DATE */

          const end = this.toLocalFields(
            data.endAt
          );

          this.endDate = end.date;
          this.endTime = end.time;

          this.notice.set("");
        },

        error: (e) => {
          if (e?.status === 404) {
            this.notice.set(
              "No campaign configured yet. Add your prizes and save to create one."
            );
          } else {
            this.notice.set(
              e?.error?.message ||
              "Unable to load Spin & Win campaign."
            );
          }
        },
      });
  }

  /* ========================================
     CONVERT SAVED DATE TO LOCAL FIELDS
  ======================================== */

  private toLocalFields(
    value?: string | null
  ): {
    date: string;
    time: string;
  } {

    if (!value) {
      return {
        date: "",
        time: "",
      };
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return {
        date: "",
        time: "",
      };
    }

    const pad = (number: number) =>
      String(number).padStart(2, "0");

    return {
      date:
        `${date.getFullYear()}-` +
        `${pad(date.getMonth() + 1)}-` +
        `${pad(date.getDate())}`,

      time:
        `${pad(date.getHours())}:` +
        `${pad(date.getMinutes())}`,
    };
  }

  /* ========================================
     CREATE UNIQUE PRIZE ID
  ======================================== */

  private generatePrizeId(): string {
    return (
      "prize-" +
      Date.now().toString(36) +
      "-" +
      Math.random().toString(36).slice(2, 10)
    );
  }

  /* ========================================
     ADD PRIZE
  ======================================== */


add(): void {
  this.editingPrizeIndex = null;

  this.prizeDraft = {
    id: this.generatePrizeId(),
    label: {
      en: "",
      ta: "",
    },
    color: "#ffd600",
    weight: 1,
    active: true,
  };

  this.prizeModalError = "";
  this.prizeModalOpen = true;
}

/* OPEN EXISTING PRIZE FOR EDITING */

editPrize(index: number): void {
  const prize = this.campaign.prizes[index];

  if (!prize) return;

  this.editingPrizeIndex = index;

  // Create an independent copy so Cancel
  // does not modify the original prize.
  this.prizeDraft = {
    ...prize,
    label: {
      en: prize.label.en,
      ta: prize.label.ta,
    },
  };

  this.prizeModalError = "";
  this.prizeModalOpen = true;
}

/* SAVE PRIZE INTO CAMPAIGN FORM */

savePrize(): void {
  const draft = this.prizeDraft;

  if (!draft) return;

  const en = draft.label.en.trim();
  const ta = draft.label.ta.trim();

  if (!en || !ta) {
    this.prizeModalError =
      "Please enter the prize name in English and Tamil.";
    return;
  }

  const weight = Number(draft.weight);

  if (
    !Number.isFinite(weight) ||
    weight < 0 ||
    weight > 10000
  ) {
    this.prizeModalError =
      "Prize weight must be between 0 and 10000.";
    return;
  }

  if (
    this.editingPrizeIndex === null &&
    this.campaign.prizes.length >= 24
  ) {
    this.prizeModalError =
      "Maximum 24 prizes allowed.";
    return;
  }

  const prize: SpinPrize = {
    ...draft,
    id: draft.id || this.generatePrizeId(),
    label: {
      en,
      ta,
    },
    color: draft.color || "#ffd600",
    weight,
    active: Boolean(draft.active),
  };

  if (this.editingPrizeIndex === null) {
    this.campaign.prizes.push(prize);
  } else {
    this.campaign.prizes[this.editingPrizeIndex] = prize;
  }

  this.closePrizeModal();
  this.notice.set(
    "Prize updated in the campaign. Click Save Campaign to store your changes."
  );
}

/* CLOSE PRIZE POPUP */

closePrizeModal(): void {
  this.prizeModalOpen = false;
  this.prizeDraft = null;
  this.editingPrizeIndex = null;
  this.prizeModalError = "";
}


  /* ========================================
     REMOVE PRIZE
  ======================================== */

  remove(index: number): void {

    const prize = this.campaign.prizes[index];

    if (!prize) return;

    if (!confirm(
      `Remove "${prize.label?.en || "this prize"}" from the campaign?`
    )) {
      return;
    }

    this.campaign.prizes.splice(index, 1);

    this.notice.set("");
  }

  /* ========================================
     VALIDATE CAMPAIGN
  ======================================== */

  private validateCampaign(): boolean {

    if (
      !this.campaign.title?.en?.trim() ||
      !this.campaign.title?.ta?.trim()
    ) {
      this.notice.set(
        "Please enter the campaign title in English and Tamil."
      );
      return false;
    }

    const maxSpins = Number(
      this.campaign.maxSpins
    );

    if (
      !Number.isInteger(maxSpins) ||
      maxSpins < 1 ||
      maxSpins > 20
    ) {
      this.notice.set(
        "Maximum spins must be between 1 and 20."
      );
      return false;
    }

    if (
      !Array.isArray(this.campaign.prizes) ||
      this.campaign.prizes.length < 1
    ) {
      this.notice.set(
        "Please add at least one prize."
      );
      return false;
    }

    if (this.campaign.prizes.length > 24) {
      this.notice.set(
        "You can add a maximum of 24 prizes."
      );
      return false;
    }

    for (
      let i = 0;
      i < this.campaign.prizes.length;
      i++
    ) {

      const prize = this.campaign.prizes[i];

      if (
        !prize.label?.en?.trim() ||
        !prize.label?.ta?.trim()
      ) {
        this.notice.set(
          `Prize ${i + 1}: Enter both English and Tamil names.`
        );
        return false;
      }

      const weight = Number(prize.weight);

      if (
        !Number.isFinite(weight) ||
        weight < 0 ||
        weight > 10000
      ) {
        this.notice.set(
          `Prize ${i + 1}: Enter a valid prize weight.`
        );
        return false;
      }
    }

    if (
      !this.campaign.prizes.some(
        prize =>
          prize.active &&
          Number(prize.weight) > 0
      )
    ) {
      this.notice.set(
        "Activate at least one prize with a weight greater than zero."
      );
      return false;
    }

    return true;
  }

  /* ========================================
     BUILD DATE AND TIME
  ======================================== */

  private buildDateTime(
    date: string,
    time: string,
    label: string
  ): {
    valid: boolean;
    value: string | null;
  } {

    if (!date && !time) {
      return {
        valid: true,
        value: null,
      };
    }

    if (!date || !time) {
      this.notice.set(
        `Please select both ${label} date and time.`
      );

      return {
        valid: false,
        value: null,
      };
    }

    const combined = new Date(
      `${date}T${time}`
    );

    if (
      Number.isNaN(combined.getTime())
    ) {
      this.notice.set(
        `Invalid ${label} date or time.`
      );

      return {
        valid: false,
        value: null,
      };
    }

    return {
      valid: true,
      value: combined.toISOString(),
    };
  }

  /* ========================================
     SAVE CAMPAIGN
  ======================================== */

  save(): void {

    if (this.busy()) return;

    this.notice.set("");

    /* VALIDATE BASIC CAMPAIGN */

    if (!this.validateCampaign()) {
      return;
    }

    /* VALIDATE START DATE */

    const start = this.buildDateTime(
      this.startDate,
      this.startTime,
      "start"
    );

    if (!start.valid) return;

    /* VALIDATE END DATE */

    const end = this.buildDateTime(
      this.endDate,
      this.endTime,
      "end"
    );

    if (!end.valid) return;

    /* VALIDATE DATE RANGE */

    if (
      start.value &&
      end.value &&
      new Date(end.value).getTime() <=
      new Date(start.value).getTime()
    ) {
      this.notice.set(
        "Campaign end date and time must be after the start date and time."
      );

      return;
    }

    /* PREPARE PRIZES */

    const prizes = this.campaign.prizes.map(
      (prize) => ({
        ...prize,

        id:
          prize.id?.trim() ||
          this.generatePrizeId(),

        label: {
          en: prize.label.en.trim(),
          ta: prize.label.ta.trim(),
        },

        weight: Number(prize.weight),

        active: Boolean(prize.active),
      })
    );

    /* CHECK DUPLICATE PRIZE IDs */

    if (
      new Set(prizes.map(prize => prize.id)).size !==
      prizes.length
    ) {
      this.notice.set(
        "Duplicate prize IDs found. Please check your prize configuration."
      );

      return;
    }

    /* PREPARE API PAYLOAD */

    const payload = {
      ...this.campaign,

      title: {
        en: this.campaign.title.en.trim(),
        ta: this.campaign.title.ta.trim(),
      },

      maxSpins: Number(
        this.campaign.maxSpins
      ),

      prizes,

      startAt: start.value,
      endAt: end.value,
    };

    /* SEND TO EXISTING ADMIN API */

    this.busy.set(true);

    this.api
      .adminUpdate<SpinCampaign>(
        "spin",
        "campaign",
        payload
      )
      .subscribe({
        next: (response) => {

          this.campaign = {
            ...this.campaign,
            ...response.data,

            prizes:
              response.data.prizes || [],
          };

          this.busy.set(false);

          this.notice.set(
            "Spin & Win campaign saved successfully."
          );
        },

        error: (e) => {

          this.busy.set(false);

          this.notice.set(
            e?.error?.message ||
            "Unable to save the Spin & Win campaign."
          );
        },
      });
  }
}
