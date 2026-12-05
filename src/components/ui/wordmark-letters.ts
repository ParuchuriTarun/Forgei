/* Generated from Wordmark-HQ.png: each letter of the Forgei wordmark as its own image. The "o" is the FORGEI emblem
   (ring, cube, arrow and small ball). Positions are in the wordmark's pixel space, scaled to 1456 wide so the footer's
   crew keep their seats. */
import FSrc from "@/assets/brand/letters/F.webp"
import oSrc from "@/assets/brand/letters/o.webp"
import rSrc from "@/assets/brand/letters/r.webp"
import gSrc from "@/assets/brand/letters/g.webp"
import eSrc from "@/assets/brand/letters/e.webp"
import iSrc from "@/assets/brand/letters/i.webp"
import dotSrc from "@/assets/brand/letters/dot.webp"

export const WORD_WIDTH = 1456
export const WORD_HEIGHT = 629

export const LETTERS = [
  { key: "F", src: FSrc, x: 1.8, y: 1.8, w: 604.4, h: 565.9 },
  { key: "o", src: oSrc, x: 252.5, y: 134.3, w: 368, h: 368 },
  { key: "r", src: rSrc, x: 569.5, y: 214, w: 198.8, h: 275.8 },
  { key: "g", src: gSrc, x: 714.6, y: 207.7, w: 348.3, h: 419.1 },
  { key: "e", src: eSrc, x: 1011.9, y: 205.1, w: 293.7, h: 291.9 },
  { key: "i", src: iSrc, x: 1303.8, y: 199.7, w: 150.4, h: 296.4 },
  { key: "dot", src: dotSrc, x: 1324.4, y: 70.7, w: 120, h: 118.2 },
]
