import React, { useCallback, useEffect, useRef, useState } from 'react';
import ScrollMagic, { ScrollMagicEvent, ScrollMagicOptions, ScrollMagicPlugin } from 'scrollmagic';

// element is set via ref
// todo: scrollParent not supported yet. Maybe also via ref? or maybe using contexts?
type RelevantOptions = Pick<
	ScrollMagicOptions,
	'elementStart' | 'elementEnd' | 'triggerStart' | 'triggerEnd' | 'vertical'
>;

interface Callbacks {
	onProgress?: (e: ScrollMagicEvent) => void;
	onEnter?: (e: ScrollMagicEvent) => void;
	onLeave?: (e: ScrollMagicEvent) => void;
}

export interface HookOptions extends RelevantOptions, Callbacks {
	plugins?: ScrollMagicPlugin[];
}

// TODO: strip undefined (probably in SM modify)

export const useScrollMagic = ({
	elementStart,
	elementEnd,
	triggerStart,
	triggerEnd,
	vertical,
	onProgress,
	onEnter,
	onLeave,
	plugins = [],
}: HookOptions = {}): [elementRef: React.RefCallback<HTMLElement>, progress: number] => {
	const sm = useRef<ScrollMagic | null>(null);
	const [progress, setProgress] = useState(0);

	// create / destroy sm on mount / unmount
	useEffect(() => {
		// TODO: strip undefined (probably in SM modify)
		const options = { elementStart, elementEnd, triggerStart, triggerEnd, vertical };
		if (null === sm.current) {
			sm.current = new ScrollMagic(options).on('progress', (e) => setProgress(e.target.progress));
		} else {
			sm.current.modify(options);
		}
		return () => {
			sm.current?.destroy();
			sm.current = null;
		};
	}, [elementEnd, elementStart, triggerEnd, triggerStart, vertical]);

	useEffect(() => {
		if (undefined === onEnter) {
			return;
		}
		sm.current?.subscribe(ScrollMagic.EventType.Enter, onEnter);
	}, [onEnter]);

	useEffect(() => {
		if (undefined === onProgress) {
			return;
		}
		sm.current?.subscribe(ScrollMagic.EventType.Progress, onProgress);
	}, [onProgress]);

	useEffect(() => {
		if (undefined === onLeave) {
			return;
		}
		sm.current?.subscribe(ScrollMagic.EventType.Leave, onLeave);
	}, [onLeave]);

	useEffect(() => {
		// compare old list of plugins to new one, to see what changed (and then process differences)
		const next = new Set(plugins);
		// check every known plugin against the next list
		sm.current?.pluginList.forEach((knownPlugin) => {
			if (next.delete(knownPlugin)) {
				// intersection, remove from next, so that only those missing from known list will remain
				return;
			}
			// old plugin, remove
			sm.current?.removePlugin(knownPlugin);
		});
		// next now only contains elements missing from current list
		next.forEach((newPlugin) => {
			// new plugin, add
			sm.current?.addPlugin(newPlugin);
		});
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, plugins);

	// create triggerElement ref callback
	// TODO: consider if it's possible if this is called, before the instance exists (we'd miss it)
	const elementRef: React.RefCallback<HTMLElement> = useCallback((element) => sm.current?.modify({ element }), []);

	return [elementRef, progress];
};
