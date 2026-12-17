"""Words and picture choices for Clara Francesca's site.

Copy rule: use Clara's own lines from her old site and her brief (tools/clara/scrape/pages/),
quoted exactly when they are reviews or testimonials. Do not invent taglines.
"""

HOME = {
    'desc': 'Clara Francesca is an actor and a speech coach in New York. Reels, resume, stage work, puppetry and executive speech coaching.',
    'hero_img': '2026/08/Clara-Francesca-Niche-pc-Ahron-R.-Foster-scaled.jpg',
    'lead': 'Clara Francesca is an actor and a speech coach in New York. She has the heat, and she knows how to aim it.',
    'forces': 'Cast me in my niche roles being enchanting characters, with a focus on anything pertaining to “cosmic forces characters”. Think “Clara Francesca!” in roles like…',
    'roles': [
        'Lili Taylor as the missionary in “Household Saints”',
        'Margaret Hamilton in “The Wizard of Oz”',
        'Whoopi Goldberg as the psychic in “Ghost”',
        'Nuns, radical faith people, angels, vampires, fairies, elves',
    ],
    'reel': '1218018737',
    'reel_img': '2024/09/Clara-Francesca-Making-Marx-Arron-Macnamara-Photography-DSC01419-Enhanced-NR.jpg',
    'doors': [
        {'gate': 'II', 'href': 'actor/', 'title': 'The actor',
         'img': '2025/03/Clara-Francescas-is-Judy-Garland-in-DIVA-THERAPY.jpg', 'alt': 'Clara Francesca as Judy Garland in Diva Therapy',
         'text': 'Conjuring, summoning and toying with powerful cosmic forces. “FBI” on CBS, “New Amsterdam” on NBC, Edinburgh Fringe.',
         'go': 'Reels, resume and headshot'},
        {'gate': 'III', 'href': 'speech-coach/', 'title': 'The speech coach',
         'img': '2025/03/Clara-Francesca_DSC7864-scaled.jpeg', 'alt': 'Clara Francesca in an orange blazer',
         'text': 'Architect of authentic voice. Executive public speaking and authentic storytelling, one-on-one or for your team.',
         'go': 'Book a 15-minute call'},
    ],
    'gates': [
        {'gate': 'IV', 'href': 'stage/', 'title': 'The stage', 'note': 'Freedom’s Last Stand, Uncle Vanya, Metamorphosis and more',
         'img': '2025/06/Clara-Francesca-as-Washington-Dress-Reheasal-for-FREEDOMS-LAST-STAND-scaled.jpeg'},
        {'gate': 'IV', 'href': 'making-marx/', 'title': 'Making Marx', 'note': 'Her solo show, directed by Guy Masterson',
         'img': '2024/09/Clara-Francesca-Making-Marx-Arron-Macnamara-Photography-DSC01465-Enhanced-NR.jpg'},
        {'gate': 'V', 'href': 'puppetry/', 'title': 'Puppets and other creatures', 'note': 'The Bone Demon, Ars Electronica, a Times Square billboard',
         'img': '2025/10/The-Bone-Demon-2025-scaled.jpg'},
        {'gate': 'VI', 'href': 'journal/', 'title': 'The journal', 'note': 'Poems, essays and news since 2019',
         'img': '2025/03/clara.jpg'},
        {'gate': 'VII', 'href': 'contact/', 'title': 'Contact', 'note': 'Her reps, and the coaching inbox',
         'img': '2025/03/Clara-Voice-Over-scaled.jpg'},
    ],
    # Quoted exactly from the old site (archived-works, tours, speech-coach).
    'press': [
        ('“Clara Francesca’s bold, imaginative, surreal provocation… You are intrigued”', 'British Theatre Guide, on Making Marx'),
        ('“Clara… is a languidly glamorous Yelena who has the dignity to hold her ground with two insistent suitors…”', 'Front Row Center, on Uncle Vanya, ★★★★★'),
        ('“It was one of the best programs that I’ve attended at the Penn club.”', 'Penn Club members, on her speech coaching'),
        ('“…from over 300 participants, I was voted ‘Favorite Speaker’! Clara rocks!”', 'David G., Associate General Counsel'),
    ],
}

# (path, gate, title html, intro, what moves in) for gates mapped but not built yet.
STUBS = [
    ('actor', 'II', 'The <em>actor</em>', 'This gate is next to be built. Everything on the old Actor and About pages has a place here.',
     ['17 reels, newest first', 'Headshot and resume downloads', 'The niche: cosmic forces characters', '13 voice-over demos, American and Australian',
      'Gallery of stage and screen photos', 'IMDb, Actors Access, Audible and union links', 'Bio, screen credits, PBS features and trivia']),
    ('speech-coach', 'III', 'The <em>speech coach</em>', 'This gate is next to be built. Everything on the old Speech Coach page has a place here.',
     ['Who it is for, and what changes', 'Law degree, vocal anatomy master’s and a life on stage', 'How it works: the 15-minute call and the six-session package',
      'One-on-one, corporate workshops, speech spin sessions', 'Every testimonial, in full', 'Client logos', 'TEDx Modena and Berlin talks', 'Speak Easy']),
    ('stage', 'IV', 'The <em>stage</em>', 'Every production from the old Portfolio page gets its own entry, with photos, credits and reviews.',
     ['Freedom’s Last Stand', 'Paradise Lost', 'The Beauty Show', 'Shattered', 'Terminal Lucidity', 'Diva Therapy', 'Funny Guy', '43 Stages of Grieving',
      'Freedom Summer', 'Beasts', 'Metamorphosis Kafka Tech', 'The Wind in the Willows', 'The Skin of Our Teeth', 'Uncle Vanya', 'The Celebration', 'Three Sisters']),
    ('making-marx', 'IV', 'Making <em>Marx</em>', 'The booking page for her solo show, with the presentation pack, trailer and every review.',
     ['Trailer and photos', 'Presentation pack for bookers', 'Press reviews from Edinburgh 2019 and 2024', 'Audience reviews', 'Tour history']),
    ('puppetry', 'V', 'Puppets and other <em>creatures</em>', 'Puppetry, performance art, XR and digital art from the old site.',
     ['The Bone Demon and the Bat, Halloween at the Cathedral', 'On and On, with Patrick Nash', 'Taya, in 43 Stages of Grieving',
      'Ars Electronica 2021 to 2023', 'Manifest:IO Berlin', 'Queens Museum, Joy Tech', 'Hayden and Morrison planetariums', 'Times Square billboards', 'The iso>XR<lation films']),
    ('journal', 'VI', 'The <em>journal</em>', 'All 63 posts from the old blog keep their dates and move here.',
     ['Poetry and writing (9)', 'Making Marx on tour (13)', 'XR and digital art (10)', 'Screen, voice and audio (15)', 'Speech coach (4)', 'News and life (12)']),
    ('contact', 'VII', '<em>Contact</em>', 'Her representation and the coaching inbox.',
     ['Global management: Gina Stoj', 'Commercial, USA: Tracey Goldblum, BBR Talent', 'Theatrical, USA: freelancing', 'Speech coaching: speakeasywithclara@gmail.com']),
]
