interface Window {
    /** Samsung's own functions. They only exist on a Samsung TV. */
    tizen?: {
        application: { getCurrentApplication(): { exit(): void } };
        tvinputdevice: { registerKey(name: string): void };
    };
}
