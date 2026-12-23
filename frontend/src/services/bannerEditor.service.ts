import { uploadMedia } from "./media.service";
import { saveAdminHero } from "./hero.service";
import { saveAdminFeature } from "./features.service";

import type {
    AdminBanner,
    AdminHero,
    AdminFeature,
    BannerFields,
    BannerType,
} from "../types/banner";

// Upload selected media and save banner
export const saveBanner = async (
    type: BannerType,
    current: AdminBanner | null,
    values: BannerFields,
    files: {
        video?: File;
        logo?: File;
    }
): Promise<AdminHero | AdminFeature> => {
    if (!current && (!files.video || !files.logo)) {
        throw new Error("Choose a background video and a logo.");
    }

    const [video, logo] = await Promise.all([
        files.video ? uploadMedia(files.video) : undefined,
        files.logo ? uploadMedia(files.logo) : undefined,
    ]);

    const payload = {
        ...values,
        buttonUrl: values.buttonUrl.trim() || null,

        ...(video && {
            videoId: video.id,
        }),

        ...(logo && {
            logoId: logo.id,
        }),
    };

    if (type === "hero") {
        return saveAdminHero(payload);
    }

    return saveAdminFeature(current?.id, payload);
};
