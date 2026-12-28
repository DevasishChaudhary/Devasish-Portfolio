// Lazily-mounted sections fire this event once their DOM is committed so the
// app shell can pick them up (e.g. register them with the scroll-spy observer)
// after they hydrate.
export const SECTION_MOUNTED_EVENT = "section-mounted";
