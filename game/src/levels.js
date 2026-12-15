// levels.js — the four scenes and their seven hidden differences each.
// A difference names the flag the painter checks, where it sits in the
// 600x500 picture, how forgiving the click radius is, and what to call it
// once it is found. Difficulty rises: later scenes hide smaller changes
// in busier pictures and allow less time.

import { paintHarbor, paintCafe, paintObservatory, paintMarket } from "./scenes.js";

export const LEVELS = [
  {
    id: "harbor",
    name: "Lantern Harbor",
    place: "Dusk over the quay — boats, gulls and one very patient cat.",
    seconds: 180,
    hints: 3,
    paint: paintHarbor,
    differences: [
      { flag: "flagTeal", x: 466, y: 368, r: 34, label: "the boat flag turned teal" },
      { flag: "signWord", x: 353, y: 316, r: 38, label: "the sign now reads CRAB" },
      { flag: "gullGone", x: 562, y: 178, r: 28, label: "a gull flew away" },
      { flag: "lanternViolet", x: 300, y: 240, r: 30, label: "the middle lantern turned violet" },
      { flag: "windowDark", x: 161, y: 267, r: 30, label: "a lit window went dark" },
      { flag: "clockTime", x: 248, y: 196, r: 30, label: "the clock jumped to half past seven" },
      { flag: "catGone", x: 232, y: 320, r: 38, label: "the dock cat slipped away" },
    ],
  },
  {
    id: "cafe",
    name: "Miso Cat Café",
    place: "Late morning in the garden — cats in every window.",
    seconds: 170,
    hints: 3,
    paint: paintCafe,
    differences: [
      { flag: "signName", x: 300, y: 184, r: 46, label: "Miso became Milo" },
      { flag: "appleGone", x: 128, y: 204, r: 26, label: "an apple was picked" },
      { flag: "fenceCatGone", x: 452, y: 338, r: 38, label: "the fence cat hopped down" },
      { flag: "flowerColour", x: 86, y: 438, r: 46, label: "the pink bed turned violet" },
      { flag: "umbrellaTeal", x: 512, y: 332, r: 54, label: "the umbrella turned teal" },
      { flag: "teapotBlue", x: 488, y: 428, r: 32, label: "the teapot turned blue" },
      { flag: "butterflyGone", x: 472, y: 108, r: 44, label: "a butterfly fluttered off" },
    ],
  },
  {
    id: "observatory",
    name: "Mount Pico Observatory",
    place: "A clear night, a warm cabin, and a telescope with plans.",
    seconds: 160,
    hints: 3,
    paint: paintObservatory,
    differences: [
      { flag: "extraStar", x: 292, y: 46, r: 30, label: "a new star joined the constellation" },
      { flag: "shootingStarGone", x: 392, y: 102, r: 46, label: "the shooting star faded" },
      { flag: "telescopeTilt", x: 292, y: 238, r: 52, label: "the telescope tilted higher" },
      { flag: "domeWindowDark", x: 355, y: 375, r: 32, label: "an observatory window went dark" },
      { flag: "smokeSmall", x: 168, y: 298, r: 42, label: "the chimney smoke thinned" },
      { flag: "lampTeal", x: 338, y: 432, r: 30, label: "a path lantern turned teal" },
      { flag: "owlGone", x: 506, y: 338, r: 34, label: "the owl left its branch" },
    ],
  },
  {
    id: "market",
    name: "Paper Lantern Night Market",
    place: "Steam, string lights and the best noodles in town. Or ramen?",
    seconds: 150,
    hints: 2,
    paint: paintMarket,
    differences: [
      { flag: "signWord", x: 300, y: 259, r: 42, label: "NOODLES became RAMEN" },
      { flag: "fruitGreen", x: 66, y: 354, r: 40, label: "the oranges turned green" },
      { flag: "bannerStripe", x: 549, y: 118, r: 30, label: "the TEA banner lost its stripe" },
      { flag: "lanternGone", x: 300, y: 190, r: 32, label: "the middle lantern is missing" },
      { flag: "hatColour", x: 196, y: 392, r: 30, label: "a hat turned coral" },
      { flag: "scooterMint", x: 128, y: 450, r: 48, label: "the scooter turned mint" },
      { flag: "roofCatGone", x: 492, y: 216, r: 36, label: "the roof cat moved on" },
    ],
  },
];
