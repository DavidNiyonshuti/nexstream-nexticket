/** next/image loader for static export: ask Unsplash for the right width instead of the full original. */
export default function imageLoader({ src, width, quality }: { src: string; width: number; quality?: number }) {
  if (src.startsWith("https://images.unsplash.com/")) {
    const u = new URL(src);
    u.searchParams.set("w", String(width));
    u.searchParams.set("q", String(quality ?? 75));
    return u.toString();
  }
  return `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${src}`;
}
