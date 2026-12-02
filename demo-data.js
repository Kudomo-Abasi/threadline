/* Demo discussion for the Threadline demo page. All names and comments are
 * fictional. Timestamps are generated relative to page load so the thread
 * always looks recent.
 */
(function () {
  'use strict';

  var now = Date.now();
  function ago(minutes) {
    return new Date(now - minutes * 60000).toISOString();
  }

  window.THREADLINE_DEMO = [
    {
      id: 'c-grace',
      author: { id: 'u-grace', name: 'Grace Mensah' },
      text:
        'Verse 4 breaks me every time. “What is man that you are mindful of him?” ' +
        'The one who set the moon and the stars in place still knows my name. 🙏',
      createdAt: ago(2880),
      likes: 128,
      replies: [
        {
          id: 'r-daniel',
          author: { id: 'u-daniel', name: 'Daniel Tetteh' },
          text:
            'This is the verse I return to when the news is too loud. It is not a small thing ' +
            'to be remembered by the one who named the stars. I have started praying it before ' +
            'I open my phone in the morning, and the difference is not in the news — it is in ' +
            'who I believe is holding the day.',
          createdAt: ago(2760),
          likes: 12,
          replies: []
        },
        {
          id: 'r-ngozi',
          author: { id: 'u-ngozi', name: 'Ngozi Eze' },
          text:
            'The word for “mindful” here carries the sense of visiting, not just thinking about. ' +
            'He does not merely remember us — he comes near.',
          createdAt: ago(2500),
          likes: 4,
          replies: []
        },
        {
          id: 'r-grace',
          author: { id: 'u-grace', name: 'Grace Mensah' },
          text: 'That distinction is going to stay with me. Visiting, not just thinking about. Thank you.',
          createdAt: ago(2400),
          likes: 2,
          replyToName: 'Ngozi Eze',
          replies: []
        }
      ]
    },
    {
      id: 'c-daniel',
      author: { id: 'u-daniel', name: 'Daniel Tetteh' },
      text:
        'A short note on the structure, because it changed how I read this:\n\n' +
        '• verses 1–2: the name is majestic over all the earth\n' +
        '• verses 3–8: the same God stoops to crown a human being with glory\n' +
        '• verse 9: the name again, unchanged\n\n' +
        'The psalm begins and ends in the same place. Everything between is mercy.\n\n' +
        'If you want to read it beside Genesis 1:26–28, this has both: ' +
        'https://www.biblegateway.com/passage/?search=Psalm%208',
      createdAt: ago(1500),
      likes: 41,
      liked: true,
      replies: [
        {
          id: 'r-amara',
          author: { id: 'u-amara', name: 'Amara Okafor' },
          text:
            'Saved the link. The Genesis 1 connection is doing a lot of work in verse 5 — ' +
            'I had never read them side by side before.',
          createdAt: ago(1400),
          likes: 5,
          replies: []
        }
      ]
    },
    {
      id: 'c-you',
      author: { id: 'u-you', name: 'You' },
      text:
        'I read this with my kids last night. My youngest asked why God would care about people ' +
        'when the sky is so big. We sat with verse 3 for a while and did not really answer her. ' +
        'Some questions are better kept open.',
      createdAt: ago(900),
      likes: 6,
      replies: [
        {
          id: 'r-samuel',
          author: { id: 'u-samuel', name: 'Samuel Kofi' },
          text:
            'This is the best way to read it, I think. Children ask the questions we have ' +
            'learned to answer too quickly.',
          createdAt: ago(800),
          likes: 1,
          replies: []
        },
        {
          id: 'r-priya',
          author: { id: 'u-priya', name: 'Priya Sharma' },
          text:
            'Your daughter asked the right question. Psalm 8 is basically that question ' +
            'held open for eight verses.',
          createdAt: ago(700),
          likes: 0,
          replies: []
        }
      ]
    },
    {
      id: 'c-samuel',
      author: { id: 'u-samuel', name: 'Samuel Kofi' },
      text:
        '“The moon and the stars, which you have set in place” — and then, in the very next ' +
        'breath, “what is man?” That order is the whole psalm to me.',
      createdAt: ago(25),
      likes: 0,
      replies: []
    },
    {
      id: 'c-ngozi',
      author: { id: 'u-ngozi', name: 'Ngozi Eze' },
      text:
        'I keep this one on my desk. The move from the heavens to a nursing infant in verse 2 ' +
        'is easy to miss on a first reading — strength established out of the mouths of ' +
        'children. It is the same pattern we see all through the gospels.',
      createdAt: ago(3000),
      likes: 72,
      replies: [
        {
          id: 'r-tunde',
          author: { id: 'u-tunde', name: 'Tunde Balogun' },
          text:
            'Verse 2 is the one I always forget, and it might be the most surprising line ' +
            'in the psalm.',
          createdAt: ago(2900),
          likes: 8,
          replies: []
        },
        {
          id: 'r-amara-gone',
          author: { id: 'u-amara', name: 'Amara Okafor' },
          text: '',
          createdAt: ago(2800),
          likes: 0,
          deleted: true,
          replies: []
        },
        {
          id: 'r-priya-2',
          author: { id: 'u-priya', name: 'Priya Sharma' },
          text:
            'I read it as a royal psalm — humanity crowned as a kind of king over creation, ' +
            'and failing, and the psalm still trusting the crown.',
          createdAt: ago(2600),
          likes: 3,
          replies: []
        },
        {
          id: 'r-mateo',
          author: { id: 'u-mateo', name: 'Mateo Rivera' },
          text:
            'Same. “Out of the mouths of children” is not the line you expect after the ' +
            'heavens are described.',
          createdAt: ago(2000),
          likes: 0,
          replyToName: 'Tunde Balogun',
          replies: []
        }
      ]
    },
    {
      id: 'c-tunde',
      author: { id: 'u-tunde', name: 'Tunde Balogun' },
      text:
        'Short psalm, long echo. “How majestic is your name in all the earth” is a line I pray ' +
        'before work now. It reframes the whole day.',
      createdAt: ago(400),
      likes: 12,
      edited: true,
      replies: []
    },
    {
      id: 'c-priya',
      author: { id: 'u-priya', name: 'Priya Sharma' },
      text:
        'Does anyone else read verse 5 as a callback to Genesis 1? Crowned with glory and honour, ' +
        'made a little lower than the heavenly beings — it feels like the garden again, and like ' +
        'a promise of what is coming.',
      createdAt: ago(2000),
      likes: 9,
      replies: [
        {
          id: 'r-grace-2',
          author: { id: 'u-grace', name: 'Grace Mensah' },
          text:
            'The garden again, yes — and Romans 8 picks it up later. Creation waiting for the ' +
            'children of God to be revealed.',
          createdAt: ago(1900),
          likes: 2,
          replies: []
        }
      ]
    },
    {
      id: 'c-mateo',
      author: { id: 'u-mateo', name: 'Mateo Rivera' },
      text:
        'New here. This is the first psalm I have read slowly in years. The comments helped — ' +
        'thank you all for leaving the door open.',
      createdAt: ago(7200),
      likes: 3,
      replies: []
    }
  ];
})();
