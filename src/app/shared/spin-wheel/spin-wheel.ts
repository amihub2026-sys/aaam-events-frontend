import { Component, OnInit, inject, signal, computed } from "@angular/core";
import { RouterLink } from "@angular/router";
import { CmsApi } from "../../core/services/cms-api.service";
import { LanguageService } from "../../core/services/language.service";
import { SpinCampaign, SpinOutcome } from "../../core/models/cms.models";
@Component({
  selector: "app-spin-wheel",
  standalone: true,
  imports: [RouterLink],
  templateUrl: "./spin-wheel.html",
  styleUrls: ["./spin-wheel.css", "./spin-wheel.responsive.css"],
})
export class SpinWheel implements OnInit {
  private api = inject(CmsApi);
  readonly lang = inject(LanguageService);
  readonly campaign = signal<SpinCampaign | null>(null);
  readonly open = signal(false);
  readonly greeting = signal(true);
  readonly spinning = signal(false);
  readonly result = signal<SpinOutcome | null>(null);
  readonly error = signal("");
  readonly rotation = signal(0);
  readonly gradient = computed(() => {
    const prizes =
      this.campaign()?.prizes.filter((p) => p.active !== false) || [];
    if (!prizes.length)
      return "conic-gradient(#ffd600 0 50%, #f28d72 50% 100%)";
    return `conic-gradient(${prizes.map((p, i) => `${p.color} ${(i * 100) / prizes.length}% ${((i + 1) * 100) / prizes.length}%`).join(",")})`;
  });
  ngOnInit() {
    this.api
      .spinCampaign()
      .subscribe({
        next: (c) => this.campaign.set(c),
        error: () => this.campaign.set(null),
      });
  }
  launch() {
    this.open.set(true);
    this.greeting.set(false);
    this.error.set("");
  }
  close() {
    if (!this.spinning()) this.open.set(false);
  }
  spin() {
    const prizes =
      this.campaign()?.prizes.filter((p) => p.active !== false) || [];
    if (this.spinning() || !prizes.length) return;
    this.spinning.set(true);
    this.result.set(null);
    this.error.set("");
    this.api.spin().subscribe({
      next: (outcome) => {
        const i = prizes.findIndex((p) => p.id === outcome.prize.id);
        if (i < 0) {
          this.error.set("The offer configuration changed. Please refresh.");
          this.spinning.set(false);
          return;
        }
        const n = prizes.length;
        const current = this.rotation();
        const normalized = ((current % 360) + 360) % 360;
        const target = (360 - ((i + 0.5) * 360) / n) % 360;
        const additional = (target - normalized + 360) % 360;
        this.rotation.set(current + 360 * 6 + additional);
        setTimeout(() => {
          this.result.set(outcome);
          this.spinning.set(false);
        }, 4800);
      },
      error: (e) => {
        this.error.set(
          e?.error?.message || "Unable to spin. Please try again.",
        );
        this.spinning.set(false);
      },
    });
  }
}
