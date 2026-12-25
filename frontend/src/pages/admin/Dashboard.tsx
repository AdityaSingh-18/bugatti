import { StatCard } from "../../components/admin/dashboard/StatCard";
import { ContentOverview } from "../../components/admin/dashboard/ContentOverview";
import { CarPreview } from "../../components/admin/dashboard/CarPreview";

import { getDashboardStats } from "../../data/dashboardData";

import { useAdminBrandStories } from "../../hooks/useAdminBrandStories";
import { useCars } from "../../hooks/useCars";
import { useAdminLivePosts } from "../../hooks/useAdminLivePosts";
import { useAdminQuotes } from "../../hooks/useAdminQuotes";

export const Dashboard = () => {
    const {
        counts: storyCounts,
        isLoading: storiesLoading,
        error: storiesError,
    } = useAdminBrandStories();

    const {
        cars,
        isLoading,
        error,
        refetch,
    } = useCars("admin");

    const {
        counts: postCounts,
        isLoading: postsLoading,
        error: postsError,
    } = useAdminLivePosts();

    const {
        quotes,
        isLoading: quotesLoading,
        error: quotesError,
    } = useAdminQuotes();

    const dashboardStats = getDashboardStats({
        carCount: isLoading || error
            ? "—"
            : cars.length,

        brandStoryCount: storiesLoading || storiesError
            ? "—"
            : storyCounts.all,

        postCount: postsLoading || postsError
            ? "—"
            : postCounts.all,

        quoteCount: quotesLoading || quotesError
            ? "—"
            : quotes.length,
    });

    return (
        <div className="px-6 py-4 md:px-8">
            <div className="mb-6">
                <h1 className="text-3xl font-semibold tracking-tight">
                    Dashboard
                </h1>

                <p className="mt-2 text-sm text-admin-muted">
                    Manage your website content.
                </p>
            </div>

            <section
                aria-label="Content statistics"
                className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
            >
                {dashboardStats.map((stat, index) => (
                    <StatCard
                        key={stat.id}
                        title={stat.title}
                        value={stat.value}
                        icon={stat.icon}
                        path={stat.path}
                        iconBg={stat.iconBg}
                        iconColor={stat.iconColor}
                        index={index}
                    />
                ))}
            </section>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mt-6 items-stretch">
                <ContentOverview />

                {isLoading ? (
                    <div
                        role="status"
                        aria-label="Loading car preview"
                        className="flex min-h-80 flex-col gap-4 rounded-2xl border border-admin-border bg-admin-card
                            p-5 shadow-admin-card"
                    >
                        <div className="h-6 w-40 rounded-lg
                            bg-admin-sidebar motion-safe:animate-pulse"
                        />

                        <div className="min-h-64 flex-1 rounded-xl
                            bg-admin-sidebar motion-safe:animate-pulse"
                        />

                        <div className="h-5 w-28 rounded-lg
                            bg-admin-sidebar motion-safe:animate-pulse"
                        />
                    </div>
                ) : error ? (
                    <div
                        role="alert"
                        className="flex min-h-80 flex-col items-center justify-center gap-4 rounded-2xl border
                            border-admin-border bg-admin-card p-6 shadow-admin-card"
                    >
                        <p className="text-sm text-admin-muted">
                            Unable to load the car collection.
                        </p>

                        <button
                            type="button"
                            onClick={refetch}
                            className="cursor-pointer rounded-xl bg-admin-primary-light px-5 py-2.5
                                text-sm font-medium text-admin-primary transition-colors duration-200
                                hover:bg-admin-primary hover:text-white"
                        >
                            Try again
                        </button>
                    </div>
                ) : (
                    <CarPreview cars={cars} />
                )}
            </div>
        </div>
    );
};
