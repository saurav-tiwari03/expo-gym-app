import type { Slug } from 'react-native-body-highlighter';
import { bodyBack } from 'react-native-body-highlighter/dist/assets/bodyBack';
import { bodyFemaleBack } from 'react-native-body-highlighter/dist/assets/bodyFemaleBack';
import { bodyFemaleFront } from 'react-native-body-highlighter/dist/assets/bodyFemaleFront';
import { bodyFront } from 'react-native-body-highlighter/dist/assets/bodyFront';
import Svg, { Path } from 'react-native-svg';

/** Each view box fits its figure closely, without the package's wide margins. */
const FIGURES = {
  male: {
    front: { parts: bodyFront, x: 43, y: 90, width: 642, height: 1260 },
    back: { parts: bodyBack, x: 763, y: 90, width: 642, height: 1260 },
  },
  female: {
    front: { parts: bodyFemaleFront, x: -5, y: -10, width: 650, height: 1450 },
    back: { parts: bodyFemaleBack, x: 818, y: -10, width: 650, height: 1450 },
  },
};

/**
 * The package's shapes, drawn here because its own component makes every shape a button, which
 * would get in the way of scrolling.
 */
export function BodyFigure({
  sex,
  side,
  width,
  getColor,
}: {
  sex: 'male' | 'female';
  side: 'front' | 'back';
  width: number;
  getColor: (part: Slug) => string;
}) {
  const { parts, ...box } = FIGURES[sex][side];
  return (
    <Svg
      width={width}
      height={(width * box.height) / box.width}
      viewBox={`${box.x} ${box.y} ${box.width} ${box.height}`}>
      {parts.map(({ slug, path }) =>
        [...(path?.common ?? []), ...(path?.left ?? []), ...(path?.right ?? [])].map((shape) => (
          <Path key={shape} d={shape} fill={slug && getColor(slug)} />
        ))
      )}
    </Svg>
  );
}
