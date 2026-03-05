import { Exercise } from "./types";

export const EXERCISES: Exercise[] = [
  {
    id: '1',
    title: '4-7-8 Disanje',
    duration: '2 min',
    type: 'breathing',
    description: 'Smirite nervni sistem fokusiranim disanjem.',
    icon: 'Wind'
  },
  {
    id: '2',
    title: 'Brza Meditacija',
    duration: '3 min',
    type: 'meditation',
    description: 'Pronađite mir u trenutku tišine.',
    icon: 'Moon'
  },
  {
    id: '3',
    title: 'Dnevnik Zahvalnosti',
    duration: '1 min',
    type: 'journal',
    description: 'Zapišite tri stvari na kojima ste zahvalni danas.',
    icon: 'PenTool'
  },
  {
    id: '4',
    title: 'Istezanje Vrata',
    duration: '2 min',
    type: 'movement',
    description: 'Oslobodite napetost u ramenima i vratu.',
    icon: 'Activity'
  },
  {
    id: '5',
    title: 'Skeniranje Tijela',
    duration: '5 min',
    type: 'meditation',
    description: 'Fokusirajte se na svaki dio tijela i opustite se.',
    icon: 'Moon'
  },
  {
    id: '6',
    title: 'Pozitivne Afirmacije',
    duration: '2 min',
    type: 'journal',
    description: 'Ponovite tri pozitivne rečenice sebi.',
    icon: 'PenTool'
  }
];

export const MOOD_EMOJIS = [
  { emoji: '😔', label: 'Loše', score: 1 },
  { emoji: '😐', label: 'Onako', score: 2 },
  { emoji: '🙂', label: 'Dobro', score: 3 },
  { emoji: '😊', label: 'Odlično', score: 4 },
  { emoji: '🤩', label: 'Fantastično', score: 5 },
];
