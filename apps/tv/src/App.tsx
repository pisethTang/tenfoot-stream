import { startSending } from "@tenfoot-stream/events";
import { startArrowKeys } from "@tenfoot-stream/focus";
import { allShows } from "@tenfoot-stream/sample-shows";
import { useEffect, useSyncExternalStore } from "react";
import { API } from "./api";
import { HomeScreen } from "./HomeScreen";
import { LinkScreen } from "./LinkScreen";
import { LINK_SCREEN, pageOf, watchPageOf } from "./pageOf";
import { ShowScreen } from "./ShowScreen";
import { startMediaKeys } from "./startMediaKeys";
import { startSamsungBackKey } from "./startSamsungBackKey";
import { WatchScreen } from "./WatchScreen";

export function App() {
    const address = useSyncExternalStore(listenToAddress, () => location.hash);
    const openShow = allShows.find((show) => pageOf(show) === address);
    const watchedShow = allShows.find((show) => watchPageOf(show) === address);
    const linking = Boolean(API) && address === LINK_SCREEN;

    useEffect(startArrowKeys, []);
    useEffect(startSamsungBackKey, []);
    useEffect(startMediaKeys, []);
    useEffect(() => (API ? startSending(`${API}/api/events`) : undefined), []);

    return (
        <main>
            {/* The home screen stays in the page, so that Back returns to the same place in it. */}
            <HomeScreen hidden={Boolean(openShow || watchedShow || linking)} />
            {openShow && <ShowScreen show={openShow} />}
            {watchedShow && <WatchScreen show={watchedShow} />}
            {linking && <LinkScreen />}
        </main>
    );
}

function listenToAddress(onChange: () => void) {
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
}
