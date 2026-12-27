import { genAlphaTokens, resolveModeNumber } from "@/theme/colors";
import { getPresetOptions } from "@/theme/preset";
import { defineTokens } from "@pandacss/dev";

export function defineColorTokens() {
	const { colorTuning } = getPresetOptions();
	const alpha = colorTuning?.alpha;

	const blackAlphaHue = resolveModeNumber(alpha?.hue, "light", 245);
	const whiteAlphaHue = resolveModeNumber(alpha?.hue, "dark", 245);
	const blackAlphaChroma = resolveModeNumber(alpha?.chroma, "light", 0);
	const whiteAlphaChroma = resolveModeNumber(alpha?.chroma, "dark", 0);

	return defineTokens.colors({
		current: { value: "currentColor" },
		blackAlpha: genAlphaTokens("black", blackAlphaChroma, blackAlphaHue),
		whiteAlpha: genAlphaTokens("white", whiteAlphaChroma, whiteAlphaHue),
		transparent: { value: "oklch(0% 0 none / 0)" },
		black: { value: "oklch(0% 0 none)" },
		white: { value: "oklch(100% 0 none)" },
		rose: {
			50: { value: "oklch(96.94% 0.0152 12.42)" },
			100: { value: "oklch(94.14% 0.0298 12.58)" },
			200: { value: "oklch(89.24% 0.0559 10)" },
			300: { value: "oklch(80.97% 0.1061 11.64)" },
			400: { value: "oklch(71.92% 0.169 13.43)" },
			500: { value: "oklch(64.5% 0.2154 16.44)" },
			600: { value: "oklch(58.58% 0.222 17.58)" },
			700: { value: "oklch(51.43% 0.1978 16.93)" },
			800: { value: "oklch(45.46% 0.1713 13.7)" },
			900: { value: "oklch(41.03% 0.1502 10.27)" },
			950: { value: "oklch(27.08% 0.1009 12.09)" }
		},
		pink: {
			50: { value: "oklch(97.14% 0.0141 343.2)" },
			100: { value: "oklch(94.82% 0.0276 342.26)" },
			200: { value: "oklch(89.94% 0.0589 343.23)" },
			300: { value: "oklch(82.28% 0.1095 346.02)" },
			400: { value: "oklch(72.53% 0.1752 349.76)" },
			500: { value: "oklch(65.59% 0.2118 354.31)" },
			600: { value: "oklch(59.16% 0.218 0.58)" },
			700: { value: "oklch(52.46% 0.199 3.96)" },
			800: { value: "oklch(45.87% 0.1697 3.82)" },
			900: { value: "oklch(40.78% 0.1442 2.43)" },
			950: { value: "oklch(28.45% 0.1048 3.91)" }
		},
		fuchsia: {
			50: { value: "oklch(97.73% 0.0173 320.06)" },
			100: { value: "oklch(95.2% 0.036 318.85)" },
			200: { value: "oklch(90.3% 0.0732 319.62)" },
			300: { value: "oklch(83.3% 0.1322 321.43)" },
			400: { value: "oklch(74.77% 0.207 322.16)" },
			500: { value: "oklch(66.68% 0.2591 322.15)" },
			600: { value: "oklch(59.15% 0.2569 322.9)" },
			700: { value: "oklch(51.8% 0.2258 323.95)" },
			800: { value: "oklch(45.19% 0.1922 324.59)" },
			900: { value: "oklch(40.07% 0.1601 325.61)" },
			950: { value: "oklch(29.32% 0.1309 325.66)" }
		},
		purple: {
			50: { value: "oklch(97.68% 0.0142 308.3)" },
			100: { value: "oklch(94.64% 0.0327 307.17)" },
			200: { value: "oklch(90.24% 0.0604 306.7)" },
			300: { value: "oklch(82.68% 0.1082 306.38)" },
			400: { value: "oklch(72.17% 0.1767 305.5)" },
			500: { value: "oklch(62.68% 0.2325 303.9)" },
			600: { value: "oklch(55.75% 0.2525 302.32)" },
			700: { value: "oklch(49.55% 0.2369 301.92)" },
			800: { value: "oklch(43.83% 0.1983 303.72)" },
			900: { value: "oklch(38.07% 0.1661 304.99)" },
			950: { value: "oklch(29.05% 0.1432 302.72)" }
		},
		violet: {
			50: { value: "oklch(96.91% 0.0161 293.76)" },
			100: { value: "oklch(94.33% 0.0284 294.59)" },
			200: { value: "oklch(89.43% 0.0549 293.28)" },
			300: { value: "oklch(81.12% 0.1013 293.57)" },
			400: { value: "oklch(70.9% 0.1592 293.54)" },
			500: { value: "oklch(60.56% 0.2189 292.72)" },
			600: { value: "oklch(54.13% 0.2466 293.01)" },
			700: { value: "oklch(49.07% 0.2412 292.58)" },
			800: { value: "oklch(43.2% 0.2106 292.76)" },
			900: { value: "oklch(37.96% 0.1783 293.74)" },
			950: { value: "oklch(28.27% 0.1351 291.09)" }
		},
		indigo: {
			50: { value: "oklch(96.19% 0.0179 272.31)" },
			100: { value: "oklch(92.99% 0.0334 272.79)" },
			200: { value: "oklch(86.99% 0.0622 274.04)" },
			300: { value: "oklch(78.53% 0.1041 274.71)" },
			400: { value: "oklch(68.01% 0.1583 276.93)" },
			500: { value: "oklch(58.54% 0.2041 277.12)" },
			600: { value: "oklch(51.06% 0.2301 276.97)" },
			700: { value: "oklch(45.68% 0.2146 277.02)" },
			800: { value: "oklch(39.84% 0.1773 277.37)" },
			900: { value: "oklch(35.88% 0.1354 278.7)" },
			950: { value: "oklch(25.73% 0.0861 281.29)" }
		},
		blue: {
			50: { value: "oklch(97.05% 0.0142 254.6)" },
			100: { value: "oklch(93.19% 0.0316 255.59)" },
			200: { value: "oklch(88.23% 0.0571 254.13)" },
			300: { value: "oklch(80.91% 0.0956 251.81)" },
			400: { value: "oklch(71.37% 0.1434 254.62)" },
			500: { value: "oklch(62.31% 0.188 259.81)" },
			600: { value: "oklch(54.61% 0.2152 262.88)" },
			700: { value: "oklch(48.82% 0.2172 264.38)" },
			800: { value: "oklch(42.44% 0.1809 265.64)" },
			900: { value: "oklch(37.91% 0.1378 265.52)" },
			950: { value: "oklch(28.23% 0.0874 267.94)" }
		},
		sky: {
			50: { value: "oklch(97.71% 0.0125 236.62)" },
			100: { value: "oklch(95.14% 0.025 236.82)" },
			200: { value: "oklch(90.14% 0.0555 230.9)" },
			300: { value: "oklch(82.76% 0.1013 230.32)" },
			400: { value: "oklch(75.35% 0.139 232.66)" },
			500: { value: "oklch(68.47% 0.1479 237.32)" },
			600: { value: "oklch(58.76% 0.1389 241.97)" },
			700: { value: "oklch(50% 0.1193 242.75)" },
			800: { value: "oklch(44.34% 0.1 240.79)" },
			900: { value: "oklch(39.12% 0.0845 240.88)" },
			950: { value: "oklch(29.35% 0.0632 243.16)" }
		},
		cyan: {
			50: { value: "oklch(98.41% 0.0189 200.87)" },
			100: { value: "oklch(95.63% 0.0443 203.39)" },
			200: { value: "oklch(91.67% 0.0772 205.04)" },
			300: { value: "oklch(86.51% 0.1153 207.08)" },
			400: { value: "oklch(79.71% 0.1339 211.53)" },
			500: { value: "oklch(71.48% 0.1257 215.22)" },
			600: { value: "oklch(60.89% 0.1109 221.72)" },
			700: { value: "oklch(51.98% 0.0936 223.13)" },
			800: { value: "oklch(45% 0.0771 224.28)" },
			900: { value: "oklch(39.82% 0.0664 227.39)" },
			950: { value: "oklch(30.18% 0.0541 229.7)" }
		},
		teal: {
			50: { value: "oklch(98.36% 0.0142 180.72)" },
			100: { value: "oklch(95.27% 0.0498 180.8)" },
			200: { value: "oklch(91% 0.0927 180.43)" },
			300: { value: "oklch(85.49% 0.1251 181.07)" },
			400: { value: "oklch(78.45% 0.1325 181.91)" },
			500: { value: "oklch(70.38% 0.123 182.5)" },
			600: { value: "oklch(60.02% 0.1038 184.7)" },
			700: { value: "oklch(51.09% 0.0861 186.39)" },
			800: { value: "oklch(43.7% 0.0705 188.22)" },
			900: { value: "oklch(38.61% 0.059 188.42)" },
			950: { value: "oklch(27.73% 0.0447 192.52)" }
		},
		emerald: {
			50: { value: "oklch(97.93% 0.0207 166.11)" },
			100: { value: "oklch(95.05% 0.0507 163.05)" },
			200: { value: "oklch(90.49% 0.0895 164.15)" },
			300: { value: "oklch(84.52% 0.1299 164.98)" },
			400: { value: "oklch(77.29% 0.1535 163.22)" },
			500: { value: "oklch(69.59% 0.1491 162.48)" },
			600: { value: "oklch(59.6% 0.1274 163.23)" },
			700: { value: "oklch(50.81% 0.1049 165.61)" },
			800: { value: "oklch(43.18% 0.0865 166.91)" },
			900: { value: "oklch(37.8% 0.073 168.94)" },
			950: { value: "oklch(26.21% 0.0487 172.55)" }
		},
		green: {
			50: { value: "oklch(98.19% 0.0181 155.83)" },
			100: { value: "oklch(96.24% 0.0434 156.74)" },
			200: { value: "oklch(92.5% 0.0806 155.99)" },
			300: { value: "oklch(87.12% 0.1363 154.45)" },
			400: { value: "oklch(80.03% 0.1821 151.71)" },
			500: { value: "oklch(72.27% 0.192 149.58)" },
			600: { value: "oklch(62.71% 0.1699 149.21)" },
			700: { value: "oklch(52.73% 0.1371 150.07)" },
			800: { value: "oklch(44.79% 0.1083 151.33)" },
			900: { value: "oklch(39.25% 0.0896 152.54)" },
			950: { value: "oklch(26.64% 0.0628 152.93)" }
		},
		lime: {
			50: { value: "oklch(98.57% 0.031 120.76)" },
			100: { value: "oklch(96.69% 0.0659 122.33)" },
			200: { value: "oklch(93.82% 0.1217 124.32)" },
			300: { value: "oklch(89.72% 0.1786 126.67)" },
			400: { value: "oklch(84.93% 0.2073 128.85)" },
			500: { value: "oklch(76.81% 0.2044 130.85)" },
			600: { value: "oklch(64.82% 0.1754 131.68)" },
			700: { value: "oklch(53.22% 0.1405 131.59)" },
			800: { value: "oklch(45.28% 0.1129 130.93)" },
			900: { value: "oklch(40.5% 0.0956 131.06)" },
			950: { value: "oklch(27.41% 0.0688 132.11)" }
		},
		yellow: {
			50: { value: "oklch(98.73% 0.0262 102.21)" },
			100: { value: "oklch(97.29% 0.0693 103.19)" },
			200: { value: "oklch(94.51% 0.1243 101.54)" },
			300: { value: "oklch(90.52% 0.1657 98.11)" },
			400: { value: "oklch(86.06% 0.1731 91.94)" },
			500: { value: "oklch(79.52% 0.1617 86.05)" },
			600: { value: "oklch(68.06% 0.1423 75.83)" },
			700: { value: "oklch(55.38% 0.1207 66.44)" },
			800: { value: "oklch(47.62% 0.1034 61.91)" },
			900: { value: "oklch(42.1% 0.0897 57.71)" },
			950: { value: "oklch(28.57% 0.0639 53.81)" }
		},
		amber: {
			50: { value: "oklch(98.69% 0.0214 95.28)" },
			100: { value: "oklch(96.19% 0.058 95.62)" },
			200: { value: "oklch(92.43% 0.1151 95.75)" },
			300: { value: "oklch(87.9% 0.1534 91.61)" },
			400: { value: "oklch(83.69% 0.1644 84.43)" },
			500: { value: "oklch(76.86% 0.1647 70.08)" },
			600: { value: "oklch(66.58% 0.1574 58.32)" },
			700: { value: "oklch(55.53% 0.1455 49)" },
			800: { value: "oklch(47.32% 0.1247 46.2)" },
			900: { value: "oklch(41.37% 0.1054 45.9)" },
			950: { value: "oklch(27.91% 0.0742 45.64)" }
		},
		orange: {
			50: { value: "oklch(97.96% 0.0158 73.68)" },
			100: { value: "oklch(95.42% 0.0372 75.16)" },
			200: { value: "oklch(90.15% 0.0729 70.7)" },
			300: { value: "oklch(83.66% 0.1165 66.29)" },
			400: { value: "oklch(75.76% 0.159 55.93)" },
			500: { value: "oklch(70.49% 0.1867 47.6)" },
			600: { value: "oklch(64.61% 0.1943 41.12)" },
			700: { value: "oklch(55.34% 0.1739 38.4)" },
			800: { value: "oklch(46.98% 0.143 37.3)" },
			900: { value: "oklch(40.84% 0.1165 38.17)" },
			950: { value: "oklch(26.59% 0.0762 36.26)" }
		},
		red: {
			50: { value: "oklch(97.05% 0.0129 17.38)" },
			100: { value: "oklch(93.56% 0.0309 17.72)" },
			200: { value: "oklch(88.45% 0.0593 18.33)" },
			300: { value: "oklch(80.77% 0.1035 19.57)" },
			400: { value: "oklch(71.06% 0.1661 22.22)" },
			500: { value: "oklch(63.68% 0.2078 25.33)" },
			600: { value: "oklch(57.71% 0.2152 27.33)" },
			700: { value: "oklch(50.54% 0.1905 27.52)" },
			800: { value: "oklch(44.37% 0.1613 26.9)" },
			900: { value: "oklch(39.58% 0.1331 25.72)" },
			950: { value: "oklch(25.75% 0.0886 26.04)" }
		},
		neutral: {
			50: { value: "oklch(98.51% 0 none)" },
			100: { value: "oklch(97.02% 0 none)" },
			200: { value: "oklch(92.19% 0 none)" },
			300: { value: "oklch(86.99% 0 none)" },
			400: { value: "oklch(71.55% 0 none)" },
			500: { value: "oklch(55.55% 0 none)" },
			600: { value: "oklch(43.86% 0 none)" },
			700: { value: "oklch(37.15% 0 none)" },
			800: { value: "oklch(26.86% 0 none)" },
			900: { value: "oklch(20.46% 0 none)" },
			950: { value: "oklch(14.48% 0 none)" }
		},
		stone: {
			50: { value: "oklch(98.48% 0.0013 106.42)" },
			100: { value: "oklch(96.99% 0.0013 106.42)" },
			200: { value: "oklch(92.32% 0.0026 48.72)" },
			300: { value: "oklch(86.87% 0.0043 56.37)" },
			400: { value: "oklch(71.61% 0.0091 56.26)" },
			500: { value: "oklch(55.34% 0.0116 58.07)" },
			600: { value: "oklch(44.44% 0.0096 73.64)" },
			700: { value: "oklch(37.41% 0.0087 67.56)" },
			800: { value: "oklch(26.85% 0.0063 34.3)" },
			900: { value: "oklch(21.61% 0.0061 56.04)" },
			950: { value: "oklch(14.69% 0.0041 49.25)" }
		},
		zinc: {
			50: { value: "oklch(98.51% 0 none)" },
			100: { value: "oklch(96.74% 0.0013 286.37)" },
			200: { value: "oklch(91.97% 0.004 286.32)" },
			300: { value: "oklch(87.11% 0.0055 286.29)" },
			400: { value: "oklch(71.18% 0.0129 286.07)" },
			500: { value: "oklch(55.17% 0.0138 285.94)" },
			600: { value: "oklch(44.19% 0.0146 285.79)" },
			700: { value: "oklch(37.03% 0.0119 285.81)" },
			800: { value: "oklch(27.39% 0.0055 286.03)" },
			900: { value: "oklch(21.03% 0.0059 285.89)" },
			950: { value: "oklch(14.08% 0.0044 285.82)" }
		},
		gray: {
			50: { value: "oklch(98.46% 0.0017 247.84)" },
			100: { value: "oklch(96.7% 0.0029 264.54)" },
			200: { value: "oklch(92.76% 0.0058 264.53)" },
			300: { value: "oklch(87.17% 0.0093 258.34)" },
			400: { value: "oklch(71.37% 0.0192 261.32)" },
			500: { value: "oklch(55.1% 0.0234 264.36)" },
			600: { value: "oklch(44.61% 0.0263 256.8)" },
			700: { value: "oklch(37.29% 0.0306 259.73)" },
			800: { value: "oklch(27.81% 0.0296 256.85)" },
			900: { value: "oklch(21.01% 0.0318 264.66)" },
			950: { value: "oklch(12.96% 0.0274 261.69)" }
		},
		slate: {
			50: { value: "oklch(98.42% 0.0034 247.86)" },
			100: { value: "oklch(96.83% 0.0069 247.9)" },
			200: { value: "oklch(92.88% 0.0126 255.51)" },
			300: { value: "oklch(86.9% 0.0198 252.89)" },
			400: { value: "oklch(71.07% 0.0351 256.79)" },
			500: { value: "oklch(55.44% 0.0407 257.42)" },
			600: { value: "oklch(44.55% 0.0374 257.28)" },
			700: { value: "oklch(37.17% 0.0392 257.29)" },
			800: { value: "oklch(27.95% 0.0368 260.03)" },
			900: { value: "oklch(20.77% 0.0398 265.75)" },
			950: { value: "oklch(12.88% 0.0406 264.7)" }
		}
	});
}
