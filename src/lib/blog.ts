// Blog visibility helper.
// A post is visible only when it has no scheduledDate, or its scheduledDate
// has passed. pubDate is NOT used for filtering: a post with a pubDate of
// tomorrow is still live if it was published (e.g. deck-stain-coverage-
// per-gallon.md, pubDate 2026-12-10, already live). Only scheduledDate
// hides a post, and only until that date.
export function isVisible(post: { data: { scheduledDate?: Date } }, now: Date = new Date()): boolean {
  const d = post.data.scheduledDate;
  if (!d) return true;
  return d.valueOf() <= now.valueOf();
}

export function visiblePosts<T extends { data: { scheduledDate?: Date } }>(posts: T[], now: Date = new Date()): T[] {
  return posts.filter((p) => isVisible(p, now));
}
