"use client"

// Focus — fancy-ui (https://github.com/RamaHerbin/fancy-ui, react 0.8.0). MIT License, Copyright (c) 2025 RamaHerbin.
import { useInsertionEffect, useRef, useEffect, useLayoutEffect, useSyncExternalStore, useState, type CSSProperties } from "react"
import { cn } from "@/lib/utils"

export function useLiveRef<T>(value: T): { readonly current: T } {
	const ref = useRef<T>(value)

	useInsertionEffect(() => {
		ref.current = value
	}, [value])

	return ref
}

export const useIsomorphicLayoutEffect: typeof useLayoutEffect =
	typeof document !== "undefined" ? useLayoutEffect : useEffect

const emptySubscribe = () => () => {}
const getSnapshot = () => true
const getServerSnapshot = () => false

export function useIsHydrated(): boolean {
	return useSyncExternalStore(emptySubscribe, getSnapshot, getServerSnapshot)
}

const UNSET = Symbol("useConstant.unset")

export function useConstant<T>(create: () => T): T {
	const ref = useRef<T | typeof UNSET>(UNSET)
	if (ref.current === UNSET) ref.current = create()
	return ref.current as T
}

export interface FocusProps {
	sentence?: string
	manualMode?: boolean
	blurAmount?: number
	borderColor?: string
	animationDuration?: number
	pauseBetweenAnimations?: number
	className?: string
}

export function Focus({
	sentence = "Fancy Focus",
	manualMode = false,
	blurAmount = 5,
	borderColor = "green",
	animationDuration = 0.5,
	pauseBetweenAnimations = 1,
	className = "",
}: FocusProps) {
	const words = sentence.split(" ")
	const containerRef = useRef<HTMLDivElement | null>(null)
	const wordElements = useRef<(HTMLSpanElement | null)[]>([])
	const [currentIndex, setCurrentIndex] = useState(0)
	const [focusRect, setFocusRect] = useState({ x: 0, y: 0, width: 0, height: 0 })

	const wordCount = useLiveRef(words.length)

	function handleMouseEnter(index: number) {
		if (manualMode) {
			setCurrentIndex(index)
		}
	}

	function handleMouseLeave() {
		if (manualMode) {
			setCurrentIndex(0)
		}
	}

	useIsomorphicLayoutEffect(() => {
		const wordEl = wordElements.current[currentIndex]
		const container = containerRef.current
		if (!wordEl || !container) return
		const parentRect = container.getBoundingClientRect()
		const wordRect = wordEl.getBoundingClientRect()
		setFocusRect({
			x: wordRect.left - parentRect.left,
			y: wordRect.top - parentRect.top,
			width: wordRect.width,
			height: wordRect.height,
		})
	}, [currentIndex])

	const startupRef = useRef({ manualMode, animationDuration, pauseBetweenAnimations })
	useEffect(() => {
		const { manualMode, animationDuration, pauseBetweenAnimations } = startupRef.current
		if (manualMode) return
		if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
		const intervalMs = animationDuration * 1000 + pauseBetweenAnimations * 1000
		const id = setInterval(() => {
			setCurrentIndex((index) => (index + 1) % wordCount.current)
		}, intervalMs)
		return () => clearInterval(id)
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [])

	return (
		<div ref={containerRef} className={cn("focus-container", className)}>
			{words.map((word, index) => (
				<span
					key={index}
					ref={(node) => {
						wordElements.current[index] = node
					}}
					className={cn(
						"focus-word",
						manualMode && "manual",
						index === currentIndex && !manualMode && "active"
					)}
					style={
						{
							filter: index === currentIndex ? "blur(0px)" : `blur(${blurAmount}px)`,
							"--focus-duration": `${animationDuration}s`,
							"--border-color": borderColor,
						} as CSSProperties
					}
					onMouseEnter={() => handleMouseEnter(index)}
					onMouseLeave={handleMouseLeave}
				>
					{word}
				</span>
			))}
			<div
				className="focus-frame"
				aria-hidden
				style={
					{
						transform: `translate(${focusRect.x}px, ${focusRect.y}px)`,
						width: `${focusRect.width}px`,
						height: `${focusRect.height}px`,
						opacity: currentIndex >= 0 ? 1 : 0,
						"--focus-duration": `${animationDuration}s`,
						"--border-color": borderColor,
					} as CSSProperties
				}
			>
				<span className="corner top-left"></span>
				<span className="corner top-right"></span>
				<span className="corner bottom-left"></span>
				<span className="corner bottom-right"></span>
			</div>
		</div>
	)
}

// ---- upstream stylesheet (focus.css), mounted once per document ----
const FANCY_UI_STYLES = `/* focus.css */
.focus-container {
	position: relative;
	display: flex;
	gap: 0.4em;
	justify-content: flex-start;
	align-items: center;
	flex-wrap: wrap;
}

.focus-container .focus-word {
	position: relative;
	cursor: pointer;
	transition: color 0.3s ease;
}

.focus-container .focus-word.active {
	filter: blur(0);
}

@media (prefers-reduced-motion: no-preference) {
	.focus-container .focus-word {
		transition:
			filter var(--focus-duration, 0.3s) ease,
			color 0.3s ease;
	}

	.focus-container .focus-frame {
		transition: all var(--focus-duration, 0.5s) ease;
	}
}

.focus-container .focus-frame {
	position: absolute;
	top: 0;
	left: 0;
	pointer-events: none;
	box-sizing: content-box;
	border: none;
}

.focus-container .corner {
	position: absolute;
	width: 0.7rem;
	height: 0.7rem;
	border: 2px solid var(--border-color, #fff);
	filter: drop-shadow(0px 0px 4px var(--border-color, #fff));
	border-radius: 2px;
	transition: none;
}

.focus-container .top-left {
	top: -8px;
	left: -8px;
	border-right: none;
	border-bottom: none;
}
.focus-container .top-right {
	top: -8px;
	right: -8px;
	border-left: none;
	border-bottom: none;
}
.focus-container .bottom-left {
	bottom: -8px;
	left: -8px;
	border-right: none;
	border-top: none;
}
.focus-container .bottom-right {
	bottom: -8px;
	right: -8px;
	border-left: none;
	border-top: none;
}`

if (typeof document !== "undefined" && !document.getElementById("ft-focus-styles")) {
	const style = document.createElement("style")
	style.id = "ft-focus-styles"
	style.textContent = FANCY_UI_STYLES
	document.head.appendChild(style)
}

export default Focus
