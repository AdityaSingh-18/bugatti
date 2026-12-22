import { createHash } from "node:crypto";

import { eq } from "drizzle-orm";

import { db } from "../db/index.js";
import { media } from "../db/schema/index.js";

type UploadMediaInput = {
    fileName: string;
    mimeType: string;
    data: Buffer;
};

const mediaFields = {
    id: media.id,
    fileName: media.fileName,
    mimeType: media.mimeType,
    fileSize: media.fileSize,
    createdAt: media.createdAt,
};

export const uploadMedia = async ({
    fileName,
    mimeType,
    data,
}: UploadMediaInput) => {
    const fileHash = createHash("sha256")
        .update(data)
        .digest("hex");

    const [insertedMedia] = await db
        .insert(media)
        .values({
            fileName,
            mimeType,
            fileSize: data.length,
            fileHash,
            data,
        })
        .onConflictDoNothing({
            target: media.fileHash,
        })
        .returning(mediaFields);

    if (insertedMedia) {
        return {
            file: insertedMedia,
            isDuplicate: false,
        };
    }

    const [existingMedia] = await db
        .select(mediaFields)
        .from(media)
        .where(eq(media.fileHash, fileHash))
        .limit(1);

    if (!existingMedia) {
        throw new Error("Unable to retrieve uploaded media.");
    }

    return {
        file: existingMedia,
        isDuplicate: true,
    };
};
