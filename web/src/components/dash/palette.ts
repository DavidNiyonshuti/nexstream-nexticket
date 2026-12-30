/**
 * Chart colours (validated, light surface): categorical slots from the dataviz
 * reference palette. Kept in a plain module so server components get the values
 * (constants exported from a "use client" file arrive as client references).
 *   slot 2 orange → NexStream · slot 3 aqua → NexTicket · slot 1 blue → neutral/third.
 */
export const SERIES = { stream: "#f47230", tickets: "#00b894", ink: "#257de0" } as const;
