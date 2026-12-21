import { StatCard } from "../../components/admin/StatCard";
import { ContentOverview } from "../../components/admin/ContentOverview";
import { CarPreview } from "../../components/admin/CarPreview";

import { dashboardStats } from "../../data/dashboardData";

export const Dashboard = () => {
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
                <CarPreview />
            </div>
        </div>
    );
};
