import { useSafeLayoutEffect } from "@/hooks";
import { useCallback, useRef, useState } from "react";

export function randomColor(string: string) {
	return randomColorFromString(string);
}

function randomColorFromString(str: string) {
	if (str.length === 0) return "#000000";
	let hash = 0;
	for (let i = 0; i < str.length; i += 1) {
		hash = str.charCodeAt(i) + ((hash << 5) - hash);
		hash = hash & hash;
	}
	let color = "#";
	for (let j = 0; j < 3; j += 1) {
		const value = (hash >> (j * 8)) & 255;
		color += `00${value.toString(16)}`.slice(-2);
	}
	return color;
}

export function initials(name: string) {
	const trimmed = name.trim();
	if (!trimmed) return "";
	const names = trimmed.split(/\s+/);
	const firstName = names[0] ?? "";
	const lastName = names.length > 1 ? names[names.length - 1] : "";
	const firstChar = Array.from(firstName)[0] ?? "";
	const lastChar = Array.from(lastName)[0] ?? "";
	return firstChar && lastChar ? `${firstChar}${lastChar}` : firstChar;
}

// Custom useImage hook for avatar
export function useAvatarImage(props: {
	/**
	 * Image URL for the avatar.
	 */
	src?: string;
	/**
	 * Comma-separated list of candidate image sources for responsive images.
	 */
	srcSet?: string;
	/**
	 * Sizes attribute for responsive images.
	 */
	sizes?: string;
	/**
	 * Called when the image loads successfully.
	 */
	onLoad?: React.ImgHTMLAttributes<HTMLImageElement>["onLoad"];
	/**
	 * Called when the image fails to load.
	 */
	onError?: React.ImgHTMLAttributes<HTMLImageElement>["onError"];
	/**
	 * CORS setting for the image request.
	 */
	crossOrigin?: React.ImgHTMLAttributes<HTMLImageElement>["crossOrigin"];
	/**
	 * Native image loading hint (`lazy` | `eager`).
	 */
	loading?: React.ImgHTMLAttributes<HTMLImageElement>["loading"];
}) {
	const { loading, src, srcSet, onLoad, onError, crossOrigin, sizes } = props;

	type Status = "loading" | "failed" | "pending" | "loaded";
	// Keep initial status "pending" for SSR hydration parity.
	const [status, setStatus] = useState<Status>("pending");

	const onLoadRef = useRef(onLoad);
	const onErrorRef = useRef(onError);
	useSafeLayoutEffect(() => {
		onLoadRef.current = onLoad;
		onErrorRef.current = onError;
	}, [onLoad, onError]);

	useSafeLayoutEffect(() => {
		setStatus(src ? "loading" : "pending");
	}, [src, srcSet, sizes, crossOrigin]);

	const imageRef = useRef<HTMLImageElement | null>(null);

	const flush = useCallback(() => {
		if (imageRef.current) {
			imageRef.current.onload = null;
			imageRef.current.onerror = null;
			imageRef.current = null;
		}
	}, []);

	const load = useCallback(() => {
		if (!src) return;

		flush();

		const img = new window.Image();
		if (crossOrigin) img.crossOrigin = crossOrigin;
		if (sizes) img.sizes = sizes;
		if (loading) img.loading = loading;

		img.onload = (event) => {
			flush();
			setStatus("loaded");
			onLoadRef.current?.(event as any);
		};
		img.onerror = (error) => {
			flush();
			setStatus("failed");
			onErrorRef.current?.(error as any);
		};

		if (srcSet) img.srcset = srcSet;
		img.src = src;

		imageRef.current = img;
	}, [src, crossOrigin, srcSet, sizes, loading, flush]);

	useSafeLayoutEffect(() => {
		if (status === "loading") {
			load();
		}
		return () => {
			flush();
		};
	}, [status, load, flush]);

	return status;
}
