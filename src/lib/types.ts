export type CardFieldKey = 'photo' | 'name' | 'rollNumber' | 'className' | 'classCode';

export interface CardField {
  key: CardFieldKey;
  enabled: boolean;
  /** Center position, % of card width/height */
  x: number;
  y: number;
  /** Text size in px at the 428px-wide base preview (ignored for photo) */
  fontSize: number;
  color: string;
  /** Photo box only — % of card width/height */
  width?: number;
  height?: number;
}

export interface DesignLayout {
  fields: CardField[];
}

export const CARD_FIELD_LABELS: Record<CardFieldKey, string> = {
  photo: 'Photo',
  name: 'Name',
  rollNumber: 'Roll number',
  className: 'Class name',
  classCode: 'Class code',
};

/** CR80 card ratio: 85.6mm x 54mm */
export const CARD_RATIO = 54 / 85.6;
/** Base preview width in px that fontSize values are relative to */
export const CARD_BASE_WIDTH = 428;

export const DEFAULT_LAYOUT: DesignLayout = {
  fields: [
    { key: 'photo', enabled: true, x: 18, y: 48, fontSize: 0, color: '#000000', width: 24, height: 56 },
    { key: 'name', enabled: true, x: 62, y: 34, fontSize: 20, color: '#111111' },
    { key: 'rollNumber', enabled: true, x: 62, y: 50, fontSize: 15, color: '#333333' },
    { key: 'className', enabled: true, x: 62, y: 64, fontSize: 14, color: '#333333' },
    { key: 'classCode', enabled: true, x: 62, y: 77, fontSize: 12, color: '#555555' },
  ],
};

export interface ClassDTO {
  id: number;
  name: string;
  code: string;
  designUrl: string | null;
  designLayout: DesignLayout | null;
  studentCount: number;
}

export interface StudentDTO {
  id: number;
  studentId: string;
  name: string;
  rollNumber: string;
  active: boolean;
  photoUrl: string | null;
  rfidTag: string | null;
  printedAt: string | null;
  classId: number;
}

export interface StudentWithClassDTO extends StudentDTO {
  className: string;
  classCode: string;
}

export interface ClassOption {
  id: number;
  name: string;
  code: string;
}
