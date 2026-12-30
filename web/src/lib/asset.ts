/** Base path for static assets referenced outside next/link & next/image (e.g. <img>). Set on GitHub Pages builds. */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
export const asset = (path: string) => `${BASE_PATH}${path}`;
