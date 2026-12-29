import type { Show } from "@tenfoot-stream/sample-shows";
import { Button } from "@tenfoot-stream/ui";

export function ShowScreen({ show }: { show: Show }) {
    return (
        <article className="show-screen">
            <div className="show-text">
                <h1>{show.title}</h1>
                <p>{show.description}</p>
                <Button autoFocus size="large" onClick={() => history.back()}>Back</Button>
            </div>
            <img alt="" src={show.image} className="show-picture" />
        </article>
    );
}
