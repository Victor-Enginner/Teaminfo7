import { AmbientBackdrop } from "./ambient-backdrop";
import ChalkboardMathsField from "./chalkboard-field";

export function MathBackdrop() {
  return (
    <AmbientBackdrop className="ambient-compare">
      <ChalkboardMathsField
        background="transparent" ink="#cfd8d2" speed={35} scale={130}
        rewrites={8}
        advanced={{ density: 70, sketchCount: 60, dotCount: 180, inkOpacity: 100 }}
      />
    </AmbientBackdrop>
  );
}
