
import {
  Component,
  inject,
  signal
} from "@angular/core";

import {
  Router,
  RouterOutlet,
  NavigationStart,
  NavigationEnd,
  NavigationCancel,
  NavigationError
} from "@angular/router";

import { takeUntilDestroyed } from "@angular/core/rxjs-interop";

import { SiteHeader } from "./shared/site-header/site-header";
import { SiteFooter } from "./shared/site-footer/site-footer";

import { PageLoaderService } from "./core/services/page-loader.service";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [RouterOutlet, SiteHeader, SiteFooter],
  templateUrl: "./app.component.html",
  styleUrls: [
    "./app.component.css",
    "./app.component.responsive.css"
  ],
})
export class AppComponent {

  readonly isAdmin = signal(false);

  readonly pageLoader = inject(PageLoaderService);

  private readonly router = inject(Router);

  constructor() {

    this.isAdmin.set(
      this.router.url.startsWith("/admin")
    );

    this.router.events
      .pipe(takeUntilDestroyed())
      .subscribe((event) => {

        if (event instanceof NavigationStart) {
          this.pageLoader.startNavigation();
        }

        if (event instanceof NavigationEnd) {

          this.isAdmin.set(
            event.urlAfterRedirects.startsWith("/admin")
          );

          this.pageLoader.endNavigation();

          if (typeof window !== "undefined") {
            window.scrollTo({
              top: 0,
              behavior: "instant"
            });
          }
        }

        if (
          event instanceof NavigationCancel ||
          event instanceof NavigationError
        ) {
          this.pageLoader.endNavigation();
        }

      });
  }
}
