import { useBannerResource } from "./useBannerResource";

import { getPublicHero } from "../services/hero.service";
import { getPublicFeatures } from "../services/features.service";

export const usePublicBanners = () => {
    const hero = useBannerResource(
        getPublicHero,
        null
    );

    const features = useBannerResource(
        getPublicFeatures,
        []
    );

    return {
        hero,
        features,
    };
};
