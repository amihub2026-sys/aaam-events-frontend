import {
  Component,
  Input,
  AfterViewInit,
  OnDestroy,
  OnChanges,
  SimpleChanges,
  inject,
  signal,
} from "@angular/core";
import { MediaItem } from "../../core/models/cms.models";
import { LanguageService } from "../../core/services/language.service";
@Component({
  selector: "app-showcase-gallery",
  standalone: true,
  imports: [],
  templateUrl: "./showcase-gallery.html",
  styleUrls: ["./showcase-gallery.css", "./showcase-gallery.responsive.css"],
})
export class ShowcaseGallery implements AfterViewInit, OnDestroy, OnChanges {
  @Input() items: MediaItem[] = [];
  readonly language = inject(LanguageService);
  readonly index = signal(0);
  readonly open = signal(false);
  readonly playing = signal(true);
  readonly motion = signal(false);
  private timer?: ReturnType<typeof setInterval>;
  private motionTimer?: ReturnType<typeof setTimeout>;
  ngAfterViewInit() {
    this.schedule();
  }
  ngOnChanges(changes: SimpleChanges) {
    if (changes["items"]) {
      this.index.set(0);
      this.schedule();
    }
  }
  private schedule() {
    this.cleanupTimers();
    if (
      typeof window === "undefined" ||
      !this.playing() ||
      this.items.length < 2
    )
      return;
    this.timer = setInterval(() => this.step(1), 2500);
  }
  step(direction: number) {
    if (!this.items.length) return;
    this.motion.set(true);
    this.index.set(
      (this.index() + direction + this.items.length) % this.items.length,
    );
    clearTimeout(this.motionTimer);
    this.motionTimer = setTimeout(() => this.motion.set(false), 800);
  }
  jump(n: number) {
    if (!this.items.length) return;
    this.index.set((n + this.items.length) % this.items.length);
    this.schedule();
  }
  pause() {
    this.playing.set(false);
    this.cleanupTimers();
  }
  resume() {
    this.playing.set(true);
    this.schedule();
  }
  show(n: number) {
    this.jump(n);
    this.open.set(true);
    this.pause();
  }
  hide() {
    this.open.set(false);
    this.resume();
  }
  get item() {
    return this.items[this.index()];
  }
  onKey(event: KeyboardEvent) {
    if (!this.open()) return;
    if (event.key === "Escape") this.hide();
    if (event.key === "ArrowRight") this.step(1);
    if (event.key === "ArrowLeft") this.step(-1);
  }
  private cleanupTimers() {
    clearInterval(this.timer);
    clearTimeout(this.motionTimer);
  }
  ngOnDestroy() {
    this.cleanupTimers();
  }
}
