// Made-up shows for both apps, until there is an API.
export type Show = {
    slug: string;
    title: string;
    description: string;
    /** The address of the picture. The files are in apps/web/public/shows. */
    image: string;
    genres: string[];
    /** How long it is, or one episode of it. */
    minutes: number;
};

export type Row = {
    /** For the data events. It stays the same when the title changes, such as after watching something else. */
    id: string;
    title: string;
    items: { show: Show; detail?: string }[];
};

const shows = {
    reef: {
        slug: "the-long-reef",
        title: "The Long Reef",
        description: "Ten years under the water with the people who look after it, one season at a time.",
        image: "/shows/the-long-reef.svg",
        genres: ["Documentary", "Nature"],
        minutes: 55,
    },
    desert: {
        slug: "red-desert",
        title: "Red Desert",
        description: "Four strangers cross the same desert in the same week, and only two of them planned to.",
        image: "/shows/red-desert.svg",
        genres: ["Drama", "Adventure"],
        minutes: 104,
    },
    forest: {
        slug: "tall-forest",
        title: "Tall Forest",
        description: "A year in the life of one tree, and of everything that lives on it.",
        image: "/shows/tall-forest.svg",
        genres: ["Documentary", "Nature"],
        minutes: 90,
    },
    harbour: {
        slug: "night-harbour",
        title: "Night Harbour",
        description: "The harbour never closes. Neither does the small café where its night shift meets.",
        image: "/shows/night-harbour.svg",
        genres: ["Drama"],
        minutes: 52,
    },
    snow: {
        slug: "snow-line",
        title: "Snow Line",
        description: "A rescue team gets ready for winter in a town with one road out.",
        image: "/shows/snow-line.svg",
        genres: ["Drama", "Adventure"],
        minutes: 45,
    },
    river: {
        slug: "river-mouth",
        title: "River Mouth",
        description: "Three sisters come home to sell the family boat, and find that it still floats.",
        image: "/shows/river-mouth.svg",
        genres: ["Drama", "Family"],
        minutes: 48,
    },
    lake: {
        slug: "salt-lake",
        title: "Salt Lake",
        description: "What happens to a lake that disappears every summer, and to the birds that count on it.",
        image: "/shows/salt-lake.svg",
        genres: ["Documentary", "Nature"],
        minutes: 88,
    },
    island: {
        slug: "last-island",
        title: "Last Island",
        description: "The last lighthouse keeper on the coast gets a visitor who won't say why they came.",
        image: "/shows/last-island.svg",
        genres: ["Drama", "Mystery"],
        minutes: 50,
    },
    city: {
        slug: "city-after-rain",
        title: "City After Rain",
        description: "One taxi, one night and nine passengers who all know the driver's brother.",
        image: "/shows/city-after-rain.svg",
        genres: ["Drama", "Comedy"],
        minutes: 44,
    },
    train: {
        slug: "the-slow-train",
        title: "The Slow Train",
        description: "No plot and no hurry: a full day on a country line, seen from the front seat.",
        image: "/shows/the-slow-train.svg",
        genres: ["Documentary"],
        minutes: 480,
    },
} satisfies Record<string, Show>;

/** Every made-up show plays the first minute of a real film. It is free to use, as long as its makers are named. */
export const sampleVideo = {
    // The files are in ../video. The Storybook workflow puts them online with every merge into main.
    src: "https://pisethtang.github.io/tenfoot-stream/video/tears-of-steel/master.m3u8",
    captions: "https://pisethtang.github.io/tenfoot-stream/video/tears-of-steel/en.vtt",
    descriptions: "https://pisethtang.github.io/tenfoot-stream/video/tears-of-steel/descriptions.en.vtt",
    credit: "Sample video: the first minute of Tears of Steel, (CC) Blender Foundation | mango.blender.org",
};

export const allShows: Show[] = Object.values(shows);

export const featured: Show = shows.reef;

export const rows: Row[] = [
    {
        id: "continue-watching",
        title: "Continue watching",
        items: [
            { show: shows.harbour, detail: "24 min left" },
            { show: shows.train, detail: "3 h 10 min left" },
            { show: shows.snow, detail: "8 min left" },
        ],
    },
    {
        id: "because-you-watched",
        title: "Because you watched The Long Reef",
        items: [
            { show: shows.lake },
            { show: shows.forest },
            { show: shows.island },
            { show: shows.river },
            { show: shows.train },
            { show: shows.snow },
            { show: shows.desert },
            { show: shows.city },
        ],
    },
    {
        id: "new-this-week",
        title: "New this week",
        items: [
            { show: shows.city, detail: "New series" },
            { show: shows.desert, detail: "Film" },
            { show: shows.river, detail: "New episode" },
            { show: shows.island, detail: "New series" },
            { show: shows.lake, detail: "Film" },
            { show: shows.reef, detail: "New season" },
        ],
    },
];

/** Other shows with at least one genre in common. The ones that share the most come first. */
export function moreLike(show: Show): Show[] {
    const shared = (other: Show) => other.genres.filter((genre) => show.genres.includes(genre)).length;

    return allShows
        .filter((other) => other.slug !== show.slug && shared(other) > 0)
        .sort((a, b) => shared(b) - shared(a));
}
