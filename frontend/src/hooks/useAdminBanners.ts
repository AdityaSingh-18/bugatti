import { useBannerResource } from "./useBannerResource";

import { getAdminHero } from "../services/hero.service";
import { getAdminFeatures } from "../services/features.service";

export const useAdminBanners = () => {
    const hero = useBannerResource(
        getAdminHero,
        null
    );

    const features = useBannerResource(
        getAdminFeatures,
        []
    );

    const refreshAll = () => {
        hero.refetch();
        features.refetch();
    };

    return {
        hero,
        features,
        refreshAll,
        isRefreshing: hero.isLoading || features.isLoading,
    };
};
