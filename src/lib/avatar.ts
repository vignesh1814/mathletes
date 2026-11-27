import { createAvatar } from "@dicebear/core";
import * as notionists from "@dicebear/notionists";

/**
 * Illustrated avatars for members without a (consented) photo: a Notionists
 * line portrait (CC0, by Zoish) on a light tint of the parula colormap, picked
 * from the name so a person always gets the same face.
 */

// light parula tints, plus the logo's orange; black line art reads on all of them
const BACKGROUNDS = ["c4cdf4", "b9d9f6", "a9e6e0", "cfeeb0", "fbe7a1", "f8cfa8"];

// every hairstyle except the hat, which reads as a costume at small sizes
// (the style types each variant name as a literal, so the generated list is cast to one of them)
const HAIR = Array.from({ length: 63 }, (_, i) => `variant${String(i + 1).padStart(2, "0")}`) as "variant01"[];

// calm or smiling mouths only (the set also has tongues out, frowns and gasps)
const LIPS = [3, 4, 13, 14, 17, 21, 22, 23, 25, 30].map((n) => `variant${String(n).padStart(2, "0")}`) as "variant01"[];

const cache = new Map<string, string>();

/** A data URI for the person's avatar (SVG). */
export function avatarUri(name: string): string {
  const key = name.trim().toLowerCase();
  let uri = cache.get(key);
  if (!uri) {
    uri = createAvatar(notionists, {
      seed: key,
      backgroundColor: BACKGROUNDS,
      backgroundType: ["solid"],
      hair: HAIR,
      lips: LIPS,
      gestureProbability: 0,
      bodyIconProbability: 0,
      // features are mixed at random, so a beard can land on any hairstyle; leave them out
      beardProbability: 0,
      glassesProbability: 22,
    }).toDataUri();
    cache.set(key, uri);
  }
  return uri;
}
