"""Words and picture choices for Clara Francesca's site.

Copy rule: use Clara's own lines from her old site and her brief (tools/clara/scrape/pages/),
quoted exactly when they are reviews or testimonials. Do not invent taglines.
"""

HOME = {
    'desc': 'Clara Francesca is an actor and a speech coach in New York. Reels, resume, stage work, puppetry and executive speech coaching.',
    # Hero slideshow: (upload path, alt, label, desktop focus, phone focus). First slide loads first.
    'slides': [
        ('2024/09/Clara-Francesca-Making-Marx-Arron-Macnamara-Photography-DSC01360-Enhanced-NR.jpg',
         'Clara Francesca mid-cry in a long coat under a single spotlight', 'Making Marx', '50% 40%', '47% 50%'),
        ('2026/08/Clara-Francesca-Niche-pc-Ahron-R.-Foster-scaled.jpg',
         'Clara Francesca, headshot', 'Headshot, 2026', '50% 22%', '50% 30%'),
        ('2024/09/LLAS.Metamorphosis.phoenix-102-scaled.jpg',
         'Clara Francesca in white with braids, snarling at an audience seated around her', 'Metamorphosis, KafkaTech', '55% 30%', '52% 50%'),
        ('2024/09/Clara-Francesca-and-Patrick-Nash-Installation-On-and-On-Event-CFlara-_gasp_-w-Neon-repeat-scaled.jpeg',
         'Clara Francesca in red light beside a neon figure', 'On and On, with Patrick Nash', '50% 30%', '60% 50%'),
        ('2024/09/Clara-Francesca-Making-Marx-Arron-Macnamara-Photography-DSC01419-Enhanced-NR.jpg',
         'Clara Francesca in a red dress lit red, face lifted', 'Making Marx', '50% 25%', '50% 40%'),
        ('2025/03/Clara-Francesca_DSC7864-scaled.jpeg',
         'Clara Francesca laughing in an orange blazer', 'The speech coach', '50% 25%', '50% 30%'),
    ],
    # The range: roles, each its own photo. Labels from the old site's captions.
    'range': [
        ('2025/03/Clara-Francescas-is-Judy-Garland-in-DIVA-THERAPY.jpg', 'Clara Francesca as Judy Garland', 'Judy Garland', 'Diva Therapy'),
        ('2025/03/Clara-as-Gladys-in-Skin-of-Our-Teeth.jpg', 'Clara Francesca as Gladys', 'Gladys', 'The Skin of Our Teeth'),
        ('2025/06/Clara-as-Judith-Butler-and-also-performing-as-Goddess-Artemis.jpeg', 'Clara Francesca as Judith Butler', 'Judith Butler and the Goddess Artemis', 'Antigone in Analysis'),
        ('2024/09/Freedom-Summer-with-Clara-Francesca-as-Sylvie.-Photo-by-Jonathan-SlaffIMG_7358-scaled.jpg', 'Clara Francesca as Sylvie', 'Sylvie', 'Freedom Summer'),
        ('2024/09/Clara-Francesca-in-Wind-In-The-Willows-photos-by-Brian-Jenkins-NZ9_6357-scaled.jpg', 'Clara Francesca in The Wind in the Willows', 'The Wind in the Willows', 'Adapted and directed by Leo Lion'),
        ('2025/10/The-Bone-Demon-2025-scaled.jpg', 'The Bone Demon, a giant puppet', 'The Bone Demon', 'Halloween at the Cathedral'),
    ],
    'forces': 'Cast me in my niche roles being enchanting characters, with a focus on anything pertaining to “cosmic forces characters”.',
    'roles': [
        'Lili Taylor as the missionary in “Household Saints”',
        'Margaret Hamilton in “The Wizard of Oz”',
        'Whoopi Goldberg as the psychic in “Ghost”',
        'Nuns, radical faith people, angels, vampires, fairies, elves',
    ],
    'credits': '“FBI” on CBS, “New Amsterdam” on NBC, Edinburgh Fringe',
    'reel': '1218018737',
    'reel_img': '2024/09/Clara-Francesca-Making-Marx-Arron-Macnamara-Photography-DSC02282-Enhanced-NR.jpg',
    'coach_img': '2025/03/Clara-Voice-Over-1-1-scaled.jpg',
    'coach_title': 'Architect of authentic <em>voice</em>',
    'coach_text': 'A trusted advisor to senior executives, transforming how leaders speak, think, and lead under pressure.',
    'coach_facts': ['Juris Doctor', 'Master’s in biomedical science, vocal anatomy', 'TEDx Modena and Berlin talks'],
    'coach_quote': ('“…from over 300 participants, I was voted ‘Favorite Speaker’! Clara rocks!”', 'David G., Associate General Counsel'),
    # Client and portfolio logos from the old Speech Coach page, redrawn in one colour (tools/clara/logos/).
    'logos': [('tedx-modena', 'TEDx Modena'), ('princeton', 'Princeton University'), ('columbia', 'Columbia University'),
              ('nyu-stern', 'NYU Stern School of Business'), ('barnard', 'Barnard College'),
              ('columbia-women-in-economics', 'Columbia Women in Economics'), ('monash', 'Monash University'), ('nfl', 'NFL'),
              ('afl', 'AFL'), ('melbourne-storm', 'Melbourne Storm'), ('soho-house', 'Soho House'),
              ('momentum', 'Momentum Management International'), ('rb-coaching', 'RB Coaching'),
              ('actors-launchpad', 'Actors Launchpad'), ('episcopal-actors-guild', 'The Episcopal Actors’ Guild')],
    'more': [
        ('stage/', 'The stage', '2024/09/Skin-Of-Our-Teeth-1.jpg', 'Every production, with photos and reviews'),
        ('making-marx/', 'Making Marx', '2024/09/Clara-Francesca-Making-Marx-Arron-Macnamara-Photography-DSC01465-Enhanced-NR.jpg', 'Her solo show, directed by Guy Masterson'),
        ('puppetry/', 'Puppets and other creatures', '2025/10/The-Bone-Demon-With-Baby-Friend-scaled.jpg', 'Puppetry, XR and performance art'),
        ('journal/', 'The journal', '2025/03/clara.jpg', 'Poems, essays and news since 2019'),
    ],
    # Quoted exactly from the old site (archived-works, tours).
    'press': [
        ('“Clara Francesca’s bold, imaginative, surreal provocation… You are intrigued”', 'British Theatre Guide, on Making Marx'),
        ('“Clara… is a languidly glamorous Yelena who has the dignity to hold her ground with two insistent suitors…”', 'Front Row Center, on Uncle Vanya'),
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
