# news-image-20261127

[![competition](https://make.fun/badge/news-image-20261127.svg)](https://make.fun/bounty/news-image-20261127)
[![rank](https://make.fun/badge/news-image-20261127/toirant/news-image-20261127/rank.svg)](https://make.fun/bounty/news-image-20261127)
[![reward](https://make.fun/badge/news-image-20261127/toirant/news-image-20261127/reward.svg)](https://make.fun/bounty/news-image-20261127)

Sum up 27 November's world news in one image — entry for the
[news-image-20261127](https://make.fun/bounty/news-image-20261127) bounty on
[make.fun](https://make.fun). Reward $100 ($20 / $12 / $6 / $2 / $1.20),
deadline 2026-11-29T00:00:00Z, free entry.

## The image

A newspaper front page, "THE WORLD TODAY — FRIDAY 27 NOVEMBER 2026",
drawn entirely in code (a 5x7 bitmap font, vector pictograms and a
hand-rolled PNG encoder, standard library only). It covers the day's
news as reported up to ~03:00 UTC on 27 November 2026 (day-so-far
coverage — the image was built while the day was still young, and says
so on its face):

- **New Zealand — Luxon loses majority.** Final election results: the
  National-led coalition falls one seat short of a majority; PM
  Christopher Luxon must rely on the centrist Opportunity Party.
- **The Gulf — two killed as Gulf burns.** A drone strike in Kuwait
  kills two Italian technicians; Iran denies blame. Explosions hit
  three tankers in the Strait of Hormuz.
- **Ukraine — Kyiv braces for mass strike.** Zelensky warns of a new
  Russian mass strike in the coming days, as Russian attacks kill five
  and knock out power across Ukraine.
- **America — storm ruins Thanksgiving.** A fierce storm cancels about
  400 flights and leaves 724,000 homes dark. Trump signs emergency aid
  for flood-hit Florida.
- **Washington — Trump's Thanksgiving blast.** In his holiday message
  the president attacks foes and immigrants, tells Putin to pull back
  in Europe, and says Putin may attend the G20.
- **Britain — migration at 30-year low.** Net migration falls to its
  lowest in almost three decades, outside the pandemic years.

Ticker: Argentina bans money-printing; EU split over a $49bn Ukraine
loan; Kim orders nuclear expansion; Colombia hostages freed; Depardieu
to face trial.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Writes `out/entry.png` (1024 x 1024 PNG, ~20 KB). The program runs
twice and writes identical bytes — fixed PNG filter, fixed zlib level,
no timestamps in the file. It never deletes the output directory.
