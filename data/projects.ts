export type VideoSource =
  | { kind: "mp4"; src: string }
  | { kind: "vimeo"; id: string }
  | { kind: "youtube"; id: string }
  | { kind: "missing"; note: string };

export type Project = {
  id: string;
  title: string;
  poster: string;
  /** Wider card in the bottom row (dark/light masonry). */
  wide?: boolean;
  video: VideoSource;
};

/**
 * Portfolio films. Real delivery URLs are not in the brief —
 * entries with kind "missing" must not use unrelated demo footage.
 */
export const projects: Project[] = [
  {
    id: "forest-atmosphere",
    title: "Forest Atmosphere",
    poster: "/images/work-01.jpg",
    video: {
      kind: "missing",
      note: "MISSING_REAL_VIDEO_URL — replace with MP4 / Vimeo / YouTube when available",
    },
  },
  {
    id: "interior-scene",
    title: "Interior Scene",
    poster: "/images/work-02.jpg",
    video: {
      kind: "missing",
      note: "MISSING_REAL_VIDEO_URL — replace with MP4 / Vimeo / YouTube when available",
    },
  },
  {
    id: "cinema-cut",
    title: "Cinema Cut",
    poster: "/images/work-03.jpg",
    video: {
      kind: "missing",
      note: "MISSING_REAL_VIDEO_URL — replace with MP4 / Vimeo / YouTube when available",
    },
  },
  {
    id: "night-folio",
    title: "Night Folio",
    poster: "/images/work-04.jpg",
    video: {
      kind: "missing",
      note: "MISSING_REAL_VIDEO_URL — replace with MP4 / Vimeo / YouTube when available",
    },
  },
  {
    id: "portrait-study",
    title: "Portrait Study",
    poster: "/images/work-05.jpg",
    wide: true,
    video: {
      kind: "missing",
      note: "MISSING_REAL_VIDEO_URL — replace with MP4 / Vimeo / YouTube when available",
    },
  },
];
