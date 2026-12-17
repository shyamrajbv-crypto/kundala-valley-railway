// Cast cards for "The Lost Train of Munnar" (Kundala Valley Railway, 1902-1924).
// All characters follow the locked body plan (#FCF9F4 head, shaped heads, noodle limbs, #160C0E outline).
import type { CharSpec } from './draw';

const BASE = {
  eyes: 'half' as const,
  mouth: 'line' as const,
  brow: 0.1,
  armL: 0.25,
  armR: 0.25,
  legL: 0,
  legR: 0,
};

export const PLUCKER_A: CharSpec = {
  ...BASE,
  coat: '#9E342E',
  trousers: '#D67B3A',
  accent: '#C94236',
  outfit: 'plucker',
  hat: 'kerchief',
  hatCol: '#D49A34',
  headShape: 'egg',
  bodyShape: 'bell',
  headTilt: 3,
  shoes: 'sandal',
};

export const PLUCKER_B: CharSpec = {
  ...BASE,
  coat: '#2F6E64',
  trousers: '#B84A39',
  accent: '#3E8278',
  outfit: 'plucker',
  hat: 'kerchief',
  hatCol: '#C8563E',
  headShape: 'bean',
  bodyShape: 'bell',
  headTilt: -3,
  shoes: 'sandal',
};

export const PLANTER: CharSpec = {
  ...BASE,
  coat: '#B69D6E',
  trousers: '#9A8358',
  accent: '#5E341D',
  outfit: 'planter',
  hat: 'pith',
  hatCol: '#EAE0C4',
  mustache: true,
  headShape: 'squircle',
  bodyShape: 'barrel',
  headTilt: 2,
  propR: 'scroll',
};

export const WORKER_A: CharSpec = {
  ...BASE,
  coat: '#7E5E44',
  trousers: '#EDE6D4',
  accent: '#F2ECE0',
  outfit: 'kerala',
  hat: 'headcloth',
  hatCol: '#F2ECE0',
  headShape: 'bean',
  bodyShape: 'bean',
  headTilt: -2,
  shoes: 'sandal',
  propR: 'hammer',
};

export const WORKER_B: CharSpec = {
  ...BASE,
  coat: '#4A5F70',
  trousers: '#EAE2CE',
  accent: '#D85E42',
  outfit: 'kerala',
  hat: 'headcloth',
  hatCol: '#E6DBC2',
  headShape: 'egg',
  bodyShape: 'bean',
  headTilt: 2,
  shoes: 'sandal',
};

export const DRIVER: CharSpec = {
  ...BASE,
  coat: '#3B5673',
  trousers: '#EFE8D6',
  accent: '#E8DEC6',
  outfit: 'kerala',
  hat: 'headcloth',
  hatCol: '#F4EFE2',
  mustache: true,
  headShape: 'bean',
  bodyShape: 'bean',
  headTilt: -3,
  shoes: 'sandal',
  propR: 'stick',
};

export const LAUGHER_A: CharSpec = {
  ...BASE,
  coat: '#8E4836',
  trousers: '#F2EBDC',
  accent: '#E8DEC4',
  outfit: 'kerala',
  hat: 'headcloth',
  hatCol: '#EFE8D4',
  mustache: true,
  headShape: 'egg',
  bodyShape: 'stout',
  headTilt: 4,
  shoes: 'sandal',
};

export const LAUGHER_B: CharSpec = {
  ...BASE,
  coat: '#4C6E52',
  trousers: '#EBE4D2',
  accent: '#D89E3C',
  outfit: 'kerala',
  hat: 'none',
  hairStyle: 'side',
  hairCol: '#1C1614',
  headShape: 'squircle',
  bodyShape: 'bean',
  headTilt: -4,
  shoes: 'sandal',
};

export const ENGINEER: CharSpec = {
  ...BASE,
  coat: '#2A303C',
  trousers: '#242934',
  accent: '#9C2E28',
  outfit: 'eng',
  hat: 'peaked',
  hatCol: '#242934',
  mustache: true,
  soot: true,
  headShape: 'squircle',
  bodyShape: 'barrel',
  headTilt: 2,
};

export const ROPE_A: CharSpec = {
  ...BASE,
  coat: '#6E5A46',
  trousers: '#EFE8D6',
  accent: '#D8C9A8',
  outfit: 'kerala',
  hat: 'headcloth',
  hatCol: '#EFE8D4',
  headShape: 'bean',
  bodyShape: 'bean',
  headTilt: -2,
  shoes: 'sandal',
};

export const ROPE_B: CharSpec = {
  ...BASE,
  coat: '#566470',
  trousers: '#EAE2CE',
  accent: '#C46444',
  outfit: 'kerala',
  hat: 'headcloth',
  hatCol: '#E6DBC2',
  headShape: 'egg',
  bodyShape: 'bean',
  headTilt: 3,
  shoes: 'sandal',
};
