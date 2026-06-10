import { CARD_BASE_WIDTH, CARD_RATIO, DesignLayout } from '@/lib/types';

export interface CardData {
  name: string;
  rollNumber: string;
  className: string;
  classCode: string;
  photoUrl: string | null;
}

interface CardPreviewProps {
  designUrl: string;
  layout: DesignLayout;
  data: CardData;
  /** Rendered width in px — fonts scale relative to the 428px base */
  width: number;
}

export default function CardPreview({ designUrl, layout, data, width }: CardPreviewProps) {
  const scale = width / CARD_BASE_WIDTH;
  const height = width * CARD_RATIO;

  const textValue = (key: string): string => {
    switch (key) {
      case 'name': return data.name;
      case 'rollNumber': return data.rollNumber;
      case 'className': return data.className;
      case 'classCode': return data.classCode;
      default: return '';
    }
  };

  return (
    <div
      className="relative overflow-hidden"
      style={{ width, height }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={designUrl}
        alt="Card design"
        className="absolute inset-0 w-full h-full object-fill"
      />

      {layout.fields.filter((f) => f.enabled).map((field) => {
        if (field.key === 'photo') {
          if (!data.photoUrl) return null;
          return (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={field.key}
              src={data.photoUrl}
              alt={data.name}
              className="absolute object-cover"
              style={{
                left: `${field.x}%`,
                top: `${field.y}%`,
                width: `${field.width ?? 24}%`,
                height: `${field.height ?? 56}%`,
                transform: 'translate(-50%, -50%)',
              }}
            />
          );
        }

        return (
          <span
            key={field.key}
            className="absolute whitespace-nowrap font-semibold leading-none"
            style={{
              left: `${field.x}%`,
              top: `${field.y}%`,
              transform: 'translate(-50%, -50%)',
              fontSize: field.fontSize * scale,
              color: field.color,
            }}
          >
            {textValue(field.key)}
          </span>
        );
      })}
    </div>
  );
}
