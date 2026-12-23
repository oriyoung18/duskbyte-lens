# Duskbyte Lens

Compare your game launches, production costs and sales in a read-only dashboard for [Duskbyte 2.0](https://github.com/oriyoung18/oriarcade-duskbyte).

![Pixel Peak's simulated 12-release career with a 24-week sales curve](preview.svg)

## Read a studio save

1. [Download Duskbyte Lens](https://github.com/oriyoung18/duskbyte-lens/archive/refs/heads/main.zip), unzip it and open `index.html`.
2. Explore the included sample, or choose **Settings → Manage → Export** in Duskbyte and open the resulting JSON file in Lens.
3. Switch between weekly copies and receipts. Sort the release table by launch week, net, copies or rating. Export the current order as CSV.

The report reads the file in memory without uploading, editing or saving a copy. If a file fails validation, the previous report remains visible. The size limit is 8 MiB.

## Reading the results

**Net before overhead** subtracts each title’s production and update costs from its recorded receipts. The studio’s cash balance can differ because it includes payroll, rent, hardware and other business activity. A recent release may still be earning back its costs.

The chart shows the last 24 completed weeks available in `lab.history`. The summary uses lifetime release totals. A new studio with no releases can open the dashboard.

The sample contains just the reporting fields from a 216-week simulated career generated with Duskbyte’s [career test](https://github.com/oriyoung18/oriarcade-duskbyte/blob/027201ce9e62ba29051be49c94a852ebfc03c4a7/tests/career.cjs). It contains no player data and cannot be imported as a playable save.

## Check the numbers

Run `node --test test.cjs` with Node.js 20 or newer. The tests check the simulated career totals, grade thresholds, hybrid genres, negative returns, unsupported saves and CSV output.

---

An [@oriyoung18](https://github.com/oriyoung18) project built with Codex.
