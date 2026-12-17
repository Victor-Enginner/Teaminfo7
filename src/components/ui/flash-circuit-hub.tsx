"use client";

import {
  useCallback,
  useId,
  useState,
  type ComponentType,
  type MouseEvent,
} from "react";
import {
  Globe,
  Monitor,
  Router,
  Server,
  ShieldCheck,
  Wifi,
} from "lucide-react";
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
  icon: ComponentType<{ className?: string }>;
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
/*                               Default Nodes                                */
/* -------------------------------------------------------------------------- */

export const DEFAULT_NETWORK_NODES: NetworkNodeItem[] = [
  {
    id: "computador",
    name: "Computador",
    symbol: "PC",
    badge: "Ponto de partida",
    type: "Dispositivo",
    latency: "Local",
    tps: "Origem",
    color: "var(--tone)",
    accentBg: "color-mix(in srgb, var(--tone) 12%, transparent)",
    icon: Monitor,
    position: { left: 16, top: 24 },
    description: "É onde você digita o endereço e abre o navegador.",
  },
  {
    id: "navegador",
    name: "Navegador",
    symbol: "WEB",
    badge: "Cliente",
    type: "Programa",
    latency: "Aplicação",
    tps: "Pedido",
    color: "var(--tone)",
    accentBg: "color-mix(in srgb, var(--tone) 12%, transparent)",
    icon: Globe,
    position: { left: 11, top: 51 },
    description: "Transforma o endereço digitado em um pedido para o servidor.",
  },
  {
    id: "roteador",
    name: "Roteador",
    symbol: "LAN",
    badge: "Rede local",
    type: "Equipamento",
    latency: "Rede",
    tps: "Caminho",
    color: "var(--tone)",
    accentBg: "color-mix(in srgb, var(--tone) 12%, transparent)",
    icon: Router,
    position: { left: 17, top: 78 },
    description: "Leva o pedido do seu computador até a internet.",
  },
  {
    id: "dns",
    name: "DNS",
    symbol: "DNS",
    badge: "Endereço",
    type: "Serviço",
    latency: "Internet",
    tps: "Tradução",
    color: "var(--tone)",
    accentBg: "color-mix(in srgb, var(--tone) 12%, transparent)",
    icon: Wifi,
    position: { left: 84, top: 24 },
    description: "Descobre qual servidor atende pelo nome do site.",
  },
  {
    id: "servidor",
    name: "Servidor",
    symbol: "SRV",
    badge: "Destino",
    type: "Máquina",
    latency: "Internet",
    tps: "Resposta",
    color: "var(--tone)",
    accentBg: "color-mix(in srgb, var(--tone) 12%, transparent)",
    icon: Server,
    position: { left: 89, top: 51 },
    description: "Guarda e entrega os arquivos que formam a página.",
  },
  {
    id: "https",
    name: "HTTPS",
    symbol: "TLS",
    badge: "Segurança",
    type: "Protocolo",
    latency: "Transporte",
    tps: "Proteção",
    color: "var(--tone)",
    accentBg: "color-mix(in srgb, var(--tone) 12%, transparent)",
    icon: ShieldCheck,
    position: { left: 83, top: 78 },
    description: "Criptografa a conversa entre o navegador e o servidor.",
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
          "hub-glow pointer-events-none absolute -inset-10 rounded-full blur-3xl transition-[transform,opacity] duration-300",
          isHoveredByNode ? "scale-125 opacity-95" : "scale-100 opacity-70",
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
          "hub-core relative flex h-28 w-28 cursor-pointer select-none items-center justify-center rounded-[28px] sm:h-32 sm:w-32",
          "transition-[box-shadow,transform] duration-200 active:scale-95",
        )}
      >
        <div className="absolute inset-x-4 top-1.5 h-[2px] rounded-full bg-white/50 blur-[0.5px]" />

        <span
          className="relative text-2xl font-bold uppercase sm:text-3xl"
          style={{ fontFamily: "var(--display)" }}
        >
          SETE
        </span>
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
  const pulseSpeedFactor = circuitConfig?.pulseDuration
    ? circuitConfig.pulseDuration / 3
    : 1;

  const traces = [
    {
      id: "computador",
      path: "M 180 130 L 300 130 L 370 200 L 415 200 L 445 230",
      pulseSpeed: "2.8s",
      pulseBegin: "0s",
    },
    {
      id: "navegador",
      path: "M 120 260 L 260 260 L 290 290 L 370 290 L 400 260 L 445 260",
      pulseSpeed: "3.2s",
      pulseBegin: "0.5s",
    },
    {
      id: "roteador",
      path: "M 200 390 L 310 390 L 370 330 L 415 330 L 445 290",
      pulseSpeed: "3.0s",
      pulseBegin: "1.0s",
    },
    {
      id: "dns",
      path: "M 820 130 L 700 130 L 630 200 L 585 200 L 555 230",
      pulseSpeed: "2.7s",
      pulseBegin: "0.2s",
    },
    {
      id: "servidor",
      path: "M 880 260 L 740 260 L 710 290 L 630 290 L 600 260 L 555 260",
      pulseSpeed: "3.4s",
      pulseBegin: "0.8s",
    },
    {
      id: "https",
      path: "M 800 390 L 690 390 L 630 330 L 585 330 L 555 290",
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

  const terminals = [
    { id: "computador", x: 440, y: 227 },
    { id: "navegador", x: 440, y: 257 },
    { id: "roteador", x: 440, y: 287 },
    { id: "dns", x: 555, y: 227 },
    { id: "servidor", x: 555, y: 257 },
    { id: "https", x: 555, y: 287 },
  ];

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
            <circle
              cx={via.x}
              cy={via.y}
              r="4.5"
              fill="#080b0a"
              stroke="#232b27"
              strokeWidth="1.5"
            />
            <circle
              cx={via.x}
              cy={via.y}
              r="1.75"
              fill="var(--hub)"
              fillOpacity="0.55"
            />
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
              stroke="#18201c"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d={trace.path}
              fill="none"
              stroke="var(--hub)"
              strokeOpacity={isActive ? 0.95 : 0.26}
              strokeWidth={isActive ? "2" : "1.5"}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="transition-[stroke-opacity] duration-200"
            />
            {circuitConfig?.showPulses !== false && (
              <path
                d={trace.path}
                fill="none"
                stroke="var(--hub)"
                strokeOpacity={isActive ? 1 : 0.5}
                strokeWidth={isActive ? "3" : "1.8"}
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
            <circle
              r={isActive ? "4" : "3"}
              fill="#ffffff"
              filter={`url(#${glowId})`}
            >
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
        {terminals.map((t) => (
          <rect
            key={t.id}
            x={t.x}
            y={t.y}
            width="5"
            height="6"
            rx="1"
            fill="var(--hub)"
            fillOpacity={activeNodeId === t.id ? 1 : 0.45}
            filter={`url(#${glowId})`}
          />
        ))}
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
  const tipAlign =
    node.position.left > 70
      ? "right-0"
      : node.position.left < 30
        ? "left-0"
        : "left-1/2 -translate-x-1/2";

  return (
    <button
      type="button"
      data-node={node.id}
      aria-label={node.name}
      aria-pressed={isActive}
      onMouseEnter={() => onHover(true)}
      onMouseLeave={() => onHover(false)}
      onFocus={() => onHover(true)}
      onBlur={() => onHover(false)}
      onClick={onClick}
      style={{ left: `${node.position.left}%`, top: `${node.position.top}%` }}
      className={cn(
        "hub-pill group absolute z-20 hidden -translate-x-1/2 -translate-y-1/2 cursor-pointer select-none items-center gap-2 rounded-full px-3 py-2 text-xs font-medium transition-[background-color,border-color,box-shadow,color] duration-200 active:scale-95 md:flex",
      )}
    >
      <Icon className="h-4 w-4" />
      <span>{node.name}</span>

      <div
        className={cn(
          "hub-tip pointer-events-none absolute bottom-full z-30 mb-3 w-56 rounded-xl p-3 text-left text-xs shadow-2xl backdrop-blur-xl transition-[opacity,transform] duration-200",
          tipAlign,
          isActive ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0",
        )}
      >
        <div className="mb-2 flex items-center justify-between gap-2 border-b border-white/10 pb-1.5">
          <div className="flex items-center gap-1.5">
            <Icon className="h-4 w-4" />
            <span className="font-bold text-white">{node.name}</span>
          </div>
          <span className="hub-tip-badge rounded px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wide">
            {node.badge}
          </span>
        </div>

        <p className="mb-2 text-[11px] leading-relaxed text-zinc-400">
          {node.description}
        </p>

        <div className="hub-tip-stat grid grid-cols-2 gap-1.5 rounded-lg p-2 font-mono text-[10px]">
          <div>
            <span className="block uppercase tracking-wide text-zinc-500">
              Papel
            </span>
            <b className="font-semibold">{node.tps || node.type}</b>
          </div>
          <div>
            <span className="block uppercase tracking-wide text-zinc-500">
              Camada
            </span>
            <b className="font-semibold">{node.latency}</b>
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
            className="hub-mobile flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors duration-200"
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
    activeColor: "var(--tone)",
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
    <div className={cn("circuit-hub relative w-full", className)}>
      <div className="relative mx-auto flex h-[380px] w-full max-w-5xl select-none items-center justify-center sm:h-[440px] md:h-[480px]">
        <CircuitBoardTraces
          activeNodeId={activeNodeId}
          circuitConfig={circuitConfig}
        />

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
