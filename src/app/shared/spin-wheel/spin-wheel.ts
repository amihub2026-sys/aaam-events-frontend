
import {
  Component,
  OnInit,
  inject,
  signal,
  computed,
} from "@angular/core";

import { FormsModule } from "@angular/forms";
import { RouterLink } from "@angular/router";

import { CmsApi } from "../../core/services/cms-api.service";
import { LanguageService } from "../../core/services/language.service";

import {
  SpinCampaign,
  SpinOutcome,
} from "../../core/models/cms.models";

@Component({
  selector: "app-spin-wheel",
  standalone: true,

  imports: [
    RouterLink,
    FormsModule,
  ],

  templateUrl: "./spin-wheel.html",

  styleUrls: [
    "./spin-wheel.css",
    "./spin-wheel.responsive.css",
  ],
})
export class SpinWheel implements OnInit {

  private readonly api = inject(CmsApi);

  readonly lang = inject(LanguageService);

  /* ========================================
     CAMPAIGN STATE
  ======================================== */

  readonly campaign = signal<SpinCampaign | null>(null);

  readonly open = signal(false);
  readonly greeting = signal(true);

  readonly spinning = signal(false);

  readonly result = signal<SpinOutcome | null>(null);
  readonly error = signal("");

  readonly rotation = signal(0);

  /* ========================================
     CUSTOMER CLAIM STATE
  ======================================== */

  customerName = "";
  customerPhone = "";

  readonly claimBusy = signal(false);
  readonly claimSuccess = signal(false);
  readonly claimError = signal("");

  /* ========================================
     ACTIVE PRIZES
  ======================================== */

  readonly activePrizes = computed(() => {
    return (
      this.campaign()?.prizes.filter(
        (prize) =>
          prize.active !== false &&
          Number(prize.weight) > 0
      ) || []
    );
  });

  /* ========================================
     WHEEL COLOUR GRADIENT
  ======================================== */

  readonly gradient = computed(() => {

    const prizes = this.activePrizes();

    if (!prizes.length) {
      return "conic-gradient(#ffd600 0% 50%, #0866e8 50% 100%)";
    }

    const segment = 100 / prizes.length;

    const stops = prizes.map((prize, index) => {
      const start = index * segment;
      const end = (index + 1) * segment;

      return `${prize.color || "#ffd600"} ${start}% ${end}%`;
    });

    return `conic-gradient(${stops.join(", ")})`;
  });

  /* ========================================
     LOAD ACTIVE CAMPAIGN
  ======================================== */

  ngOnInit(): void {
    this.loadCampaign();
  }

  loadCampaign(): void {
    this.api.spinCampaign().subscribe({
      next: (campaign) => {
        this.campaign.set(campaign);
        this.error.set("");
      },

      error: () => {
        this.campaign.set(null);
        this.greeting.set(false);
      },
    });
  }

  /* ========================================
     OPEN SPIN WHEEL
  ======================================== */

  launch(): void {

    if (!this.campaign()) {
      return;
    }

    this.open.set(true);
    this.greeting.set(false);
    this.error.set("");
  }

  /* ========================================
     CLOSE SPIN WHEEL
  ======================================== */

  close(): void {

    if (this.spinning() || this.claimBusy()) {
      return;
    }

    this.open.set(false);
  }

  /* ========================================
     RESET CLAIM FORM
  ======================================== */

  private resetClaim(): void {
    this.customerName = "";
    this.customerPhone = "";

    this.claimBusy.set(false);
    this.claimSuccess.set(false);
    this.claimError.set("");
  }

  /* ========================================
     START SPIN
  ======================================== */

  spin(): void {

    const prizes = this.activePrizes();

    if (
      this.spinning() ||
      this.claimBusy() ||
      !this.campaign() ||
      !prizes.length
    ) {
      return;
    }

    this.spinning.set(true);

    this.result.set(null);
    this.error.set("");

    this.resetClaim();

    /* SERVER DECIDES WINNING PRIZE */

    this.api.spin().subscribe({

      next: (outcome) => {

        const index = prizes.findIndex(
          (prize) => prize.id === outcome.prize.id
        );

        if (index < 0) {
          this.error.set(
            "The offer configuration has changed. Please refresh the page."
          );

          this.spinning.set(false);
          return;
        }

        /* CALCULATE WHEEL POSITION */

        const count = prizes.length;

        const current = this.rotation();

        const normalized =
          ((current % 360) + 360) % 360;

        const target =
          (
            360 -
            ((index + 0.5) * 360) / count
          ) % 360;

        const additional =
          (target - normalized + 360) % 360;

        /* SIX COMPLETE ROTATIONS */

        this.rotation.set(
          current + 360 * 6 + additional
        );

        /* DISPLAY RESULT AFTER ANIMATION */

        setTimeout(() => {
          this.result.set(outcome);
          this.spinning.set(false);
        }, 4800);
      },

      error: (e) => {

        this.error.set(
          e?.error?.message ||
          "Unable to spin. Please try again."
        );

        this.spinning.set(false);
      },
    });
  }

  /* ========================================
     CUSTOMER — CLAIM WINNING PRIZE
  ======================================== */

  claimPrize(): void {

    if (
      this.claimBusy() ||
      this.claimSuccess() ||
      this.spinning()
    ) {
      return;
    }

    const outcome = this.result();

    /* CHECK WINNING REFERENCE */

    if (!outcome?.reference) {
      this.claimError.set(
        "Please spin the wheel before claiming your offer."
      );
      return;
    }

    /* CUSTOMER DETAILS */

    const customerName =
      this.customerName.trim();

    const customerPhone =
      this.customerPhone.trim();

    /* VALIDATE NAME */

    if (
      customerName.length < 2 ||
      customerName.length > 100
    ) {
      this.claimError.set(
        "Please enter your name (2–100 characters)."
      );
      return;
    }

    /* VALIDATE INDIAN MOBILE NUMBER */

    if (!/^[6-9]\d{9}$/.test(customerPhone)) {
      this.claimError.set(
        "Please enter a valid 10-digit mobile number."
      );
      return;
    }

    /* SUBMIT CLAIM TO BACKEND */

    this.claimBusy.set(true);
    this.claimError.set("");

    this.api.claimSpinPrize({
      reference: outcome.reference,
      customerName,
      customerPhone,
    }).subscribe({

      next: (response) => {

        this.claimBusy.set(false);
        this.claimSuccess.set(true);
        this.claimError.set("");

      },

      error: (e) => {

        this.claimBusy.set(false);

        this.claimError.set(
          e?.error?.message ||
          "Unable to submit your claim. Please try again."
        );
      },
    });
  }
}
