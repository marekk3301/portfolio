import { useEffect, useState } from 'react';

// The Workshop app on the home server. It keeps everything that is behind Google sign-in:
// Tools, private projects and the World Finals trip logs. Nothing private belongs in this repo.
export const WORKSHOP_URL = process.env.REACT_APP_WORKSHOP_URL || "https://workshop.marekk3301.pl";

export const photoUrl = (id) => `${WORKSHOP_URL}/api/photos/${id}`;
export const editTripUrl = (id) => `${WORKSHOP_URL}/#final--${id}`;

// Google sign-in on the server, then back to the World Finals tab of the given season
export const signInUrl = (id) => {
    const back = `${window.location.origin}${window.location.pathname}#/odyssey/${id}?tab=wf`;
    return `${WORKSHOP_URL}/auth/login?next=${encodeURIComponent(back)}`;
};

const STATUS = { 401: "signin", 403: "denied", 404: "empty" };

// { status: "loading" | "ready" | "signin" | "denied" | "empty" | "offline", trip }
export const useTrip = (id) => {
    const [state, setState] = useState({ status: "loading" });

    useEffect(() => {
        const controller = new AbortController();
        setState({ status: "loading" });
        fetch(`${WORKSHOP_URL}/api/trips/${id}`, { credentials: "include", signal: controller.signal })
            .then(async (response) => setState(response.ok
                ? { status: "ready", trip: await response.json() }
                : { status: STATUS[response.status] || "offline" }))
            .catch(() => { if (!controller.signal.aborted) setState({ status: "offline" }); });
        return () => controller.abort();
    }, [id]);

    return state;
};
