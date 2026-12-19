"use client";

import { useEffect, useState } from "react";

/** Reports whether a media query matches; false until mounted so SSR and hydration agree */
export function useMediaQuery(query: string): boolean {
    const [matches, setMatches] = useState(false);

    useEffect(
        () => {
            const media = window.matchMedia(query);
            setMatches(media.matches);
            const listener = (event: MediaQueryListEvent) =>
                setMatches(event.matches);
            media.addEventListener("change", listener);
            return () => media.removeEventListener("change", listener);
        },
        [query]);

    return matches;
}
