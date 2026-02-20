import { ScrollMagicPlugin } from 'scrollmagic';

const numberToPx = (val: number) => `${val}px`;

// todo: use agnosticValues from SM utils?
// const translationMap = {
// 	start: ['top', 'left'],
// 	end: ['bottom', 'right'],
// 	size: ['height', 'width'],
// } as const;

export type IndicatorOptions = {};

const setStyle = (elem: HTMLElement, style: Partial<CSSStyleDeclaration>) => Object.assign(elem.style, style);

class Indicator {
	protected readonly elem: HTMLDivElement;
	public readonly setPosition: (position: {
		top?: number;
		left?: number;
		bottom?: number;
		right?: number;
	}) => Indicator;
	constructor(name: string, color: string, anchor: 'start' | 'end') {
		const label = document.createElement('label');
		label.textContent = name;
		setStyle(label, {
			color,
			borderTop: `1px solid ${color}`,
			fontFamily: 'sans-serif',
			fontSize: '12px',
			position: 'absolute',
			display: 'block',
			// transform: 'translateY(-100%)',
			padding: numberToPx(3),
		});
		this.elem = document.createElement('div');
		this.elem.appendChild(label);
		setStyle(this.elem, {
			height: '0px',
			width: '0px',
			overflow: 'visible',
			position: 'fixed',
			pointerEvents: 'none',
		});
		this.setPosition = (position) => {
			const positionWithPxValues = Object.fromEntries(
				Object.entries(position).map(([key, value]) => [key, numberToPx(value!)])
			);
			setStyle(this.elem, positionWithPxValues);
			return this;
		};
	}
	public appendTo(parent: HTMLElement) {
		parent.appendChild(this.elem);
		return this;
	}
}

// accepts either a single css classname or a list of classnames to be added to the scrollmagic instance element or a object maping classname(s) to element(s)
export const createIndicators = (options: IndicatorOptions = {}): ScrollMagicPlugin => {
	let bla: HTMLDivElement;
	return {
		name: 'Indicators',
		// setup
		onAdd() {
			const options = this.computedOptions;
			bla = document.createElement('div');
			const parent = options.scrollParent instanceof Window ? document.documentElement : options.scrollParent;
			parent.appendChild(bla);

			const x = new Indicator('test', 'green', 'start').appendTo(bla).setPosition({ top: 100 });
			//@ts-ignore
			window.x = x;
			new Indicator('end', 'blue', 'end').setPosition({ bottom: 20 }).appendTo(bla);
		},
		// cleanup
		onRemove() {
			bla.parentNode?.removeChild(bla);
		},
	};
};
