// The book's content. Adding a page = drop a PNG in content/raw/ + add one spread here.
// Real pages from the sky-blue stitched sketchbook (content/raw/, order from content/raw/manifest.json).
// Each drawing faces its own real blank page (`NN-name-left`, shown as paper: alt ""). The plain paper
// (paper-blank) is still a placeholder.
// Notes and labels are drafts to replace with your own words.
import type { Book } from '../src/content/types';

/** The real blank left page for a drawing: shown as paper, so it has no alt text. */
const paper = (name: string) => ({ kind: 'art' as const, src: `${name}-left`, alt: '' });

export default {
  title: 'head in the clouds',
  volume: 'vol. 01',
  years: '2025–26',
  aspectRatio: 0.66,
  // Real cover photos (content/raw/cover-front.png, cover-back.png). Band colour from LAYOUT-v3.
  cover: { front: 'cover-front', back: 'cover-back', bandColor: '#1f5a52' },
  paper: 'paper-blank',
  intro: {
    left: ['vol. 01', '16 drawings'],
    right: 'small blue sketchbook. went everywhere with me.',
  },
  outro: {
    message: 'thanks for flipping',
    links: [{ label: 'portfolio', href: 'https://itsmedha.github.io/head-in-the-clouds/' }],
  },
  spreads: [
    {
      id: 'cat-and-fish',
      layout: 'single',
      left: paper('01-cat-and-fish'),
      right: {
        kind: 'art',
        src: '01-cat-and-fish',
        alt: "Ink drawing, turned sideways on the page: a cat's face with two fish held over its eyes like glasses, bubbles rising beside it and wavy lines in the corner.",
        uprightRotationDeg: 90,
      },
      notes: {
        drawing: 'a cat dreaming about dinner',
        learned: 'fish scales are just tiny arches',
        redo: 'the bubbles. too perfectly round.',
      },
      label: { title: 'Cat and fish', medium: 'ink' },
    },
    {
      id: 'sleeping-braids',
      layout: 'single',
      left: paper('02-sleeping-braids'),
      right: {
        kind: 'art',
        src: '02-sleeping-braids',
        alt: 'Ink drawing, turned sideways: a sleeping girl with two long braids curling around her, framed by leafy branches.',
        uprightRotationDeg: 90,
      },
      notes: {
        drawing: 'braids that grew into the garden',
        learned: 'hatching direction makes hair feel heavy',
        redo: 'the left hand disappears',
      },
      label: { title: 'Sleeping braids', medium: 'ink' },
    },
    {
      id: 'koi-portrait',
      layout: 'single',
      left: paper('03-koi-portrait'),
      right: {
        kind: 'art',
        src: '03-koi-portrait',
        alt: "Ink drawing, turned sideways: a woman's face among large petals, with a small koi fish beneath her chin.",
        uprightRotationDeg: 90,
      },
      notes: {
        drawing: 'koi pond, but make it a portrait',
        learned: 'big petals frame a face nicely',
        redo: 'the fish could swim closer',
      },
      label: { title: 'Koi portrait', medium: 'ink' },
      arrows: [{ note: 'redo', side: 'right', x: 76, y: 90 }],
    },
    {
      id: 'otter-and-flower',
      layout: 'full-bleed',
      image: {
        src: '04-otter-and-flower',
        alt: 'Ink drawing across both pages: an otter floating on its back, holding a flower whose long petals stream out over the spread.',
      },
      notes: {
        drawing: 'an otter holding the sun',
        learned: 'long lines carry across the gutter',
        redo: 'the paws. paws are hard.',
      },
      label: { title: 'Otter and flower', medium: 'ink' },
    },
    {
      id: 'modernisation-girl',
      layout: 'single',
      left: paper('05-modernisation-girl'),
      right: {
        kind: 'art',
        src: '05-modernisation-girl',
        alt: 'Collage: a girl with long red hair drawn over pages of printed text, her hair sweeping across the words.',
      },
      notes: {
        drawing: 'drawing over an old essay',
        learned: 'red ink hides text, mostly',
        redo: 'let more words peek through',
      },
      label: { title: 'Modernisation girl', medium: 'ink on printed pages' },
    },
    {
      id: 'golden-hair',
      layout: 'single',
      left: paper('06-golden-hair'),
      right: {
        kind: 'art',
        src: '06-golden-hair',
        alt: 'Flowing golden hair drawn in dense ink lines over a painted blue background.',
      },
      notes: {
        drawing: 'hair as a river',
        learned: 'one line, then the next, slowly',
        redo: 'the blue went streaky',
      },
      label: { title: 'Golden hair', medium: 'ink + paint' },
    },
    {
      id: 'shadow-creature',
      layout: 'single',
      left: paper('07-shadow-creature'),
      right: {
        kind: 'art',
        src: '07-shadow-creature',
        alt: 'Ink drawing: a horned shadow creature rising out of a tree stump, smoke curling around it and small flowers below.',
      },
      notes: {
        drawing: 'what lives in the old stump',
        learned: 'scribbles make good shadows',
        redo: 'the flowers feel too tidy',
      },
      label: { title: 'Shadow creature', medium: 'ink' },
    },
    {
      id: 'spider-girl',
      layout: 'single',
      left: paper('08-spider-girl'),
      right: {
        kind: 'art',
        src: '08-spider-girl',
        alt: 'Framed ink portrait of a girl with a short fringe, small spiders crawling over her face and hand.',
      },
      notes: {
        drawing: 'spiders on a quiet sunday',
        learned: 'a border turns it into a frame',
        redo: 'the eyes are uneven. on purpose?',
      },
      label: { title: 'Spider girl', medium: 'ink' },
    },
    {
      id: 'face-in-the-hill',
      layout: 'single',
      left: paper('09-face-in-the-hill'),
      right: {
        kind: 'art',
        src: '09-face-in-the-hill',
        alt: "Ink drawing: a woman's sleeping face formed by a grassy hillside, a path running past her and bare trees above.",
      },
      notes: {
        drawing: 'the hill was sleeping',
        learned: 'grass is a hundred tiny ticks',
        redo: 'the path loses its way',
      },
      label: { title: 'Face in the hill', medium: 'ink' },
    },
    {
      id: 'archer-dancer',
      layout: 'single',
      left: paper('10-archer-dancer'),
      right: {
        kind: 'art',
        src: '10-archer-dancer',
        alt: 'Ink drawing: a dancer in a wide hat caught mid-step, arrows flying around and through her.',
      },
      notes: {
        drawing: 'a dancer dodging arrows',
        learned: 'tilted hips sell the movement',
        redo: 'more arrows, more chaos',
      },
      label: { title: 'Archer dancer', medium: 'ink' },
    },
    {
      id: 'globe-and-suitcase',
      layout: 'single',
      left: paper('11-globe-and-suitcase'),
      right: {
        kind: 'art',
        src: '11-globe-and-suitcase',
        alt: 'A stippled globe standing on an old suitcase, with a paper crane, planets and mushrooms sketched lightly around it.',
      },
      notes: {
        drawing: 'packing for everywhere at once',
        learned: 'stippling takes forever. worth it.',
        redo: 'finish the pencil bits',
      },
      label: { title: 'Globe and suitcase', medium: 'pencil + ink' },
    },
    {
      id: 'save-your-tears',
      layout: 'single',
      left: paper('12-save-your-tears'),
      right: {
        kind: 'art',
        src: '12-save-your-tears',
        alt: "Blue lettering reading 'Save your tears for another day' above a woman in profile, blue mushrooms growing from her neck.",
      },
      notes: {
        drawing: 'a song stuck in my head',
        learned: 'blue marker bleeds, plan for it',
        redo: 'the lettering spacing',
      },
      label: { title: 'Save your tears', medium: 'ink + blue marker' },
      arrows: [{ note: 'learned', side: 'right', x: 62, y: 62 }],
    },
    {
      id: 'a-dreamer',
      layout: 'single',
      left: paper('13-a-dreamer'),
      right: {
        kind: 'art',
        src: '13-a-dreamer',
        alt: "A woman with flowing hair and a sun-like crown, covered in floral patterns, beside the words 'A dreamer, that's what she was.'",
      },
      notes: {
        drawing: "a dreamer, that's what she was",
        learned: 'patterns can be clothing',
        redo: 'the right arm is too long',
      },
      label: { title: 'A dreamer', medium: 'ink + purple pen' },
    },
    {
      id: 'rain-garden',
      layout: 'single',
      left: paper('14-rain-garden'),
      right: {
        kind: 'art',
        src: '14-rain-garden',
        alt: 'Watercolour and ink: two faces in profile under rain clouds, crowned with flowers, vines growing from their mouths into the water below.',
      },
      notes: {
        drawing: 'two moods, one rainy day',
        learned: 'let watercolour run, then ink',
        redo: 'the clouds got muddy',
      },
      label: { title: 'Rain garden', medium: 'watercolour + ink' },
    },
    {
      id: 'pencil-curls',
      layout: 'single',
      left: paper('15-pencil-curls'),
      right: {
        kind: 'art',
        src: '15-pencil-curls',
        alt: 'A light pencil sketch of a face with closed eyes, curls drifting loosely around it.',
      },
      notes: {
        drawing: 'just curls, no plan',
        learned: 'light pencil keeps it breathing',
        redo: 'maybe finish it one day',
      },
      label: { title: 'Pencil curls', medium: 'pencil' },
    },
    {
      id: 'red-and-black',
      layout: 'single',
      left: paper('16-red-and-black'),
      right: {
        kind: 'art',
        src: '16-red-and-black',
        alt: 'A small card glued to the page: a face half in red paint and half in black ink, with a heart-shaped bun.',
      },
      notes: {
        drawing: 'half loud, half quiet',
        learned: 'red paint over ink smudges',
        redo: 'glue it down straighter',
      },
      label: { title: 'Red and black', medium: 'ink + red paint' },
    },
  ],
} satisfies Book;
