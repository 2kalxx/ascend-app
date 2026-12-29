# TradeBrain

Tests trading strategies on real crypto prices and trades the approved ones with play money. It has no account, no key and no way to place a real order.

- `src/engine.js`: strategies, backtest, the five gates, learning, the play-money account (replayed from prices, so nothing has to run in the background)
- `src/app.js`: prices (Binance public market data, 4-hour candles in EUR), screens, the Obsidian journal link
- `python3 build.py` makes `web/index.html`; `android/build.sh` makes the APK
- Tests: `node test/engine.test.js [prices.json]`, `node test/screens.js prices.json folder`. `prices.json` is `{ "BTC": [[time, open, high, low, close], ...], "ETH": ..., "SOL": ..., "XRP": ... }`
- New page version: raise `TRADEBRAIN_WEB_VERSION` and `web` in `version.json`, build, push. The app loads it by itself.
