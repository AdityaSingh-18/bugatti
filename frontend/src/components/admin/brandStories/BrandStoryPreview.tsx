import {
    Eye,
    ImageIcon,
} from "lucide-react";

import type {
    BrandStoryFields,
} from "../../../types/brandStory";

type Props = {
    fields: BrandStoryFields;
    image: string | null;
    onImageError: () => void;
    onImageLoad: () => void;
};

export const BrandStoryPreview = ({
    fields,
    image,
    onImageError,
    onImageLoad,
}: Props) => {
    return (
        <div className="space-y-4">
            {/* Preview heading */}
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

                <span className="rounded-full bg-admin-primary-light px-2.5 py-1 text-[11px] font-medium 
                    text-admin-primary">
                    Homepage
                </span>
            </div>

            {/* Website preview */}
            <div className="overflow-hidden rounded-2xl bg-[#101010] p-4 text-white shadow-sm sm:p-5">
                <div className="group">
                    <div className="relative aspect-video overflow-hidden rounded-lg bg-white/5">
                        {image ? (
                            <img
                                key={image}
                                src={image}
                                alt={fields.imageAlt || "Story preview"}
                                onLoad={onImageLoad}
                                onError={onImageError}
                                className="h-full w-full object-cover transition-transform duration-500
                                    motion-safe:group-hover:scale-105"
                            />
                        ) : (
                            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-white/40">
                                <ImageIcon size={30} strokeWidth={1.4} />

                                <span className="text-xs">
                                    Your image will appear here
                                </span>
                            </div>
                        )}
                    </div>

                    <div className="mt-4 space-y-2">
                        <h3 className="wrap-anywhere font-[Barlow_Condensed] text-2xl font-medium tracking-[2px] uppercase">
                            {fields.title.trim() || "Story title"}
                        </h3>

                        <p className="wrap-anywhere pb-2 font-[Barlow_Condensed] text-xs tracking-[2.5px] uppercase
                            underline underline-offset-6">
                            {fields.buttonText.trim() || "Learn More"}
                        </p>
                    </div>
                </div>
            </div>

            <p className="text-xs leading-5 text-admin-muted">
                This preview updates as you edit. Image cropping may vary across screen sizes.
            </p>
        </div>
    );
};
