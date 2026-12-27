import { defineKeyframes } from "@pandacss/dev";

export const keyframes = defineKeyframes({
	spin: {
		to: {
			transform: "rotate(360deg)"
		}
	},
	ping: {
		"75%, 100%": {
			transform: "scale(2)",
			opacity: "0"
		}
	},
	bounce: {
		"0%, 100%": {
			transform: "translateY(-25%)",
			animationTimingFunction: "cubic-bezier(0.8,0,1,1)"
		},
		"50%": {
			transform: "none",
			animationTimingFunction: "cubic-bezier(0,0,0.2,1)"
		}
	},
	"spinner-spin": {
		"0%": { transform: "rotate(0deg)" },
		"100%": { transform: "rotate(360deg)" }
	},
	"progress-spin": {
		"0%": {
			strokeDasharray:
				"calc(var(--circumference, 100px) * 0.01), var(--circumference, 100px)",
			strokeDashoffset: "0px"
		},
		"50%": {
			strokeDasharray:
				"calc(var(--circumference, 100px) * 0.7), var(--circumference, 100px)",
			strokeDashoffset: "calc(var(--circumference, 100px) * -0.15)"
		},
		"100%": {
			strokeDasharray:
				"calc(var(--circumference, 100px) * 0.7), var(--circumference, 100px)",
			strokeDashoffset: "calc(var(--circumference, 100px) * -1)"
		}
	},
	progress: {
		"0%": { left: "-100%" },
		"100%": { left: "100%" }
	},
	stripe: {
		from: { backgroundPosition: "1rem 0" },
		to: { backgroundPosition: "0 0" }
	},
	pulse: {
		"50%": { opacity: "0.5" }
	},
	"bg-position": {
		from: { backgroundPosition: "var(--animate-from, 1rem) 0" },
		to: { backgroundPosition: "var(--animate-to, 0) 0" }
	},
	"fade-in": {
		from: { opacity: "0" },
		to: { opacity: "1" }
	},
	"otp-caret-blink": {
		"0%, 70%, 100%": {
			opacity: 1
		},
		"20%, 50%": {
			opacity: 0
		}
	}
});

export const animations = {
	spin: { value: "spin 1s linear infinite" },
	ping: { value: "ping 1s cubic-bezier(0, 0, 0.2, 1) infinite" },
	pulse: { value: "pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite" },
	bounce: { value: "bounce 1s infinite" }
};
