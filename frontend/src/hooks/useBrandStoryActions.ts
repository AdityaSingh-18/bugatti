import {
    useRef,
    useState,
} from "react";

import { notify } from "../lib/toast";

import {
    runStoryAction,
    type StoryAction,
} from "../services/brandStories.service";

import { useAuth } from "./useAuth";

import type { AdminBrandStory } from "../types/brandStory";

type DialogState =
    | {
        kind: "delete";
        story: AdminBrandStory;
    }
    | {
        kind: "reorder";
        stories: AdminBrandStory[];
    };

export const useBrandStoryActions = (
    refetch: () => void,
    resetFilters: () => void
) => {
    const { canManageContent } = useAuth();

    const lock = useRef(false);

    const [busy, setBusy] = useState(false);
    const [dialog, setDialog] = useState<DialogState | null>(null);
    const [error, setError] = useState<string | null>(null);

    // Close management dialog
    const close = () => {
        if (lock.current)  return;

        setDialog(null);
        setError(null);
    };

    // Open delete confirmation
    const openDelete = (story: AdminBrandStory) => {
        if (!canManageContent || lock.current)  return;

        setError(null);

        setDialog({
            kind: "delete",
            story,
        });
    };

    // Open reorder dialog
    const openReorder = (stories: AdminBrandStory[]) => {
        if (lock.current)  return;

        const published = stories
            .filter((story) => story.isPublished)
            .sort(
                (a, b) =>
                    (a.displayOrder ?? 0) - (b.displayOrder ?? 0)
            );

        if (published.length < 2)  return;

        setError(null);

        setDialog({
            kind: "reorder",
            stories: published,
        });
    };

    // Execute management operation
    const execute = async (action: StoryAction) => {
        if (!canManageContent || lock.current)  return;

        lock.current = true;

        setBusy(true);
        setError(null);

        try {
            await runStoryAction(action);

            setDialog(null);

            switch (action.kind) {
                case "publish":
                    if (action.story.isPublished) {
                        notify.info(
                            "Story moved to drafts",
                            action.story.title
                        );
                    } else {
                        notify.success(
                            "Story published",
                            action.story.title
                        );
                    }

                    break;

                case "duplicate":
                    resetFilters();

                    notify.success(
                        "Draft created",
                        "A copy of the story has been created."
                    );

                    break;

                case "delete":
                    notify.success(
                        "Story deleted",
                        action.story.title
                    );

                    break;

                case "reorder":
                    notify.success(
                        "Display order updated"
                    );

                    break;
            }

            refetch();
        } catch (cause) {
            const message = cause instanceof Error
                ? cause.message
                : "Please try again.";

            if (dialog) {
                setError(message);
            } else {
                notify.error(
                    "Unable to update Brand Stories",
                    message
                );
            }
        } finally {
            lock.current = false;

            setBusy(false);
        }
    };

    // Publish or unpublish
    const toggle = (story: AdminBrandStory) => {
        return execute({
            kind: "publish",
            story,
        });
    };

    // Duplicate story
    const duplicate = (story: AdminBrandStory) => {
        return execute({
            kind: "duplicate",
            story,
        });
    };

    // Confirm deletion or reordering
    const confirm = (ids: number[]) => {
        if (!canManageContent || !dialog)  return;

        if (dialog.kind === "delete") {
            return execute({
                kind: "delete",
                story: dialog.story,
            });
        }

        return execute({
            kind: "reorder",
            storyIds: ids,
            previousIds: dialog.stories.map(
                (story) => story.id
            ),
        });
    };

    return {
        busy,
        dialog,
        error,
        close,
        openDelete,
        openReorder,
        toggle,
        duplicate,
        confirm,
    };
};
