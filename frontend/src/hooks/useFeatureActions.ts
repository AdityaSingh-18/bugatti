import { useRef, useState } from "react";

import {
    setFeaturePublished,
    duplicateFeature,
    deleteFeature,
    reorderFeatures,
} from "../services/features.service";

import { useAuth } from "./useAuth";

import { notify } from "../lib/toast";

import type { AdminFeature } from "../types/banner";

type DialogState =
    | {
        kind: "delete";
        feature: AdminFeature;
    }
    | {
        kind: "reorder";
    };

export const useFeatureActions = (
    items: AdminFeature[],
    setItems: (items: AdminFeature[]) => void
) => {
    const { canManageContent } = useAuth();

    const lock = useRef(false);

    const [busy, setBusy] = useState(false);
    const [dialog, setDialog] = useState<DialogState | null>(null);
    const [error, setError] = useState<string | null>(null);

    // Close dialog
    const close = () => {
        if (lock.current)  return;

        setDialog(null);
        setError(null);
    };

    // Execute feature operation
    const run = async (
        work: () => Promise<void>
    ) => {
        if (!canManageContent || lock.current)  return;

        lock.current = true;

        setBusy(true);
        setError(null);

        try {
            await work();

            setDialog(null);
        } catch (cause) {
            const message = cause instanceof Error
                ? cause.message
                : "Please try again.";

            if (dialog) {
                setError(message);
            } else {
                notify.error(
                    "Unable to update features",
                    message
                );
            }
        } finally {
            lock.current = false;

            setBusy(false);
        }
    };

    // Publish or unpublish feature
    const toggle = (feature: AdminFeature) => run(async () => {
        const saved = await setFeaturePublished(
            feature.id,
            !feature.isPublished
        );

        setItems(
            items.map((item) =>
                item.id === saved.id ? saved : item
            )
        );

        if (saved.isPublished) {
            notify.success(
                "Feature published",
                saved.title
            );
        } else {
            notify.info(
                "Feature moved to drafts",
                saved.title
            );
        }
    });

    // Duplicate feature
    const duplicate = (feature: AdminFeature) => run(async () => {
        const copy = await duplicateFeature(feature.id);

        setItems(
            [...items, copy].sort(
                (a, b) => a.displayOrder - b.displayOrder
            )
        );

        notify.success(
            "Draft created",
            copy.title
        );
    });

    // Confirm deletion or reordering
    const confirm = (ids: number[]) => run(async () => {
        if (!dialog) return;

        if (dialog.kind === "delete") {
            setItems(
                await deleteFeature(dialog.feature.id)
            );

            notify.success(
                "Feature deleted",
                dialog.feature.title
            );
        } else {
            const previousIds = items.map(
                (item) => item.id
            );

            setItems(
                await reorderFeatures(ids, previousIds)
            );

            notify.success("Feature order saved");
        }
    });

    return {
        busy,
        dialog,
        error,
        close,
        setDialog,
        toggle,
        duplicate,
        confirm,
    };
};
