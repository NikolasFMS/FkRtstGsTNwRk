export interface MarkerColor {
  id: string;
  hex: string;
  ru: string;
  en: string;
  lightText?: boolean;
}

// Authentic 12 marker colors from "A Fake Artist Goes to New York" (Page 2 of rules)
export const MARKER_COLORS: MarkerColor[] = [
  {id: 'red', hex: '#E61919', ru: 'Красный', en: 'Red', lightText: true},
  {id: 'cyan', hex: '#00AEEF', ru: 'Голубой', en: 'Cyan', lightText: true},
  {id: 'orange', hex: '#FF7A00', ru: 'Оранжевый', en: 'Orange', lightText: true},
  {id: 'emerald', hex: '#00897B', ru: 'Изумрудный', en: 'Teal', lightText: true},
  {id: 'magenta', hex: '#EC008C', ru: 'Малиновый', en: 'Magenta', lightText: true},
  {id: 'cobalt', hex: '#1E50D8', ru: 'Синий', en: 'Cobalt', lightText: true},
  {id: 'yellow', hex: '#F2C500', ru: 'Жёлтый', en: 'Yellow', lightText: false},
  {id: 'purple', hex: '#6A28C7', ru: 'Фиолетовый', en: 'Purple', lightText: true},
  {id: 'lime', hex: '#5EB332', ru: 'Салатовый', en: 'Lime', lightText: true},
  {id: 'brown', hex: '#7B3F00', ru: 'Коричневый', en: 'Brown', lightText: true},
  {id: 'orchid', hex: '#B829B8', ru: 'Сиреневый', en: 'Orchid', lightText: true},
  {id: 'black', hex: '#222228', ru: 'Чёрный', en: 'Black', lightText: true},
];

export function getMarkerById(id: string): MarkerColor {
  return MARKER_COLORS.find((m) => m.id === id) ?? MARKER_COLORS[0];
}
