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
    }, [theme]);

    return [theme, setTheme];
};

export default useIndexTheme;
