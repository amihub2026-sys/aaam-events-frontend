
import {
  Component,
  OnInit,
  DestroyRef,
  HostListener,
  inject,
  signal,
  computed
} from '@angular/core';

import {
  Router,
  RouterLink,
  RouterLinkActive,
  NavigationEnd
} from '@angular/router';

import {
  forkJoin,
  of,
  switchMap,
  map,
  catchError,
  filter
} from 'rxjs';

import {
  takeUntilDestroyed
} from '@angular/core/rxjs-interop';

import {
  LanguageService
} from '../../core/services/language.service';

import {
  CmsApi
} from '../../core/services/cms-api.service';

import {
  EventItem,
  EventNode
} from '../../core/models/cms.models';

/* ==========================================
   SEARCH RESULT TYPES
========================================== */

type SearchResultType =
  | 'event'
  | 'category'
  | 'service';

interface SearchResult {
  id: string;
  title: string;
  tamilTitle: string;
  parent: string;
  type: SearchResultType;
  path: string[];
  searchText: string;
}

/* ==========================================
   EMBEDDED MONGODB SERVICE STRUCTURE
========================================== */

interface EmbeddedService {
  _id?: string;
  title: unknown;
  description?: unknown;
  active?: boolean;
  displayOrder?: number;
}

type NodeWithServices = EventNode & {
  services?: EmbeddedService[];
};

@Component({
  selector: 'app-site-header',

  standalone: true,

  imports: [
    RouterLink,
    RouterLinkActive
  ],

  templateUrl: './site-header.html',

  styleUrls: [
    './site-header.css',
    './site-header.responsive.css'
  ]
})

export class SiteHeader implements OnInit {

  private readonly router = inject(Router);
  private readonly api = inject(CmsApi);
  private readonly destroyRef = inject(DestroyRef);

  readonly language = inject(LanguageService);

  /* ========================================
     NAVIGATION STATES
  ======================================== */

  readonly menu = signal(false);
  readonly scrolled = signal(false);

  /* ========================================
     SEARCH STATES
  ======================================== */

  readonly searchTerm = signal('');
  readonly searchOpen = signal(false);

  readonly searchLoading = signal(false);
  readonly searchError = signal(false);

  readonly searchIndex = signal<SearchResult[]>([]);

  /* ========================================
     BILINGUAL TEXT HELPERS
  ======================================== */

  private getText(value: unknown): string {

    if (typeof value === 'string') {
      return value;
    }

    if (value && typeof value === 'object') {

      const data = value as Record<string, unknown>;

      return [
        data['en'],
        data['ta']
      ]
        .filter(
          (text): text is string =>
            typeof text === 'string'
        )
        .join(' ');

    }

    return '';
  }

  private getEnglish(value: unknown): string {

    if (typeof value === 'string') {
      return value;
    }

    if (value && typeof value === 'object') {

      const data = value as Record<string, unknown>;

      return String(
        data['en'] ||
        data['ta'] ||
        ''
      );

    }

    return '';
  }

  private getTamil(value: unknown): string {

    if (value && typeof value === 'object') {

      const data = value as Record<string, unknown>;

      return String(
        data['ta'] || ''
      );

    }

    return '';
  }

  /* ========================================
     NORMALIZE SEARCH TEXT
  ======================================== */

  private normalize(value: string): string {

    return value
      .toLocaleLowerCase()
      .normalize('NFKC')
      .replace(/\s+/g, ' ')
      .trim();

  }

  /* ========================================
     COMPONENT INITIALIZATION
  ======================================== */

  ngOnInit(): void {

    if (typeof window !== 'undefined') {
      this.scrolled.set(window.scrollY > 30);
    }

    // Load dynamic event data from MongoDB
    this.loadSearchData();

    // Reset menus when navigating
    this.router.events
      .pipe(
        filter(
          event => event instanceof NavigationEnd
        ),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(() => {

        this.close();
        this.searchTerm.set('');

      });

  }

  /* ========================================
     FETCH EVENTS AND THEIR CATEGORIES
  ======================================== */

  loadSearchData(): void {

    this.searchLoading.set(true);
    this.searchError.set(false);

    this.api.events()
      .pipe(

        switchMap((events: EventItem[]) => {

          const activeEvents = events.filter(event => {

            const item = event as EventItem & {
              active?: boolean;
            };

            return item.active !== false;

          });

          if (!activeEvents.length) {
            return of([] as SearchResult[]);
          }

          const requests = activeEvents.map(event =>

            this.api.nodes(event._id)
              .pipe(

                map(nodes =>
                  this.buildEventIndex(event, nodes)
                ),

                catchError(() =>
                  of(
                    this.buildEventIndex(event, [])
                  )
                )

              )

          );

          return forkJoin(requests).pipe(
            map(groups => groups.flat())
          );

        }),

        takeUntilDestroyed(this.destroyRef)

      )
      .subscribe({

        next: results => {

          this.searchIndex.set(results);

          this.searchLoading.set(false);

        },

        error: error => {

          console.error(
            'AAAM EVENTS search loading failed:',
            error
          );

          this.searchIndex.set([]);

          this.searchError.set(true);
          this.searchLoading.set(false);

        }

      });

  }

  /* ========================================
     BUILD MAIN EVENTS, CATEGORIES & SERVICES
     FROM ACTUAL MONGODB DATA
  ======================================== */

  private buildEventIndex(
    event: EventItem,
    nodes: EventNode[]
  ): SearchResult[] {

    const results: SearchResult[] = [];

    const eventName = this.getEnglish(event.title);

    /* MAIN EVENT */

    results.push({

      id: `event-${event._id}`,

      title: eventName,

      tamilTitle: this.getTamil(event.title),

      parent: '',

      type: 'event',

      path: [
        '/events',
        event.slug
      ],

      // Search titles only for accurate results
      searchText: this.normalize(
        this.getText(event.title)
      )

    });

    /* ACTIVE EVENT NODES */

    const activeNodes = (
      nodes as NodeWithServices[]
    ).filter(
      node => node.active !== false
    );

    /* NODE LOOKUP */

    const nodeMap = new Map<string, NodeWithServices>();

    for (const node of activeNodes) {

      nodeMap.set(
        String(node._id),
        node
      );

    }

    /* INDEX ALL CATEGORIES AND SERVICES */

    for (const node of activeNodes) {

      const parentId = node.parentId
        ? String(node.parentId)
        : '';

      const parentNode = parentId
        ? nodeMap.get(parentId)
        : undefined;

      const nodeName = this.getEnglish(node.title);

      const categorySlug = parentNode?.slug || node.slug;

      const categoryPath = [
        '/events',
        event.slug,
        'category',
        categorySlug
      ];

      /* CATEGORY OR CHILD NODE */

      results.push({

        id: `node-${event._id}-${node._id}`,

        title: nodeName,

        tamilTitle: this.getTamil(node.title),

        parent: parentNode
          ? this.getEnglish(parentNode.title)
          : eventName,

        type: parentId
          ? 'service'
          : 'category',

        path: categoryPath,

        // Search node title only
        searchText: this.normalize(
          this.getText(node.title)
        )

      });

      /* ====================================
         EMBEDDED SERVICES INSIDE services[]
      ==================================== */

      for (const service of node.services || []) {

        // Do not show inactive services
        if (service.active === false) {
          continue;
        }

        const serviceName = this.getEnglish(
          service.title
        );

        if (!serviceName) {
          continue;
        }

        results.push({

          id: `service-${event._id}-${node._id}-${service._id || serviceName}`,

          title: serviceName,

          tamilTitle: this.getTamil(
            service.title
          ),

          parent: nodeName,

          type: 'service',

          // Open the category containing this service
          path: [
            '/events',
            event.slug,
            'category',
            node.slug
          ],

          // Search English and Tamil service names
          searchText: this.normalize(
            this.getText(service.title)
          )

        });

      }

    }

    return results;

  }

  /* ========================================
     LIVE SEARCH RESULTS
  ======================================== */

  readonly searchResults = computed(() => {

    const query = this.normalize(
      this.searchTerm()
    );

    if (!query) {
      return [] as SearchResult[];
    }

    const words = query.split(' ');

    return this.searchIndex()
      .filter(result =>

        words.every(word =>
          result.searchText.includes(word)
        )

      )
      .sort((a, b) => {

        const aTitle = this.normalize(
          a.title + ' ' + a.tamilTitle
        );

        const bTitle = this.normalize(
          b.title + ' ' + b.tamilTitle
        );

        const score = (title: string) => {

          if (title === query) {
            return 0;
          }

          if (title.startsWith(query)) {
            return 1;
          }

          if (title.includes(query)) {
            return 2;
          }

          return 3;

        };

        return score(aTitle) - score(bTitle);

      })
      .slice(0, 10);

  });

  /* ========================================
     SEARCH INPUT
  ======================================== */

  onSearchInput(event: Event): void {

    const input = event.target as HTMLInputElement;

    this.searchTerm.set(input.value);
    this.searchOpen.set(true);

  }

  /* ========================================
     SEARCH BUTTON / ENTER KEY
  ======================================== */

  onSearchSubmit(event: Event): void {

    event.preventDefault();

    const firstResult = this.searchResults()[0];

    if (firstResult) {

      this.selectResult(firstResult);

    } else {

      this.searchOpen.set(true);

    }

  }

  /* ========================================
     CLICK SEARCH RESULT
  ======================================== */

  selectResult(result: SearchResult): void {

    this.searchOpen.set(false);
    this.searchTerm.set('');
    this.menu.set(false);

    this.router.navigate(result.path);

  }

  /* ========================================
     REFRESH MONGODB SEARCH
  ======================================== */

  refreshSearch(): void {

    this.loadSearchData();

  }

  /* ========================================
     CLOSE MENUS
  ======================================== */

  close(): void {

    this.menu.set(false);
    this.searchOpen.set(false);

  }

  /* ========================================
     STICKY NAVBAR SCROLL DETECTION
  ======================================== */

  @HostListener('window:scroll')
  onWindowScroll(): void {

    this.scrolled.set(
      window.scrollY > 30
    );

  }

  /* ========================================
     CLOSE SEARCH AND MENU ON OUTSIDE CLICK
  ======================================== */

  @HostListener(
    'document:click',
    ['$event']
  )
  onDocumentClick(event: MouseEvent): void {

    const target = event.target;

    if (!(target instanceof Element)) {
      return;
    }

    if (!target.closest('.nav-search')) {

      this.searchOpen.set(false);

    }

    if (
      !target.closest('.nav-links') &&
      !target.closest('.hamburger')
    ) {

      this.menu.set(false);

    }

  }

  /* ========================================
     CLOSE WITH ESCAPE
  ======================================== */

  @HostListener('document:keydown.escape')
  onEscape(): void {

    this.close();

  }

}
