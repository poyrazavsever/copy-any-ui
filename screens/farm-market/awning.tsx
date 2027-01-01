import Svg, { Path } from "react-native-svg";

type Props = { colors: [string, string]; width: number; height: number; stripes: number };

/** An awning from above: stripes that end in a row of round flaps. */
export function Awning({ colors, width, height, stripes }: Props) {
  const wide = width / stripes;
  const flap = wide / 2;
  const edge = height - flap;
  return (
    <Svg aria-hidden width={width} height={height}>
      {Array.from({ length: stripes }, (_, index) => index * wide).map((x, index) => (
        <Path
          key={x}
          d={`M${x} 0H${x + wide + 0.4}V${edge}A${flap} ${flap} 0 0 1 ${x} ${edge}Z`}
          fill={colors[index % 2]}
        />
      ))}
      {/* The hanging part is a little darker, so white flaps show on white too. */}
      <Path
        d={Array.from(
          { length: stripes },
          (_, index) =>
            `M${index * wide} ${edge - flap * 0.4}H${(index + 1) * wide}V${edge}A${flap} ${flap} 0 0 1 ${index * wide} ${edge}Z`,
        ).join("")}
        fill="#3D1548"
        fillOpacity={0.15}
      />
    </Svg>
  );
}
