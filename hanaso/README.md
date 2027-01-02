# Hanaso (Android)

Learn real spoken Japanese with Zenko as the teacher: lessons (book form next to what people say), speaking with corrections, scenes, writing with stroke order, grammar, formality (friend, stranger, boss) and free talk with a lasting memory.
Install link: https://raw.githubusercontent.com/2kalxx/ascend-app/main/hanaso/apk/Hanaso.apk

- `src/data.js` all content: `UNITS` (lessons), `TALKS` (scenes), `LEVELS` (formality), `KANJI`, `VERBS`, `SHORT`, `PARTS`
- `src/strokes.js` stroke order for every kana and every kanji in `KANJI` (KanjiVG, CC BY-SA 3.0). Get a new kanji with `python3 -I tools/strokes.py`
- `src/teach.js` how Zenko checks speaking, sentences, strokes, politeness, verbs, romaji, memory boxes
- `src/app.js`, `src/index.html` screens; `android/` the shell with voice, microphone and the Gemini call

Release: raise `"web"` in `version.json` and `HANASO_WEB_VERSION` in `src/app.js`, then `python3 build.py`, `node test/rules.test.js`, `node test/screens.js <folder>`, push. The app loads the new page by itself when it is opened (it checks every 3 hours) and never interrupts a lesson. The APK only changes when `android/` changes.

## Adding content
- A line is chunks with spaces, every kanji group with its reading in brackets: `映画[えいが] 見[み]た 。` Chunks are the tiles of the sentence builder, so 2 to 6 per line.
- A lesson has exactly 8 lines (`say`), 2 quiz questions (`ask`, first answer is right, then a short reason), `book` and `real`, and 2 short `why` texts. Add new lessons at the end, never change an `id` or delete a line: saved progress uses them.
- Only Japanese that people in Japan really say today. Mark slang and politeness honestly. Check every line twice before release; leave out what you are not sure about.

## Limits
Speech recognition is the phone's own: it notices wrong words and forms, not accent. Free talk needs the person's own Gemini key, which stays on the phone. All talks and memories are kept in the app's storage; the newest 40 messages and up to 400 memories go along with each message.

## Ideas (one per day, user wishes first)
- [x] Lesson: phone calls and making an appointment
- [ ] Lesson: あげる, くれる, もらう (giving and getting)
- [ ] Lesson: because and so: から, ので, し
- [ ] Lesson: if and when: たら, なら, ば
- [ ] Lesson: telling a story: それで, そしたら, で
- [ ] Lesson: at the doctor and the pharmacy
- [ ] Lesson: talking about people: っぽい, みたい, らしい
- [ ] Lesson: dating and compliments, kindly and naturally
- [ ] Lesson: numbers, counters and prices at full speed
- [ ] Lesson: work small talk and after-work drinks
- [ ] Scenes: hotel check-in, flat hunting, hairdresser, job interview with 敬語
- [ ] Listening: short stories by Zenko with questions, without text first
- [ ] Shadowing: speak at the same time as Zenko, three speeds
- [ ] Kanji: 20 more with everyday words, until all 2,136 common ones are in
- [ ] Pitch accent: show high and low for the words in the lessons, from a free dictionary
- [ ] A path to fluency: levels with honest "you can now ..." goals
- [ ] Words from free talk that were corrected come back in Repeat
