/* Joanna · JET 2 Unit 1 · course data
   Material: the teacher's assessment sheet (assessment on 22.12.2026), word list page 76 (green book).
   Reading passages are original, written with the unit's words and sentence patterns. */
window.JO = {
  examDate: '2026-12-22',

  // ---------------------------------------------------------------- digraphs
  SOUNDS: [
    { d: 'sh', he: 'שׁ', color: '#7C3AED', words: [['English', 'אנגלית', '🔤'], ['fish', 'דג', '🐟'], ['she', 'היא', '👧'], ['shop', 'חנות', '🏪']] },
    { d: 'th', he: 'ת׳ (לשון בין השיניים)', color: '#0EA5E9', words: [['thanks', 'תודה', '💝'], ['three', 'שלוש', '3️⃣'], ['mother', 'אמא', '👩'], ['bath', 'אמבטיה', '🛁']] },
    { d: 'ph', he: 'פ (כמו f)', color: '#F59E0B', words: [['phone', 'טלפון', '📞'], ['elephant', 'פיל', '🐘'], ['photo', 'תמונה', '📷'], ['dolphin', 'דולפין', '🐬']] },
    { d: 'ch', he: "צ׳", color: '#EF4444', words: [['teacher', 'מורה', '👩‍🏫'], ['lunch', 'ארוחת צהריים', '🥪'], ['chair', 'כיסא', '🪑'], ['cheese', 'גבינה', '🧀']] },
    { d: 'all', he: 'אוֹל', color: '#10B981', words: [['ball', 'כדור', '⚽'], ['tall', 'גבוה', '🦒'], ['small', 'קטן', '🐭'], ['wall', 'קיר', '🧱']] },
    { d: 'ee', he: 'אִי ארוך', color: '#22C55E', words: [['see', 'לראות', '👀'], ['tree', 'עץ', '🌳'], ['green', 'ירוק', '🟢'], ['week', 'שבוע', '🗓️']] },
    { d: 'ea', he: 'אִי ארוך', color: '#06B6D4', words: [['eat', 'לאכול', '🍽️'], ['tea', 'תה', '🍵'], ['read', 'לקרוא', '📖'], ['sea', 'ים', '🌊']] },
    { d: 'oo', he: 'אוּ', color: '#EC4899', words: [['food', 'אוכל', '🍎'], ['school', 'בית ספר', '🏫'], ['moon', 'ירח', '🌙'], ['book', 'ספר', '📖']] },
    { d: 'ay', he: 'אֵיי', color: '#F97316', words: [['day', 'יום', '☀️'], ['play', 'לשחק', '🎲'], ['gray', 'אפור', '🩶'], ['say', 'להגיד', '💬']] }
  ],
  // listening task, like the assessment: hear the word, pick the missing letters
  SOUND_TASKS: [
    { w: 'English', b: 'Engli__', a: 'sh', e: '🔤' }, { w: 'thanks', b: '__anks', a: 'th', e: '💝' },
    { w: 'elephant', b: 'ele__ant', a: 'ph', e: '🐘' }, { w: 'teacher', b: 'tea__er', a: 'ch', e: '👩‍🏫' },
    { w: 'ball', b: 'b___', a: 'all', e: '⚽' }, { w: 'see', b: 's__', a: 'ee', e: '👀' },
    { w: 'food', b: 'f__d', a: 'oo', e: '🍎' }, { w: 'day', b: 'd__', a: 'ay', e: '☀️' },
    { w: 'eat', b: '__t', a: 'ea', e: '🍽️' }, { w: 'fish', b: 'fi__', a: 'sh', e: '🐟' },
    { w: 'three', b: '__ree', a: 'th', e: '3️⃣' }, { w: 'phone', b: '__one', a: 'ph', e: '📞' },
    { w: 'lunch', b: 'lun__', a: 'ch', e: '🥪' }, { w: 'small', b: 'sm___', a: 'all', e: '🐭' },
    { w: 'tree', b: 'tr__', a: 'ee', e: '🌳' }, { w: 'school', b: 'sch__l', a: 'oo', e: '🏫' },
    { w: 'play', b: 'pl__', a: 'ay', e: '🎲' }, { w: 'read', b: 'r__d', a: 'ea', e: '📖' },
    { w: 'chair', b: '__air', a: 'ch', e: '🪑' }, { w: 'week', b: 'w__k', a: 'ee', e: '🗓️' },
    { w: 'shop', b: '__op', a: 'sh', e: '🏪' }, { w: 'mother', b: 'mo__er', a: 'th', e: '👩' },
    { w: 'photo', b: '__oto', a: 'ph', e: '📷' }, { w: 'moon', b: 'm__n', a: 'oo', e: '🌙' },
    { w: 'gray', b: 'gr__', a: 'ay', e: '🩶' }, { w: 'sea', b: 's__', a: 'ea', e: '🌊' },
    { w: 'tall', b: 't___', a: 'all', e: '🦒' }, { w: 'green', b: 'gr__n', a: 'ee', e: '🟢' }
  ],

  // ---------------------------------------------------------------- vocabulary (green book, page 76)
  WORDS: [
    ['address', 'כתובת', '📮'], ['art', 'אמנות', '🎨'], ['bird', 'ציפור', '🐦'], ['board', 'לוח', '📋'],
    ['book', 'ספר', '📖'], ['brother', 'אח', '👦'], ['chair', 'כיסא', '🪑'], ['class', 'כיתה', '👥'],
    ['computer', 'מחשב', '💻'], ['day', 'יום', '☀️'], ['English', 'אנגלית', '🔤'], ['eraser', 'מחק', '🧽'],
    ['family', 'משפחה', '👨‍👩‍👧'], ['favorite', 'אהוב, מועדף', '⭐'], ['fly', 'לעוף', '🕊️'], ['food', 'אוכל', '🍎'],
    ['friend', 'חבר, חברה', '🤝'], ['grade', 'כיתה (שכבה), ציון', '4️⃣'], ['happy', 'שמח', '😊'], ['homework', 'שיעורי בית', '📝'],
    ['house', 'בית', '🏡'], ['learn', 'ללמוד', '🧠'], ['lesson', 'שיעור', '📚'], ['lunch', 'ארוחת צהריים', '🥪'],
    ['math', 'חשבון', '➗'], ['me', 'אני, אותי', '🙋'], ['meet', 'לפגוש', '👋'], ['music', 'מוזיקה', '🎵'],
    ['need', 'צריך', '❗'], ['new', 'חדש', '✨'], ['nice', 'נחמד', '🌸'], ['notebook', 'מחברת', '📓'],
    ['paper', 'נייר', '📄'], ['pencil', 'עיפרון', '✏️'], ['phone number', 'מספר טלפון', '📞'], ['please', 'בבקשה', '🙏'],
    ['pupil', 'תלמיד, תלמידה', '🧒'], ['school', 'בית ספר', '🏫'], ['see', 'לראות', '👀'], ['sister', 'אחות', '👧'],
    ['sports', 'ספורט', '⚽'], ['talk', 'לדבר', '🗣️'], ['teacher', 'מורה', '👩‍🏫'], ['thanks', 'תודה', '💝'],
    ['town', 'עיר, עיירה', '🏘️'], ['want', 'רוצה', '💭'], ['week', 'שבוע', '🗓️'], ['write', 'לכתוב', '✍️']
  ],
  // more words that appear in the unit's texts (bonus)
  BONUS: [
    ['red', 'אדום', '🔴'], ['blue', 'כחול', '🔵'], ['green', 'ירוק', '🟢'], ['yellow', 'צהוב', '🟡'],
    ['white', 'לבן', '⚪'], ['gray', 'אפור', '🩶'], ['orange', 'כתום', '🟠'], ['brown', 'חום', '🟤'],
    ['big', 'גדול', '🐘'], ['small', 'קטן', '🐭'], ['live', 'לגור', '🏠'], ['have', 'יש לי', '🤲'],
    ['dog', 'כלב', '🐶'], ['old', 'בן, זקן (גיל)', '🎂'], ['girl', 'ילדה', '👧'], ['name', 'שם', '🏷️']
  ],

  // ---------------------------------------------------------------- sentence patterns (from the teacher's sheet)
  QA: [
    { q: "What's your name?", qh: 'מה שמך?', a: 'My name is Joanna.', ah: 'שמי ג׳ואנה.' },
    { q: 'Where do you live?', qh: 'איפה את גרה?', a: 'I live in Kfar Yona.', ah: 'אני גרה בכפר יונה.' },
    { q: 'How old are you?', qh: 'בת כמה את?', a: 'I am nine years old.', ah: 'אני בת תשע.' },
    { q: 'What grade are you in?', qh: 'באיזו כיתה את?', a: 'I am in grade four.', ah: 'אני בכיתה ד׳.' },
    { q: 'What school do you go to?', qh: 'לאיזה בית ספר את הולכת?', a: 'I go to Rimon School.', ah: 'אני הולכת לבית ספר רימון.' },
    { q: 'Do you have brothers and sisters?', qh: 'יש לך אחים ואחיות?', a: 'I have a big brother.', ah: 'יש לי אח גדול.' }
  ],
  SENTENCES: [
    ['My name is Joanna.', 'שמי ג׳ואנה.'],
    ['I live in Kfar Yona.', 'אני גרה בכפר יונה.'],
    ['Dana lives in a big town.', 'דנה גרה בעיר גדולה.'],
    ['I am nine years old.', 'אני בת תשע.'],
    ['Shira is eleven years old.', 'שירה בת אחת עשרה.'],
    ['I am in grade four.', 'אני בכיתה ד׳.'],
    ['Ben is in grade five.', 'בן בכיתה ה׳.'],
    ['I go to Rimon School.', 'אני הולכת לבית ספר רימון.'],
    ['I have a big brother.', 'יש לי אח גדול.'],
    ["I don't have sisters.", 'אין לי אחיות.'],
    ['I live in a small yellow house.', 'אני גרה בבית צהוב קטן.'],
    ['I have a bird. It can fly and talk.', 'יש לי ציפור. היא יכולה לעוף ולדבר.'],
    ['I like English lessons.', 'אני אוהבת שיעורי אנגלית.'],
    ['I want a sister.', 'אני רוצה אחות.'],
    ['The teacher lives in the red house.', 'המורה גרה בבית האדום.'],
    ['My favorite lesson is music.', 'השיעור האהוב עליי הוא מוזיקה.']
  ],
  BUILD: [
    'My name is Joanna.', 'I live in a big house.', 'I am in grade four.', 'I go to Rimon School.',
    'I have a small dog.', 'Shira is ten years old.', 'Ben lives in a white house.', 'I like math lessons.'
  ],

  // ---------------------------------------------------------------- complete the sentence (word bank)
  FILL: [
    ['I write in my ___.', 'notebook'], ['The ___ is in the class. She is nice.', 'teacher'], ['I sit on a ___.', 'chair'],
    ['I eat ___ at school.', 'lunch'], ['A bird can ___.', 'fly'], ['I write with a ___.', 'pencil'],
    ['I have a sister and a ___.', 'brother'], ['I do my ___ after school.', 'homework'], ['One, two, three! I like ___ lessons.', 'math'],
    ['Dana is my best ___.', 'friend'], ['My ___ is 12 Sun Street.', 'address'], ['Seven days are one ___.', 'week'],
    ['I am ___ today!', 'happy'], ['I like ___. I play ball.', 'sports'], ['The teacher writes on the ___.', 'board'],
    ['My ___ is 050-1234567.', 'phone number'], ['I go to ___ every day.', 'school'], ['I like to sing. I like ___.', 'music']
  ],
  // small dictionary for tap-to-translate in the reading texts
  DICT: {
    hi: 'שלום', my: 'שלי', name: 'שם', is: 'הוא, היא', i: 'אני', am: '(אני) ...', the: 'ה־', where: 'איפה', do: 'עושה (מילת שאלה)',
    you: 'אתה, את', lives: 'גר, גרה', in: 'ב־', a: 'אחד, אחת', wow: 'וואו', go: 'הולך, הולכת', to: 'אל, ל־', years: 'שנים',
    ten: 'עשר', nine: 'תשע', eleven: 'אחת עשרה', four: 'ארבע', two: 'שתיים', three: 'שלוש', and: 'ו־', cat: 'חתול',
    like: 'אוהב, אוהבת', lessons: 'שיעורים', it: 'זה, זו', can: 'יכול, יכולה', sing: 'לשיר', he: 'הוא', she: 'היא',
    sisters: 'אחיות', brothers: 'אחים', his: 'שלו', "don't": 'לא (אין)', town: 'עיר', school: 'בית ספר'
  },

  // ---------------------------------------------------------------- reading (original texts)
  READ_HOUSES: {
    title: 'Noa Meets New Friends',
    lines: [
      ['Noa', 'Hi! My name is Noa. I am the new girl in grade four. Where is the school?'],
      ['Dan', 'Hi, Noa. My name is Dan. The school is in Green Town.'],
      ['Noa', 'Where do you live, Dan?'],
      ['Dan', 'I live in the yellow house.'],
      ['Lia', 'I live in the big white house.'],
      ['Ben', 'I live in the small gray house.'],
      ['Noa', 'I live in the blue house.'],
      ['Dan', 'The teacher lives in the red house.'],
      ['Lia', 'Wow! A new friend!']
    ],
    who: ['Dan', 'Lia', 'Ben', 'Noa', 'the teacher'],
    houses: [
      { id: 'yellow', color: '#FACC15', size: 1, he: 'צהוב' }, { id: 'white', color: '#F8FAFC', size: 1.25, he: 'לבן גדול' },
      { id: 'gray', color: '#9CA3AF', size: 0.8, he: 'אפור קטן' }, { id: 'blue', color: '#3B82F6', size: 1, he: 'כחול' },
      { id: 'red', color: '#EF4444', size: 1, he: 'אדום' }
    ],
    answer: { Dan: 'yellow', Lia: 'white', Ben: 'gray', Noa: 'blue', 'the teacher': 'red' }
  },
  READ_KIDS: {
    title: 'Meet Omer and Maya',
    kids: [
      { name: 'Omer', emoji: '👦', lines: ['My name is Omer.', 'I live in Blue Town.', 'I am eleven years old.', 'I go to Blue School.', 'I have three sisters and a brother.', 'I have a cat.', 'I like math lessons.'] },
      { name: 'Maya', emoji: '👧', lines: ['My name is Maya.', 'I live in Red Town.', 'I am nine years old.', 'I go to Red School.', 'I have a brother. He is big.', 'I want a sister.', 'I have a bird. It can fly and sing.', 'I like music.'] }
    ],
    questions: [
      { q: 'Who is nine years old?', qh: 'מי בת או בן תשע?', o: ['Omer', 'Maya'], a: 1 },
      { q: 'Where does Omer live?', qh: 'איפה עומר גר?', o: ['In Red Town', 'In Blue Town', 'In Green Town'], a: 1 },
      { q: 'Who has a big family?', qh: 'למי יש משפחה גדולה?', o: ['Omer', 'Maya'], a: 0 },
      { q: 'What does Maya want?', qh: 'מה מאיה רוצה?', o: ['a brother', 'a sister', 'a dog'], a: 1 },
      { q: 'What can the bird do?', qh: 'מה הציפור יכולה לעשות?', o: ['fly and talk', 'fly and sing', 'eat and talk'], a: 1 },
      { q: 'Omer likes math lessons.', qh: 'עומר אוהב שיעורי חשבון.', o: ['True', 'False'], a: 0, tf: true },
      { q: 'Maya goes to Blue School.', qh: 'מאיה הולכת לבית ספר כחול.', o: ['True', 'False'], a: 1, tf: true },
      { q: 'Omer has a dog.', qh: 'לעומר יש כלב.', o: ['True', 'False'], a: 1, tf: true }
    ]
  },
  READ_PICS: [
    { s: 'I live in a big green house.', color: '#22C55E', size: 1.25, kid: '👧' },
    { s: 'I live in a small white house.', color: '#F8FAFC', size: 0.8, kid: '👦' },
    { s: 'I live in a big yellow house.', color: '#FACC15', size: 1.25, kid: '👧' },
    { s: 'I live in a small gray house.', color: '#9CA3AF', size: 0.8, kid: '👦' }
  ],
  // unseen text for the practice test
  TEST_TEXT: {
    title: 'My New Friend',
    lines: ['My name is Tal.', 'I am ten years old.', 'I am in grade four.', 'I live in a small green house in Sun Town.', 'I have two sisters. I don\'t have brothers.', 'I have a dog. His name is Max.', 'My favorite lesson is art.'],
    questions: [
      { q: 'How old is Tal?', o: ['nine', 'ten', 'eleven'], a: 1 },
      { q: 'Tal lives in a big house.', o: ['True', 'False'], a: 1, tf: true },
      { q: 'Tal has two sisters.', o: ['True', 'False'], a: 0, tf: true },
      { q: 'What is the dog\'s name?', o: ['Tal', 'Max', 'Sun'], a: 1 },
      { q: 'What is Tal\'s favorite lesson?', o: ['math', 'music', 'art'], a: 2 }
    ]
  },

  // ---------------------------------------------------------------- teacher's instructions (summary)
  GUIDE: {
    date: '22.12.2026',
    pages: 'עמודים 25 עד 78 בחוברת הירוקה, ועמודים 4 עד 9 בחוברת הצהובה',
    topics: [
      ['צלילים מיוחדים (Digraphs)', 'ay, oo, ee, ea, all, ch, ph, sh, th. המורה מקריאה מילה, וכותבים את הצירוף הנכון מתחת לתמונה. לדוגמה: English, Thanks, elephant, teacher, ball, see, food, day.'],
      ['אוצר מילים', 'לדעת לקרוא ולפרש את כל המילים מהמפרק בעמוד 76 בחוברת הירוקה. לא צריך לכתוב בעל פה. משימות: להתאים מילה לתמונה, להשלים משפטים בעזרת המילים.'],
      ['מבני משפט', 'לקרוא ולתרגם משפטים, ולחבר בין שאלה לתשובה: What\'s your name, Where do you live, How old are you, grade, school, brothers and sisters.'],
      ['הבנת הנקרא', 'להתאים משפט לתמונה, לקרוא טקסט ולסמן תשובה נכונה.']
    ],
    practice: 'לתרגול מומלץ לקרוא את קטעי הקריאה: בספר הירוק בעמודים 24, 31, 33, 34, 41, 43, 48, ובספר הצהוב בעמודים 4 ו־6.',
    links: [] // the teacher's Wordwall and Quizlet links can be added here: ['Jet 2 Unit 1 · Match up', 'https://...']
  }
};
