import { useEffect, useRef, useState } from "react";

const HIDE_AFTER = 4000;

/** Whether nobody has touched anything for 4 seconds. Call `wake` when someone does. Never idle while `on` is false. */
export function useIdle(on: boolean) {
    const [idle, setIdle] = useState(false);
    const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

    function wake() {
        setIdle(false);
        clearTimeout(timer.current);
        if (on) timer.current = setTimeout(() => setIdle(true), HIDE_AFTER);
    }

    useEffect(() => {
        wake();
        return () => clearTimeout(timer.current);
    }, [on]);

    return { idle, wake };
}
