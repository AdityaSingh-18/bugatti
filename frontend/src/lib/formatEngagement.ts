const engagementFormatter = new Intl.NumberFormat("en-US", {
    notation: "compact",
    compactDisplay: "short",
    maximumFractionDigits: 1,
});

export const formatEngagement = (
    value: number
): string => {
    return engagementFormatter.format(value);
};
