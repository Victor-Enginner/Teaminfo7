"use client";
// O seletor controla o prazo, o preço e o destino do checkout.
import { useId } from "react";
import styled from "styled-components";
const Group = styled.div`
  display: flex;
  position: relative;
  padding: 5px;
  border-radius: 18px;
  backdrop-filter: blur(12px);
  background: #ffffff0d;
  box-shadow:
    inset 1px 1px 4px #fff3,
    inset -1px -1px 6px #0005;
  isolation: isolate;
  label {
    flex: 1;
    position: relative;
    display: grid;
    place-items: center;
    color: #ddd;
    cursor: pointer;
    font: 600 clamp(12px, 1.1vw, 16px) Arial;
    height: 48px;
  }
  input {
    position: absolute;
    opacity: 0;
    width: 100%;
    height: 100%;
    cursor: pointer;
  }
  label:has(:focus-visible) {
    outline: 2px solid white;
    border-radius: 14px;
  }
  label:has(:checked) {
    color: white;
  }
  .glass-glider {
    position: absolute;
    inset: 5px auto 5px 5px;
    border-radius: 14px;
    background: linear-gradient(
      135deg,
      color-mix(in srgb, var(--tone) 30%, #101010),
      #151718
    );
    box-shadow:
      0 0 16px color-mix(in srgb, var(--tone) 18%, transparent),
      inset 0 0 0 1px var(--tone);
    z-index: -1;
    transition: transform 0.4s cubic-bezier(0.2, 1.2, 0.4, 1);
  }
  @media (prefers-reduced-motion: reduce) {
    .glass-glider {
      transition: none;
    }
  }
`;
export default function Radio({
  labels,
  value,
  onChange,
  title,
}: {
  labels: string[];
  value: number;
  onChange: (i: number) => void;
  title: string;
}) {
  const id = useId();
  return (
    <Group role="radiogroup" aria-label={title}>
      {labels.map((label, i) => (
        <label key={label}>
          <input
            type="radio"
            name={id}
            checked={i === value}
            onChange={() => onChange(i)}
          />
          {label}
        </label>
      ))}
      <span
        className="glass-glider"
        style={{
          width: "calc((100% - 10px) / " + labels.length + ")",
          transform: "translateX(" + value * 100 + "%)",
        }}
      />
    </Group>
  );
}
