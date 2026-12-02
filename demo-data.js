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
        'The line length is the first thing I noticed. Sixty-five characters and I stop losing ' +
        'my place every few lines. I did not realise how much effort the old layout was costing me.',
      createdAt: ago(2880),
      likes: 128,
      replies: [
        {
          id: 'r-daniel',
          author: { id: 'u-daniel', name: 'Daniel Tetteh' },
          text:
            'I read most long articles on my phone, and that is where the difference is clearest. ' +
            'The old page assumed a wide desktop column, so on a phone it either shrank the text ' +
            'to nothing or forced me to scroll sideways. Full-width lines on a small screen are ' +
            'the worst of both: your eye travels far enough that it forgets where the line started. ' +
            'The new measure fixes that more than any typography choice does.',
          createdAt: ago(2760),
          likes: 12,
          replies: []
        },
        {
          id: 'r-ngozi',
          author: { id: 'u-ngozi', name: 'Ngozi Eze' },
          text:
            'The measure does more for comprehension than any font choice here. You notice ' +
            'typefaces; you feel line length.',
          createdAt: ago(2500),
          likes: 4,
          replies: []
        },
        {
          id: 'r-grace',
          author: { id: 'u-grace', name: 'Grace Mensah' },
          text: 'Measure, not typeface. That distinction is going to stay with me. Thank you.',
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
        'A short note on what changed, because it is easy to miss in the screenshots:\n\n' +
        '• line length capped at about 65 characters\n' +
        '• body text up to 18px on mobile\n' +
        '• links underlined instead of colour-only\n' +
        '• one column that never widens past the measure\n\n' +
        'The part I keep thinking about is that restraint is not the absence of design — ' +
        'it is the hard part of it.\n\n' +
        'The type scale is documented here if you want the numbers: ' +
        'https://developer.mozilla.org/en-US/docs/Web/CSS/font-size',
      createdAt: ago(1500),
      likes: 41,
      liked: true,
      replies: [
        {
          id: 'r-amara',
          author: { id: 'u-amara', name: 'Amara Okafor' },
          text:
            'Saved the link. The 65-character rule is doing a lot of work on mobile — I had never ' +
            'seen a number attached to why long lines feel tiring.',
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
        'I read a full long-form piece on my phone last night without pinching to zoom once. ' +
        'That has not happened in years.',
      createdAt: ago(900),
      likes: 6,
      replies: [
        {
          id: 'r-samuel',
          author: { id: 'u-samuel', name: 'Samuel Kofi' },
          text:
            'Same. Zooming had become muscle memory — I did not notice I was doing it until I stopped.',
          createdAt: ago(800),
          likes: 1,
          replies: []
        },
        {
          id: 'r-priya',
          author: { id: 'u-priya', name: 'Priya Sharma' },
          text:
            'We adapt to bad defaults quickly, and then assume the friction is our own ' +
            'attention span.',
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
        'Short lines, generous spacing, no sidebar — and the page finally feels like it is on ' +
        'my side instead of competing with me.',
      createdAt: ago(25),
      likes: 0,
      replies: []
    },
    {
      id: 'c-ngozi',
      author: { id: 'u-ngozi', name: 'Ngozi Eze' },
      text:
        'The underline change matters more than it looks. I had stopped seeing links entirely — ' +
        'colour alone is easy to miss, and for anyone with even mild colour-vision differences ' +
        'it disappears completely. A quiet underline is not decoration; it is the signal.',
      createdAt: ago(3000),
      likes: 72,
      replies: [
        {
          id: 'r-tunde',
          author: { id: 'u-tunde', name: 'Tunde Balogun' },
          text:
            'Underlines also survive printing and screenshots, which colour cues never did.',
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
            'The contrast change is what I noticed first. Body text used to sit at the edge of ' +
            'readable on that grey — legible in theory, tiring after a paragraph.',
          createdAt: ago(2600),
          likes: 3,
          replies: []
        },
        {
          id: 'r-mateo',
          author: { id: 'u-mateo', name: 'Mateo Rivera' },
          text:
            'Same. I had stopped reading long pieces on that page without ever working out why.',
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
        'Small change, long echo. I have now read three articles on the new view and did not ' +
        'notice the interface once. That is the whole review, really.',
      createdAt: ago(400),
      likes: 12,
      edited: true,
      replies: []
    },
    {
      id: 'c-priya',
      author: { id: 'u-priya', name: 'Priya Sharma' },
      text:
        'Does anyone else find the new spacing makes long articles feel shorter? I keep checking ' +
        'how much is left and being surprised by how little.',
      createdAt: ago(2000),
      likes: 9,
      replies: [
        {
          id: 'r-grace-2',
          author: { id: 'u-grace', name: 'Grace Mensah' },
          text:
            'Yes — and I think it is the absence of the sidebars more than the type. Less to ' +
            'filter, so the reading takes less effort.',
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
        'New here. This is the first long read I have finished in months. The comments helped ' +
        'too — it felt less like shouting into a well.',
      createdAt: ago(7200),
      likes: 3,
      replies: []
    }
  ];
})();
