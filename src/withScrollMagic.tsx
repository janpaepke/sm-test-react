import { HookOptions, useScrollMagic } from './useScrollMagic';

export interface HocExternalProps extends HookOptions {}

export interface HocInternalProps {
	progress: number;
	elemRef: React.RefCallback<Element>;
}

const withScrollMagic =
	<P extends Record<string, any>>(
		WrappedComponent: React.ComponentType<P & HocInternalProps>
	): React.FC<P & HocExternalProps> =>
	({
		elementStart,
		elementEnd,
		triggerStart,
		triggerEnd,
		vertical,
		onEnter,
		onLeave,
		onProgress,
		plugins,
		...rest
	}) => {
		const [elemRef, progress] = useScrollMagic({
			elementStart,
			elementEnd,
			triggerStart,
			triggerEnd,
			vertical,
			onEnter,
			onLeave,
			onProgress,
			plugins,
		});

		return <WrappedComponent elemRef={elemRef} progress={progress} {...(rest as P)} />;
	};

export default withScrollMagic;
