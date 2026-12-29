declare global {
    interface Window {
        /** Samsung's own functions. They only exist on a Samsung TV. */
        tizen?: { application: { getCurrentApplication(): { exit(): void } } };
    }
}

const SAMSUNG_BACK = 10009;

/**
 * A Samsung TV only tells the app that Back was pressed, and the app does the rest: it returns to the home screen,
 * or closes when it is there already. LG TVs do both by themselves.
 */
export function startSamsungBackKey() {
    function goBack(event: KeyboardEvent) {
        if (event.keyCode !== SAMSUNG_BACK) return;

        const onHomeScreen = location.hash === "";
        if (onHomeScreen) window.tizen?.application.getCurrentApplication().exit();
        else history.back();
    }

    document.addEventListener("keydown", goBack);
    return () => document.removeEventListener("keydown", goBack);
}
