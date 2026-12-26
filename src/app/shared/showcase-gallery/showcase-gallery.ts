
import {
  Component,
  Input,
  OnChanges,
  SimpleChanges,
  inject,
  signal,
} from "@angular/core";

import { MediaItem } from "../../core/models/cms.models";
import { LanguageService } from "../../core/services/language.service";

interface GalleryEntry {
  media: MediaItem;
  originalIndex: number;
}

@Component({
  selector: "app-showcase-gallery",
  standalone: true,
  imports: [],
  templateUrl: "./showcase-gallery.html",
  styleUrls: [
    "./showcase-gallery.css",
    "./showcase-gallery.responsive.css",
  ],
})
export class ShowcaseGallery implements OnChanges {

  @Input() items: MediaItem[] = [];

  readonly language = inject(LanguageService);

  // Fullscreen viewer state
  readonly index = signal(0);
  readonly open = signal(false);

  // Two rows of gallery media
  rowOne: GalleryEntry[] = [];
  rowTwo: GalleryEntry[] = [];

  ngOnChanges(changes: SimpleChanges): void {
    if (changes["items"]) {
      this.index.set(0);
      this.buildRows();
    }
  }

  // Divide media into two scrolling rows
  private buildRows(): void {

    const first: GalleryEntry[] = [];
    const second: GalleryEntry[] = [];

    this.items.forEach((media, originalIndex) => {

      const entry: GalleryEntry = {
        media,
        originalIndex,
      };

      if (originalIndex % 2 === 0) {
        first.push(entry);
      } else {
        second.push(entry);
      }

    });

    // For a gallery containing only one item,
    // display that item in both rows.
    if (this.items.length === 1) {
      second.push({
        media: this.items[0],
        originalIndex: 0,
      });
    }

    // Repeat enough items for smooth continuous
    // scrolling on large and small screens.
    this.rowOne = this.repeatEntries(first, 6);
    this.rowTwo = this.repeatEntries(second, 6);
  }

  private repeatEntries(
    entries: GalleryEntry[],
    count: number
  ): GalleryEntry[] {

    if (!entries.length) {
      return [];
    }

    const result: GalleryEntry[] = [];

    for (let i = 0; i < count; i++) {
      result.push(...entries);
    }

    return result;
  }

  // Open original image or video
  show(n: number): void {

    if (!this.items.length) {
      return;
    }

    const safeIndex =
      ((n % this.items.length) + this.items.length)
      % this.items.length;

    this.index.set(safeIndex);
    this.open.set(true);
  }

  // Close fullscreen
  hide(): void {
    this.open.set(false);
  }

  // Navigate only inside fullscreen viewer
  step(direction: number): void {

    if (!this.items.length) {
      return;
    }

    const next =
      (this.index() + direction + this.items.length)
      % this.items.length;

    this.index.set(next);
  }

  jump(n: number): void {
    if (!this.items.length) {
      return;
    }

    this.index.set(
      ((n % this.items.length) + this.items.length)
      % this.items.length
    );
  }

  get item(): MediaItem | undefined {
    return this.items[this.index()];
  }

  // Fullscreen keyboard controls
  onKey(event: KeyboardEvent): void {

    if (!this.open()) {
      return;
    }

    if (event.key === "Escape") {
      this.hide();
    }

    if (event.key === "ArrowRight") {
      this.step(1);
    }

    if (event.key === "ArrowLeft") {
      this.step(-1);
    }
  }
}
