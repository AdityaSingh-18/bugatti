import { toast } from "sonner";

export const notify = {
    success: (
        title: string,
        description?: string
    ) => {
        return toast.success(title, {
            description,
            duration: 3500,
        });
    },

    error: (
        title: string,
        description?: string
    ) => {
        return toast.error(title, {
            description,
            duration: 5000,
        });
    },

    info: (
        title: string,
        description?: string
    ) => {
        return toast.info(title, {
            description,
            duration: 3500,
        });
    },

    warning: (
        title: string,
        description?: string
    ) => {
        return toast.warning(title, {
            description,
            duration: 4500,
        });
    },

    loading: (
        title: string,
        description?: string
    ) => {
        return toast.loading(title, {
            description,
        });
    },

    dismiss: (id?: string | number) => {
        toast.dismiss(id);
    },
};
