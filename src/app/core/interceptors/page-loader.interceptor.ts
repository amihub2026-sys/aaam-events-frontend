
import {
  HttpInterceptorFn
} from '@angular/common/http';

import { inject } from '@angular/core';

import { finalize } from 'rxjs';

import {
  PageLoaderService
} from '../services/page-loader.service';

export const pageLoaderInterceptor: HttpInterceptorFn = (
  request,
  next
) => {

  // Track data-loading requests only.
  if (request.method !== 'GET') {
    return next(request);
  }

  const loader = inject(PageLoaderService);

  loader.startRequest();

  return next(request).pipe(
    finalize(() => {
      loader.endRequest();
    })
  );

};
