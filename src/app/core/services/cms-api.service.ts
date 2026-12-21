import { inject, Injectable } from "@angular/core";
import { HttpClient, HttpParams } from "@angular/common/http";
import { Observable, map } from "rxjs";
import { environment } from "../../../environments/environment";
import {
  ApiResponse,
  AdminUser,
  CmsPage,
  EventItem,
  EventNode,
  Lead,
  MediaItem,
  PackageItem,
  SpinCampaign,
  SpinOutcome,
  Testimonial,
} from "../models/cms.models";
@Injectable({ providedIn: "root" })
export class CmsApi {
  private http = inject(HttpClient);
  readonly base = environment.apiUrl;
  private unwrap<T>(
    path: string,
    params?: Record<string, string>,
  ): Observable<T> {
    return this.http
      .get<
        ApiResponse<T>
      >(`${this.base}${path}`, { params: params ? new HttpParams({ fromObject: params }) : undefined })
      .pipe(map((r) => r.data));
  }
  page(key: string) {
    return this.unwrap<CmsPage>(`/cms/pages/${encodeURIComponent(key)}`);
  }
  events(params: Record<string, string> = {}) {
    return this.unwrap<EventItem[]>("/events", params);
  }
  event(slug: string) {
    return this.unwrap<EventItem>(`/events/${encodeURIComponent(slug)}`);
  }
  nodes(eventId: string, parentId?: string) {
    return this.unwrap<EventNode[]>(
      `/events/${encodeURIComponent(eventId)}/nodes`,
      parentId ? { parentId } : {},
    );
  }
  node(eventId: string, slug: string) {
    return this.unwrap<EventNode>(
      `/events/${encodeURIComponent(eventId)}/nodes/${encodeURIComponent(slug)}`,
    );
  }
  media(params: Record<string, string> = {}) {
    return this.unwrap<MediaItem[]>("/media", params);
  }
  packages(params: Record<string, string> = {}) {
    return this.unwrap<PackageItem[]>("/packages", params);
  }
  testimonials(params: Record<string, string> = {}) {
    return this.unwrap<Testimonial[]>("/testimonials", params);
  }
  spinCampaign() {
    return this.unwrap<SpinCampaign>("/spin/campaign");
  }
  spin() {
    return this.http
      .post<ApiResponse<SpinOutcome>>(`${this.base}/spin/attempt`, {})
      .pipe(map((r) => r.data));
  }

/* ==========================================
   CUSTOMER — CLAIM SPIN PRIZE
========================================== */

claimSpinPrize(value: {
  reference: string;
  customerName: string;
  customerPhone: string;
}) {
  return this.http
    .post<
      ApiResponse<{
        message: string;
        reference: string;
        claimStatus: string;
      }>
    >(`${this.base}/spin/claim`, value)
    .pipe(map((response) => response.data));
}

  createEnquiry(value: Omit<Lead, "_id">) {
    return this.http.post<ApiResponse<Lead>>(`${this.base}/enquiries`, value);
  }
  adminList<T>(resource: string, params: Record<string, string> = {}) {
    return this.unwrap<T[]>(`/admin/${resource}`, params);
  }
  adminGet<T>(resource: string, id: string) {
    return this.unwrap<T>(`/admin/${resource}/${encodeURIComponent(id)}`);
  }
  adminCreate<T>(resource: string, value: unknown) {
    return this.http.post<ApiResponse<T>>(
      `${this.base}/admin/${resource}`,
      value,
    );
  }
  adminUpdate<T>(resource: string, id: string, value: unknown) {
    return this.http.put<ApiResponse<T>>(
      `${this.base}/admin/${resource}/${encodeURIComponent(id)}`,
      value,
    );
  }
  adminDelete(resource: string, id: string) {
    return this.http.delete<ApiResponse<unknown>>(
      `${this.base}/admin/${resource}/${encodeURIComponent(id)}`,
    );
  }

convertEnquiryToClient(id: string) {
  return this.http
    .post<
      ApiResponse<{
        client: Record<string, any>;
        enquiry: Record<string, any>;
        created?: boolean;
        alreadyLinked?: boolean;
      }>
    >(
      `${this.base}/admin/enquiries/${encodeURIComponent(id)}/convert-to-client`,
      {}
    )
    .pipe(map((response) => response.data));
}

  upload(file: File) {
    const form = new FormData();
    form.append("file", file);
    return this.http
      .post<
        ApiResponse<{ url: string; thumbnailUrl?: string }>
      >(`${this.base}/admin/uploads`, form)
      .pipe(map((r) => r.data));
  }
  adminUsers() {
    return this.adminList<AdminUser>("users");
  }
}
