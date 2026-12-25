
import {
  ApplicationConfig,
  provideZoneChangeDetection
} from "@angular/core";

import {
  provideRouter
} from "@angular/router";

import {
  provideHttpClient,
  withInterceptors
} from "@angular/common/http";

import { routes } from "./app.routes";

import {
  adminTokenInterceptor
} from "./core/interceptors/admin-token.interceptor";

import {
  pageLoaderInterceptor
} from "./core/interceptors/page-loader.interceptor";

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({
      eventCoalescing: true
    }),

    provideRouter(routes),

    provideHttpClient(
      withInterceptors([
        adminTokenInterceptor,
        pageLoaderInterceptor
      ])
    ),
  ],
};
