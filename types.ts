export type LShapePoint = {
  id: number;
  lat: number;
  lon: number;
  ordre: number;
};

export type LStopPoint = {
  id: string;
  nom: string;
  lat: number;
  lon: number;
  ordre: number;
};

export type AlertConfig = {
  //icon: keyof typeof Ionicons.glyphMap;
  accentColor: string;
  label: string;
  message: string;
};

export type L_Shape = LShapePoint[];
export type L_Stop = LStopPoint[];
