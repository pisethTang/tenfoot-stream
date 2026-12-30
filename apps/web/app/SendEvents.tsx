"use client";

import { startSending } from "@tenfoot-stream/events";
import { useEffect } from "react";

/** Sends what the pages report about the shows to our own API. */
export function SendEvents() {
    useEffect(() => startSending("/api/events"), []);
    return null;
}
