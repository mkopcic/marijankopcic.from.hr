import { useEffect } from 'react';
import type { RefObject } from 'react';

const COPY_ICON =
    '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>';

const CHECK_ICON =
    '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';

const COPIED_RESET_MS = 2000;

/**
 * Phiki reports a grammar's canonical name; show the name the post used.
 */
const LANGUAGE_LABELS: Record<string, string> = {
    shellscript: 'bash',
    dotenv: '.env',
};

function setButtonState(button: HTMLButtonElement, copied: boolean): void {
    button.dataset.copied = String(copied);
    button.innerHTML = `${copied ? CHECK_ICON : COPY_ICON}<span>${copied ? 'Copied' : 'Copy'}</span>`;
    button.setAttribute('aria-label', copied ? 'Code copied' : 'Copy code');
}

/**
 * Wrap every <pre> of server-rendered post HTML in a block with a toolbar
 * that names the language (from Phiki's data-language) and copies the
 * code. The HTML comes from dangerouslySetInnerHTML, so this runs after
 * hydration and again whenever the post changes.
 */
export function useCodeBlockToolbars(
    containerRef: RefObject<HTMLElement | null>,
    postKey: string,
): void {
    useEffect(() => {
        const container = containerRef.current;

        if (!container) {
            return;
        }

        const timeouts: number[] = [];

        container.querySelectorAll('pre').forEach((pre) => {
            if (pre.parentElement?.classList.contains('code-block')) {
                return;
            }

            const wrapper = document.createElement('div');
            wrapper.className = 'code-block';

            const toolbar = document.createElement('div');
            toolbar.className = 'code-block-toolbar';

            const language = pre.dataset.language;

            if (language && language !== 'txt') {
                const label = document.createElement('span');
                label.className = 'code-block-language';
                label.textContent = LANGUAGE_LABELS[language] ?? language;
                toolbar.append(label);
            }

            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'code-block-copy';
            setButtonState(button, false);

            button.addEventListener('click', () => {
                const code =
                    (pre.querySelector('code') ?? pre).textContent ?? '';

                navigator.clipboard
                    .writeText(code.replace(/\n$/, ''))
                    .then(() => {
                        setButtonState(button, true);
                        timeouts.push(
                            window.setTimeout(
                                () => setButtonState(button, false),
                                COPIED_RESET_MS,
                            ),
                        );
                    });
            });

            toolbar.append(button);
            pre.before(wrapper);
            wrapper.append(toolbar, pre);
        });

        return () =>
            timeouts.forEach((timeout) => window.clearTimeout(timeout));
    }, [containerRef, postKey]);
}
