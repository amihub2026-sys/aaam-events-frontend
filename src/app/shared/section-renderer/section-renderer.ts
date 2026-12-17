import { Component, Input, inject } from "@angular/core";
import { RouterLink } from "@angular/router";
import { PageSection } from "../../core/models/cms.models";
import { LanguageService } from "../../core/services/language.service";
import { ShowcaseGallery } from "../showcase-gallery/showcase-gallery";
import { RevealDirective } from "../reveal/reveal.directive";
@Component({
  selector: "app-section-renderer",
  standalone: true,
  imports: [RouterLink, ShowcaseGallery, RevealDirective],
  templateUrl: "./section-renderer.html",
  styleUrls: ["./section-renderer.css", "./section-renderer.responsive.css"],
})
export class SectionRenderer {
  @Input({ required: true }) sections: PageSection[] = [];
  readonly language = inject(LanguageService);
  bg(s: PageSection) {
    const b = s.background;
    if (!b) return {};
    return {
      "background-image":
        b.type === "image" && b.imageUrl
          ? `url("${b.imageUrl.replace(/"/g, "")}")`
          : undefined,
      "background-color": b.type === "color" ? b.color : undefined,
      "background-position": b.position || "center",
    };
  }
}
