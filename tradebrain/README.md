# TradeBrain

Tests trading strategies on real crypto prices and trades the approved ones with play money. It has no account, no key and no way to place a real order.

- `src/engine.js`: strategies, backtest, the five gates, learning, the play-money account (replayed from prices, so nothing has to run in the background)
- `src/app.js`: prices (Binance public market data, 4-hour candles in EUR), screens, the Obsidian journal link
- `python3 build.py` makes `web/index.html`; `android/build.sh` makes the APK
- Tests: `node test/engine.test.js [prices.json]`, `node test/screens.js prices.json folder`. `prices.json` is `{ "BTC": [[time, open, high, low, close], ...], "ETH": ..., "SOL": ..., "XRP": ... }`
- New page version: raise `TRADEBRAIN_WEB_VERSION` and `web` in `version.json`, build, push. The app loads it by itself.

## Version 2

- `examine` has six gates: a strategy must also beat 60 shuffled versions of the practice prices.
- Strategies with `z: 1` do not buy while Bitcoin is below its 200-day average (`guard`) and bet less when prices swing (`CALM`).
- `pilot` is the autopilot: it starts strategies that passed and stops one that lost 15 %. It can be switched off.
- `junii.json` is Junii's own play-money account. `node junii.js [tests]` loads today's prices, lets the autopilot decide and prints the result. The app replays the account from prices.

## Live account (version 3)

- `live` in `junii.json` holds only the start time and start prices. Everything else is replayed from 30-minute candles and the newest price, so results cannot be edited.
- Two rules in `LIVE`: Steady (always in the market) and Fast. Both bet on rising and on falling prices, fees included, stop at 15 %.
- Test pictures: `HALVES=h.json PRICES=d.json node junii.js 0`, then `node test/screens.js d.json <folder> h.json`.
