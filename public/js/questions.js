/*
 * Kuizi i Gjeografisë së Kosovës – banka e pyetjeve
 * -------------------------------------------------
 * Çdo lojë zgjedh 20 pyetje nga kjo bankë (së pari ato që janë parë më pak),
 * dhe përgjigjet A/B/C/D përzihen çdo herë.
 *
 * SI TË SHTOSH NJË PYETJE
 *   - jepi një "id" të ri e unik
 *   - vendose përgjigjen E SAKTË E PARA te "options" (loja i përzien vetë)
 *   - përdor gjithmonë saktësisht 4 përgjigje të ndryshme
 *   - "fact" është "A e dije?" që shfaqet pas përgjigjes
 */
window.QUESTION_BANK = [
  {
    id: 1, emoji: "🏙️",
    q: "Cili është kryeqyteti i Kosovës?",
    options: ["Prishtina", "Prizreni", "Peja", "Gjakova"],
    fact: "Prishtina është kryeqyteti dhe qyteti më i madh i Kosovës."
  },
  {
    id: 2, emoji: "🌍",
    q: "Në cilin kontinent ndodhet Kosova?",
    options: ["Në Evropë", "Në Azi", "Në Afrikë", "Në Amerikën e Jugut"],
    fact: "Kosova ndodhet në Evropën Juglindore."
  },
  {
    id: 3, emoji: "🗺️",
    q: "Në cilin gadishull ndodhet Kosova?",
    options: ["Gadishulli Ballkanik", "Gadishulli Iberik", "Gadishulli Skandinav", "Gadishulli Arabik"],
    fact: "Kosova ndodhet në mes të Gadishullit Ballkanik, së bashku me vende si Shqipëria, Maqedonia e Veriut dhe Mali i Zi."
  },
  {
    id: 4, emoji: "🏖️",
    q: "Kosova nuk ka dalje në det. Çfarë do të thotë kjo?",
    options: ["Nuk ka bregdet", "Është ishull", "Është e mbuluar me akull", "Është e rrethuar nga shkretëtira"],
    fact: "Kosova nuk ka bregdet. Deti më i afërt është Deti Adriatik, në bregdetin e Shqipërisë dhe të Malit të Zi."
  },
  {
    id: 5, emoji: "🧭",
    q: "Me sa shtete kufizohet Kosova?",
    options: ["4", "2", "6", "8"],
    fact: "Fqinjët e Kosovës janë Shqipëria, Maqedonia e Veriut, Mali i Zi dhe Serbia."
  },
  {
    id: 6, emoji: "🚫",
    q: "Cili shtet NUK është fqinj i Kosovës?",
    options: ["Greqia", "Shqipëria", "Maqedonia e Veriut", "Mali i Zi"],
    fact: "Greqia ndodhet më në jug. Fqinjët e Kosovës janë Shqipëria, Maqedonia e Veriut, Mali i Zi dhe Serbia."
  },
  {
    id: 7, emoji: "⬆️",
    q: "Cili shtet kufizohet me Kosovën në veri dhe në lindje?",
    options: ["Serbia", "Shqipëria", "Mali i Zi", "Maqedonia e Veriut"],
    fact: "Serbia ndodhet në veri dhe në lindje të Kosovës."
  },
  {
    id: 8, emoji: "↙️",
    q: "Cili shtet kufizohet me Kosovën në jugperëndim?",
    options: ["Shqipëria", "Serbia", "Kroacia", "Bullgaria"],
    fact: "Shqipëria ndodhet në jugperëndim. Shumë familje nga Kosova shkojnë në plazhet e Shqipërisë gjatë verës."
  },
  {
    id: 9, emoji: "🏛️",
    q: "Cili fqinj i Kosovës e ka Shkupin kryeqytet?",
    options: ["Maqedonia e Veriut", "Mali i Zi", "Shqipëria", "Serbia"],
    fact: "Maqedonia e Veriut ndodhet në jug të Kosovës. Kryeqyteti i saj, Shkupi, nuk është larg kufirit."
  },
  {
    id: 10, emoji: "🏔️",
    q: "Cila është maja më e lartë e Kosovës?",
    options: ["Gjeravica", "Pashtriku", "Luboteni", "Goleshi"],
    fact: "Gjeravica është maja më e lartë e Kosovës. Ndodhet në Bjeshkët e Nemuna, në perëndim."
  },
  {
    id: 11, emoji: "📏",
    q: "Sa e lartë është Gjeravica, maja më e lartë e Kosovës?",
    options: ["2656 metra", "656 metra", "1265 metra", "5000 metra"],
    fact: "Gjeravica është 2656 metra e lartë. Afër majës së saj ndodhet një liqen i bukur akullnajor, Liqeni i Gjeravicës."
  },
  {
    id: 12, emoji: "⛰️",
    q: "Në cilat male ndodhet Gjeravica?",
    options: ["Bjeshkët e Nemuna", "Malet e Sharrit", "Kopaoniku", "Himalajet"],
    fact: "Bjeshkët e Nemuna shtrihen përgjatë kufirit të Kosovës me Shqipërinë dhe Malin e Zi. Ato janë park kombëtar."
  },
  {
    id: 13, emoji: "⛷️",
    q: "Në cilat male ndodhet qendra e skijimit Brezovica?",
    options: ["Malet e Sharrit", "Bjeshkët e Nemuna", "Gërmia", "Goleshi"],
    fact: "Malet e Sharrit ndodhen në jug të Kosovës. Në dimër, Brezovica është vendi i preferuar për skijim."
  },
  {
    id: 14, emoji: "🏞️",
    q: "Kosova ka dy parqe kombëtare. Cilat janë ato?",
    options: ["Bjeshkët e Nemuna dhe Malet e Sharrit", "Gërmia dhe Gadimja", "Mirusha dhe Prishtina", "Batllava dhe Gazivoda"],
    fact: "Parku Kombëtar Malet e Sharrit është në jug, ndërsa Parku Kombëtar Bjeshkët e Nemuna është në perëndim."
  },
  {
    id: 15, emoji: "🌊",
    q: "Cili është lumi më i gjatë në Kosovë?",
    options: ["Drini i Bardhë", "Sitnica", "Lepenci", "Lumbardhi"],
    fact: "Drini i Bardhë rrjedh rreth 122 km nëpër Kosovë, nga afër Pejës deri te kufiri me Shqipërinë."
  },
  {
    id: 16, emoji: "💧",
    q: "Ku e ka burimin Drini i Bardhë?",
    options: ["Afër Pejës, në Radavc", "Në Prishtinë", "Afër Gjilanit", "Afër Podujevës"],
    fact: "Drini i Bardhë del nga një shpellë në Radavc, afër Pejës, dhe formon një ujëvarë të bukur."
  },
  {
    id: 17, emoji: "🐟",
    q: "Lumenjtë e Kosovës derdhen në sa dete të ndryshme?",
    options: ["3", "1", "2", "5"],
    fact: "Lumenjtë e Kosovës arrijnë në tri dete: Detin Adriatik, Detin e Zi dhe Detin Egje."
  },
  {
    id: 18, emoji: "⛵",
    q: "Në cilin det derdhen në fund ujërat e Drinit të Bardhë?",
    options: ["Në Detin Adriatik", "Në Detin e Zi", "Në Detin Egje", "Në Detin Kaspik"],
    fact: "Në Shqipëri, Drini i Bardhë bashkohet me Drinin e Zi dhe formojnë lumin Drin, i cili derdhet në Detin Adriatik."
  },
  {
    id: 19, emoji: "🚣",
    q: "Ujërat e lumit Ibër arrijnë deri në cilin det?",
    options: ["Në Detin e Zi", "Në Detin Adriatik", "Në Detin Egje", "Në Detin e Kuq"],
    fact: "Ibri derdhet në lumin Moravë, pastaj në Danub dhe në fund në Detin e Zi."
  },
  {
    id: 20, emoji: "🧜",
    q: "Në cilin det shkojnë ujërat e lumit Lepenc, që kalon pranë Kaçanikut?",
    options: ["Në Detin Egje", "Në Detin e Zi", "Në Detin Adriatik", "Në Detin Baltik"],
    fact: "Lepenci derdhet në lumin Vardar në Maqedoninë e Veriut, dhe Vardari arrin në Detin Egje në Greqi."
  },
  {
    id: 21, emoji: "🌉",
    q: "Cili lumë rrjedh nëpër qytetin e Mitrovicës?",
    options: ["Ibri", "Ereniku", "Lepenci", "Lumbardhi"],
    fact: "Ibri rrjedh nëpër Mitrovicë dhe aty bashkohet me lumin Sitnica."
  },
  {
    id: 22, emoji: "🌾",
    q: "Cili lumë rrjedh nëpër Fushën e Kosovës?",
    options: ["Sitnica", "Drini i Bardhë", "Ereniku", "Lepenci"],
    fact: "Sitnica rrjedh drejt veriut nëpër Fushën e Kosovës dhe bashkohet me Ibrin te Mitrovica."
  },
  {
    id: 23, emoji: "🪨",
    q: "Cili lumë kalon nëpër qytetin e vjetër të Prizrenit, nën Urën e famshme të Gurit?",
    options: ["Lumbardhi", "Ibri", "Sitnica", "Lepenci"],
    fact: "Lumbardhi i Prizrenit zbret nga Malet e Sharrit dhe kalon mu nëpër mes të qytetit."
  },
  {
    id: 24, emoji: "🧵",
    q: "Ura e Terzive, një urë e vjetër prej guri, ndodhet afër cilit qytet?",
    options: ["Gjakovës", "Ferizajt", "Podujevës", "Gjilanit"],
    fact: "Ura e Terzive kalon mbi lumin Erenik afër Gjakovës. Ajo është qindra vjet e vjetër!"
  },
  {
    id: 25, emoji: "🚜",
    q: "Cilat janë dy fushat e mëdha të Kosovës?",
    options: ["Fusha e Kosovës dhe Rrafshi i Dukagjinit", "Fusha e Sharrit dhe Fusha e Gjeravicës", "Fusha e Ibrit dhe Fusha e Danubit", "Fusha e Rugovës dhe Fusha e Brezovicës"],
    fact: "Fusha e Kosovës ndodhet në lindje, ndërsa Rrafshi i Dukagjinit në perëndim."
  },
  {
    id: 26, emoji: "🌄",
    q: "Në cilën pjesë të Kosovës ndodhet Rrafshi i Dukagjinit?",
    options: ["Në perëndim", "Në lindje", "Në veri", "Nuk është në Kosovë"],
    fact: "Rrafshi i Dukagjinit ndodhet në perëndim të Kosovës. Qytete si Peja, Gjakova dhe Prizreni janë në këtë zonë."
  },
  {
    id: 27, emoji: "🧗",
    q: "Gryka e Rugovës, me shkëmbinj shumë të lartë, ndodhet afër cilit qytet?",
    options: ["Pejës", "Gjilanit", "Podujevës", "Ferizajt"],
    fact: "Gryka e Rugovës është rreth 25 km e gjatë. Njerëzit shkojnë atje për ecje, ngjitje në shkëmbinj e madje edhe për zip-line!"
  },
  {
    id: 28, emoji: "🏞️",
    q: "Cili lumë del nga Gryka e Rugovës dhe hyn në qytetin e Pejës?",
    options: ["Lumbardhi i Pejës", "Ibri", "Sitnica", "Lepenci"],
    fact: "Lumbardhi i Pejës rrjedh nëpër Grykën e Rugovës dhe më vonë bashkohet me Drinin e Bardhë."
  },
  {
    id: 29, emoji: "💦",
    q: "Zona e Mirushës është e njohur për…",
    options: ["Ujëvarat dhe liqenet e vogla", "Dunat e rërës", "Vullkanin", "Akullnajat"],
    fact: "Lumi Mirusha formon një varg ujëvarash dhe liqenesh të vogla në një kanion mes Klinës dhe Malishevës."
  },
  {
    id: 30, emoji: "🦇",
    q: "Shpella e Gadimes, afër Lipjanit, është e famshme sepse është prej…",
    options: ["Mermeri", "Akulli", "Ari", "Kripe"],
    fact: "Gadimja është shpellë mermeri. Brenda saj mund të shohësh stalaktite dhe stalagmite mahnitëse."
  },
  {
    id: 31, emoji: "🚤",
    q: "Cili është liqeni më i madh në Kosovë?",
    options: ["Gazivoda (Ujmani)", "Batllava", "Badovci", "Radoniqi"],
    fact: "Ujmani (Gazivoda) është liqen artificial mbi lumin Ibër, në veri. Është liqeni më i madh në Kosovë."
  },
  {
    id: 32, emoji: "🏊",
    q: "Liqeni i Batllavës ndodhet afër cilit qytet?",
    options: ["Podujevës", "Prizrenit", "Pejës", "Deçanit"],
    fact: "Liqeni i Batllavës është liqen artificial që i jep ujë të pijshëm Prishtinës. Në verë, shumë njerëz notojnë aty."
  },
  {
    id: 33, emoji: "🦆",
    q: "Liqeni i Radoniqit ndodhet afër cilit qytet?",
    options: ["Gjakovës", "Mitrovicës", "Gjilanit", "Ferizajt"],
    fact: "Liqeni i Radoniqit është liqen artificial. Ai i jep ujë Gjakovës dhe fermave përreth."
  },
  {
    id: 34, emoji: "🚰",
    q: "Liqeni i Badovcit i jep ujë të pijshëm cilit qytet?",
    options: ["Prishtinës", "Prizrenit", "Pejës", "Deçanit"],
    fact: "Liqeni i Badovcit dhe Liqeni i Batllavës i japin ujë të pijshëm Prishtinës."
  },
  {
    id: 35, emoji: "⛅",
    q: "Çfarë klime ka pjesa më e madhe e Kosovës?",
    options: ["Kontinentale", "Tropikale", "Shkretëtire", "Polare"],
    fact: "Klima kontinentale do të thotë verë e ngrohtë dhe dimër i ftohtë me borë."
  },
  {
    id: 36, emoji: "📐",
    q: "Përafërsisht sa e madhe është Kosova?",
    options: ["Rreth 10.900 km²", "Rreth 1.000 km²", "Rreth 100.000 km²", "Rreth 1.000.000 km²"],
    fact: "Kosova ka sipërfaqe rreth 10.900 kilometra katrorë. Është një nga vendet më të vogla në Evropë."
  },
  {
    id: 37, emoji: "👨‍👩‍👧‍👦",
    q: "Përafërsisht sa njerëz jetojnë në Kosovë?",
    options: ["Rreth 1,6 milion", "Rreth 16 milion", "Rreth 160 mijë", "Rreth 60 milion"],
    fact: "Regjistrimi i popullsisë i vitit 2024 numëroi rreth 1,6 milion banorë në Kosovë."
  },
  {
    id: 38, emoji: "🏘️",
    q: "Në sa komuna ndahet Kosova?",
    options: ["38", "7", "20", "100"],
    fact: "Kosova ka 38 komuna. Prishtina, Prizreni dhe Ferizaji janë ndër më të mëdhatë."
  },
  {
    id: 39, emoji: "💶",
    q: "Cila monedhë përdoret në Kosovë?",
    options: ["Euro", "Dollari amerikan", "Leku", "Paundi"],
    fact: "Kosova përdor euron (€), edhe pse nuk është anëtare e Bashkimit Evropian."
  },
  {
    id: 40, emoji: "🎌",
    q: "Çfarë është vizatuar me ngjyrë ari në flamurin e Kosovës?",
    options: ["Harta e Kosovës", "Një shqiponjë", "Një diell", "Një pemë"],
    fact: "Flamuri i Kosovës është blu, me hartën e vendit me ngjyrë ari dhe gjashtë yje të bardhë mbi të."
  },
  {
    id: 41, emoji: "⭐",
    q: "Sa yje të bardhë ka flamuri i Kosovës?",
    options: ["6", "5", "7", "12"],
    fact: "Gjashtë yjet e bardhë përfaqësojnë komunitetet kryesore që jetojnë në Kosovë."
  },
  {
    id: 42, emoji: "🏰",
    q: "Cili qytet ka një kala të famshme dhe një Urë të vjetër të Gurit, dhe shpesh quhet \"qyteti muze\" i Kosovës?",
    options: ["Prizreni", "Ferizaji", "Podujeva", "Lipjani"],
    fact: "Prizreni është plot histori. Nga Kalaja mbi kodër shihet i gjithë qyteti i vjetër."
  },
  {
    id: 43, emoji: "🗻",
    q: "Mali i Pashtrikut, afër Prizrenit, ndodhet në kufirin e Kosovës me cilin shtet?",
    options: ["Me Shqipërinë", "Me Serbinë", "Me Malin e Zi", "Me Maqedoninë e Veriut"],
    fact: "Pashtriku është gati 2000 metra i lartë dhe ndodhet mu në kufi me Shqipërinë."
  },
  {
    id: 44, emoji: "⛏️",
    q: "Minierat e Trepçës, afër Mitrovicës, janë të njohura për cilat metale?",
    options: ["Plumbin dhe zinkun", "Arin dhe platinin", "Aluminin dhe titanin", "Uraniumin dhe litiumin"],
    fact: "Në Trepçë punohet në miniera prej shumë kohësh. Aty gjendet edhe argjend."
  },
  {
    id: 45, emoji: "⚡",
    q: "Kosova ka disa nga rezervat më të mëdha në Evropë të cilit burim energjie?",
    options: ["Linjitit (qymyrit të murrmë)", "Naftës", "Gazit natyror", "Uraniumit"],
    fact: "Pjesa më e madhe e energjisë elektrike në Kosovë prodhohet nga termocentralet me linjit afër Obiliqit."
  },
  {
    id: 46, emoji: "✈️",
    q: "Në cilin qytet ndodhet aeroporti ndërkombëtar i Kosovës?",
    options: ["Në Prishtinë", "Në Prizren", "Në Pejë", "Në Gjilan"],
    fact: "Aeroporti Ndërkombëtar i Prishtinës \"Adem Jashari\" është aeroporti kryesor i Kosovës."
  },
  {
    id: 47, emoji: "🌲",
    q: "Parku i Gërmisë, një park i madh pyjor me pishinë të madhe, ndodhet në cilin qytet?",
    options: ["Në Prishtinë", "Në Prizren", "Në Gjakovë", "Në Ferizaj"],
    fact: "Gërmia ndodhet buzë Prishtinës. Familjet shkojnë atje për piknik, shëtitje dhe not."
  },
  {
    id: 48, emoji: "📍",
    q: "Cila komunë ndodhet në skajin jugor të Kosovës, në Malet e Sharrit?",
    options: ["Dragashi", "Podujeva", "Leposaviqi", "Mitrovica"],
    fact: "Dragashi ndodhet në skajin jugor të Kosovës, afër kufirit me Shqipërinë dhe Maqedoninë e Veriut."
  },
  {
    id: 49, emoji: "🏡",
    q: "Cili nga këta është qytet në Kosovë?",
    options: ["Gjilani", "Tirana", "Shkupi", "Podgorica"],
    fact: "Gjilani ndodhet në lindje të Kosovës. Tirana, Shkupi dhe Podgorica janë kryeqytetet e shteteve fqinje."
  },
  {
    id: 50, emoji: "🏕️",
    q: "Bjeshkët e Nemuna janë pjesë e cilit sistem të madh malor?",
    options: ["Alpeve Dinarike", "Karpateve", "Pirenejve", "Uraleve"],
    fact: "Alpet Dinarike shtrihen përgjatë Ballkanit perëndimor, nga Sllovenia deri poshtë në Shqipëri."
  },
  {
    id: 51, emoji: "🚂",
    q: "Gryka e Kaçanikut, në jug të Kosovës, është rruga natyrore drejt cilit shtet fqinj?",
    options: ["Maqedonisë së Veriut", "Malit të Zi", "Shqipërisë", "Serbisë"],
    fact: "Lumi Lepenc e ka gdhendur Grykën e Kaçanikut. Rruga dhe hekurudha për në Shkup kalojnë nëpër të."
  }
];
