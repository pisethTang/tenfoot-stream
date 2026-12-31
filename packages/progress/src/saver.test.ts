import { expect, test } from "vitest";
import { makeSaver } from "./saver";
import type { Progress } from "./schema";

/** A connection that answers when the test says so. */
function slowConnection() {
    const sent: number[] = [];
    const waiting: { resolve: () => void; reject: (error: Error) => void }[] = [];

    return {
        sent,
        send: ({ positionSec }: Progress) => {
            sent.push(positionSec);
            return new Promise<void>((resolve, reject) => waiting.push({ resolve, reject }));
        },
        answer: () => (waiting.shift()!.resolve(), settled()),
        fail: () => (waiting.shift()!.reject(new Error("No connection")), settled()),
    };
}

const settled = () => new Promise((done) => setTimeout(done));

test("places are saved one after the other, and only the newest of those that wait", async () => {
    const { sent, send, answer } = slowConnection();
    const save = makeSaver(send);

    save(10.9);
    save(20);
    save(30);
    save(0);
    expect(sent).toEqual([10]);

    await answer();
    expect(sent).toEqual([10, 0]);

    await answer();
    save(5);
    expect(sent).toEqual([10, 0, 5]);
});

test("a place that can't be saved doesn't stop the next one", async () => {
    const { sent, send, fail } = slowConnection();
    const save = makeSaver(send);

    save(10);
    await fail();
    save(20);
    expect(sent).toEqual([10, 20]);
});
