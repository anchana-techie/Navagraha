/* Words and traditional facts. Every text is [English, Tamil]. Edit here to follow your family's tradition. */
const RASI = [['Mesham', 'மேஷம்'], ['Rishabam', 'ரிஷபம்'], ['Mithunam', 'மிதுனம்'], ['Kadagam', 'கடகம்'], ['Simmam', 'சிம்மம்'], ['Kanni', 'கன்னி'], ['Thulam', 'துலாம்'], ['Viruchigam', 'விருச்சிகம்'], ['Dhanusu', 'தனுசு'], ['Magaram', 'மகரம்'], ['Kumbam', 'கும்பம்'], ['Meenam', 'மீனம்']];
const NAK = [['Aswini', 'அஸ்வினி'], ['Bharani', 'பரணி'], ['Karthigai', 'கார்த்திகை'], ['Rohini', 'ரோகிணி'], ['Mirugasirisham', 'மிருகசீரிடம்'], ['Thiruvathirai', 'திருவாதிரை'], ['Punarpoosam', 'புனர்பூசம்'], ['Poosam', 'பூசம்'], ['Ayilyam', 'ஆயில்யம்'], ['Magam', 'மகம்'], ['Pooram', 'பூரம்'], ['Uthiram', 'உத்திரம்'], ['Hastham', 'அஸ்தம்'], ['Chithirai', 'சித்திரை'], ['Swathi', 'சுவாதி'], ['Visakam', 'விசாகம்'], ['Anusham', 'அனுஷம்'], ['Kettai', 'கேட்டை'], ['Moolam', 'மூலம்'], ['Pooradam', 'பூராடம்'], ['Uthiradam', 'உத்திராடம்'], ['Thiruvonam', 'திருவோணம்'], ['Avittam', 'அவிட்டம்'], ['Sadhayam', 'சதயம்'], ['Poorattathi', 'பூரட்டாதி'], ['Uthirattathi', 'உத்திரட்டாதி'], ['Revathi', 'ரேவதி']];
const TITHI = [['Prathamai', 'பிரதமை'], ['Dvitiyai', 'துவிதியை'], ['Tritiyai', 'திருதியை'], ['Chaturthi', 'சதுர்த்தி'], ['Panchami', 'பஞ்சமி'], ['Sashti', 'சஷ்டி'], ['Saptami', 'சப்தமி'], ['Ashtami', 'அஷ்டமி'], ['Navami', 'நவமி'], ['Dasami', 'தசமி'], ['Ekadasi', 'ஏகாதசி'], ['Dvadasi', 'துவாதசி'], ['Trayodasi', 'திரயோதசி'], ['Chaturdasi', 'சதுர்த்தசி'], ['Pournami', 'பௌர்ணமி']];
const VARIES = ['Traditions differ', 'மரபுக்கு மரபு மாறும்'];

/* c: light, main, dark. rules, exalt, fall: rasi numbers from 0 (Mesham). */
const P = {
  Su: { n: ['Suriyan', 'சூரியன்'], e: 'Sun', c: ['#FFE27A', '#FF8A1F', '#C8480A'], ink: '#1d0d18', day: ['Sunday', 'ஞாயிறு'], colour: ['Red', 'சிவப்பு'], rules: [4], exalt: [0, 10], fall: 6,
    gem: ['Ruby (manikkam)', 'மாணிக்கம்'], grain: ['Wheat (godhumai)', 'கோதுமை'], dir: ['East', 'கிழக்கு'], stay: ['About 1 month', 'சுமார் 1 மாதம்'], looks: '7', temple: ['Suriyanar Koil', 'சூரியனார் கோவில்'],
    role: ['The king', 'அரசன்'], about: ['Soul, father, authority and health. The planet other planets fade beside: go too close and they become combust (asthangam).', 'ஆத்மா, தந்தை, அதிகாரம், ஆரோக்கியம். மற்ற கிரகங்கள் மிக அருகில் வந்தால் ஒளி இழந்து அஸ்தங்கம் அடையும்.'] },
  Mo: { n: ['Chandran', 'சந்திரன்'], e: 'Moon', c: ['#FFFFFF', '#D9DDE8', '#8D94AB'], ink: '#1d0d18', day: ['Monday', 'திங்கள்'], colour: ['White', 'வெள்ளை'], rules: [3], exalt: [1, 3], fall: 7,
    gem: ['Pearl (muthu)', 'முத்து'], grain: ['Paddy (nel)', 'நெல்'], dir: ['North-west', 'வடமேற்கு'], stay: ['About 2¼ days', 'சுமார் 2¼ நாட்கள்'], looks: '7', temple: ['Thingalur', 'திங்களூர்'],
    role: ['The queen', 'அரசி'], about: ['Mind, mother and feelings. Your rasi and nakshatra are simply where Chandran stood when you were born.', 'மனம், தாய், உணர்வுகள். நீங்கள் பிறந்தபோது சந்திரன் நின்ற இடமே உங்கள் ராசி, நட்சத்திரம்.'] },
  Ma: { n: ['Sevvai', 'செவ்வாய்'], e: 'Mars', c: ['#FF9A7A', '#D93A2B', '#7A1414'], ink: '#ffffff', day: ['Tuesday', 'செவ்வாய்'], colour: ['Red', 'சிவப்பு'], rules: [0, 7], exalt: [9, 28], fall: 3,
    gem: ['Red coral (pavazham)', 'பவளம்'], grain: ['Toor dal (thuvarai)', 'துவரை'], dir: ['South', 'தெற்கு'], stay: ['About 1½ months', 'சுமார் 1½ மாதம்'], looks: '4, 7, 8', temple: ['Vaitheeswaran Koil', 'வைத்தீஸ்வரன் கோவில்'],
    role: ['The commander', 'தளபதி'], about: ['Courage, brothers and sisters, land and energy. Sevvai dosham in marriage matching comes from this planet.', 'தைரியம், சகோதரர், நிலம், ஆற்றல். திருமணப் பொருத்தத்தில் பார்க்கும் செவ்வாய் தோஷம் இவரால் வருவது.'] },
  Me: { n: ['Budhan', 'புதன்'], e: 'Mercury', c: ['#A6F0B4', '#37A85B', '#12552C'], ink: '#0b2413', day: ['Wednesday', 'புதன்'], colour: ['Green', 'பச்சை'], rules: [2, 5], exalt: [5, 15], fall: 11,
    gem: ['Emerald (maragatham)', 'மரகதம்'], grain: ['Green gram (pachai payaru)', 'பச்சைப்பயறு'], dir: ['North', 'வடக்கு'], stay: ['About 1 month', 'சுமார் 1 மாதம்'], looks: '7', temple: ['Thiruvenkadu', 'திருவெண்காடு'],
    role: ['The prince', 'இளவரசன்'], about: ['Speech, learning, maths and trade. He never strays far from Suriyan, so look for them in the same or the next rasi.', 'பேச்சு, கல்வி, கணிதம், வியாபாரம். சூரியனை விட்டு அதிக தூரம் செல்லமாட்டார்; அதே ராசியிலோ அடுத்த ராசியிலோ இருப்பார்.'] },
  Ju: { n: ['Guru', 'குரு'], e: 'Jupiter', c: ['#FFF0A8', '#F0B429', '#99610C'], ink: '#1d0d18', day: ['Thursday', 'வியாழன்'], colour: ['Yellow', 'மஞ்சள்'], rules: [8, 11], exalt: [3, 5], fall: 9,
    gem: ['Yellow sapphire (pushparagam)', 'புஷ்பராகம்'], grain: ['Chickpea (kondai kadalai)', 'கொண்டைக்கடலை'], dir: ['North-east', 'வடகிழக்கு'], stay: ['About 1 year', 'சுமார் 1 வருடம்'], looks: '5, 7, 9', temple: ['Alangudi', 'ஆலங்குடி'],
    role: ['Teacher of the devas', 'தேவர்களின் குரு'], about: ['Wisdom, children, wealth and blessings. Guru peyarchi is his yearly move into a new rasi.', 'ஞானம், குழந்தைகள், செல்வம், ஆசி. ஆண்டுதோறும் இவர் ராசி மாறுவதே குரு பெயர்ச்சி.'] },
  Ve: { n: ['Sukran', 'சுக்கிரன்'], e: 'Venus', c: ['#FFF3FA', '#F2B9D8', '#9C5E86'], ink: '#1d0d18', day: ['Friday', 'வெள்ளி'], colour: ['White', 'வெள்ளை'], rules: [1, 6], exalt: [11, 27], fall: 5,
    gem: ['Diamond (vairam)', 'வைரம்'], grain: ['Field beans (mochai)', 'மொச்சை'], dir: ['South-east', 'தென்கிழக்கு'], stay: ['About 1 month', 'சுமார் 1 மாதம்'], looks: '7', temple: ['Kanjanur', 'கஞ்சனூர்'],
    role: ['Teacher of the asuras', 'அசுரர்களின் குரு'], about: ['Love, marriage, art, comfort and vehicles. His 20-year dasha is the longest of all.', 'காதல், திருமணம், கலை, சுகம், வாகனம். இவரது 20 வருட தசையே மிக நீளமானது.'] },
  Sa: { n: ['Sani', 'சனி'], e: 'Saturn', c: ['#8FA2FF', '#3B4BB8', '#141A55'], ink: '#ffffff', day: ['Saturday', 'சனி'], colour: ['Black or dark blue', 'கருப்பு அல்லது கருநீலம்'], rules: [9, 10], exalt: [6, 20], fall: 0,
    gem: ['Blue sapphire (neelam)', 'நீலம்'], grain: ['Black sesame (ellu)', 'எள்'], dir: ['West', 'மேற்கு'], stay: ['About 2½ years', 'சுமார் 2½ வருடங்கள்'], looks: '3, 7, 10', temple: ['Thirunallar', 'திருநள்ளாறு'],
    role: ['The judge', 'நீதிபதி'], about: ['Hard work, patience, long life and karma. Ezharai Sani is his 7½ years in the 12th, 1st and 2nd rasi from your own.', 'உழைப்பு, பொறுமை, ஆயுள், கர்மா. உங்கள் ராசிக்கு 12, 1, 2-ல் இவர் இருக்கும் 7½ வருடங்களே ஏழரைச் சனி.'] },
  Ra: { n: ['Rahu', 'ராகு'], e: "Moon's north node", c: ['#B4BCCB', '#646E82', '#2A3040'], ink: '#ffffff', day: null, colour: ['Smoky', 'புகை நிறம்'], rules: [], exalt: null, fall: null,
    gem: ['Hessonite (gomedhagam)', 'கோமேதகம்'], grain: ['Black gram (ulundhu)', 'உளுந்து'], dir: ['South-west', 'தென்மேற்கு'], stay: ['About 1½ years', 'சுமார் 1½ வருடங்கள்'], looks: null, temple: ['Thirunageswaram', 'திருநாகேஸ்வரம்'],
    role: ['The serpent’s head', 'பாம்பின் தலை'], about: ['Desire, foreign lands and sudden change. A shadow planet: the point where Chandran’s path crosses Suriyan’s. It always moves backwards.', 'ஆசை, வெளிநாடு, திடீர் மாற்றம். நிழல் கிரகம்: சந்திரன் பாதை சூரியன் பாதையை வெட்டும் புள்ளி. எப்போதும் பின்னோக்கி நகரும்.'] },
  Ke: { n: ['Ketu', 'கேது'], e: "Moon's south node", c: ['#F0B78E', '#A85F3A', '#532612'], ink: '#ffffff', day: null, colour: ['Many colours', 'பல வண்ணம்'], rules: [], exalt: null, fall: null,
    gem: ["Cat's eye (vaiduriyam)", 'வைடூரியம்'], grain: ['Horse gram (kollu)', 'கொள்ளு'], dir: null, stay: ['About 1½ years', 'சுமார் 1½ வருடங்கள்'], looks: null, temple: ['Keezhaperumpallam', 'கீழப்பெரும்பள்ளம்'],
    role: ['The serpent’s tail', 'பாம்பின் வால்'], about: ['Letting go, spirituality and moksha. Always exactly opposite Rahu, seven rasis away.', 'பற்றின்மை, ஆன்மிகம், மோட்சம். எப்போதும் ராகுவுக்கு நேர் எதிரில், ஏழாம் ராசியில்.'] }
};

/* Natural friendship (naisargika maitri): how the row planet sees the others. F friend, N neutral, E enemy. */
const SEES = {
  Su: { Mo: 'F', Ma: 'F', Ju: 'F', Me: 'N', Ve: 'E', Sa: 'E' },
  Mo: { Su: 'F', Me: 'F', Ma: 'N', Ju: 'N', Ve: 'N', Sa: 'N' },
  Ma: { Su: 'F', Mo: 'F', Ju: 'F', Ve: 'N', Sa: 'N', Me: 'E' },
  Me: { Su: 'F', Ve: 'F', Ma: 'N', Ju: 'N', Sa: 'N', Mo: 'E' },
  Ju: { Su: 'F', Mo: 'F', Ma: 'F', Sa: 'N', Me: 'E', Ve: 'E' },
  Ve: { Me: 'F', Sa: 'F', Ma: 'N', Ju: 'N', Su: 'E', Mo: 'E' },
  Sa: { Me: 'F', Ve: 'F', Ju: 'N', Su: 'E', Mo: 'E', Ma: 'E' },
  Ra: { Me: 'F', Ve: 'F', Sa: 'F', Ju: 'N', Su: 'E', Mo: 'E', Ma: 'E' },
  Ke: { Me: 'F', Ve: 'F', Sa: 'F', Ju: 'N', Su: 'E', Mo: 'E', Ma: 'E' }
};
const REL = { F: ['friend', 'நட்பு'], N: ['neutral', 'சமம்'], E: ['enemy', 'பகை'] };
const STORY = {
  'Sa Su': ['Sani is Suriyan’s own son, born to Chhaya, the shadow. Father and son never got along: light and dark, king and judge. Their uchcham and neecham are mirror images too, in Mesham and Thulam.', 'சனி, சாயா தேவிக்குப் பிறந்த சூரியனின் மகன். தந்தைக்கும் மகனுக்கும் ஒத்துப்போகவில்லை: ஒளியும் இருளும், அரசனும் நீதிபதியும். மேஷத்திலும் துலாத்திலும் இவர்களின் உச்சமும் நீசமும் கூட நேர்மாறானவை.'],
  'Me Mo': ['Budhan is the son of Chandran and Tara, Guru’s wife. Chandran loves his son, but Budhan never forgave his father. That is why the feeling goes only one way.', 'புதன், சந்திரனுக்கும் குருவின் மனைவி தாராவுக்கும் பிறந்தவர். சந்திரனுக்கு மகன் மீது பாசம்; ஆனால் புதன் தந்தையை மன்னிக்கவில்லை. அதனால்தான் இந்த நட்பு ஒருதலையானது.'],
  'Ju Ve': ['Two great teachers on opposite sides: Guru teaches the devas and Sukran teaches the asuras. Guru sees a rival, while Sukran stays neutral.', 'எதிரெதிர் அணிகளின் இரு பெரும் ஆசான்கள்: குரு தேவர்களுக்கு, சுக்கிரன் அசுரர்களுக்கு. குரு அவரைப் பகையாகப் பார்க்கிறார்; சுக்கிரன் சமமாகப் பார்க்கிறார்.'],
  'Ju Me': ['Budhan was born to Guru’s wife Tara and Chandran. Guru holds it against him, while Budhan stays neutral.', 'குருவின் மனைவி தாராவுக்கும் சந்திரனுக்கும் பிறந்தவர் புதன். குரு அதைப் பகையாகக் கொள்கிறார்; புதன் சமமாக இருக்கிறார்.'],
  'Mo Su': ['The king and queen of the sky. Suriyan rules the day, Chandran the night, and each rules just one rasi: Simmam and Kadagam, side by side.', 'வானத்தின் அரசனும் அரசியும். பகலை சூரியனும் இரவை சந்திரனும் ஆள்கிறார்கள். இருவருக்கும் ஒரே ஒரு ராசி: அருகருகே சிம்மம், கடகம்.'],
  'Ra Su': ['When the asura Svarbhanu stole a sip of amrutham, Suriyan and Chandran gave him away. His cut-off head became Rahu, who still swallows Suriyan at a solar eclipse.', 'ஸ்வர்பானு என்ற அசுரன் அமிர்தம் பருகியதை சூரியனும் சந்திரனும் காட்டிக் கொடுத்தனர். வெட்டப்பட்ட தலை ராகு ஆனது; சூரிய கிரகணத்தில் இன்றும் சூரியனை விழுங்குகிறது.'],
  'Mo Ra': ['Chandran helped expose Svarbhanu, the asura who drank amrutham. Rahu, his severed head, takes revenge at a lunar eclipse.', 'அமிர்தம் பருகிய ஸ்வர்பானுவைக் காட்டிக் கொடுத்தவர்களில் சந்திரனும் ஒருவர். அவனது தலையான ராகு, சந்திர கிரகணத்தில் பழிவாங்குகிறது.'],
  'Ke Su': ['Ketu is the body of the asura Suriyan exposed. The two meet at eclipses.', 'சூரியன் காட்டிக் கொடுத்த அசுரனின் உடலே கேது. கிரகணங்களில் இருவரும் சந்திக்கிறார்கள்.'],
  'Ke Mo': ['Ketu is the body of the asura Chandran exposed. The two meet at eclipses.', 'சந்திரன் காட்டிக் கொடுத்த அசுரனின் உடலே கேது. கிரகணங்களில் இருவரும் சந்திக்கிறார்கள்.'],
  'Ke Ra': ['Once a single asura, Svarbhanu. Vishnu’s chakra cut him in two: the head is Rahu and the body is Ketu, forever opposite each other.', 'முன்பு ஸ்வர்பானு என்ற ஒரே அசுரன். விஷ்ணுவின் சக்கரம் இரண்டாக வெட்டியது: தலை ராகு, உடல் கேது. என்றும் நேரெதிரில்.']
};
const CITIES = [['Chennai', 13.0827, 80.2707], ['Coimbatore', 11.0168, 76.9558], ['Madurai', 9.9252, 78.1198], ['Tiruchirappalli', 10.7905, 78.7047], ['Salem', 11.6643, 78.146], ['Tirunelveli', 8.7139, 77.7567], ['Erode', 11.341, 77.7172], ['Vellore', 12.9165, 79.1325], ['Thanjavur', 10.787, 79.1378], ['Kumbakonam', 10.9617, 79.3881], ['Kanchipuram', 12.8342, 79.7036], ['Tiruvannamalai', 12.2253, 79.0747], ['Dindigul', 10.3673, 77.9803], ['Nagercoil', 8.1833, 77.4119], ['Puducherry', 11.9416, 79.8083], ['Bengaluru', 12.9716, 77.5946], ['Hyderabad', 17.385, 78.4867], ['Kochi', 9.9312, 76.2673], ['Thiruvananthapuram', 8.5241, 76.9366], ['Mumbai', 19.076, 72.8777], ['Delhi', 28.6139, 77.209], ['Kolkata', 22.5726, 88.3639]].map(([name, lat, lon]) => ({ name, lat, lon, tz: 'Asia/Kolkata' }));
