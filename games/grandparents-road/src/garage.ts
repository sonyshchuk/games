export type ItemId = 'horn-duck' | 'paint-yellow' | 'crown' | 'aerial' | 'paint-mint' | 'horn-cow' | 'fins' | 'stickers' | 'paint-raspberry' | 'horn-opera' | 'hat' | 'paint-quilt';
export interface Item { id: ItemId; stars: number; name: string; slot: 'horn' | 'paint' | 'roof' | 'aerial' | 'fins' | 'stickers'; color?: number }
export const GARAGE: Item[] = [
  { id: 'horn-duck', stars: 1, name: 'Duck horn', slot: 'horn' }, { id: 'paint-yellow', stars: 2, name: 'Sunny yellow', slot: 'paint', color: 0xffcf3a }, { id: 'crown', stars: 3, name: 'Crown', slot: 'roof' }, { id: 'aerial', stars: 4, name: 'Pom-pom aerial', slot: 'aerial' },
  { id: 'paint-mint', stars: 5, name: 'Mint', slot: 'paint', color: 0x8fe0c0 }, { id: 'horn-cow', stars: 6, name: 'Cow horn', slot: 'horn' }, { id: 'fins', stars: 7, name: 'Rocket fins', slot: 'fins' }, { id: 'stickers', stars: 8, name: 'Flower power', slot: 'stickers' },
  { id: 'paint-raspberry', stars: 9, name: 'Raspberry', slot: 'paint', color: 0xe0447c }, { id: 'horn-opera', stars: 10, name: 'Opera horn', slot: 'horn' }, { id: 'hat', stars: 11, name: 'Propeller hat', slot: 'roof' }, { id: 'paint-quilt', stars: 12, name: "Grandma's quilt", slot: 'paint' },
];
