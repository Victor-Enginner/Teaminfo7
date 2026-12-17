"use client";

import {
  useCallback,
  useId,
  useState,
  type MouseEvent,
  type ReactElement,
} from "react";
import { Zap } from "lucide-react";
import { cn } from "@/lib/utils";

/* -------------------------------------------------------------------------- */
/*                                Types & Props                               */
/* -------------------------------------------------------------------------- */

export interface NetworkNodeItem {
  id: string;
  name: string;
  symbol: string;
  badge: string;
  type: string;
  latency: string;
  tps?: string;
  gasPrice?: string;
  color: string;
  accentBg: string;
  icon: (props: { className?: string }) => ReactElement;
  position: { top: number; left: number };
  description: string;
}

export interface CircuitConfig {
  pulseDuration?: number;
  baseColor?: string;
  activeColor?: string;
  showPulses?: boolean;
}

export interface FlashCircuitHubProps {
  className?: string;
  networkNodes?: NetworkNodeItem[];
  circuitConfig?: CircuitConfig;
  onNodeSelect?: (node: NetworkNodeItem) => void;
}

/* -------------------------------------------------------------------------- */
/*                               Network Icons                                */
/* -------------------------------------------------------------------------- */

export function SolanaIcon({ className = "w-4 h-4" }: { className?: string }): ReactElement {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none">
      <defs>
        <linearGradient id="solGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#00FFA3" />
          <stop offset="100%" stopColor="#DC1FFF" />
        </linearGradient>
      </defs>
      <path
        d="M5.5 6.5h13l-3 4h-13l3-4zm0 9h13l-3 4h-13l3-4zm-3-4.5h13l3-4h-13l-3 4z"
        fill="url(#solGrad)"
      />
    </svg>
  );
}

export function BaseIcon({ className = "w-4 h-4" }: { className?: string }): ReactElement {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none">
      <defs>
        <radialGradient id="baseSphere" cx="35%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#93C5FD" />
          <stop offset="45%" stopColor="#2563EB" />
          <stop offset="90%" stopColor="#1E3A8A" />
          <stop offset="100%" stopColor="#0F172A" />
        </radialGradient>
      </defs>
      <circle cx="12" cy="12" r="10" fill="url(#baseSphere)" />
      <circle cx="9" cy="9" r="3.5" fill="#FFFFFF" fillOpacity="0.4" />
    </svg>
  );
}

export function UsdtIcon({ className = "w-4 h-4" }: { className?: string }): ReactElement {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none">
      <circle cx="12" cy="12" r="10" fill="#26A17B" />
      <path
        d="M13.2 8.5V6.8h-2.4v1.7c-3.1.2-5.4.9-5.4 1.8 0 .8 2.3 1.5 5.4 1.7v5.2h2.4v-5.2c3.1-.2 5.4-.9 5.4-1.7 0-.9-2.3-1.6-5.4-1.8zm0 2.4c-2.3-.1-4-.5-4-.9s1.7-.8 4-.9v1.8z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

export function EthereumIcon({ className = "w-4 h-4" }: { className?: string }): ReactElement {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none">
      <path d="M11.944 2L5 13.528l6.944 4.103 6.944-4.103L11.944 2z" fill="#8A92B2" />
      <path d="M11.944 2v15.631l6.944-4.103L11.944 2z" fill="#62688F" />
      <path d="M11.944 18.789L5 14.673l6.944 9.327 6.944-9.327-6.944 4.116z" fill="#8A92B2" />
      <path d="M11.944 18.789v9.211l6.944-9.327-6.944.116z" fill="#62688F" />
    </svg>
  );
}

export function BnbIcon({ className = "w-4 h-4" }: { className?: string }): ReactElement {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none">
      <circle cx="12" cy="12" r="10" fill="#181A20" stroke="#F0B90B" strokeWidth="1.5" />
      <path
        d="M12 6.5l2.2 2.2-2.2 2.2-2.2-2.2L12 6.5zm-3.8 3.8l2.2 2.2-2.2 2.2-2.2-2.2 2.2-2.2zm7.6 0l2.2 2.2-2.2 2.2-2.2-2.2 2.2-2.2zm-3.8 3.8l2.2 2.2-2.2 2.2-2.2-2.2 2.2-2.2z"
        fill="#F0B90B"
      />
    </svg>
  );
}

export function ArbitrumIcon({ className = "w-4 h-4" }: { className?: string }): ReactElement {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none">
      <circle cx="12" cy="12" r="10" fill="#1B2B48" stroke="#28A0F0" strokeWidth="1.5" />
      <path
        d="M12 6l-5 8.5h2.5l2.5-4.2 2.5 4.2h2.5L12 6zm-1.8 6.5l-1.4 2.5h6.4l-1.4-2.5h-3.6z"
        fill="#28A0F0"
      />
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/*                               Default Nodes                                */
/* -------------------------------------------------------------------------- */

export const DEFAULT_NETWORK_NODES: NetworkNodeItem[] = [
  {
    id: "solana",
    name: "Solana",
    symbol: "SOL",
    badge: "L1 Network",
    type: "Proof of History",
    latency: "400ms",
    tps: "65,000",
    gasPrice: "< $0.001",
    color: "#00FFA3",
    accentBg: "rgba(0, 255, 163, 0.12)",
    icon: SolanaIcon,
    position: { left: 18, top: 25 },
    description: "High speed, low fee settlement for decentralized applications.",
  },
  {
    id: "base",
    name: "Base",
    symbol: "BASE",
    badge: "L2 OP Stack",
    type: "Optimistic Rollup",
    latency: "150ms",
    tps: "4,000",
    gasPrice: "< $0.005",
    color: "#0052FF",
    accentBg: "rgba(0, 82, 255, 0.12)",
    icon: BaseIcon,
    position: { left: 12, top: 52 },
    description: "Secure, low cost Ethereum Layer 2 ecosystem.",
  },
  {
    id: "usdt",
    name: "Tether USD",
    symbol: "USDT",
    badge: "Stablecoin",
    type: "Asset-Backed",
    latency: "Instant",
    tps: "Omni-Chain",
    gasPrice: "Zero Fee Swap",
    color: "#26A17B",
    accentBg: "rgba(38, 161, 123, 0.12)",
    icon: UsdtIcon,
    position: { left: 20, top: 79 },
    description: "Primary liquid settlement pair with automatic balance rebalancing.",
  },
  {
    id: "ethereum",
    name: "Ethereum",
    symbol: "ETH",
    badge: "L1 Security",
    type: "Proof of Stake",
    latency: "12s",
    tps: "30",
    gasPrice: "$1.40",
    color: "#8A92B2",
    accentBg: "rgba(138, 146, 178, 0.12)",
    icon: EthereumIcon,
    position: { left: 82, top: 25 },
    description: "Decentralized foundation and global liquidity reserve for smart contracts.",
  },
  {
    id: "bnb",
    name: "BNB Chain",
    symbol: "BNB",
    badge: "EVM Smart",
    type: "PoSA Consensus",
    latency: "1.2s",
    tps: "2,200",
    gasPrice: "$0.02",
    color: "#F0B90B",
    accentBg: "rgba(240, 185, 11, 0.12)",
    icon: BnbIcon,
    position: { left: 88, top: 52 },
    description: "High throughput EVM network connected to exchange liquidity pools.",
  },
  {
    id: "arbitrum",
    name: "Arbitrum One",
    symbol: "ARB",
    badge: "Nitro L2",
    type: "Nitro Rollup",
    latency: "250ms",
    tps: "40,000",
    gasPrice: "$0.01",
    color: "#28A0F0",
    accentBg: "rgba(40, 160, 240, 0.12)",
    icon: ArbitrumIcon,
    position: { left: 80, top: 79 },
    description: "Ethereum layer 2 scaling solution with deep liquidity pools.",
  },
];

/* -------------------------------------------------------------------------- */
/*                       Component: Central Squircle Hub                      */
/* -------------------------------------------------------------------------- */

function SquircleHub({ isHoveredByNode }: { isHoveredByNode?: boolean }) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const handleMouseMove = useCallback((e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    setTilt({
      x: ((y - centerY) / centerY) * -10,
      y: ((x - centerX) / centerX) * 12,
    });
  }, []);

  const handleMouseLeave = useCallback(() => {
    setTilt({ x: 0, y: 0 });
  }, []);

  return (
    <div
      className="relative z-20 flex items-center justify-center p-2"
      style={{ perspective: "800px" }}
    >
      <div
        className={cn(
          "pointer-events-none absolute -inset-10 rounded-full bg-amber-500/35 blur-3xl transition-[transform,opacity] duration-300",
          isHoveredByNode ? "scale-125 opacity-95 blur-[50px]" : "scale-100 opacity-70"
        )}
      />

      <div
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
          transformStyle: "preserve-3d",
        }}
        className={cn(
          "relative flex h-28 w-28 cursor-pointer select-none items-center justify-center rounded-[28px] sm:h-32 sm:w-32",
          "bg-gradient-to-b from-amber-300 via-amber-400 to-amber-500",
          "border border-amber-200/60 shadow-[0_16px_50px_rgba(245,158,11,0.5)]",
          "transition-[box-shadow,transform] duration-200 active:scale-95"
        )}
      >
        <div className="absolute inset-x-4 top-1.5 h-[2px] rounded-full bg-white/50 blur-[0.5px]" />

        <div className="relative flex items-center justify-center">
          <Zap
            className="h-14 w-14 fill-neutral-950 text-neutral-950 drop-shadow-[0_4px_8px_rgba(0,0,0,0.35)] sm:h-16 sm:w-16"
            strokeWidth={1.5}
          />
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                     Component: SVG Circuit Board Traces                    */
/* -------------------------------------------------------------------------- */

function CircuitBoardTraces({
  activeNodeId,
  circuitConfig,
}: {
  activeNodeId: string | null;
  circuitConfig?: CircuitConfig;
}) {
  const glowId = useId();
  const pulseSpeedFactor = circuitConfig?.pulseDuration ? circuitConfig.pulseDuration / 3 : 1;

  const traces = [
    {
      id: "solana",
      path: "M 180 130 L 300 130 L 370 200 L 415 200 L 445 230",
      color: "#00FFA3",
      pulseSpeed: "2.8s",
      pulseBegin: "0s",
    },
    {
      id: "base",
      path: "M 120 260 L 260 260 L 290 290 L 370 290 L 400 260 L 445 260",
      color: "#0052FF",
      pulseSpeed: "3.2s",
      pulseBegin: "0.5s",
    },
    {
      id: "usdt",
      path: "M 200 390 L 310 390 L 370 330 L 415 330 L 445 290",
      color: "#26A17B",
      pulseSpeed: "3.0s",
      pulseBegin: "1.0s",
    },
    {
      id: "ethereum",
      path: "M 820 130 L 700 130 L 630 200 L 585 200 L 555 230",
      color: "#8A92B2",
      pulseSpeed: "2.7s",
      pulseBegin: "0.2s",
    },
    {
      id: "bnb",
      path: "M 880 260 L 740 260 L 710 290 L 630 290 L 600 260 L 555 260",
      color: "#F0B90B",
      pulseSpeed: "3.4s",
      pulseBegin: "0.8s",
    },
    {
      id: "arbitrum",
      path: "M 800 390 L 690 390 L 630 330 L 585 330 L 555 290",
      color: "#28A0F0",
      pulseSpeed: "3.1s",
      pulseBegin: "1.4s",
    },
  ];

  const solderVias = [
    { x: 300, y: 130 }, { x: 370, y: 200 }, { x: 415, y: 200 },
    { x: 260, y: 260 }, { x: 290, y: 290 }, { x: 370, y: 290 },
    { x: 400, y: 260 }, { x: 310, y: 390 }, { x: 370, y: 330 },
    { x: 415, y: 330 }, { x: 700, y: 130 }, { x: 630, y: 200 },
    { x: 585, y: 200 }, { x: 740, y: 260 }, { x: 710, y: 290 },
    { x: 630, y: 290 }, { x: 600, y: 260 }, { x: 690, y: 390 },
    { x: 630, y: 330 }, { x: 585, y: 330 },
  ];

  const terminalColor = (nodeId: string, color: string) =>
    activeNodeId === nodeId ? color : "#F59E0B";

  return (
    <svg
      viewBox="0 0 1000 520"
      className="pointer-events-none absolute inset-0 h-full w-full select-none"
      aria-hidden="true"
    >
      <defs>
        <filter id={glowId} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <g fill="none">
        {solderVias.map((via, idx) => (
          <g key={idx}>
            <circle cx={via.x} cy={via.y} r="4.5" fill="#0C0D12" stroke="#2B2F3D" strokeWidth="1.5" />
            <circle cx={via.x} cy={via.y} r="1.75" fill="#F59E0B" fillOpacity="0.7" />
          </g>
        ))}
      </g>

      {traces.map((trace) => {
        const isActive = activeNodeId === trace.id;
        const duration = `${parseFloat(isActive ? "1.6" : trace.pulseSpeed) * pulseSpeedFactor}s`;

        return (
          <g key={trace.id}>
            <path
              d={trace.path}
              fill="none"
              stroke="#1C1F2B"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            <path
              d={trace.path}
              fill="none"
              stroke={isActive ? trace.color : "rgba(245, 158, 11, 0.28)"}
              strokeWidth={isActive ? "2" : "1.5"}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="transition-colors duration-200"
            />

            {circuitConfig?.showPulses !== false && (
              <path
                d={trace.path}
                fill="none"
                stroke={isActive ? circuitConfig?.activeColor || trace.color : "#F59E0B"}
                strokeWidth={isActive ? "3" : "2"}
                strokeDasharray="45 280"
                strokeLinecap="round"
                filter={`url(#${glowId})`}
              >
                <animate
                  attributeName="stroke-dashoffset"
                  values="325; 0"
                  dur={duration}
                  begin={trace.pulseBegin}
                  repeatCount="indefinite"
                />
              </path>
            )}

            <circle r={isActive ? "4" : "3"} fill="#FFFFFF" filter={`url(#${glowId})`}>
              <animateMotion
                path={trace.path}
                dur={duration}
                begin={trace.pulseBegin}
                repeatCount="indefinite"
              />
            </circle>
          </g>
        );
      })}

      <g>
        <rect x="440" y="227" width="5" height="6" rx="1"
          fill={terminalColor("solana", "#00FFA3")} filter={`url(#${glowId})`} className="transition-colors duration-200" />
        <rect x="440" y="257" width="5" height="6" rx="1"
          fill={terminalColor("base", "#0052FF")} filter={`url(#${glowId})`} className="transition-colors duration-200" />
        <rect x="440" y="287" width="5" height="6" rx="1"
          fill={terminalColor("usdt", "#26A17B")} filter={`url(#${glowId})`} className="transition-colors duration-200" />
        <rect x="555" y="227" width="5" height="6" rx="1"
          fill={terminalColor("ethereum", "#8A92B2")} filter={`url(#${glowId})`} className="transition-colors duration-200" />
        <rect x="555" y="257" width="5" height="6" rx="1"
          fill={terminalColor("bnb", "#F0B90B")} filter={`url(#${glowId})`} className="transition-colors duration-200" />
        <rect x="555" y="287" width="5" height="6" rx="1"
          fill={terminalColor("arbitrum", "#28A0F0")} filter={`url(#${glowId})`} className="transition-colors duration-200" />
      </g>
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/*                       Component: Floating Network Node                     */
/* -------------------------------------------------------------------------- */

function NetworkNodePill({
  node,
  isActive,
  onHover,
  onClick,
}: {
  node: NetworkNodeItem;
  isActive: boolean;
  onHover: (active: boolean) => void;
  onClick?: () => void;
}) {
  const Icon = node.icon;

  return (
    <button
      type="button"
      data-node={node.id}
      aria-label={node.name}
      aria-pressed={isActive}
      onMouseEnter={() => onHover(true)}
      onMouseLeave={() => onHover(false)}
      onClick={onClick}
      style={{ left: `${node.position.left}%`, top: `${node.position.top}%` }}
      className={cn(
        "group absolute z-20 hidden h-12 w-12 -translate-x-1/2 -translate-y-1/2 cursor-pointer select-none items-center justify-center rounded-full md:flex",
        "border shadow-lg backdrop-blur-md transition-[background-color,border-color,box-shadow,transform] duration-200",
        isActive
          ? "border-amber-400 bg-neutral-900/90 shadow-[0_0_24px_rgba(245,158,11,0.4)] ring-2 ring-amber-400/40 active:scale-95"
          : "border-white/10 bg-neutral-900/70 hover:border-white/30 hover:bg-neutral-800/80 active:scale-95"
      )}
    >
      <Icon className="h-6 w-6" />

      <div
        className={cn(
          "pointer-events-none absolute bottom-full left-1/2 z-30 mb-3 w-52 -translate-x-1/2 rounded-xl border border-white/10 bg-neutral-950/95 p-3 text-xs shadow-2xl backdrop-blur-xl transition-[opacity,transform] duration-200",
          isActive ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"
        )}
      >
        <div className="mb-2 flex items-center justify-between border-b border-white/10 pb-1.5">
          <div className="flex items-center gap-1.5">
            <Icon className="h-4 w-4" />
            <span className="font-bold text-white">{node.name}</span>
          </div>
          <span className="rounded border border-emerald-500/20 bg-emerald-500/10 px-1.5 py-0.5 font-mono text-[10px] text-emerald-400">
            {node.badge}
          </span>
        </div>

        <p className="mb-2 text-[11px] leading-relaxed text-zinc-400">{node.description}</p>

        <div className="grid grid-cols-2 gap-1.5 rounded-lg border border-white/5 bg-neutral-900/80 p-2 font-mono text-[10px]">
          <div>
            <span className="block text-zinc-500">LATENCY</span>
            <span className="font-semibold text-zinc-200">{node.latency}</span>
          </div>
          <div>
            <span className="block text-zinc-500">TPS</span>
            <span className="font-semibold text-amber-400">{node.tps || "High"}</span>
          </div>
        </div>
      </div>
    </button>
  );
}

/* -------------------------------------------------------------------------- */
/*                     Component: Mobile Network Selector                     */
/* -------------------------------------------------------------------------- */

function MobileNetworkList({
  nodes,
  activeNodeId,
  onSelect,
}: {
  nodes: NetworkNodeItem[];
  activeNodeId: string | null;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="z-20 mx-auto flex max-w-lg flex-wrap justify-center gap-2 px-4 py-3 md:hidden">
      {nodes.map((node) => {
        const Icon = node.icon;
        const isActive = activeNodeId === node.id;

        return (
          <button
            key={node.id}
            type="button"
            data-node={node.id}
            aria-label={node.name}
            onClick={() => onSelect(node.id)}
            aria-pressed={isActive}
            className={cn(
              "flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors duration-200",
              isActive
                ? "border-amber-400 bg-amber-400/15 text-amber-300 shadow-[0_0_12px_rgba(245,158,11,0.25)]"
                : "border-white/10 bg-neutral-900/60 text-zinc-300 hover:border-white/20"
            )}
          >
            <Icon className="h-3.5 w-3.5" />
            <span>{node.name}</span>
          </button>
        );
      })}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                         Main: Interactive Circuit Hub                      */
/* -------------------------------------------------------------------------- */

export default function FlashCircuitHub({
  className,
  networkNodes = DEFAULT_NETWORK_NODES,
  circuitConfig = {
    pulseDuration: 3,
    activeColor: "#F59E0B",
    showPulses: true,
  },
  onNodeSelect,
}: FlashCircuitHubProps) {
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  const activeNodeId = hoveredNodeId ?? selectedNodeId;

  const handleNodeClick = (node: NetworkNodeItem) => {
    setSelectedNodeId((prev) => (prev === node.id ? null : node.id));
    onNodeSelect?.(node);
  };

  const handleMobileSelect = (id: string) => {
    const node = networkNodes.find((n) => n.id === id);
    setSelectedNodeId((prev) => (prev === id ? null : id));
    if (node && selectedNodeId !== id) onNodeSelect?.(node);
  };

  return (
    <div className={cn("relative w-full", className)}>
      <div className="relative mx-auto flex h-[380px] w-full max-w-5xl select-none items-center justify-center sm:h-[440px] md:h-[480px]">
        <CircuitBoardTraces activeNodeId={activeNodeId} circuitConfig={circuitConfig} />

        {networkNodes.map((node) => (
          <NetworkNodePill
            key={node.id}
            node={node}
            isActive={activeNodeId === node.id}
            onHover={(active) => setHoveredNodeId(active ? node.id : null)}
            onClick={() => handleNodeClick(node)}
          />
        ))}

        <SquircleHub isHoveredByNode={activeNodeId !== null} />
      </div>

      <MobileNetworkList
        nodes={networkNodes}
        activeNodeId={activeNodeId}
        onSelect={handleMobileSelect}
      />
    </div>
  );
}

export { FlashCircuitHub };
