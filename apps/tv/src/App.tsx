import { startSending } from "@tenfoot-stream/events";
import { startArrowKeys } from "@tenfoot-stream/focus";
import { allShows } from "@tenfoot-stream/sample-shows";
import { useEffect, useSyncExternalStore } from "react";
import { HomeScreen } from "./HomeScreen";
import { pageOf, watchPageOf } from "./pageOf";
import { ShowScreen } from "./ShowScreen";
import { startMediaKeys } from "./startMediaKeys";
import { startSamsungBackKey } from "./startSamsungBackKey";
import { WatchScreen } from "./WatchScreen";

// The app's own files are on the TV, so it needs the full address of the website, which has the API.
// Without one, it doesn't send any events. See the README.
const API = import.meta.env.VITE_API_URL;

export function App() {
    const address = useSyncExternalStore(listenToAddress, () => location.hash);
    const openShow = allShows.find((show) => pageOf(show) === address);
    const watchedShow = allShows.find((show) => watchPageOf(show) === address);

    useEffect(startArrowKeys, []);
    useEffect(startSamsungBackKey, []);
    useEffect(startMediaKeys, []);
    useEffect(() => (API ? startSending(`${API}/api/events`) : undefined), []);

    return (
        <main>
            {/* The home screen stays in the page, so that Back returns to the same place in it. */}
            <HomeScreen hidden={Boolean(openShow || watchedShow)} />
            {openShow && <ShowScreen show={openShow} />}
            {watchedShow && <WatchScreen show={watchedShow} />}
        </main>
    );
}

function listenToAddress(onChange: () => void) {
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
}
