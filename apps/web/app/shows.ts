// Made-up shows, until there is an API. The pictures are in public/shows.
export type Show = {
    slug: string;
    title: string;
    description: string;
};

export type Row = {
    title: string;
    items: { show: Show; detail?: string }[];
};

const shows = {
    reef: {
        slug: "the-long-reef",
        title: "The Long Reef",
        description: "Ten years under the water with the people who look after it, one season at a time.",
    },
    desert: {
        slug: "red-desert",
        title: "Red Desert",
        description: "Four strangers cross the same desert in the same week, and only two of them planned to.",
    },
    forest: {
        slug: "tall-forest",
        title: "Tall Forest",
        description: "A year in the life of one tree, and of everything that lives on it.",
    },
    harbour: {
        slug: "night-harbour",
        title: "Night Harbour",
        description: "The harbour never closes. Neither does the small café where its night shift meets.",
    },
    snow: {
        slug: "snow-line",
        title: "Snow Line",
        description: "A rescue team gets ready for winter in a town with one road out.",
    },
    river: {
        slug: "river-mouth",
        title: "River Mouth",
        description: "Three sisters come home to sell the family boat, and find that it still floats.",
    },
    lake: {
        slug: "salt-lake",
        title: "Salt Lake",
        description: "What happens to a lake that disappears every summer, and to the birds that count on it.",
    },
    island: {
        slug: "last-island",
        title: "Last Island",
        description: "The last lighthouse keeper on the coast gets a visitor who won't say why they came.",
    },
    city: {
        slug: "city-after-rain",
        title: "City After Rain",
        description: "One taxi, one night and nine passengers who all know the driver's brother.",
    },
    train: {
        slug: "the-slow-train",
        title: "The Slow Train",
        description: "No plot and no hurry: a full day on a country line, seen from the front seat.",
    },
} satisfies Record<string, Show>;

export const allShows: Show[] = Object.values(shows);

export const featured: Show = shows.reef;

export const rows: Row[] = [
    {
        title: "Continue watching",
        items: [
            { show: shows.harbour, detail: "24 min left" },
            { show: shows.train, detail: "3 h 10 min left" },
            { show: shows.snow, detail: "8 min left" },
        ],
    },
    {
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

export const pageOf = (show: Show) => `/titles/${show.slug}`;
export const pictureOf = (show: Show) => `/shows/${show.slug}.svg`;
