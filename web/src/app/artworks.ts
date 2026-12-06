export interface Artwork {
  id: number;
  title: string;
  description: string;
  images: string[];
}

// Add image files under web/src/assets and reference them here as assets/filename.ext.
export const ARTWORKS: Artwork[] = [
  {
    id: 1,
    title: 'Peacock in Jewel Tones',
    description: 'Framed Kinusaiga art with layered fabric and peacock detail',
    images: ['assets/sample1.jpeg']
  },
  {
    id: 2,
    title: 'Elephant & Lotus',
    description: 'Handcrafted framed textile art with lotus blossoms',
    images: ['assets/sample2.jpeg']
  },
  {
    id: 3,
    title: 'Wildflower Reverie',
    description: 'A botanical study in layered petals, soft linen and warm autumn color.',
    images: ['assets/wildflower-reverie.svg']
  },
  {
    id: 4,
    title: 'Moonlit Heron',
    description: 'A quiet evening scene in deep indigo, sage and carefully placed fabric shapes.',
    images: ['assets/moonlit-heron.svg']
  },
  {
    id: 5,
    title: 'Poppy in Terracotta',
    description: 'A bold poppy composition in soft clay, cream and sage fabric.',
    images: ['assets/poppy-terracotta.svg']
  },
  {
    id: 6,
    title: 'Finch Among Leaves',
    description: 'A quiet songbird framed by layered indigo and moss-green leaves.',
    images: ['assets/finch-among-leaves.svg']
  }
];
