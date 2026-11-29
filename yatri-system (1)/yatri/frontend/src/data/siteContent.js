// One entry per sacred site. The key is the id used in the URL: /site/<id>
// To add a site, copy one block, change the key and the text. Nothing else is needed.

// Old or alternative ids that should open the right page.
export const SITE_ALIASES = {
  janaki: "janakpur",
  lumbini: "maya-devi",
  "maya-devi-temple": "maya-devi",
  pashupati: "pashupatinath",
};

export const siteContent = {
  pashupatinath: {
    name: "Pashupatinath Temple",
    eyebrow: "UNESCO World Heritage Site",
    location: "Kathmandu Valley, Bagmati",
    image: "/images/pashupatinath.jpg",
    tagline: "The sacred Shiva shrine of the Himalayas along the Bagmati River, an ancient realm of peaceful devotion.",
    deity: "Lord Shiva as Pashupati",
    tradition: "Hindu / Shaivite",
    history: [
      "Revered as one of the most sacred Shiva shrines across the Himalayas, Pashupatinath stands on the banks of the Bagmati River on the eastern edge of Kathmandu. Pilgrims have walked here for centuries to worship Lord Shiva as Pashupati, the protector of all living beings.",
      "The temple complex is a pagoda-style masterpiece with a gilded roof, silver doors and finely carved wooden struts. Its inner sanctum is open to Hindus only, while visitors of all faiths can watch the evening aarti from the eastern bank.",
      "Around the main shrine are hundreds of smaller temples, ashrams and ghats. Ritual cremations on the Arya Ghat and the daily Bagmati aarti are an important part of the living tradition here.",
    ],
    timings: [
      { name: "Morning Darshan & Abhishekam", time: "4:00 AM – 12:00 PM", note: "Open to devotees for the morning rites and offerings." },
      { name: "Midday Recess (Sanctum Closed)", time: "12:00 PM – 5:00 PM", note: "The sanctum is closed for rest and cleaning. The outer complex stays open." },
      { name: "Evening Maha Aarti", time: "6:00 PM – 7:30 PM", note: "Held on the Bagmati bank with lamps, bells and hymns." },
    ],
    guidelines: [
      ["Modest attire", "Please wear respectful clothing that covers shoulders and knees."],
      ["Footwear", "Shoes and leather items must be left at the secure lockers near the entrance gates."],
      ["Photography", "Photography is not permitted inside the inner courtyard, but is welcome elsewhere in the complex."],
    ],
  },

  boudhanath: {
    name: "Boudhanath Mahastupa",
    eyebrow: "UNESCO World Heritage Site",
    location: "Kathmandu Valley, Bagmati",
    image: "/images/boudhanath.jpg",
    tagline: "One of the largest spherical stupas in the world, and the heart of Tibetan Buddhism in Nepal.",
    deity: "Buddha (Vajrayana tradition)",
    tradition: "Buddhist / Vajrayana",
    history: [
      "Boudhanath is a central landmark of Tibetan Buddhism, about 7 to 8 kilometres northeast of central Kathmandu. Its huge white dome is topped by a golden spire painted with the watchful eyes of the Buddha.",
      "For centuries the stupa has been a stop for traders and pilgrims on the old trade route from Tibet. Since the 1950s it has grown into a lively centre of monasteries, prayer halls and Buddhist study.",
      "Pilgrims walk the kora, a clockwise circuit around the stupa, spinning prayer wheels, lighting butter lamps and chanting mantras. Sunrise and dusk are the most atmospheric times to join.",
    ],
    timings: [
      { name: "Morning Kora & Prayers", time: "5:00 AM – 9:00 AM", note: "Quiet circumambulation, chanting and butter lamp offerings." },
      { name: "Daytime Visit", time: "9:00 AM – 5:00 PM", note: "Monasteries, shops and rooftop cafes around the stupa are open." },
      { name: "Evening Lamp Offerings", time: "5:00 PM – 8:00 PM", note: "The stupa glows with lamps; the kora is at its busiest." },
    ],
    guidelines: [
      ["Walk clockwise", "Always circle the stupa clockwise, keeping it on your right."],
      ["Modest attire", "Cover shoulders and knees. Remove hats when entering prayer halls."],
      ["Respect the practice", "Do not touch prayer flags on the ground, and keep voices low near chanting monks."],
    ],
  },

  janakpur: {
    name: "Janaki Mandir",
    eyebrow: "Ramayana Sacred Circuit",
    location: "Janakpurdham, Madhesh",
    image: "/images/janaki.jpg",
    tagline: "A marble-and-stucco palace temple honouring Goddess Sita in the heart of Mithila.",
    deity: "Goddess Sita (Janaki)",
    tradition: "Hindu / Vaishnavite",
    history: [
      "Janaki Mandir in Janakpurdham is dedicated to Goddess Sita, who by tradition was born in the ancient kingdom of Mithila. The temple is one of the most important sites on the Ramayana pilgrimage circuit.",
      "Its white, palace-like architecture blends Mughal, Rajput and Koiri styles, and its many domes, arches and coloured windows make it one of the most striking temples in the plains of Nepal.",
      "Every year thousands gather for Vivah Panchami, which celebrates the wedding of Ram and Sita at the nearby Vivah Mandap. The city is also known for its ponds, Mithila art and community kitchens.",
    ],
    timings: [
      { name: "Morning Aarti & Darshan", time: "5:30 AM – 11:00 AM", note: "Bhajans and darshan of the Sita-Ram images." },
      { name: "Midday Rest", time: "11:00 AM – 4:00 PM", note: "The inner shrine is closed for a few hours of rest." },
      { name: "Evening Aarti", time: "4:00 PM – 9:30 PM", note: "Evening prayers and devotional singing in the courtyard." },
    ],
    guidelines: [
      ["Modest attire", "Wear clean, modest clothing. Remove footwear before entering the courtyard."],
      ["Photography", "Photos are usually allowed in the courtyard but not at the inner shrine."],
      ["Festival crowds", "During Vivah Panchami and Ram Navami the temple gets very busy, so plan to arrive early."],
    ],
  },

  muktinath: {
    name: "Muktinath Temple",
    eyebrow: "Mukti Kshetra · 3,710 m",
    location: "Mustang District, Gandaki",
    image: "/images/muktinath.jpg",
    tagline: "A high-altitude shrine near Thorong La, sacred to both Hindus and Buddhists.",
    deity: "Vishnu as Muktinarayan / Avalokiteshvara",
    tradition: "Hindu & Buddhist",
    history: [
      "Muktinath stands at about 3,710 metres in the Mustang region and is believed to grant mukti, or liberation. Hindus honour it as a shrine of Vishnu, while Buddhists know it as Chumig Gyatsa, the place of the hundred waters.",
      "The compound has 108 water spouts, which pilgrims bathe under, and the Jwala Mai shrine, where a natural flame burns beside a spring. Saligram stones, sacred to Vishnu, are found in the nearby Kali Gandaki river.",
      "The site can be reached by trek, jeep or short flight to Jomsom. Visitors should plan to acclimatise to the altitude before the final climb.",
    ],
    timings: [
      { name: "Morning Darshan", time: "6:00 AM – 10:00 AM", note: "Cooler and calmer. The best time for the 108 spouts." },
      { name: "Daytime Visit", time: "10:00 AM – 4:00 PM", note: "Visit the Jwala Mai shrine and the Vishnu temple." },
      { name: "Closing", time: "By 6:00 PM", note: "Weather can close the site early, so check locally." },
    ],
    guidelines: [
      ["Altitude care", "Acclimatise for a day or two, drink plenty of water and descend if you feel unwell."],
      ["Warm clothing", "Mornings are cold and windy even in the trekking season. Carry layers."],
      ["Sacred waters", "Bathing in the spouts is a ritual. Be respectful and do not leave litter."],
    ],
  },

  "maya-devi": {
    name: "Maya Devi Temple & Sacred Garden",
    eyebrow: "UNESCO World Heritage Site",
    location: "Lumbini, Rupandehi",
    image: "/images/lumbini.jpg",
    tagline: "The birthplace of Gautama Buddha, set in a peaceful garden of monasteries and ponds.",
    deity: "Gautama Buddha",
    tradition: "Buddhist",
    history: [
      "Maya Devi Temple marks the spot where, according to tradition, Queen Maya Devi gave birth to Siddhartha Gautama, who later became the Buddha. It lies in the Lumbini Sacred Garden in southern Nepal.",
      "Inside the temple are excavated brick foundations that archaeologists date to early periods. Beside it stands the Ashoka Pillar, which carries an inscription from 249 BCE recording the emperor's visit.",
      "The Pushkarni sacred pond and a quiet monastic zone with monasteries built by many Buddhist countries surround the temple, so pilgrims can spend a full day walking and meditating.",
    ],
    timings: [
      { name: "Morning Meditation", time: "5:00 AM – 9:00 AM", note: "A calm time to visit the temple and the Pushkarni pond." },
      { name: "Garden & Monastic Zone", time: "9:00 AM – 5:00 PM", note: "Walk or cycle between the monasteries and the Ashoka Pillar." },
      { name: "Evening Closing", time: "By 7:00 PM", note: "Hours change by season, so please confirm on arrival." },
    ],
    guidelines: [
      ["Silence", "Keep silent inside the Maya Devi Temple, which is a place of meditation."],
      ["Photography", "Photography is not allowed inside the temple itself."],
      ["Modest attire", "Wear modest clothing and remove shoes when entering the temple and monasteries."],
    ],
  },

  manakamana: {
    name: "Manakamana Temple",
    eyebrow: "Wish-fulfilling Shrine",
    location: "Gorkha, Gandaki",
    image: "/images/manakamana.jpg",
    tagline: "A hilltop shrine to Goddess Bhagwati, reached by a scenic cable car above the Trishuli valley.",
    deity: "Goddess Bhagwati",
    tradition: "Hindu",
    history: [
      "Manakamana Temple is dedicated to Goddess Bhagwati, an incarnation of Parvati, and is believed to fulfil the wishes of those who come with a sincere heart. The name means 'heart's desire'.",
      "The temple sits on a ridge in Gorkha district. Pilgrims once walked for hours to reach it; today most take the cable car from Kurintar, which glides over the Trishuli river and terraced hills.",
      "Devotees traditionally offer flowers, coconuts and sweets, and animal offerings have long been part of the local custom. The terrace gives wide views of the Himalayan range on clear days.",
    ],
    timings: [
      { name: "Morning Puja", time: "5:00 AM – 11:00 AM", note: "The most popular time for offerings and darshan." },
      { name: "Daytime Visit", time: "11:00 AM – 3:00 PM", note: "Shorter queues on weekdays." },
      { name: "Last Entry", time: "By 5:00 PM", note: "The cable car runs on its own schedule, so check the last ride." },
    ],
    guidelines: [
      ["Cable car", "Expect a queue at weekends and on festival days. Go early."],
      ["Modest attire", "Dress respectfully. Leather items may need to be left outside."],
      ["Offerings", "Buy puja items from the licensed shops near the temple entrance."],
    ],
  },

  dakshinkali: {
    name: "Dakshinkali Temple",
    eyebrow: "Shakti Peeth of the Valley",
    location: "Pharping, Kathmandu",
    image: "/images/Dakshinkali.jpg",
    tagline: "A forest-valley shrine to Goddess Kali, busiest on Tuesdays and Saturdays.",
    deity: "Goddess Kali",
    tradition: "Hindu / Shakta",
    history: [
      "Dakshinkali Temple lies about 22 kilometres south of Kathmandu, in a wooded valley near Pharping. It is dedicated to the fierce goddess Kali and is one of the most important Shakti shrines in the valley.",
      "Devotees come mainly on Tuesdays and Saturdays, the days held sacred to the goddess, bringing flowers, rice, red tika and traditional offerings. The mood is intense and devotional, with long queues and drums.",
      "Nearby, the Pharping area has other holy places, including the Guru Rinpoche caves and the Sesh Narayan temple, which can be combined into a single day trip.",
    ],
    timings: [
      { name: "Morning Puja", time: "5:00 AM – 11:00 AM", note: "The busiest hours on Tuesdays and Saturdays." },
      { name: "Daytime Visit", time: "11:00 AM – 3:00 PM", note: "Quieter, especially on other days of the week." },
      { name: "Closing", time: "By 6:00 PM", note: "Check locally before travelling, since hours change by season." },
    ],
    guidelines: [
      ["Go early", "Arrive before 8 AM on Tuesdays and Saturdays to avoid long waits."],
      ["Modest attire", "Cover shoulders and knees. Footwear is left outside the shrine area."],
      ["Photography", "Photography near the sanctum is restricted. Please ask before taking any pictures."],
    ],
  },

  tengboche: {
    name: "Tengboche Gompa",
    eyebrow: "Khumbu · 3,867 m",
    location: "Solukhumbu, Koshi",
    image: "/images/tengboche.jpg",
    tagline: "The best-known monastery on the Everest trail, set among peaks above the Dudh Koshi river.",
    deity: "Buddha (Nyingma tradition)",
    tradition: "Buddhist / Nyingma",
    history: [
      "Tengboche Gompa was founded in 1916 by Lama Gulu and is the largest gompa in the Khumbu region. It is linked to the Rongbuk Monastery in Tibet and sits at about 3,867 metres with views of Ama Dablam and Everest.",
      "The monastery was rebuilt after a fire in 1989 and has remained the spiritual centre for the Sherpa community. Monks chant in the main hall each day and visitors are welcome to sit quietly.",
      "Each year the Mani Rimdu festival fills the courtyard with mask dances, or cham, and blessings from the lamas.",
    ],
    timings: [
      { name: "Morning Prayers", time: "6:00 AM – 8:00 AM", note: "Chanting by the monks. Visitors may sit at the back." },
      { name: "Daytime Visit", time: "10:00 AM – 3:00 PM", note: "The main hall is open to trekkers in the afternoon." },
      { name: "Evening Prayers", time: "3:00 PM – 5:00 PM", note: "Hours change with the season and festivals." },
    ],
    guidelines: [
      ["Silence inside", "Keep quiet in the main hall and switch phones to silent."],
      ["Footwear & hats", "Remove shoes and hats before entering the prayer hall."],
      ["Altitude", "Acclimatise in Namche and Khumjung before climbing to Tengboche."],
    ],
  },

  namobuddha: {
    name: "Namobuddha Monastery",
    eyebrow: "Tamang Buddhist Hilltop",
    location: "Namobuddha, Kavrepalanchok",
    image: "/images/Namobudhha.jpg",
    tagline: "A hilltop Tamang Buddhist site linked to the story of the Buddha and the hungry tigress.",
    deity: "Buddha (Kagyu tradition)",
    tradition: "Buddhist",
    history: [
      "Namobuddha is one of the most important Buddhist pilgrimage places in the Kathmandu region. According to a Jataka tale, a previous life of the Buddha, a prince, offered his body to feed a starving tigress and her cubs.",
      "A stupa on the hilltop marks the place, and the Thrangu Tashi Yangtse Monastery above it is home to many young monks and a peaceful meditation hall.",
      "The site is about 40 kilometres east of Kathmandu and is popular for a day trip, a monastery stay and sunrise views over the Himalayas.",
    ],
    timings: [
      { name: "Morning Prayers", time: "6:00 AM – 9:00 AM", note: "Chanting at the monastery; visitors are welcome." },
      { name: "Daytime Visit", time: "9:00 AM – 4:00 PM", note: "Walk to the stupa and the viewpoint." },
      { name: "Closing", time: "By 5:00 PM", note: "Please arrive before dusk, since the road back is long." },
    ],
    guidelines: [
      ["Walk clockwise", "Circle the stupa and the prayer wheels in a clockwise direction."],
      ["Modest attire", "Cover shoulders and knees and remove shoes inside the monastery."],
      ["Monastery stay", "If you stay overnight, follow the monastery's meal and quiet-hour rules."],
    ],
  },
};

export function resolveSiteKey(id) {
  const k = String(id || "").toLowerCase();
  return siteContent[k] ? k : SITE_ALIASES[k] || null;
}