import { useEffect, useState } from "react";

// Dark / light theme shared by the index-style pages (Landing, Odyssey, hackathons).
// Stored per browser; dark is the default.
const THEME_KEY = "idx-theme";
const THEMES = ["dark", "light"];

const readTheme = () => {
    try {
        const stored = localStorage.getItem(THEME_KEY);
        // anything else (including the old "auto" setting) falls back to dark
        return THEMES.includes(stored) ? stored : "dark";
    } catch (e) {
        return "dark";
    }
};

// Returns [theme, setTheme]; put the theme on the page wrapper as data-theme.
const useIndexTheme = () => {
    const [theme, setTheme] = useState(readTheme);

    useEffect(() => {
        try {
            localStorage.setItem(THEME_KEY, theme);
        } catch (e) {}
        // Also a cookie for the whole domain, so Workshop (workshop.marekk3301.pl) opens in the same theme
        const { hostname, protocol } = window.location;
        const domain = /(^|\.)marekk3301\.pl$/.test(hostname) ? "; domain=marekk3301.pl" : "";
        document.cookie = `theme=${theme}; path=/; max-age=31536000; SameSite=Lax${domain}${protocol === "https:" ? "; Secure" : ""}`;
    }, [theme]);

    return [theme, setTheme];
};

export default useIndexTheme;
