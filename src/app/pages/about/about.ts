import { Component } from "@angular/core";
import { PhotoGallery } from "../../shared/photo-gallery/photo-gallery";
@Component({
  selector: "app-about",
  standalone: true,
  imports: [PhotoGallery],
  templateUrl: "./about.html",
  styleUrl: "./about.css",
})
export class About {}
