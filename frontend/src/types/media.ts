export type UploadedMedia = {
    id: number;
    fileName: string;
    mimeType: string;
    fileSize: number;
    createdAt: string;
    url: string;
    isDuplicate: boolean;
};