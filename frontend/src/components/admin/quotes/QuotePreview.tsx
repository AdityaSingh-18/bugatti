import {
    useEffect,
    useLayoutEffect,
    useRef,
    useState,
} from "react";

import {
    Eye,
    Maximize2,
    RotateCcw,
    X,
} from "lucide-react";

import { Typewriter } from "react-simple-typewriter";

import { normalizeQuote } from "../../../types/quote";

type Props = {
    texts: string[];
};

type PreviewContentProps = {
    words: string[];
    expanded?: boolean;
};

// Typewriter preview
const PreviewContent = ({
    words,
    expanded = false,
}: PreviewContentProps) => {
    return (
        <div className="bg-black text-white">
            <div
                className={expanded
                    ? `font-[Dancing_Script] max-w-7xl h-80 flex items-center justify-start
                        text-center mx-auto px-4 uppercase font-bold text-4xl lg:text-6xl`
                    : `font-[Dancing_Script] flex min-h-60 items-center justify-center
                        text-center px-6 py-8 uppercase font-bold text-2xl sm:text-3xl`
                }
            >
                {words.length > 0 ? (
                    <Typewriter
                        words={words}
                        loop
                        typeSpeed={50}
                        deleteSpeed={30}
                        delaySpeed={2500}
                    />
                ) : (
                    <span className="w-full text-center font-sans text-sm font-normal normal-case text-white/40">
                        Enter a quote to preview the animation
                    </span>
                )}
            </div>
        </div>
    );
};

// Full-width preview
const ExpandedPreview = ({
    words,
    onClose,
}: {
    words: string[];
    onClose: () => void;
}) => {
    const dialogRef = useRef<HTMLDialogElement>(null);

    const [replay, setReplay] = useState(0);

    useLayoutEffect(() => {
        const dialog = dialogRef.current!;

        dialog.showModal();

        return () => dialog.close();
    }, []);

    return (
        <dialog
            ref={dialogRef}
            aria-label="Full-width quote preview"
            onCancel={(event) => {
                event.preventDefault();
                event.stopPropagation();

                onClose();
            }}
            className="m-auto h-dvh max-h-none w-screen max-w-none overflow-y-auto border-0 bg-black p-0 
                text-white backdrop:bg-black"
        >
            <div className="relative flex min-h-dvh flex-col justify-center">
                <div className="absolute top-0 inset-x-0 flex items-center justify-between gap-4 p-5 sm:p-8">
                    <span className="text-xs font-medium tracking-[2px] uppercase text-white/60">
                        Homepage preview
                    </span>

                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setReplay((previous) => previous + 1)}
                            aria-label="Replay animation"
                            title="Replay animation"
                            className="flex size-10 cursor-pointer items-center justify-center rounded-full 
                                border border-white/20 transition-colors hover:bg-white/10"
                        >
                            <RotateCcw size={17} />
                        </button>

                        <button
                            type="button"
                            onClick={onClose}
                            aria-label="Close preview"
                            className="flex size-10 cursor-pointer items-center justify-center rounded-full 
                                border border-white/20 transition-colors hover:bg-white/10"
                        >
                            <X size={20} />
                        </button>
                    </div>
                </div>

                <PreviewContent
                    key={replay}
                    words={words}
                    expanded
                />
            </div>
        </dialog>
    );
};

export const QuotePreview = ({ texts }: Props) => {
    const [words, setWords] = useState<string[]>(() =>
        texts.map(normalizeQuote).filter(Boolean)
    );

    const [replay, setReplay] = useState(0);
    const [expanded, setExpanded] = useState(false);

    // Restart preview after the user pauses typing
    useEffect(() => {
        const nextWords = texts.map(normalizeQuote).filter(Boolean);

        if (
            nextWords.length === words.length &&
            nextWords.every((word, index) => word === words[index])
        ) {
            return;
        }

        const timer = window.setTimeout(() => {
            setWords(nextWords);
            setReplay((previous) => previous + 1);
        }, 400);

        return () => window.clearTimeout(timer);
    }, [texts, words]);

    return (
        <div className="space-y-4">
            {/* Preview header */}
            <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                    <Eye
                        size={17}
                        strokeWidth={1.7}
                        className="text-admin-primary"
                    />

                    <h3 className="text-sm font-semibold text-admin-text">
                        Live preview
                    </h3>
                </div>

                <div className="flex items-center gap-1.5">
                    <button
                        type="button"
                        disabled={!words.length}
                        onClick={() => setReplay((previous) => previous + 1)}
                        aria-label="Replay animation"
                        title="Replay animation"
                        className="flex size-8 cursor-pointer items-center
                            justify-center rounded-lg border border-admin-border
                            bg-admin-card text-admin-muted transition-colors
                            enabled:hover:bg-admin-primary-light
                            enabled:hover:text-admin-primary
                            disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        <RotateCcw size={15} strokeWidth={1.8} />
                    </button>

                    <button
                        type="button"
                        disabled={!words.length}
                        onClick={() => setExpanded(true)}
                        aria-label="Open full-width preview"
                        title="Full-width preview"
                        className="flex size-8 cursor-pointer items-center
                            justify-center rounded-lg border border-admin-border
                            bg-admin-card text-admin-muted transition-colors
                            enabled:hover:bg-admin-primary-light
                            enabled:hover:text-admin-primary
                            disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        <Maximize2 size={15} strokeWidth={1.8} />
                    </button>
                </div>
            </div>

            {/* Animation */}
            <div className="overflow-hidden rounded-2xl bg-black shadow-sm">
                <PreviewContent
                    key={replay}
                    words={words}
                />
            </div>

            <p className="text-xs leading-5 text-admin-muted">
                Preview the typing animation as it appears on your homepage.
                Expand to view the original typography and layout.
            </p>

            {expanded && (
                <ExpandedPreview
                    words={words}
                    onClose={() => setExpanded(false)}
                />
            )}
        </div>
    );
};
