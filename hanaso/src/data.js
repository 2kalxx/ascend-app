/* Lessons. A line is written in chunks with a space between them, readings in brackets: 食[た]べてる. Saved progress uses the line itself as its key, so correct a line only when it is wrong. */
const UNITS = [
  { id: 'hi', name: 'Hi and bye', sub: 'What friends say instead of sayonara', book: ['さようなら 。', 'Goodbye.'], real: ['じゃあ ね ！', 'See you!'],
    why: ['“Sayonara” sounds like a long or final goodbye. Friends say じゃあね or またね, and colleagues say お疲れ when they leave.', 'Leave out “I” and “you” whenever it is clear who you mean. あなた can sound cold or too close; use the person’s name instead.'],
    say: [['お疲[つか]れ ！', 'Hey! / Good work! / Bye!', 'Works as hello, well done and goodbye between people who work or study together.'], ['久[ひさ]しぶり ！ 元気[げんき] だった ？', 'Long time no see! How have you been?'], ['まあまあ かな 。', 'So-so, I guess.'], ['じゃあ ね 、 また ね ！', 'Bye, see you!'], ['また 連絡[れんらく] する ね 。', 'I’ll message you.'], ['気[き] を つけて ね ！', 'Take care!', 'Said when someone goes home or travels.'], ['ごめん 、 待[ま]った ？', 'Sorry, did you wait long?'], ['ううん 、 今[いま] 来[き]た とこ 。', 'No, I just got here.', 'とこ is short for ところ. The classic answer, even if you waited.']],
    ask: [['You leave the office before a colleague. What fits best?', ['お疲れ！', 'さようなら。', 'おやすみ。'], 'さようなら sounds as if you were not coming back.'], ['You talk to your friend Yuki. How do you ask if she is well?', ['ゆき、元気？', 'あなたは元気ですか？', '君は元気であるか？'], 'Use the name, or nothing at all. あなた is rare between friends.']] },
  { id: 'doing', name: 'What are you up to?', sub: 'The い in ている disappears', book: ['何[なに] を して います か ？', 'What are you doing?'], real: ['何[なに] してる の ？', 'What are you up to?'],
    why: ['ている says that something is going on right now, or that a state continues. When people speak, the い drops out: している becomes してる, 食べている becomes 食べてる.', 'の at the end makes a question softer and more interested. Close friends also shorten it to 何してんの？'],
    say: [['今[いま] 何[なに] してる の ？', 'What are you doing right now?'], ['家[いえ] で ゴロゴロ してる 。', 'I’m lazing around at home.', 'ゴロゴロ is a sound word for rolling around and doing nothing.'], ['ご飯[はん] 食[た]べてる 。', 'I’m eating.'], ['今[いま] 向[む]かってる ！', 'I’m on my way!'], ['まだ 寝[ね]てる 。', 'He’s still asleep.', 'Who is asleep comes from the situation.'], ['雨[あめ] 降[ふ]ってる よ 。', 'It’s raining, you know.'], ['ちゃんと 聞[き]いてる ？', 'Are you really listening?'], ['それ 知[し]ってる ！', 'I know that one!', 'Knowing is a state in Japanese, so it is 知ってる and not 知る.']],
    ask: [['見ている, the way people say it:', ['見てる', '見る', '見いてる'], 'Only the い of いる disappears.'], ['“Do you know this?”', ['これ知ってる？', 'これ知る？', 'これ知った？'], 'To know something is the state 知ってる.']] },
  { id: 'switch', name: 'Friend or stranger?', sub: 'When to be casual and when to be polite', heads: ['To a friend', 'To a stranger'], book: ['これ 食[た]べる ？', 'Want some of this?'], real: ['これ 、 食[た]べます か ？', 'Would you like some of this?'],
    why: ['Short forms are for friends, family and children. です and ます are for strangers, staff, older people and work. Too casual with a stranger is rude, and too polite with a friend feels cold.', 'If you’re unsure, start with です and ます. You can switch when the other person offers it. Casual talk is called タメ口, polite language 敬語.'],
    say: [['元気[げんき] ？', 'How are you? (to a friend)'], ['お元気[げんき] です か ？', 'How have you been? (politely)', 'Only for people you haven’t seen for a while, not as a daily hello.'], ['ごめん ね 。', 'Sorry! (to a friend)'], ['すみません でした 。', 'I’m sorry. (to a stranger)'], ['ちょっと 待[ま]って 。', 'Hang on. (to a friend)'], ['少々[しょうしょう] お待[ま]ち ください 。', 'One moment, please. (to a customer)', 'You will hear this in every shop and on the phone.'], ['敬語[けいご] じゃ なくて いい よ 。', 'You don’t have to be so formal with me.'], ['タメ口[ぐち] で いい です か ？', 'Is it okay if I talk casually?', 'Ask politely first. That is exactly how people do it.']],
    ask: [['You meet your friend’s mother for the first time:', ['はじめまして、よろしくお願いします。', 'よろしくね！', 'やあ、元気？'], 'She is older and you don’t know her yet, so stay polite.'], ['A close friend suddenly speaks to you only with です and ます. What could it mean?', ['They keep their distance, maybe they’re upset', 'They feel very relaxed', 'They want to borrow something'], 'Between friends, polite language creates distance. Sometimes it’s also just a joke.']] },
  { id: 'drop', name: 'Less is more', sub: 'Which particles you can leave out', book: ['コーヒー を 飲[の]みます か ？', 'Do you drink coffee?'], real: ['コーヒー 飲[の]む ？', 'Want some coffee?'],
    why: ['は and を are dropped all the time in casual speech, and so is the question word か. A rising voice makes the question.', 'Keep the particles that carry meaning: で (where, with what), と (with whom), から (from) and に with times. に for a direction is often dropped: 駅行く？'],
    say: [['これ おいしい ！', 'This is delicious!'], ['コーヒー 飲[の]む ？', 'Want some coffee?'], ['昨日[きのう] 映画[えいが] 見[み]た 。', 'I watched a movie yesterday.'], ['スマホ 忘[わす]れた ！', 'I forgot my phone!'], ['明日[あした] 時間[じかん] ある ？', 'Do you have time tomorrow?'], ['お腹[なか] すいた 。', 'I’m hungry.', 'Literally: the stomach has become empty. That’s why it is past tense.'], ['トイレ 行[い]って くる 。', 'I’m going to the bathroom, back in a moment.', '〜てくる: go, do it and come back.'], ['誰[だれ]か いる ？', 'Is anyone here?', 'いる is for people and animals, ある for things and plans.']],
    ask: [['Which particle should you keep? 電車＿行く (go BY train)', ['で', 'を', 'は'], 'で shows the means. Without it the meaning is lost.'], ['“Is there a cat?”', ['猫いる？', '猫ある？', '猫する？'], 'いる for everything that lives and moves.']] },
  { id: 'want', name: 'Want to come?', sub: 'たい, ない？ and よう', book: ['一緒[いっしょ] に 行[い]きません か ？', 'Would you like to go together?'], real: ['一緒[いっしょ] に 行[い]かない ？', 'Wanna come along?'],
    why: ['A negative question is a friendly invitation: 行かない？ means “won’t you come?”. The よう form means “let’s”: 行こう, 食べよう, 帰ろう.', 'たい after the verb says what you want to do. Use it for yourself or in questions to friends, not to ask your boss what they want.'],
    say: [['ラーメン 食[た]べたい 。', 'I want to eat ramen.'], ['一緒[いっしょ] に 行[い]かない ？', 'Wanna come along?'], ['どこ 行[い]く ？', 'Where shall we go?'], ['何時[なんじ] に する ？', 'What time shall we make it?', '〜にする: decide on something. Also used when you order food.'], ['私[わたし] も 行[い]きたい ！', 'I want to go too!'], ['そろそろ 帰[かえ]ろう か 。', 'Shall we head home soon?'], ['今度[こんど] 飲[の]み に 行[い]こう よ 。', 'Let’s go for a drink sometime.', 'Often just a friendly phrase without a fixed date.'], ['もう 食[た]べれない 。', 'I can’t eat any more.', 'School grammar says 食べられない. Most people drop the ら when they speak, but don’t write it in an exam.']],
    ask: [['“Let’s eat!”', ['食べよう！', '食べたい！', '食べない！'], 'よう is “let’s”, たい is “I want to”.'], ['A friend says: 映画見ない？ What do they mean?', ['Want to watch a movie?', 'I don’t watch movies.', 'Didn’t you watch the movie?'], 'With a rising voice, ない？ is an invitation.']] },
  { id: 'konbini', name: 'At the konbini', sub: 'Short, polite answers at the till', book: ['いいえ 、 けっこう です 。', 'No, thank you.'], real: ['大丈夫[だいじょうぶ] です 。', 'I’m fine, thanks.'],
    why: ['大丈夫です is the normal way to say “no, thanks” in shops. けっこうです is correct but can sound stiff or annoyed.', 'With strangers use です and ます, but keep it short. で after a thing says how you pay: カードで.'],
    say: [['お弁当[べんとう] 温[あたた]めます か ？', 'Shall I heat up your bento?', 'You will hear this from the staff.'], ['お願[ねが]い します 。', 'Yes, please.'], ['袋[ふくろ] いります か ？', 'Do you need a bag?', 'You will hear this one too. Bags usually cost a few yen.'], ['大丈夫[だいじょうぶ] です 。', 'No thanks, I’m fine.'], ['カード で お願[ねが]い します 。', 'By card, please.'], ['レシート いらない です 。', 'I don’t need the receipt.'], ['お箸[はし] 、 二膳[にぜん] ください 。', 'Two pairs of chopsticks, please.', '膳 is the counter for pairs of chopsticks.'], ['トイレ 借[か]りて も いい です か ？', 'May I use the bathroom?', 'Literally “may I borrow the toilet”. 〜てもいいですか asks for permission.']],
    ask: [['The staff asks: 袋いりますか？ You don’t need one.', ['大丈夫です。', 'お願いします。', 'いただきます。'], 'お願いします would get you the bag.'], ['“May I take a photo?” 写真撮って＿？', ['もいいですか', 'ください', 'ました'], 'て form + もいいですか asks for permission.']] },
  { id: 'izakaya', name: 'At the izakaya', sub: 'Ordering like a regular', book: ['ビール を 二本[にほん] お願[ねが]い します 。', 'Two bottles of beer, please.'], real: ['とりあえず 生[なま] 二[ふた]つ で ！', 'Two draft beers to start with!'],
    why: ['とりあえず means “for now”: first the drinks, food comes later. 生 is short for 生ビール, draft beer.', 'Call すみません！ out loud to get the staff. That is normal and not rude. ひとつ, ふたつ, みっつ work for almost anything on the menu.'],
    say: [['すみません 、 注文[ちゅうもん] いい です か ？', 'Excuse me, can we order?'], ['とりあえず 生[なま] で 。', 'A draft beer to start with.'], ['これ 、 一[ひと]つ ください 。', 'One of these, please.'], ['おすすめ 何[なん] です か ？', 'What do you recommend?'], ['これ 、 何[なに] が 入[はい]って ます か ？', 'What’s in this?', 'Useful with allergies or if you don’t eat meat.'], ['めっちゃ うまい ！', 'This is so good!', 'うまい is casual, おいしい always works.'], ['お会計[かいけい] お願[ねが]い します 。', 'The bill, please.'], ['ごちそうさま でした 。', 'Thank you for the meal.', 'Say it to the staff when you leave.']],
    ask: [['How do you get the waiter?', ['すみません！', 'もしもし！', 'おい！'], 'もしもし is for the phone, and おい is rude.'], ['Three of these, please: これ＿ください', ['三つ', '三人', '三時'], '三つ (みっつ) counts things, 三人 people.']] },
  { id: 'react', name: 'Really? No way!', sub: 'Reactions that keep a talk alive', book: ['本当[ほんとう] です か ？', 'Is that true?'], real: ['えっ 、 マジ で ？', 'Wait, seriously?'],
    why: ['In Japan the listener reacts all the time: うん, へえ, そうなんだ. Silence can feel as if you weren’t listening.', 'やばい once meant “dangerous”. Today it can be awful or amazing, and the voice tells you which. マジで is for friends; ほんとに？ always fits.'],
    say: [['えっ 、 マジ で ？', 'Wait, seriously?'], ['ほんと に ？', 'Really?'], ['やばい ！', 'Oh no! / That’s amazing!'], ['なるほど ね 。', 'I see, that makes sense.'], ['たしか に 。', 'True, you’re right.'], ['それ な ！', 'Exactly!', 'Young slang for “I totally agree”.'], ['あ 、 そっか 。', 'Oh, right.', 'Casual form of そうか, when you have just understood something.'], ['いい な 。', 'Lucky you! / I’m jealous.', 'Said when someone tells you something you’d like too.']],
    ask: [['A friend says: 宝くじ当たった！ (I won the lottery!) Your reaction?', ['えっ、マジで？', 'なるほどね。', 'お願いします。'], 'なるほど is for explanations, not for surprises.'], ['Your boss tells you some news. Which fits better?', ['そうなんですか？', 'マジで？', 'それな！'], 'マジで and それな are only for friends.']] },
  { id: 'think', name: 'Maybe, I think', sub: 'Soft opinions with かも and と思う', book: ['明日[あした] は 雨[あめ] が 降[ふ]る かもしれません 。', 'It may rain tomorrow.'], real: ['明日[あした] 雨[あめ] かも 。', 'Might rain tomorrow.'],
    why: ['かもしれません shrinks to かも. Direct opinions can sound hard, so people soften them with かも, と思う, ちょっと or なんか.', '高くない？ with a rising voice is not “it isn’t expensive”. It means “isn’t that a bit expensive?” and asks for agreement.'],
    say: [['いい と 思[おも]う 。', 'I think that’s good.'], ['明日[あした] 雨[あめ] かも 。', 'It might rain tomorrow.'], ['ちょっと 高[たか]く ない ？', 'Isn’t that a bit expensive?'], ['なんか 変[へん] じゃ ない ？', 'Isn’t something strange here?'], ['別[べつ] に いい けど 。', 'I don’t mind. / Fine by me.', 'Careful with the voice: said coldly it sounds annoyed.'], ['微妙[びみょう] だ な 。', 'Hmm, not so great.', 'The dictionary says “subtle”, but in daily life it is a polite way to say you don’t like it.'], ['風邪[かぜ] っぽい 。', 'I think I’m getting a cold.', '〜っぽい: looks like, feels like.'], ['たぶん 来[こ]ない と 思[おも]う 。', 'I don’t think he’ll come.', 'The “not” goes into the verb: “I think he won’t come.”']],
    ask: [['You ask about the food and your friend says 微妙. That means:', ['Not really good', 'Very delicious', 'Very spicy'], '微妙 is a soft “no”.'], ['“Isn’t it cold?” (you want agreement)', ['寒くない？', '寒い。', '寒かった？'], 'い adjective: 寒い → 寒くない.']] },
  { id: 'must', name: 'Gotta go', sub: 'なきゃ, ないと and ちゃだめ', book: ['もう 行[い]かなければ なりません 。', 'I must go now.'], real: ['もう 行[い]かなきゃ 。', 'I gotta go.'],
    why: ['なければなりません is for documents. When speaking, people stop halfway: 行かなきゃ or 行かないと. Both literally say “if I don’t go…”, and the bad result is understood.', 'ては becomes ちゃ: 食べてはだめ → 食べちゃだめ. なくていい means you don’t have to.'],
    say: [['もう 行[い]かなきゃ 。', 'I gotta go.'], ['早[はや]く 寝[ね]ない と 。', 'I should get to bed early.'], ['宿題[しゅくだい] やらなきゃ 。', 'I’ve got to do my homework.'], ['それ 食[た]べちゃ だめ ！', 'You can’t eat that!'], ['無理[むり] しなくて いい よ 。', 'You don’t have to push yourself.'], ['明日[あした] 早[はや]く 起[お]きなきゃ 。', 'I have to get up early tomorrow.'], ['触[さわ]っちゃ だめ だ よ 。', 'You mustn’t touch it.'], ['行[い]かなくて も いい ？', 'Is it okay if I don’t go?']],
    ask: [['飲む → “I have to drink it”', ['飲まなきゃ', '飲みなきゃ', '飲むなきゃ'], 'Take the ない form 飲まない and replace い: 飲まなきゃ.'], ['見てはだめ, in spoken Japanese:', ['見ちゃだめ', '見じゃだめ', '見てだめ'], 'ては → ちゃ, and では → じゃ (飲んじゃだめ).']] },
  { id: 'oops', name: 'Oops, I did it', sub: 'ちゃった and とく', book: ['忘[わす]れて しまいました 。', 'I have forgotten it.'], real: ['忘[わす]れちゃった 。', 'Oops, I forgot.'],
    why: ['てしまった becomes ちゃった, and でしまった becomes じゃった. It says that something is finished for good: often a pity, sometimes just “all done”.', 'ておく becomes とく: do something now so that it is ready later. 買っとく means “I’ll buy it, so we have it”.'],
    say: [['忘[わす]れちゃった 。', 'Oops, I forgot.'], ['電車[でんしゃ] 行[い]っちゃった 。', 'The train is gone.'], ['全部[ぜんぶ] 食[た]べちゃった 。', 'I ate it all.'], ['寝坊[ねぼう] しちゃった 。', 'I overslept.'], ['買[か]っとく ね 。', 'I’ll get it, don’t worry.'], ['言[い]っとく よ 。', 'I’ll let them know.'], ['予約[よやく] しとく ね 。', 'I’ll make the reservation.'], ['そこ 置[お]いといて 。', 'Just leave it there.', '置いておいて → 置いといて.']],
    ask: [['飲んでしまった, in spoken Japanese:', ['飲んじゃった', '飲んちゃった', '飲みちゃった'], 'で + しまった → じゃった.'], ['Guests are coming. “I’ll clean up beforehand”:', ['掃除しとく', '掃除しちゃった', '掃除してる'], 'とく = prepare it for later.']] },
  { id: 'tte', name: 'He said, she said', sub: 'The little word って', book: ['来[こ]られない と 言[い]って いました 。', 'She said that she can’t come.'], real: ['来[こ]れない って 。', 'She says she can’t come.'],
    why: ['って replaces the written と when you quote someone. At the end of a sentence it already means “they said” or “I heard”.', 'って also picks out a topic, like a spoken とは: 田中さんって誰？ “This Tanaka, who is that?”'],
    say: [['今日[きょう] 休[やす]み だ って 。', 'I heard it’s closed today.', 'After nouns you need だ: 休みだって.'], ['田中[たなか]さん って 誰[だれ] ？', 'Who is Tanaka?'], ['何[なん] て 言[い]った の ？', 'What did you say?', 'After 何 it is て or って.'], ['これ って 何[なに] ？', 'What is this?'], ['エモい って どういう 意味[いみ] ？', 'What does “emoi” mean?', 'The most useful question for slang. エモい: moving, nostalgic.'], ['楽[たの]しかった って 言[い]ってた よ 。', 'She said it was fun.'], ['来[く]る って 言[い]った じゃん 。', 'But you said you’d come!'], ['もう すぐ 着[つ]く って 。', 'They say they’ll be here soon.']],
    ask: [['“I hear he’s busy.” 忙しい＿。', ['って', 'と', 'を'], 'い adjectives need no だ before って.'], ['How do you ask for the meaning of a new word X?', ['Xってどういう意味？', 'Xを誰？', 'Xはいくら？'], 'Learn this one by heart, you will need it every day.']] },
  { id: 'endings', name: 'Tiny endings', sub: 'ね, よ, よね, じゃん, の', book: ['今日[きょう] は 寒[さむ]い です 。', 'It is cold today.'], real: ['今日[きょう] 寒[さむ]い ね 。', 'Cold today, isn’t it?'],
    why: ['ね looks for agreement: we both feel it. よ gives new information: you may not know this. よね checks: that’s right, isn’t it?', 'じゃん is “see!” or “isn’t it!”. んだ explains or shows that you’ve just learned something: 行くんだ “oh, so you’re going”.'],
    say: [['今日[きょう] 寒[さむ]い ね 。', 'Cold today, isn’t it?'], ['危[あぶ]ない よ ！', 'Watch out!'], ['いい じゃん ！', 'That’s great!'], ['どうした の ？', 'What’s wrong?'], ['これ で いい かな 。', 'I wonder if this is okay.'], ['明日[あした] だ よね ？', 'It’s tomorrow, right?'], ['へえ 、 日本[にほん] 行[い]く んだ 。', 'Oh, so you’re going to Japan.'], ['これ 、 かわいく ない ？', 'Isn’t this cute?']],
    ask: [['Your friend doesn’t know that the shop is closed. 店閉まってる＿。', ['よ', 'ね', 'かな'], 'New information takes よ.'], ['You both look at the beautiful sky. きれいだ＿。', ['ね', 'よ', 'の'], 'A shared feeling takes ね.']] },
  { id: 'train', name: 'Getting around', sub: 'Stations, trains and directions', book: ['駅[えき] は どこ に あります か ？', 'Where is the station located?'], real: ['すみません 、 駅[えき] どこ です か ？', 'Excuse me, where’s the station?'],
    why: ['Start with すみません, drop は and にあります, and keep です. That is short, polite and exactly what people say.', '〜ばいいですか asks for advice: どう行けばいいですか “how should I go?”'],
    say: [['すみません 、 駅[えき] どこ です か ？', 'Excuse me, where’s the station?'], ['渋谷[しぶや] まで どう 行[い]けば いい です か ？', 'How do I get to Shibuya?'], ['この 電車[でんしゃ] 、 新宿[しんじゅく] 行[い]きます か ？', 'Does this train go to Shinjuku?'], ['すみません 、 降[お]ります ！', 'Excuse me, I’m getting off!', 'Say this in a packed train and people will make way.'], ['歩[ある]いて どれ くらい です か ？', 'How long does it take on foot?'], ['まっすぐ 行[い]って 右[みぎ] です 。', 'Go straight, then it’s on the right.'], ['終電[しゅうでん] 何時[なんじ] です か ？', 'What time is the last train?', 'In big cities it usually leaves around midnight.'], ['道[みち] 迷[まよ]っちゃった 。', 'I got lost.']],
    ask: [['The train is full and your stop is here.', ['降ります！', '乗ります！', '座ります！'], '降りる get off, 乗る get on.'], ['“Turn left” 左に＿ください。', ['曲がって', '行く', '見て'], '曲がる → 曲がって + ください.']] },
  { id: 'feel', name: 'How you feel', sub: 'めっちゃ, 超 and しんどい', book: ['とても 楽[たの]しみ です 。', 'I am looking forward to it very much.'], real: ['めっちゃ 楽[たの]しみ ！', 'I can’t wait!'],
    why: ['とても is correct but rare between friends. They say めっちゃ, すごい or 超. めっちゃ came from Osaka and is now used all over Japan.', 'しんどい means tired in body and mind. It is stronger and more personal than 疲れた.'],
    say: [['最近[さいきん] どう ？', 'How have things been lately?'], ['めっちゃ 楽[たの]しみ ！', 'I can’t wait!'], ['今日[きょう] めっちゃ 疲[つか]れた 。', 'I’m so tired today.'], ['ちょっと しんどい 。', 'I’m not doing so well.'], ['大丈夫[だいじょうぶ] ？', 'Are you okay?'], ['気[き] に しないで 。', 'Don’t worry about it.'], ['超[ちょう] 嬉[うれ]しい 。', 'I’m so happy.'], ['会[あ]いたかった 。', 'I missed you.', 'Literally “I wanted to see you”. Japanese has no direct word for missing a person.']],
    ask: [['A friend apologises for something small. You say:', ['気にしないで。', '気をつけて。', '気になる。'], '気をつけて means “take care”, 気になる “I’m curious about it”.'], ['楽しい → “It was fun”', ['楽しかった', '楽しいだった', '楽しでした'], 'い adjectives change themselves: い → かった.']] },
  { id: 'polite', name: 'Polite, not stiff', sub: 'For strangers and work', book: ['もう 一度[いちど] 言[い]って ください 。', 'Please say it once more.'], real: ['すみません 、 もう 一回[いっかい] お願[ねが]い します 。', 'Sorry, once more please?'],
    why: ['てください is an instruction and can sound pushy. お願いします or てもらえますか is softer: “could you do that for me?”', 'です and ます are enough in most situations. You should understand the very formal keigo of shop staff, but you don’t have to speak it.'],
    say: [['お疲[つか]れ様[さま] です 。', 'Hello. / Thanks for your work.', 'The everyday greeting between colleagues.'], ['今[いま] 大丈夫[だいじょうぶ] です か ？', 'Is now a good time?'], ['ちょっと 聞[き]いて も いい です か ？', 'May I ask you something?'], ['すみません 、 もう 一回[いっかい] お願[ねが]い します 。', 'Sorry, once more please?'], ['ゆっくり 話[はな]して もらえます か ？', 'Could you speak slowly?'], ['日本語[にほんご] 、 まだ 勉強[べんきょう] 中[ちゅう] です 。', 'I’m still learning Japanese.'], ['助[たす]かります ！', 'That’s a big help!'], ['お先[さき] に 失礼[しつれい] します 。', 'I’m heading home now.', 'Said at work when you leave before the others.']],
    ask: [['The softest way to ask someone to wait:', ['ちょっと待ってもらえますか？', '待て。', '待ってください。'], '待て is an order, てもらえますか is a request.'], ['You leave work first. What do you say?', ['お先に失礼します。', 'いただきます。', 'ただいま。'], 'ただいま is “I’m home”.']] },
  { id: 'keigo', name: 'Talking to the boss', sub: 'Respectful and humble words', heads: ['Too casual for a boss', 'Right for a boss'], book: ['明日[あした] 来[く]る ？', 'Coming tomorrow?'], real: ['明日[あした] いらっしゃいます か ？', 'Will you be coming tomorrow?'],
    why: ['Respectful words lift the other person up: いらっしゃる (be, come, go), 召[め]し上[あ]がる (eat), おっしゃる (say).', 'Humble words keep yourself low: 伺[うかが]う (visit, ask), いたす (do), いただく (receive). Never use a respectful word for yourself.'],
    say: [['いつも お世話[せわ] に なって おります 。', 'Thank you for your continued support.', 'Almost every business call and email begins like this.'], ['承知[しょうち] しました 。', 'Understood.', 'Safer than 了解です towards your boss or a customer.'], ['明日[あした] いらっしゃいます か ？', 'Will you be there tomorrow?'], ['ご確認[かくにん] お願[ねが]い します 。', 'Please take a look at it.'], ['何時[なんじ] に 伺[うかが]えば いい です か ？', 'What time should I come by?', '伺う is humble, because you are the one who visits.'], ['お名前[なまえ] を お願[ねが]い できます か ？', 'May I have your name, please?'], ['申[もう]し訳[わけ] ありません 。', 'I’m terribly sorry.', 'Stronger than すみません, for real mistakes.'], ['資料[しりょう] を 送[おく]って いただけます か ？', 'Could you send me the documents?', 'いただけますか is one step more polite than もらえますか.']],
    ask: [['Your boss is eating. Which word do you use for her?', ['召[め]し上[あ]がる', 'いただく', '食[く]う'], 'いただく is humble and only for yourself. 食う is rough.'], ['You say to a customer: “I will come to you.”', ['伺[うかが]います', 'いらっしゃいます', '行[い]くよ'], 'いらっしゃる lifts people up, so never use it for yourself.']] },
  { id: 'chat', name: 'Texting', sub: '了解, 笑, w and 草', book: ['わかりました 。', 'I understand.'], real: ['了解[りょうかい] ！', 'Got it!'],
    why: ['笑, w and 草 all mean “lol”. w comes from 笑う (to laugh), and wwww looks like grass, which is 草.', 'A full stop after a short message can look cold or angry to young people. They leave it out or use ！ or a sticker instead.'],
    say: [['了解[りょうかい] ！', 'Got it!', 'To your boss write 承知しました.'], ['今[いま] どこ ？', 'Where are you?'], ['着[つ]いた よ ！', 'I’m here!'], ['ちょっと 遅[おく]れる 、 ごめん ！', 'I’ll be a bit late, sorry!'], ['あと で 電話[でんわ] する 。', 'I’ll call you later.'], ['写真[しゃしん] 送[おく]って ！', 'Send me the photos!'], ['寝落[ねお]ち してた 。', 'I fell asleep.', 'Falling asleep in the middle of a chat or a game.'], ['また 明日[あした] ね ！', 'See you tomorrow!']],
    ask: [['A friend answers 草. They find it:', ['funny', 'boring', 'healthy'], '草 (grass) is internet slang for “lol”.'], ['“I’m almost there”, in a chat:', ['もうすぐ着く！', 'もう着きませんでした。', 'まだ寝てる。'], 'もうすぐ = soon.']] },
  { id: 'call', name: 'On the phone', sub: 'Calling friends and making an appointment', book: ['予約[よやく] を したい の です が 。', 'I would like to make a reservation.'], real: ['予約[よやく] したい んです けど 。', 'I’d like to make a reservation.'],
    why: ['けど at the end leaves the sentence open: “I’d like to …, so …”. It sounds softer, and the other person takes over.', 'もしもし is the hello for private calls. Staff often answer with はい and the name of the shop, and you can start with すみません.'],
    say: [['もしもし 、 今[いま] 大丈夫[だいじょうぶ] ？', 'Hello, is now a good time?', 'For friends. To others: 今、大丈夫ですか？'], ['予約[よやく] したい んです けど 。', 'I’d like to make a reservation.', 'Works for the hairdresser, the doctor and a restaurant.'], ['来週[らいしゅう] の 火曜日[かようび] 、 空[あ]いてます か ？', 'Do you have anything free next Tuesday?'], ['三時[さんじ] で お願[ねが]い します 。', 'Three o’clock, please.', 'で picks one of the options.'], ['名前[なまえ] は ミラー です 。', 'My name is Miller.'], ['すみません 、 もう 少[すこ]し ゆっくり お願[ねが]い します 。', 'Sorry, a little slower, please.'], ['ちょっと 電波[でんぱ] が 悪[わる]い みたい です 。', 'The connection seems to be bad.'], ['あと で かけ直[なお]します 。', 'I’ll call you back later.', 'To a friend: あとでかけ直すね。']],
    ask: [['How do you end a polite phone call?', ['失礼[しつれい]します', 'じゃあね', 'いただきます'], 'じゃあね is for friends. いただきます is what you say before eating.'], ['They offer 2 or 3 o’clock. You take 3:', ['三時[さんじ] で お願[ねが]い します', '三時[さんじ] が お願[ねが]い します', '三時[さんじ] を 大丈夫[だいじょうぶ]'], 'で marks your choice, just like カードでお願いします.']] }
];
const TALKS = [
  { id: 'wait', name: 'Meeting a friend', scene: 'You meet in front of the station. Your friend is ten minutes late.', lines: [[0, 'ごめん 、 待[ま]った ？', 'Sorry, did you wait long?'], [1, 'ううん 、 今[いま] 来[き]た とこ 。', 'No, I just got here.'], [0, 'よかった 。 お腹[なか] すいた ね 。', 'Good. I’m hungry, you too?'], [1, 'うん 、 何[なに] 食[た]べる ？', 'Yeah, what shall we eat?'], [0, 'ラーメン とか どう ？', 'How about ramen?'], [1, 'いい ね 、 行[い]こう ！', 'Sounds good, let’s go!']] },
  { id: 'shop', name: 'Bento at the konbini', scene: 'You put a bento on the counter.', lines: [[0, 'お弁当[べんとう] 温[あたた]めます か ？', 'Shall I heat up your bento?'], [1, 'はい 、 お願[ねが]い します 。', 'Yes, please.'], [0, '袋[ふくろ] は ご利用[りよう] です か ？', 'Would you like a bag?'], [1, '大丈夫[だいじょうぶ] です 。', 'No, thanks.'], [0, '六百円[ろっぴゃくえん] に なります 。', 'That’s 600 yen.'], [1, 'カード で お願[ねが]い します 。', 'By card, please.'], [0, 'ありがとう ございました 。', 'Thank you very much.'], [1, 'どうも 。', 'Thanks.']] },
  { id: 'bar', name: 'Two beers, please', scene: 'You walk into an izakaya with a friend.', lines: [[0, '何名様[なんめいさま] です か ？', 'How many people?'], [1, '二人[ふたり] です 。', 'Two.'], [0, 'お飲[の]み物[もの] 、 お決[き]まり です か ？', 'Have you decided on your drinks?'], [1, 'とりあえず 生[なま] 二[ふた]つ で 。', 'Two draft beers to start with.'], [0, 'かしこまりました 。', 'Certainly.'], [1, 'あと 、 おすすめ 何[なん] です か ？', 'And what do you recommend?'], [0, '唐揚[からあ]げ が 人気[にんき] です 。', 'The fried chicken is popular.'], [1, 'じゃあ 、 それ ください 。', 'Then I’ll take that.']] },
  { id: 'plan', name: 'Free on Saturday?', scene: 'A friend calls you in the evening.', lines: [[0, '土曜[どよう] 空[あ]いてる ？', 'Are you free on Saturday?'], [1, '空[あ]いてる よ 。 どうした の ？', 'I am. What’s up?'], [0, '映画[えいが] 見[み]に 行[い]かない ？', 'Want to go and see a movie?'], [1, 'いい ね ！ 何時[なんじ] に する ？', 'Nice! What time?'], [0, '三時[さんじ] くらい かな 。', 'Around three, I guess.'], [1, '了解[りょうかい] 、 駅[えき] で 会[あ]おう 。', 'Got it, let’s meet at the station.']] },
  { id: 'lost', name: 'Asking the way', scene: 'You are lost and stop a woman on the street.', lines: [[1, 'すみません 、 駅[えき] どこ です か ？', 'Excuse me, where’s the station?'], [0, 'あそこ の 信号[しんごう] を 右[みぎ] です 。', 'Turn right at that traffic light.'], [1, '歩[ある]いて どれ くらい です か ？', 'How long is it on foot?'], [0, '五分[ごふん] くらい です ね 。', 'About five minutes.'], [1, 'ありがとう ございます 、 助[たす]かりました ！', 'Thank you, that was a big help!'], [0, 'いえいえ 、 お気[き] を つけて 。', 'Not at all, take care.']] },
  { id: 'new', name: 'Someone new', scene: 'At a party someone starts talking to you.', lines: [[0, 'はじめまして 、 ゆき です 。', 'Nice to meet you, I’m Yuki.'], [1, 'はじめまして 、 よろしく お願[ねが]い します 。', 'Nice to meet you too.'], [0, '日本語[にほんご] 上手[じょうず] です ね ！', 'Your Japanese is good!'], [1, 'いや 、 まだまだ です 。', 'Oh no, I still have a long way to go.'], [0, 'どこ から 来[き]た んです か ？', 'Where are you from?'], [1, 'ドイツ です 。', 'From Germany.'], [0, '日本[にほん] は 長[なが]い んです か ？', 'Have you been in Japan for long?'], [1, 'いえ 、 まだ 一週間[いっしゅうかん] です 。', 'No, only for a week.']] },
  { id: 'tired', name: 'A hard week', scene: 'Your friend sees that you are tired.', lines: [[0, '最近[さいきん] どう ？', 'How have things been?'], [1, 'ちょっと しんどい かな 。', 'A bit rough, I guess.'], [0, 'えっ 、 どうした の ？', 'Oh, what’s wrong?'], [1, '仕事[しごと] が 忙[いそが]しくて さ 。', 'Work has been busy, you know.'], [0, '無理[むり] しないで ね 。', 'Don’t overdo it.'], [1, 'うん 、 ありがとう 。 今度[こんど] 飲[の]み に 行[い]こう よ 。', 'Yeah, thanks. Let’s go for a drink sometime.']] },
  { id: 'rain', name: 'Where’s your umbrella?', scene: 'You arrive at a café, soaking wet.', lines: [[0, 'あれ 、 傘[かさ] は ？', 'Huh, where’s your umbrella?'], [1, '電車[でんしゃ] に 忘[わす]れちゃった 。', 'I left it on the train.'], [0, 'マジ で ？ まだ 雨[あめ] 降[ふ]ってる よ 。', 'Seriously? It’s still raining.'], [1, 'やばい 、 どう しよう 。', 'Oh no, what do I do?'], [0, 'コンビニ で 買[か]えば いい じゃん 。', 'Just buy one at the konbini.'], [1, 'たしか に 。 行[い]って くる ！', 'True. Be right back!']] }
];
/* Shortenings you hear every day: [book, real, example, meaning] */
const SHORT = [['ている', 'てる', '見てる', 'am watching'], ['ていく', 'てく', '持ってく', 'take along'], ['ておく', 'とく', '買っとく', 'buy in advance'], ['てしまう', 'ちゃう', '寝ちゃう', 'end up sleeping'], ['でしまう', 'じゃう', '飲んじゃう', 'drink it all up'], ['ては', 'ちゃ', '見ちゃだめ', 'don’t look'], ['では', 'じゃ', '雨じゃない', 'it’s not rain'], ['なければ', 'なきゃ', '行かなきゃ', 'have to go'], ['と言った', 'って', '行くって', 'says they’ll go'], ['のだ', 'んだ', '好きなんだ', 'I like it, you see'], ['ところ', 'とこ', '今来たとこ', 'just got here'], ['すごく', 'すごい', 'すごいうまい', 'really tasty'], ['わからない', 'わかんない', 'わかんない', 'no idea'], ['というか', 'てか', 'てか今何時？', 'by the way, what time is it?']];
/* One meaning, three levels: [English, to a friend, to a stranger, to a boss or customer] */
const LEVELS = [['Thank you', 'ありがとう ！', 'ありがとう ございます 。', '誠[まこと] に ありがとう ございます 。'], ['Sorry', 'ごめん ！', 'すみません 。', '申[もう]し訳[わけ] ありません 。'], ['Got it', '了解[りょうかい] ！', 'わかりました 。', '承知[しょうち] しました 。'], ['Please wait', 'ちょっと 待[ま]って 。', 'ちょっと 待[ま]って ください 。', '少々[しょうしょう] お待[ま]ち ください 。'], ['Will you eat?', '食[た]べる ？', '食[た]べます か ？', '召[め]し上[あ]がります か ？'], ['Are you coming?', '来[く]る ？', '来[き]ます か ？', 'いらっしゃいます か ？'], ['Who is it?', '誰[だれ] ？', 'どなた です か ？', 'どちら様[さま] でしょう か ？'], ['Could you help me?', '手伝[てつだ]って ！', '手伝[てつだ]って もらえます か ？', '手伝[てつだ]って いただけます か ？'], ['Look at this', 'これ 見[み]て 。', 'これ を 見[み]て ください 。', 'こちら を ご覧[らん] ください 。'], ['What did you say?', '何[なん] て 言[い]った ？', '何[なん] と 言[い]いました か ？', '何[なん] と おっしゃいました か ？'], ['Do you know it?', '知[し]ってる ？', '知[し]って います か ？', 'ご存[ぞん]じ です か ？'], ['Is this okay?', 'これ で いい ？', 'これ で いい です か ？', 'こちら で よろしい でしょう か ？'], ['I’ll do it', '私[わたし] が やる よ 。', '私[わたし] が やります 。', '私[わたくし] が いたします 。']];
const PEOPLE = [['your best friend', 'your little sister', 'a classmate you know well'], ['someone at the station', 'your new neighbour', 'the staff in a shop'], ['a customer', 'the head of your company', 'an important guest']];
/* Particles: [particle, job, example, English, can it be dropped?] */
const PARTS = [['は', 'the topic', '今日は休み', 'Today I’m off.', 'often dropped'], ['が', 'who or what exactly', '誰が来る？', 'Who’s coming?', 'sometimes dropped'], ['を', 'the object', '水を飲む', 'drink water', 'usually dropped'], ['に', 'time, goal, place where something is', '三時に駅に着く', 'arrive at the station at three', 'keep it with times'], ['で', 'where you do something, by what means', 'バスで行く', 'go by bus', 'keep it'], ['と', 'together with, and', '友達と行く', 'go with a friend', 'keep it'], ['も', 'also', '私も！', 'Me too!', 'keep it'], ['の', 'belongs to', '私のスマホ', 'my phone', 'keep it'], ['から', 'from, because', '寒いから帰る', 'It’s cold, so I’m going home.', 'keep it'], ['まで', 'until, as far as', '駅まで歩く', 'walk to the station', 'keep it'], ['とか', 'for example, something like', '寿司とかどう？', 'How about sushi or something?', 'keep it'], ['けど', 'but, softener', '行きたいけど…', 'I’d like to go, but…', 'keep it']];
/* Verbs for the verb machine: [dictionary form, type, English]. 5 = u verb, 1 = ru verb, 0 = irregular */
const VERBS = [['行[い]く', 5, 'go'], ['食[た]べる', 1, 'eat'], ['飲[の]む', 5, 'drink'], ['する', 0, 'do'], ['来[く]る', 0, 'come'], ['見[み]る', 1, 'see, watch'], ['話[はな]す', 5, 'speak'], ['買[か]う', 5, 'buy'], ['待[ま]つ', 5, 'wait'], ['帰[かえ]る', 5, 'go home'], ['寝[ね]る', 1, 'sleep'], ['書[か]く', 5, 'write'], ['遊[あそ]ぶ', 5, 'hang out'], ['泳[およ]ぐ', 5, 'swim'], ['死[し]ぬ', 5, 'die'], ['起[お]きる', 1, 'get up']];
const ROWS = { hiragana: ['あいうえお', 'かきくけこ', 'さしすせそ', 'たちつてと', 'なにぬねの', 'はひふへほ', 'まみむめも', 'やゆよ', 'らりるれろ', 'わをん', 'がぎぐげご', 'ざじずぜぞ', 'だぢづでど', 'ばびぶべぼ', 'ぱぴぷぺぽ'] };
ROWS.katakana = ROWS.hiragana.map(r => [...r].map(c => String.fromCharCode(c.charCodeAt(0) + 96)).join(''));
/* Kanji: [kanji, meaning, an everyday word with it, English] */
const KANJI = `人|person|人[ひと]|person
日|sun, day|今日[きょう]|today
本|book, origin|日本[にほん]|Japan
今|now|今[いま]|now
何|what|何[なに]|what
私|I|私[わたし]|I
行|go|行[い]く|go
来|come|来[く]る|come
食|eat|食[た]べる|eat
飲|drink|飲[の]む|drink
見|see|見[み]る|see, watch
言|say|言[い]う|say
話|speak|話[はな]す|speak
聞|hear, ask|聞[き]く|listen, ask
買|buy|買[か]う|buy
駅|station|駅[えき]|station
電|electricity|電話[でんわ]|phone call
車|car|電車[でんしゃ]|train
時|time|時間[じかん]|time
分|minute, understand|五分[ごふん]|five minutes
円|yen, circle|百円[ひゃくえん]|100 yen
水|water|水[みず]|water
茶|tea|お茶[ちゃ]|tea
肉|meat|肉[にく]|meat
魚|fish|魚[さかな]|fish
大|big|大[おお]きい|big
小|small|小[ちい]さい|small
高|high, expensive|高[たか]い|expensive, high
安|cheap|安[やす]い|cheap
新|new|新[あたら]しい|new
上|above|上[うえ]|above
下|below|下[した]|below
中|inside|中[なか]|inside
外|outside|外[そと]|outside
左|left|左[ひだり]|left
右|right|右[みぎ]|right
前|before, front|前[まえ]|in front, before
後|after, behind|後[あと]で|later
男|man|男[おとこ]の人[ひと]|man
女|woman|女[おんな]の人[ひと]|woman
子|child|子供[こども]|child
友|friend|友達[ともだち]|friend
家|house, home|家[いえ]|house, home
店|shop|店[みせ]|shop
名|name|名前[なまえ]|name
年|year|来年[らいねん]|next year
月|moon, month|月曜[げつよう]|Monday
火|fire|火曜[かよう]|Tuesday
木|tree|木曜[もくよう]|Thursday
金|gold, money|お金[かね]|money
土|earth|土曜[どよう]|Saturday
一|one|一[ひと]つ|one thing
二|two|二人[ふたり]|two people
三|three|三時[さんじ]|three o’clock
四|four|四時[よじ]|four o’clock
五|five|五[いつ]つ|five things
六|six|六月[ろくがつ]|June
七|seven|七時[しちじ]|seven o’clock
八|eight|八[やっ]つ|eight things
九|nine|九時[くじ]|nine o’clock
十|ten|十分[じゅっぷん]|ten minutes
百|hundred|三百円[さんびゃくえん]|300 yen
千|thousand|千円[せんえん]|1000 yen
万|ten thousand|一万円[いちまんえん]|10,000 yen
雨|rain|雨[あめ]|rain
天|sky, heaven|天気[てんき]|weather
気|spirit, mood|元気[げんき]|well, lively
好|like|好[す]き|like
出|go out|出[で]る|go out
入|enter|入[はい]る|go in
休|rest|休[やす]み|day off, break
仕|serve|仕事[しごと]|work
事|thing, matter|大事[だいじ]|important
会|meet|会[あ]う|meet
思|think|思[おも]う|think
知|know|知[し]る|get to know
待|wait|待[ま]つ|wait
早|early|早[はや]い|early
明|bright|明日[あした]|tomorrow
夜|night|夜[よる]|night
朝|morning|朝[あさ]|morning
手|hand|上手[じょうず]|good at
目|eye|目[め]|eye
口|mouth|口[くち]|mouth
心|heart|心[こころ]|heart
花|flower|花火[はなび]|fireworks
桜|cherry blossom|桜[さくら]|cherry blossom
善|good|善[よ]い|good, virtuous
狐|fox|狐[きつね]|fox`.split('\n').map(l => l.split('|'));
