"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { DEFAULT_CITY_ID } from "@/lib/fixtures/cities";
import { LISTINGS } from "@/lib/fixtures/listings";
import type {
  ApplicationStatus,
  CartItem,
  CartSummary,
  CategorySlug,
  DemoRole,
  Listing,
  ModerationEvent,
  ModerationStatus,
  PartnerApplication,
  RequestRecord,
  RequestStatus,
  RequestKind,
} from "@/lib/types";

const STORAGE_KEY = "arizona.demo.v1";
const INTRO_KEY = "arizona.intro.v1";

export type ThemeChoice = "light" | "dark" | "system";

interface PersistedState {
  cityId: string;
  savedIds: string[];
  cart: CartItem[];
  requests: RequestRecord[];
  applications: PartnerApplication[];
  partnerListings: Listing[];
  moderation: ModerationEvent[];
  role: DemoRole;
  theme: ThemeChoice;
  recentSearches: string[];
  signedIn: boolean;
}

const INITIAL: PersistedState = {
  cityId: DEFAULT_CITY_ID,
  savedIds: [],
  cart: [],
  requests: [],
  applications: [],
  partnerListings: [],
  moderation: [],
  role: "customer",
  theme: "system",
  recentSearches: [],
  signedIn: false,
};

export function cartKey(item: { listingId: string; menuItemId?: string | null }): string {
  return `${item.listingId}::${item.menuItemId ?? ""}`;
}

function newId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
}

function sanitize(raw: unknown): PersistedState {
  if (!raw || typeof raw !== "object") return INITIAL;
  const value = raw as Partial<PersistedState>;
  return {
    cityId: typeof value.cityId === "string" ? value.cityId : INITIAL.cityId,
    savedIds: Array.isArray(value.savedIds) ? value.savedIds.filter((v): v is string => typeof v === "string") : [],
    cart: Array.isArray(value.cart)
      ? value.cart.filter(
          (v): v is CartItem =>
            !!v && typeof v === "object" && typeof (v as CartItem).listingId === "string" && typeof (v as CartItem).quantity === "number",
        )
      : [],
    // Notes are intentionally dropped: free text is never written to storage.
    requests: Array.isArray(value.requests)
      ? value.requests
          .filter((v): v is RequestRecord => !!v && typeof v === "object" && typeof (v as RequestRecord).id === "string")
          .map((r) => ({ ...r, note: undefined }))
      : [],
    applications: Array.isArray(value.applications)
      ? value.applications.filter((v): v is PartnerApplication => !!v && typeof v === "object" && typeof (v as PartnerApplication).id === "string")
      : [],
    partnerListings: Array.isArray(value.partnerListings)
      ? value.partnerListings.filter((v): v is Listing => !!v && typeof v === "object" && typeof (v as Listing).slug === "string")
      : [],
    moderation: Array.isArray(value.moderation)
      ? value.moderation.filter((v): v is ModerationEvent => !!v && typeof v === "object" && typeof (v as ModerationEvent).id === "string")
      : [],
    role: value.role === "business" || value.role === "admin" ? value.role : "customer",
    theme: value.theme === "light" || value.theme === "dark" ? value.theme : "system",
    recentSearches: Array.isArray(value.recentSearches)
      ? value.recentSearches.filter((v): v is string => typeof v === "string").slice(0, 6)
      : [],
    signedIn: value.signedIn === true,
  };
}

interface DemoContextValue extends PersistedState {
  hydrated: boolean;
  /** Fixtures plus anything the demo partner account has created locally. */
  allListings: Listing[];
  savedListings: Listing[];
  cartSummary: CartSummary;
  introSeen: boolean;
  markIntroSeen: () => void;
  setCity: (cityId: string) => void;
  setTheme: (theme: ThemeChoice) => void;
  setRole: (role: DemoRole) => void;
  setSignedIn: (signedIn: boolean) => void;
  isSaved: (listingId: string) => boolean;
  toggleSaved: (listingId: string) => void;
  addToCart: (
    listingId: string,
    quantity?: number,
    extra?: { menuItemId?: string | null; label?: string | null; unitPriceInr?: number | null },
  ) => void;
  setCartQuantity: (key: string, quantity: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  addRecentSearch: (term: string) => void;
  clearRecentSearches: () => void;
  createRequest: (input: {
    kind: RequestKind;
    listingSlug: string | null;
    listingTitle: string;
    categorySlug: CategorySlug;
    note?: string;
  }) => RequestRecord;
  setRequestStatus: (id: string, status: RequestStatus, reason?: string) => void;
  saveApplication: (app: PartnerApplication) => void;
  submitApplication: (id: string) => void;
  setApplicationStatus: (id: string, status: ApplicationStatus, note?: string) => void;
  createListing: (draft: Listing, event: Omit<ModerationEvent, "id" | "at">) => void;
  updateListing: (slug: string, patch: Partial<Listing>) => void;
  setListingStatus: (slug: string, status: ModerationStatus, reason: string | null) => void;
  logEvent: (event: Omit<ModerationEvent, "id" | "at">) => void;
  resetDemoData: () => void;
}

const DemoContext = createContext<DemoContextValue | null>(null);

export function DemoProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedState>(INITIAL);
  const [hydrated, setHydrated] = useState(false);
  const [introSeen, setIntroSeen] = useState(true);
  const firstWrite = useRef(true);

  /* Load once on mount. */
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) setState(sanitize(JSON.parse(raw)));
      setIntroSeen(window.sessionStorage.getItem(INTRO_KEY) === "1");
    } catch {
      setState(INITIAL);
    }
    setHydrated(true);
  }, []);

  /* Persist after hydration so the first render never overwrites saved data. */
  useEffect(() => {
    if (!hydrated) return;
    if (firstWrite.current) {
      firstWrite.current = false;
      return;
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...state, requests: state.requests.map((r) => ({ ...r, note: undefined })) }));
    } catch {
      /* Storage can be unavailable in private modes; demo state then stays in memory. */
    }
  }, [state, hydrated]);

  /* Apply the theme to <html>. */
  useEffect(() => {
    const root = document.documentElement;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const resolved = state.theme === "system" ? (media.matches ? "dark" : "light") : state.theme;
      root.dataset.theme = resolved;
      root.style.colorScheme = resolved;
    };
    apply();
    if (state.theme !== "system") return;
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [state.theme]);

  const allListings = useMemo(() => [...state.partnerListings, ...LISTINGS], [state.partnerListings]);

  const savedListings = useMemo(
    () => state.savedIds.map((id) => allListings.find((l) => l.id === id)).filter((l): l is Listing => Boolean(l)),
    [state.savedIds, allListings],
  );

  const cartSummary = useMemo<CartSummary>(() => {
    const lines = state.cart
      .map((item) => {
        const listing = allListings.find((l) => l.id === item.listingId);
        if (!listing) return null;
        const unitPriceInr = item.unitPriceInr ?? listing.priceInr ?? 0;
        return {
          key: cartKey(item),
          listing,
          quantity: item.quantity,
          label: item.label ?? listing.title,
          unitPriceInr,
          lineTotalInr: unitPriceInr * item.quantity,
        };
      })
      .filter((line): line is NonNullable<typeof line> => Boolean(line));
    return {
      lines,
      itemCount: lines.reduce((sum, line) => sum + line.quantity, 0),
      subtotalInr: lines.reduce((sum, line) => sum + line.lineTotalInr, 0),
      note: "Demo cart. Taxes, delivery and payment are not calculated in Phase 1.",
    };
  }, [state.cart, allListings]);

  const logEvent = useCallback((event: Omit<ModerationEvent, "id" | "at">) => {
    setState((prev) => ({
      ...prev,
      moderation: [{ ...event, id: newId("evt"), at: new Date().toISOString() }, ...prev.moderation].slice(0, 60),
    }));
  }, []);

  const value = useMemo<DemoContextValue>(() => {
    return {
      ...state,
      hydrated,
      allListings,
      savedListings,
      cartSummary,
      introSeen,
      markIntroSeen: () => {
        setIntroSeen(true);
        try {
          window.sessionStorage.setItem(INTRO_KEY, "1");
        } catch {
          /* ignore */
        }
      },
      setCity: (cityId) => setState((prev) => ({ ...prev, cityId })),
      setTheme: (theme) => setState((prev) => ({ ...prev, theme })),
      setRole: (role) => setState((prev) => ({ ...prev, role })),
      setSignedIn: (signedIn) => setState((prev) => ({ ...prev, signedIn })),
      isSaved: (listingId) => state.savedIds.includes(listingId),
      toggleSaved: (listingId) =>
        setState((prev) => ({
          ...prev,
          savedIds: prev.savedIds.includes(listingId)
            ? prev.savedIds.filter((id) => id !== listingId)
            : [...prev.savedIds, listingId],
        })),
      addToCart: (listingId, quantity = 1, extra) =>
        setState((prev) => {
          const key = cartKey({ listingId, menuItemId: extra?.menuItemId ?? null });
          const existing = prev.cart.find((item) => cartKey(item) === key);
          if (existing) {
            return {
              ...prev,
              cart: prev.cart.map((item) =>
                cartKey(item) === key ? { ...item, quantity: Math.min(20, item.quantity + quantity) } : item,
              ),
            };
          }
          return {
            ...prev,
            cart: [
              ...prev.cart,
              {
                listingId,
                quantity: Math.min(20, Math.max(1, quantity)),
                menuItemId: extra?.menuItemId ?? null,
                label: extra?.label ?? null,
                unitPriceInr: extra?.unitPriceInr ?? null,
              },
            ],
          };
        }),
      setCartQuantity: (key, quantity) =>
        setState((prev) => ({
          ...prev,
          cart:
            quantity <= 0
              ? prev.cart.filter((item) => cartKey(item) !== key)
              : prev.cart.map((item) => (cartKey(item) === key ? { ...item, quantity: Math.min(20, quantity) } : item)),
        })),
      removeFromCart: (key) => setState((prev) => ({ ...prev, cart: prev.cart.filter((item) => cartKey(item) !== key) })),
      clearCart: () => setState((prev) => ({ ...prev, cart: [] })),
      addRecentSearch: (term) =>
        setState((prev) => {
          const clean = term.trim();
          if (clean.length < 2) return prev;
          const next = [clean, ...prev.recentSearches.filter((t) => t.toLowerCase() !== clean.toLowerCase())].slice(0, 6);
          return { ...prev, recentSearches: next };
        }),
      clearRecentSearches: () => setState((prev) => ({ ...prev, recentSearches: [] })),
      createRequest: (input) => {
        const record: RequestRecord = {
          id: newId("req"),
          kind: input.kind,
          listingSlug: input.listingSlug,
          listingTitle: input.listingTitle,
          categorySlug: input.categorySlug,
          cityId: state.cityId,
          status: "submitted",
          createdAt: new Date().toISOString(),
          note: input.note,
        };
        setState((prev) => ({ ...prev, requests: [record, ...prev.requests] }));
        logEvent({
          entityType: "request",
          entityId: record.id,
          entityLabel: record.listingTitle,
          action: "submit",
          reason: null,
          actor: "partner",
        });
        return record;
      },
      setRequestStatus: (id, status, reason) => {
        setState((prev) => ({
          ...prev,
          requests: prev.requests.map((r) => (r.id === id ? { ...r, status } : r)),
        }));
        const target = state.requests.find((r) => r.id === id);
        logEvent({
          entityType: "request",
          entityId: id,
          entityLabel: target?.listingTitle ?? "Request",
          action: status === "closed" ? "archive" : "approve",
          reason: reason ?? null,
          actor: "admin",
        });
      },
      saveApplication: (app) =>
        setState((prev) => ({
          ...prev,
          applications: prev.applications.some((a) => a.id === app.id)
            ? prev.applications.map((a) => (a.id === app.id ? app : a))
            : [app, ...prev.applications],
        })),
      submitApplication: (id) => {
        setState((prev) => ({
          ...prev,
          applications: prev.applications.map((a) =>
            a.id === id ? { ...a, status: "pending", submittedAt: new Date().toISOString() } : a,
          ),
        }));
        const target = state.applications.find((a) => a.id === id);
        logEvent({
          entityType: "application",
          entityId: id,
          entityLabel: target?.businessName ?? "Application",
          action: "submit",
          reason: null,
          actor: "partner",
        });
      },
      setApplicationStatus: (id, status, note) => {
        setState((prev) => ({
          ...prev,
          applications: prev.applications.map((a) => (a.id === id ? { ...a, status, reviewNote: note ?? a.reviewNote } : a)),
        }));
        const target = state.applications.find((a) => a.id === id);
        logEvent({
          entityType: "application",
          entityId: id,
          entityLabel: target?.businessName ?? "Application",
          action: status === "approved" ? "approve" : status === "rejected" ? "reject" : "submit",
          reason: note ?? null,
          actor: "admin",
        });
      },
      createListing: (draft, event) => {
        setState((prev) => ({ ...prev, partnerListings: [draft, ...prev.partnerListings] }));
        logEvent(event);
      },
      updateListing: (slug, patch) =>
        setState((prev) => ({
          ...prev,
          partnerListings: prev.partnerListings.map((l) => (l.slug === slug ? { ...l, ...patch } : l)),
        })),
      setListingStatus: (slug, status, reason) => {
        setState((prev) => ({
          ...prev,
          partnerListings: prev.partnerListings.map((l) => (l.slug === slug ? { ...l, status } : l)),
        }));
        const target = state.partnerListings.find((l) => l.slug === slug);
        logEvent({
          entityType: "listing",
          entityId: slug,
          entityLabel: target?.title ?? slug,
          action: status === "approved" ? "approve" : status === "rejected" ? "reject" : status === "archived" ? "archive" : "submit",
          reason,
          actor: "admin",
        });
      },
      logEvent,
      resetDemoData: () => {
        setState(INITIAL);
        try {
          window.localStorage.removeItem(STORAGE_KEY);
        } catch {
          /* ignore */
        }
      },
    };
  }, [state, hydrated, allListings, savedListings, cartSummary, introSeen, logEvent]);

  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}

export function useDemo(): DemoContextValue {
  const ctx = useContext(DemoContext);
  if (!ctx) throw new Error("useDemo must be used inside DemoProvider");
  return ctx;
}

export function useHydrated(): boolean {
  return useDemo().hydrated;
}
