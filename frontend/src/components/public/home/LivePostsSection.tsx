import { Heart, MessageCircle } from "lucide-react";

import RevealSection from "../../animations/RevealSection.tsx";

import { postData } from "../../../data/postData.tsx";

export const LivePostsSection = () => {
    return (
        <RevealSection className="max-w-7xl mx-auto pt-14 pb-50 px-4 sm:px-8 lg:px-4">
            <h1 className="font-[Barlow_Condensed] font-medium tracking-[2px] uppercase
                text-4xl xl:text-[64px] tracking-[1.5px] mb-12"
            >
                Bugatti Live
            </h1>

            <div className="grid grid-cols-3 gap-3 lg:gap-6">
                {postData.map((post) => {
                    return (
                        <div key={post.id} className="max-h-[64vh] relative overflow-hidden rounded-md">
                            <img
                                src={post.img}
                                alt={post.imgAlt}
                                className="w-full h-full object-cover object-center"
                            />

                            <div className="absolute bottom-3 left-3">
                                <div className="flex items-center gap-2">
                                    <div className="flex items-center gap-1">
                                        <Heart size={16} className="fill-white" />
                                        {post.like}
                                    </div>

                                    <div className="flex items-center gap-1 text-sm">
                                        <MessageCircle size={16} className="fill-white" />
                                        {post.comment}
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="flex justify-center">
                <button className="mt-10 text-sm text-center font-[Barlow_Condensed] tracking-[2px] border
                    border-white uppercase px-6 py-2.5 cursor-pointer hover:text-black hover:bg-white rounded-3xl">
                    <span className="font-semibold">
                        Load more post
                    </span>
                </button>
            </div>
        </RevealSection>
    );
};