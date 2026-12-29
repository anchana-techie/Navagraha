/* Readings for the Palan and Match pages. Every text is [English, Tamil]. The rules are in reading.js. */

/* Chandran counted from your rasi, 1 to 12: what the day feels like, what to do, what to avoid */
const DAYS = [
  [['Your feelings are close to the surface today, and people notice you. A nice day for good food, comfort and company.', 'இன்று உணர்வுகள் மேலோங்கி இருக்கும்; எல்லோர் கவனமும் உங்கள் மேல். நல்ல உணவு, ஓய்வு, நல்ல துணைக்கு ஏற்ற நாள்.'], ['Do one thing just for yourself.', 'உங்களுக்காக ஒரு விஷயம் செய்யுங்கள்.'], ['Deciding something big on a mood.', 'மனநிலையை வைத்துப் பெரிய முடிவு எடுப்பது.']],
  [['Money and words both slip out easily today. Home talk can turn into a small argument.', 'இன்று பணமும் வார்த்தையும் எளிதில் நழுவும். வீட்டுப் பேச்சு சிறு வாக்குவாதமாக மாறலாம்.'], ['Check the bill, and speak softly at home.', 'கணக்கைச் சரிபாருங்கள்; வீட்டில் மென்மையாகப் பேசுங்கள்.'], ['Lending money or promising it.', 'கடன் கொடுப்பது, பணம் தருவதாக வாக்களிப்பது.']],
  [['Courage is with you. Short trips, calls and bold requests go well.', 'தைரியம் கூடும் நாள். சிறு பயணம், தொலைபேசிப் பேச்சு, துணிந்து கேட்பது எல்லாம் நன்றாக அமையும்.'], ['Start what you have been putting off.', 'தள்ளிப்போட்டதை இன்று தொடங்குங்கள்.'], ['Doing everything alone. Help is near.', 'எல்லாவற்றையும் தனியாகச் செய்வது. உதவி அருகிலேயே உள்ளது.']],
  [['The mind wants quiet, and small things at home may bother you.', 'மனம் அமைதியைத் தேடும்; வீட்டில் சிறு விஷயங்கள் தொந்தரவு தரலாம்.'], ['Finish early and spend time with your mother or family.', 'சீக்கிரம் முடித்து, அம்மாவுடனோ குடும்பத்துடனோ நேரம் செலவிடுங்கள்.'], ['Property or vehicle decisions today.', 'வீடு, வாகனம் பற்றிய முடிவுகளை இன்று எடுப்பது.']],
  [['Many ideas, and a little too much thinking. Good for art and children, less so for risk.', 'யோசனைகள் நிறைய; கொஞ்சம் அதிகமாகவே யோசிப்பீர்கள். கலைக்கும் குழந்தைகளுக்கும் நல்லது; துணிகரத்துக்கு அல்ல.'], ['Write the idea down and look at it again tomorrow.', 'யோசனையை எழுதி வைத்து நாளை மீண்டும் பாருங்கள்.'], ['Betting, quick trading and overthinking a message.', 'பந்தயம், அவசர வர்த்தகம், ஒரு செய்தியைப் பற்றி அதிகம் யோசிப்பது.']],
  [['You are stronger than the problem today. Pending work and difficult people become easier.', 'இன்று பிரச்சினையைவிட நீங்கள் வலிமையானவர். நிலுவை வேலையும் கடினமான மனிதர்களும் எளிதாவார்கள்.'], ['Clear dues, complaints and leftover work.', 'பாக்கி, புகார், மிச்ச வேலைகளை முடியுங்கள்.'], ['Rubbing in your win.', 'வென்றதைச் சொல்லிக் காட்டுவது.']],
  [['A day for two. Partners, clients and friends are easy to talk to.', 'இருவருக்கான நாள். துணை, வாடிக்கையாளர், நண்பர்களுடன் பேச்சு இனிமையாக அமையும்.'], ['Meet or call the person you have been missing.', 'நீங்கள் தேடும் நபரைச் சந்தியுங்கள் அல்லது அழையுங்கள்.'], ['Keeping score in a relationship.', 'உறவில் கணக்குப் பார்ப்பது.']],
  [['Chandrashtamam. The mind tires fast, and small delays feel bigger than they are. It passes in about two days.', 'சந்திராஷ்டமம். மனம் சீக்கிரம் சோர்வடையும்; சிறு தாமதமும் பெரிதாகத் தோன்றும். சுமார் இரண்டு நாட்களில் கடந்துவிடும்.'], ['Keep to routine, drive slowly and rest early.', 'வழக்கமான வேலை மட்டும்; மெதுவாக ஓட்டுங்கள்; சீக்கிரம் ஓய்வெடுங்கள்.'], ['New beginnings, big signatures and heated talks.', 'புதிய தொடக்கம், முக்கியக் கையெழுத்து, சூடான வாக்குவாதம்.']],
  [['A slightly tired but thoughtful day. Good for prayer, elders and learning.', 'கொஞ்சம் சோர்வான, ஆனால் சிந்தனை நிறைந்த நாள். வழிபாடு, பெரியவர்கள், கற்றலுக்கு ஏற்றது.'], ['Visit a temple or speak to someone older.', 'கோவிலுக்குச் செல்லுங்கள் அல்லது பெரியவர் ஒருவரிடம் பேசுங்கள்.'], ['Forcing a result today.', 'இன்றே முடிவு வேண்டும் என்று வற்புறுத்துவது.']],
  [['Work moves. What you finish today is noticed by the right people.', 'வேலை நகரும் நாள். இன்று முடிப்பதைச் சரியானவர்கள் கவனிப்பார்கள்.'], ['Put your most important task first.', 'முக்கியமான வேலையை முதலில் செய்யுங்கள்.'], ['Bringing office stress home.', 'அலுவலக அழுத்தத்தை வீட்டுக்குக் கொண்டுவருவது.']],
  [['One of the best days of the month. Friends, money and good news come more easily.', 'மாதத்தின் சிறந்த நாட்களில் ஒன்று. நண்பர்கள், பணம், நல்ல செய்தி எளிதாக வரும்.'], ['Ask for what you want.', 'வேண்டியதைக் கேளுங்கள்.'], ['Wasting it on scrolling.', 'கைபேசியில் நேரத்தை வீணாக்குவது.']],
  [['Expenses and a restless night are possible. Your energy is asking for a break.', 'செலவும் தூக்கக் குறைவும் வரலாம். உடல் ஓய்வு கேட்கிறது.'], ['Sleep early, and keep tomorrow light.', 'சீக்கிரம் தூங்குங்கள்; நாளைய வேலையைக் குறைத்து வையுங்கள்.'], ['Shopping to feel better.', 'மனம் சரியாக வாங்கிக் குவிப்பது.']]
];

/* The four quicker planets, counted from your rasi, 1 to 12 */
const AREA_OF = { Su: ['Work and respect', 'வேலை, மரியாதை'], Ma: ['Energy and temper', 'ஆற்றல், கோபம்'], Me: ['Talk, study and money', 'பேச்சு, படிப்பு, பணம்'], Ve: ['Love and comfort', 'அன்பு, சுகம்'] };
const MONTHS = {
  Su: [
    ['You may feel tired and a little short-tempered. Keep your sleep regular and don’t take on extra work.', 'சோர்வும் சிறு எரிச்சலும் இருக்கலாம். தூக்கத்தைச் சீராக வையுங்கள்; கூடுதல் வேலை ஏற்காதீர்கள்.'],
    ['Money goes out faster than planned. Read every bill and speak gently at home.', 'பணம் திட்டமிட்டதைவிட வேகமாகச் செலவாகும். கணக்கைப் பாருங்கள்; வீட்டில் மென்மையாகப் பேசுங்கள்.'],
    ['Confidence returns. A good time to ask, apply or begin.', 'தன்னம்பிக்கை திரும்பும். கேட்க, விண்ணப்பிக்க, தொடங்க நல்ல நேரம்.'],
    ['Home and comfort need attention. Leave work worries at the door.', 'வீட்டுக்கும் ஓய்வுக்கும் கவனம் தேவை. வேலைக் கவலையை வாசலிலேயே விடுங்கள்.'],
    ['The mind jumps from one thing to another. Finish one task at a time and be patient with children.', 'மனம் ஒன்றிலிருந்து ஒன்றுக்குத் தாவும். ஒவ்வொன்றாக முடியுங்கள்; குழந்தைகளிடம் பொறுமை காட்டுங்கள்.'],
    ['Problems get solved and rivals step back. Clear what has been waiting.', 'பிரச்சினைகள் தீரும்; போட்டியாளர்கள் விலகுவார்கள். நிலுவையில் உள்ளதை முடியுங்கள்.'],
    ['Travel and partnerships feel tiring. Keep promises small and clear.', 'பயணமும் கூட்டு வேலையும் சோர்வு தரும். சிறிய, தெளிவான வாக்குறுதி மட்டும் கொடுங்கள்.'],
    ['A slow patch at work. Avoid arguments with seniors and stay within the rules.', 'வேலையில் மந்தமான காலம். மேலதிகாரிகளுடன் வாதம் வேண்டாம்; விதிப்படி நடங்கள்.'],
    ['Recognition may come late. Keep going without proving a point, and listen to elders.', 'பாராட்டு தாமதமாகலாம். நிரூபிக்க முயலாமல் தொடருங்கள்; பெரியவர் சொல் கேளுங்கள்.'],
    ['Your work is seen. A good time for interviews, approvals and talking to seniors.', 'உங்கள் உழைப்பு தெரியும். நேர்காணல், அனுமதி, மேலதிகாரிகளிடம் பேச நல்ல நேரம்.'],
    ['Gains, respect and help from people in position. Ask for what you have earned.', 'லாபம், மரியாதை, பெரிய இடத்து உதவி. உழைத்ததற்கு உரியதைக் கேளுங்கள்.'],
    ['Expenses and running around. Plan travel early and rest when you can.', 'செலவும் அலைச்சலும் இருக்கும். பயணத்தை முன்பே திட்டமிடுங்கள்; முடிந்தபோது ஓய்வெடுங்கள்.']
  ],
  Ma: [
    ['Energy is high, and so is temper. Drive slowly and wait a moment before you reply.', 'ஆற்றலும் அதிகம், கோபமும் அதிகம். மெதுவாக ஓட்டுங்கள்; பதில் சொல்லும் முன் ஒரு நிமிடம் நில்லுங்கள்.'],
    ['Sharp words can cost money and peace. Don’t lend, and don’t argue about money.', 'கூர்மையான வார்த்தை பணத்தையும் அமைதியையும் கெடுக்கும். கடன் கொடுக்காதீர்கள்; பண வாக்குவாதம் வேண்டாம்.'],
    ['Courage and quick results. Good for land, brothers and sisters, and hard tasks.', 'தைரியமும் விரைவான பலனும். நிலம், உடன்பிறந்தோர், கடினமான வேலைகளுக்கு நல்லது.'],
    ['Small quarrels at home are possible. Fix repairs early and don’t rush property papers.', 'வீட்டில் சிறு சண்டை வரலாம். பழுதை உடனே சரிசெய்யுங்கள்; சொத்துப் பத்திரத்தில் அவசரம் வேண்டாம்.'],
    ['A restless mind. Stay away from risky money and be calm with children.', 'மனம் அலைபாயும். ஆபத்தான முதலீடு வேண்டாம்; குழந்தைகளிடம் அமைதியாக இருங்கள்.'],
    ['You win what you fight for. Good for clearing loans, competition and exercise.', 'போராடியதை வெல்வீர்கள். கடன் அடைக்க, போட்டிக்கு, உடற்பயிற்சிக்கு நல்லது.'],
    ['Friction with your partner or a colleague. Discuss one topic at a time.', 'துணையுடனோ சக ஊழியருடனோ உரசல் வரலாம். ஒரு நேரத்தில் ஒரு விஷயம் மட்டும் பேசுங்கள்.'],
    ['Go carefully with vehicles, tools and fire. This is no time for shortcuts.', 'வாகனம், கருவி, நெருப்பில் கவனம். குறுக்கு வழிக்கு ஏற்ற நேரமல்ல.'],
    ['Effort brings slow results. Avoid quarrels with your father or elders.', 'உழைப்புக்குப் பலன் மெதுவாக வரும். தந்தை, பெரியவர்களுடன் சண்டை தவிர்க்கவும்.'],
    ['Work pressure is high. Finish the task without fighting over the credit.', 'வேலை அழுத்தம் அதிகம். பெயருக்காகச் சண்டையிடாமல் வேலையை முடியுங்கள்.'],
    ['Gains through effort. Property, brothers and sisters, and bold plans go well.', 'உழைப்பால் லாபம். சொத்து, உடன்பிறந்தோர், துணிச்சலான திட்டங்கள் நன்றாக அமையும்.'],
    ['Money and energy leak away. Avoid impulse buying and late nights.', 'பணமும் ஆற்றலும் வீணாகும். திடீர்ச் செலவும் இரவு விழிப்பும் வேண்டாம்.']
  ],
  Me: [
    ['Words get misunderstood. Write it down and read it once more before sending.', 'வார்த்தைகள் தவறாகப் புரியப்படலாம். எழுதி, மீண்டும் படித்துப் பிறகு அனுப்புங்கள்.'],
    ['Good talk brings good money. Fine for study, sales and accounts.', 'நல்ல பேச்சு நல்ல வருமானம் தரும். படிப்பு, விற்பனை, கணக்குக்கு ஏற்றது.'],
    ['Friendships need care. Don’t share secrets or sign in a hurry.', 'நட்பில் கவனம் தேவை. ரகசியம் பகிர வேண்டாம்; அவசரக் கையெழுத்து வேண்டாம்.'],
    ['Peace at home and good news from family. A good time to learn.', 'வீட்டில் அமைதி, குடும்பத்தில் நல்ல செய்தி. கற்க நல்ல நேரம்.'],
    ['Small disagreements with children or loved ones. Listen more than you explain.', 'குழந்தைகள், அன்பானவர்களுடன் சிறு கருத்து வேறுபாடு. விளக்குவதைவிட அதிகம் கேளுங்கள்.'],
    ['You do well in exams, interviews and paperwork.', 'தேர்வு, நேர்காணல், ஆவண வேலைகளில் சிறப்பாகச் செய்வீர்கள்.'],
    ['Arguments start over small things. Check every agreement twice.', 'சிறு விஷயத்துக்கு வாக்குவாதம் வரும். ஒப்பந்தங்களை இருமுறை சரிபாருங்கள்.'],
    ['Clever solutions and unexpected gains. Good for research and fixing things.', 'புத்திசாலித்தனமான தீர்வு, எதிர்பாராத லாபம். ஆராய்ச்சிக்கும் சரிசெய்வதற்கும் நல்லது.'],
    ['Plans meet small delays. Keep copies and leave early.', 'திட்டங்களில் சிறு தாமதம். நகல் வைத்துக்கொள்ளுங்கள்; முன்னதாகக் கிளம்புங்கள்.'],
    ['Work and business move. Good for meetings and new ideas.', 'வேலையும் தொழிலும் நகரும். சந்திப்புக்கும் புதிய யோசனைக்கும் நல்லது.'],
    ['Profit, friends and good news. A good time to close a deal.', 'லாபம், நண்பர்கள், நல்ல செய்தி. பேச்சை முடிக்க நல்ல நேரம்.'],
    ['Worry and forgetfulness. Make lists, and don’t lend money.', 'கவலையும் மறதியும் இருக்கும். பட்டியல் எழுதுங்கள்; கடன் கொடுக்காதீர்கள்.']
  ],
  Ve: [
    ['Charm and comfort are with you. Good for love, clothes and looking after yourself.', 'கவர்ச்சியும் சுகமும் கூடும். அன்பு, ஆடை, உங்களைக் கவனித்துக்கொள்ள நல்ல நேரம்.'],
    ['Sweet talk and steady money. Family time is happy.', 'இனிய பேச்சு, சீரான வருமானம். குடும்ப நேரம் மகிழ்ச்சியாக இருக்கும்.'],
    ['Support from friends, brothers and sisters. Good for a short trip.', 'நண்பர்கள், உடன்பிறந்தோர் ஆதரவு. சிறு பயணத்துக்கு நல்லது.'],
    ['Comfort at home. Good for a vehicle, the house and having guests.', 'வீட்டில் சுகம். வாகனம், வீடு, விருந்தினருக்கு நல்ல நேரம்.'],
    ['Romance, children and creative work shine.', 'காதல், குழந்தைகள், கலை வேலை எல்லாம் ஒளிரும்.'],
    ['Love needs effort. Don’t let a small hurt grow, and avoid overspending.', 'அன்புக்கு முயற்சி தேவை. சிறு மனக்கசப்பை வளரவிடாதீர்கள்; அதிகச் செலவு வேண்டாம்.'],
    ['Partners expect a lot from each other. Say what you need, kindly.', 'துணைகளுக்கிடையே எதிர்பார்ப்பு அதிகம். வேண்டியதை அன்பாகச் சொல்லுங்கள்.'],
    ['Quiet comforts and gains through family. Enjoy them without showing off.', 'குடும்பம் வழியாக லாபமும் சுகமும். ஆடம்பரமின்றி அனுபவியுங்கள்.'],
    ['Good luck, temple visits and good company.', 'நல்ல அதிர்ஷ்டம், கோவில் தரிசனம், நல்ல துணை.'],
    ['Mixed feelings at work. Keep office and love separate.', 'வேலையிடத்தில் கலவையான உணர்வு. அலுவலகத்தையும் காதலையும் கலக்காதீர்கள்.'],
    ['Gifts, gains and happy friendships.', 'பரிசு, லாபம், மகிழ்ச்சியான நட்பு.'],
    ['Comfort and travel, with some spending on pleasure. Enjoy it within a budget.', 'சுகமும் பயணமும்; இன்பச் செலவும் உண்டு. அளவோடு அனுபவியுங்கள்.']
  ]
};
const RATE = { day: { good: ['Good day', 'நல்ல நாள்'], mixed: ['Mixed day', 'கலவையான நாள்'], care: ['Go gently', 'நிதானம் தேவை'] }, month: { good: ['Good month', 'நல்ல மாதம்'], mixed: ['Mixed month', 'கலவையான மாதம்'], care: ['Go gently', 'நிதானம் தேவை'] } };
const SANI = {
  e1: [['Ezharai Sani, first part', 'ஏழரைச் சனி, முதல் பகுதி'], ['Expenses and tiredness can rise. Save a little and sleep well.', 'செலவும் சோர்வும் கூடலாம். கொஞ்சம் சேமியுங்கள்; நன்றாகத் தூங்குங்கள்.']],
  e2: [['Ezharai Sani, middle part (Janma Sani)', 'ஏழரைச் சனி, நடுப்பகுதி (ஜென்ம சனி)'], ['Responsibilities feel heavy. Go slowly, and steady effort will hold.', 'பொறுப்புகள் பாரமாகத் தோன்றும். நிதானமாகச் செல்லுங்கள்; சீரான உழைப்பு காக்கும்.']],
  e3: [['Ezharai Sani, last part', 'ஏழரைச் சனி, கடைசிப் பகுதி'], ['The pressure is easing. Be careful with money and words.', 'அழுத்தம் குறைந்து வருகிறது. பணத்திலும் பேச்சிலும் கவனம்.']],
  a4: [['Ardhashtama Sani', 'அர்த்தாஷ்டம சனி'], ['Home and your mother need extra care. Avoid rushing property matters.', 'வீட்டுக்கும் தாய்க்கும் கூடுதல் கவனம். சொத்து விஷயத்தில் அவசரம் வேண்டாம்.']],
  k7: [['Kandaka Sani', 'கண்டகச் சனி'], ['Partnerships are tested. Be patient and keep your word.', 'கூட்டு உறவுகள் சோதிக்கப்படும். பொறுமையாக இருங்கள்; சொன்னதைச் செய்யுங்கள்.']],
  a8: [['Ashtama Sani', 'அஷ்டம சனி'], ['A time for patience. Avoid big risks and get advice before large decisions.', 'பொறுமைக்கான காலம். பெரிய ஆபத்து வேண்டாம்; பெரிய முடிவுக்கு முன் ஆலோசனை கேளுங்கள்.']]
};

/* For each rasi: what they are like in love, how to treat them, what hurts them, what they should watch in themselves */
const HEART = [
  [['direct, quick and protective', 'நேரடியானவர், வேகமானவர், காப்பவர்'], ['Say things straight and let them lead sometimes.', 'நேராகச் சொல்லுங்கள்; சில நேரம் அவர்கள் முன்னின்று நடத்தட்டும்.'], ['Don’t order them around or go silent for days.', 'கட்டளையிடாதீர்கள்; நாள்கணக்கில் பேசாமல் இருக்காதீர்கள்.'], ['Cool down before you answer. You forget a fight fast, but the other person may not.', 'பதில் சொல்லும் முன் அமைதியாகுங்கள். நீங்கள் சண்டையை உடனே மறப்பீர்கள்; அவர் மறக்காமல் இருக்கலாம்.']],
  [['loyal, calm and fond of comfort', 'விசுவாசமானவர், அமைதியானவர், சுகம் விரும்புபவர்'], ['Give good food, touch and steady plans.', 'நல்ல உணவு, அரவணைப்பு, சீரான திட்டம் கொடுங்கள்.'], ['Don’t rush them or change plans at the last minute.', 'அவசரப்படுத்தாதீர்கள்; கடைசி நேரத்தில் திட்டத்தை மாற்றாதீர்கள்.'], ['Bend a little. Holding on to a point can cost you a good evening.', 'கொஞ்சம் விட்டுக்கொடுங்கள். பிடிவாதம் ஒரு நல்ல மாலையைக் கெடுக்கும்.']],
  [['talkative, curious and playful', 'பேச்சாற்றல், ஆர்வம், விளையாட்டுத்தனம்'], ['Talk, joke and try new things together.', 'பேசுங்கள், சிரியுங்கள், புதியதைச் சேர்ந்து முயலுங்கள்.'], ['Don’t cut the talk short or make every day the same.', 'பேச்சைத் துண்டிக்காதீர்கள்; எல்லா நாளையும் ஒரே மாதிரி ஆக்காதீர்கள்.'], ['Finish what you promise, and put the phone down when they speak.', 'சொன்னதை முடியுங்கள்; அவர் பேசும்போது கைபேசியைக் கீழே வையுங்கள்.']],
  [['caring, sensitive and family-first', 'அக்கறை, மென்மையான மனம், குடும்பமே முதலில்'], ['Ask how they feel and be warm to their family.', 'மனநிலையை விசாரியுங்கள்; அவர்கள் குடும்பத்திடம் அன்பாக இருங்கள்.'], ['Don’t joke about their feelings or bring up old mistakes.', 'உணர்வைக் கேலி செய்யாதீர்கள்; பழைய தவறைக் கிளறாதீர்கள்.'], ['Say what hurt you. The other person can’t read a closed face.', 'எது வலித்தது என்று சொல்லுங்கள். மூடிய முகத்தை யாராலும் படிக்க முடியாது.']],
  [['warm, proud and generous', 'பாசமானவர், பெருமிதம் உள்ளவர், தாராள மனம்'], ['Praise them, and do it in front of others too.', 'பாராட்டுங்கள்; மற்றவர் முன்னாலும் பாராட்டுங்கள்.'], ['Don’t correct them in public or ignore their effort.', 'பலர் முன் திருத்தாதீர்கள்; முயற்சியைக் கவனிக்காமல் விடாதீர்கள்.'], ['Say sorry first sometimes. It does not make you smaller.', 'சில நேரம் முதலில் மன்னிப்புக் கேளுங்கள். அது உங்களைச் சிறியவராக்காது.']],
  [['careful, helpful and exact', 'கவனமானவர், உதவுபவர், துல்லியமானவர்'], ['Keep your word and notice the small things they do.', 'சொன்னதைச் செய்யுங்கள்; அவர் செய்யும் சிறு விஷயங்களைக் கவனியுங்கள்.'], ['Don’t leave a mess or laugh at their worries.', 'ஒழுங்கின்மை வேண்டாம்; அவர் கவலையைக் கேலி செய்யாதீர்கள்.'], ['Correct less and thank more. Love is not a checklist.', 'குறை சொல்வதைக் குறைத்து நன்றி சொல்வதைக் கூட்டுங்கள். அன்பு பட்டியல் அல்ல.']],
  [['charming, fair and peace-loving', 'கவர்ச்சி, நியாயம், அமைதி விரும்பி'], ['Decide things together and keep romance alive.', 'சேர்ந்து முடிவெடுங்கள்; காதலை உயிர்ப்புடன் வையுங்கள்.'], ['Don’t shout or force a quick yes or no.', 'கத்தாதீர்கள்; உடனே ஆம், இல்லை கேட்டு வற்புறுத்தாதீர்கள்.'], ['Say your real opinion. Keeping peace by hiding it only delays the fight.', 'உண்மையான கருத்தைச் சொல்லுங்கள். மறைத்தால் சண்டை தள்ளிப்போகும், தீராது.']],
  [['deep, loyal and private', 'ஆழமானவர், விசுவாசமானவர், மனதை எளிதில் திறக்காதவர்'], ['Be honest and keep their secrets safe.', 'உண்மையாக இருங்கள்; அவர் ரகசியத்தைக் காப்பாற்றுங்கள்.'], ['Don’t hide things or test their trust.', 'எதையும் மறைக்காதீர்கள்; நம்பிக்கையைச் சோதிக்காதீர்கள்.'], ['Ask before you suspect, and let old hurts go.', 'சந்தேகிக்கும் முன் கேளுங்கள்; பழைய காயத்தை விடுங்கள்.']],
  [['cheerful, honest and free', 'மகிழ்ச்சி, நேர்மை, சுதந்திரம்'], ['Travel, laugh and give them room.', 'பயணம் செய்யுங்கள், சிரியுங்கள், அவர்களுக்கு இடம் கொடுங்கள்.'], ['Don’t check on them all the time.', 'எப்போதும் கண்காணிக்காதீர்கள்.'], ['Soften the truth a little, and arrive on time.', 'உண்மையைக் கொஞ்சம் மென்மையாகச் சொல்லுங்கள்; நேரத்துக்கு வாருங்கள்.']],
  [['responsible, patient and quiet about love', 'பொறுப்பு, பொறுமை, அன்பை அதிகம் வெளிக்காட்டாதவர்'], ['Respect their work and plan the future with them.', 'அவர் வேலையை மதியுங்கள்; எதிர்காலத்தைச் சேர்ந்து திட்டமிடுங்கள்.'], ['Don’t call them cold. They show love by doing.', 'உணர்ச்சியற்றவர் என்று சொல்லாதீர்கள். அவர் அன்பைச் செயலில் காட்டுபவர்.'], ['Say the loving words aloud, and leave work at work.', 'அன்பை வாய்விட்டுச் சொல்லுங்கள்; வேலையை வேலையிடத்திலேயே விடுங்கள்.']],
  [['independent, original and a good friend', 'சுதந்திரமானவர், தனித்துவமானவர், நல்ல நண்பர்'], ['Be their friend first and welcome their odd ideas.', 'முதலில் நண்பராக இருங்கள்; அவர் வித்தியாசமான யோசனையை வரவேற்கவும்.'], ['Don’t corner them with drama or compare them with others.', 'உணர்ச்சி நாடகத்தால் நெருக்காதீர்கள்; மற்றவருடன் ஒப்பிடாதீர்கள்.'], ['Share feelings, not only opinions.', 'கருத்தை மட்டுமல்ல, உணர்வையும் பகிருங்கள்.']],
  [['gentle, dreamy and giving', 'மென்மை, கனவுலகம், கொடுக்கும் மனம்'], ['Be kind in tone. Music, prayer and quiet time work well.', 'கனிவாகப் பேசுங்கள். இசை, வழிபாடு, அமைதியான நேரம் பிடிக்கும்.'], ['Don’t be harsh or use their kindness.', 'கடுமையாகப் பேசாதீர்கள்; அவர் நல்ல மனதைப் பயன்படுத்திக்கொள்ளாதீர்கள்.'], ['Say no when you mean no, and face the problem early.', 'வேண்டாம் என்றால் வேண்டாம் என்று சொல்லுங்கள்; பிரச்சினையை ஆரம்பத்திலேயே பேசுங்கள்.']]
];
/* Fire, earth, air, water: where the two may fight, and how to make up */
const CLASH = {
  '00': [['Both want the last word, and both heat up fast.', 'இருவருக்கும் கடைசி வார்த்தை வேண்டும்; இருவரும் சட்டென்று சூடாவார்கள்.'], ['Take a short break, then come back. Whoever is calmer speaks first.', 'சிறிது இடைவெளி எடுத்துத் திரும்பி வாருங்கள். அமைதியாக இருப்பவர் முதலில் பேசட்டும்.']],
  '01': [['One wants it now, the other wants it done properly. Speed and money are the usual fights.', 'ஒருவருக்கு இப்போதே வேண்டும்; இன்னொருவருக்குச் சரியாக வேண்டும். வேகமும் பணமும் வழக்கமான சண்டைகள்.'], ['Agree on a date and a budget, then stop pushing.', 'ஒரு தேதியும் செலவு வரம்பும் பேசி முடிவு செய்யுங்கள்; பிறகு வற்புறுத்தாதீர்கள்.']],
  '02': [['Lots of spark and big words. Promises made in excitement may be forgotten.', 'உற்சாகமும் பெரிய வார்த்தைகளும் நிறைய. உற்சாகத்தில் சொன்ன வாக்கு மறந்துபோகலாம்.'], ['Laugh first, then write down what you both agreed.', 'முதலில் சிரியுங்கள்; பிறகு ஒப்புக்கொண்டதை எழுதி வையுங்கள்.']],
  '03': [['A blunt sentence from one can hurt the other for days.', 'ஒருவரின் நேரடி வார்த்தை இன்னொருவரை நாள்கணக்கில் வருத்தும்.'], ['The blunt one softens the tone. The hurt one says so the same day.', 'நேராகப் பேசுபவர் குரலை மென்மையாக்கட்டும்; வருந்தியவர் அன்றே சொல்லிவிடட்டும்.']],
  '11': [['Two stubborn people, and small habits become big topics.', 'இருவரும் பிடிவாதக்காரர்கள்; சிறு பழக்கம் பெரிய விஷயமாகும்.'], ['Take turns: this time your way, next time mine.', 'முறை வைத்துக்கொள்ளுங்கள்: இந்த முறை உன் விருப்பம், அடுத்த முறை என் விருப்பம்.']],
  '12': [['One talks and changes plans, the other wants a plan that stays.', 'ஒருவர் பேசிப்பேசித் திட்டத்தை மாற்றுவார்; இன்னொருவருக்கு நிலையான திட்டம் வேண்டும்.'], ['Fix two or three things that never change, and keep the rest free.', 'மாறாத இரண்டு மூன்று விஷயங்களை முடிவு செய்யுங்கள்; மற்றவை சுதந்திரமாக இருக்கட்டும்.']],
  '13': [['An easy pair. The risk is staying quiet and hoping the other will guess.', 'எளிதில் ஒத்துப்போகும் ஜோடி. பேசாமல் இருந்து, அவரே புரிந்துகொள்வார் என்று எதிர்பார்ப்பதே ஆபத்து.'], ['Ask once a week: is anything bothering you?', 'வாரம் ஒருமுறை கேளுங்கள்: ஏதாவது மனதில் இருக்கிறதா?']],
  '22': [['Plenty of talk, few decisions. Bills and chores get postponed.', 'பேச்சு அதிகம், முடிவு குறைவு. கட்டணமும் வீட்டு வேலையும் தள்ளிப்போகும்.'], ['Split the duties, with one clear owner for each.', 'பொறுப்புகளைப் பிரியுங்கள்; ஒவ்வொன்றுக்கும் ஒருவர் பொறுப்பு.']],
  '23': [['One explains with reasons, the other wants to be felt with.', 'ஒருவர் காரணம் சொல்வார்; இன்னொருவருக்கு வேண்டியது ஆறுதல்.'], ['Comfort first, solution later.', 'முதலில் ஆறுதல், பிறகு தீர்வு.']],
  '33': [['Moods spread from one to the other, and both may go silent.', 'ஒருவர் மனநிலை இன்னொருவருக்கும் தொற்றும்; இருவரும் மௌனமாகலாம்.'], ['Go out together for some air, and talk before sleeping.', 'சேர்ந்து வெளியே சென்று வாருங்கள்; தூங்கும் முன் பேசிவிடுங்கள்.']]
};
/* How far apart the two rasis are (0 same rasi to 6 opposite) */
const APART = [
  [['The same rasi', 'ஒரே ராசி'], ['You understand each other quickly, and you share the same weak spots.', 'ஒருவரை ஒருவர் எளிதில் புரிந்துகொள்வீர்கள்; பலவீனமும் ஒன்றாகவே இருக்கும்.']],
  [['2nd and 12th from each other', '2, 12 ராசிகள்'], ['Next-door rasis with different rhythms. Money and rest need open talk.', 'அடுத்தடுத்த ராசிகள்; வேகம் வேறு. பணமும் ஓய்வும் பற்றித் திறந்து பேசுங்கள்.']],
  [['3rd and 11th from each other', '3, 11 ராசிகள்'], ['A friendly distance. You help each other grow.', 'நட்பான தூரம். ஒருவர் வளர இன்னொருவர் உதவுவீர்கள்.']],
  [['4th and 10th from each other', '4, 10 ராசிகள்'], ['Home on one side, work on the other. Strong when you share the duties.', 'ஒரு பக்கம் வீடு, மறுபக்கம் வேலை. பொறுப்பைப் பகிர்ந்தால் வலிமையான ஜோடி.']],
  [['5th and 9th from each other', '5, 9 ராசிகள்'], ['The easiest distance. You enjoy the same things without trying.', 'மிக எளிதான தூரம். முயற்சி இல்லாமலே ஒரே விஷயங்களை ரசிப்பீர்கள்.']],
  [['6th and 8th from each other (shashtashtakam)', '6, 8 ராசிகள் (சஷ்டாஷ்டகம்)'], ['The distance tradition is most careful about. You see things differently, so it needs patience.', 'மரபு மிகவும் கவனிக்கும் தூரம். பார்வை வேறுபடும்; பொறுமை தேவை.']],
  [['7th from each other (samasapthamam)', 'நேரெதிர் ராசிகள் (சமசப்தமம்)'], ['Opposite rasis that attract. Each has what the other is missing.', 'ஈர்க்கும் எதிரெதிர் ராசிகள். ஒருவரிடம் இல்லாதது இன்னொருவரிடம் இருக்கும்.']]
];
const HEARTS = [null, ['Needs a lot of patience', 'நிறையப் பொறுமை தேவை'], ['Needs patience', 'பொறுமை தேவை'], ['Workable with effort', 'முயற்சி செய்தால் அமையும்'], ['A good match', 'நல்ல பொருத்தம்'], ['A very good match', 'மிக நல்ல பொருத்தம்']];
const TEN = {
  dinam: [['Dinam', 'தினம்'], ['Health and daily peace', 'ஆரோக்கியம், தினசரி அமைதி']],
  ganam: [['Ganam', 'கணம்'], ['Temperament', 'குணம்']],
  mahendram: [['Mahendram', 'மகேந்திரம்'], ['Children and family growth', 'குழந்தைகள், குடும்ப வளர்ச்சி']],
  deergham: [['Sthree deergham', 'ஸ்த்ரீ தீர்க்கம்'], ['Lasting prosperity', 'நீடித்த வளம்']],
  yoni: [['Yoni', 'யோனி'], ['Closeness', 'நெருக்கம்']],
  rasi: [['Rasi', 'ராசி'], ['Family harmony', 'குடும்ப ஒற்றுமை']],
  adhipathi: [['Rasi adhipathi', 'ராசி அதிபதி'], ['Friendship of the rasi lords', 'ராசி அதிபதிகளின் நட்பு']],
  vasyam: [['Vasyam', 'வசியம்'], ['Attraction', 'ஈர்ப்பு']],
  rajju: [['Rajju', 'ரஜ்ஜு'], ['The bond itself; checked first', 'உறவின் பிணைப்பு; முதலில் பார்ப்பது']],
  vedhai: [['Vedhai', 'வேதை'], ['Freedom from obstacles', 'தடையின்மை']]
};
const FIT = { Y: ['Matches', 'பொருந்தும்'], M: ['Partly', 'மத்திமம்'], N: ['Doesn’t match', 'பொருந்தாது'] };
/* What a running dasha brings to a couple */
const DASHA_NOTE = {
  Su: ['Pride and duty come forward. Give each other respect.', 'பெருமையும் கடமையும் முன்னே வரும். மரியாதை கொடுங்கள்.'],
  Mo: ['Feelings run deep and change often. Kind words matter most.', 'உணர்வுகள் ஆழமாகவும் மாறிக்கொண்டும் இருக்கும். கனிவான சொல்லே முக்கியம்.'],
  Ma: ['Energy and quick anger. Use it on a shared project, not on each other.', 'ஆற்றலும் விரைவான கோபமும். அதை ஒரு பொதுவான வேலையில் செலவிடுங்கள்.'],
  Me: ['A talking and learning time. Sort things out by discussing them.', 'பேசவும் கற்கவும் ஏற்ற காலம். எதையும் பேசித் தீர்க்கலாம்.'],
  Ju: ['A supportive time for family, children and big steps.', 'குடும்பம், குழந்தைகள், பெரிய முடிவுகளுக்கு ஆதரவான காலம்.'],
  Ve: ['A time for love and comfort. Watch the spending.', 'அன்புக்கும் சுகத்துக்கும் ஏற்ற காலம். செலவில் கவனம்.'],
  Sa: ['Work and responsibility leave less time for two. Plan time together.', 'வேலையும் பொறுப்பும் அதிகம்; இருவருக்கான நேரம் குறையும். நேரம் ஒதுக்குங்கள்.'],
  Ra: ['Big wishes and sudden changes. Tell each other before deciding.', 'பெரிய ஆசைகளும் திடீர் மாற்றங்களும். முடிவெடுக்கும் முன் சொல்லுங்கள்.'],
  Ke: ['A wish to be alone at times. It is not a lack of love.', 'சில நேரம் தனிமையை நாடும் மனம். அது அன்புக் குறைவு அல்ல.']
};
const TOGETHER = {
  good: ['A good day for you both. Plan an outing or talk about something important.', 'இருவருக்கும் நல்ல நாள். வெளியே செல்லுங்கள் அல்லது முக்கியமானதைப் பேசுங்கள்.'],
  mixed: ['An ordinary day for you both. Keep plans easy and check in with each other.', 'இருவருக்கும் சாதாரண நாள். எளிய திட்டம் போதும்; ஒருவரை ஒருவர் விசாரியுங்கள்.'],
  care: ['Go gently today, both of you. Leave serious talks for later.', 'இருவரும் இன்று நிதானமாக இருங்கள். முக்கியப் பேச்சைப் பிறகு வைத்துக்கொள்ளுங்கள்.']
};
