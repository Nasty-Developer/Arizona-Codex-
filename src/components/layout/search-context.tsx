"use client";

import { createContext, Suspense, useContext, useEffect, useState, type ReactNode } from "react";
import { usePathname, useSearchParams } from "next/navigation";

const SearchContext = createContext<{ query: string; setQuery: (value: string) => void } | null>(null);

function UrlSearchSync({ setQuery }: { setQuery: (value: string) => void }) {
  const pathname = usePathname();
  const params = useSearchParams();
  const query = params.get("q") ?? "";
  useEffect(() => {
    if (pathname === "/search" || pathname === "/discover") setQuery(query);
    else setQuery("");
  }, [pathname, query, setQuery]);
  return null;
}

export function SearchProvider({ children }: { children: ReactNode }) {
  const [query, setQuery] = useState("");
  return (
    <SearchContext.Provider value={{ query, setQuery }}>
      <Suspense fallback={null}><UrlSearchSync setQuery={setQuery} /></Suspense>
      {children}
    </SearchContext.Provider>
  );
}

export function useMarketplaceSearch() {
  const value = useContext(SearchContext);
  if (!value) throw new Error("SearchField requires SearchProvider");
  return value;
}
