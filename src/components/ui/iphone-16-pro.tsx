import { useId, type SVGProps } from "react";
export interface Iphone16ProProps extends SVGProps<SVGSVGElement> {
  width?: number;
  height?: number;
  src?: string;
}
export function Iphone16Pro({
  width = 200,
  height = 400,
  src,
  ...props
}: Iphone16ProProps) {
  const id = useId();
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 200 400"
      fill="none"
      {...props}
    >
      <defs>
        <clipPath id={id}>
          <rect x="14.08" y="12.81" width="171.98" height="374.37" rx="24.62" />
        </clipPath>
        <linearGradient id={id + "edge"} x2="1" y2="1">
          <stop stopColor="#fff" />
          <stop offset=".28" stopColor="#353939" />
          <stop offset=".69" stopColor="#898b8b" />
          <stop offset="1" stopColor="#171818" />
        </linearGradient>
      </defs>
      <path
        d="M5 85v18m0 14v29m0 9v28m190-55v46"
        stroke="#888"
        style={{ strokeWidth: 3 }}
      />
      <rect
        x="6"
        y="5"
        width="188"
        height="390"
        rx="32"
        stroke={"url(#" + id + "edge)"}
        style={{ strokeWidth: 4 }}
        fill="black"
      />
      <rect
        x="14.08"
        y="12.81"
        width="171.98"
        height="374.37"
        rx="24.62"
        fill="currentColor"
      />
      {src && (
        <image
          href={src}
          x="14.08"
          y="12.81"
          width="171.98"
          height="374.37"
          preserveAspectRatio="xMidYMid slice"
          clipPath={"url(#" + id + ")"}
        />
      )}
      <path
        fill="#000"
        d="M119.61,33.86h-38.93c-10.48-.18-10.5-15.78,0-15.96,0,0,38.93,0,38.93,0,4.41,0,7.98,3.57,7.98,7.98,0,4.41-3.57,7.98-7.98,7.98Z"
      />
      <circle cx="118" cy="26" r="3" fill="#10132c" />
    </svg>
  );
}
