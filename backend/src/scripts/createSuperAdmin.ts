import {
    confirm,
    input,
    password,
} from "@inquirer/prompts";

import {
    handleProvisionError,
    normalizeAccountEmail,
    provisionAccount,
    ProvisionAccountError,
    validateAccountPassword,
} from "./provisionAccount.js";

// Create the initial Super Admin account
const createSuperAdmin = async () => {
    console.log("\nBUGATTI CMS");
    console.log("Create Super Admin Account\n");

    const name = await input({
        message: "Full name",

        validate: (value) => {
            const trimmed = value.trim();

            if (!trimmed) {
                return "Full name is required.";
            }

            if (trimmed.length > 100) {
                return "Name cannot exceed 100 characters.";
            }

            return true;
        },
    });

    const email = await input({
        message: "Email address",

        validate: (value) => {
            try {
                normalizeAccountEmail(value);

                return true;
            } catch {
                return "Enter a valid email address.";
            }
        },
    });

    const accountPassword = await password({
        message: "Password",
        mask: "*",

        validate: (value) => {
            try {
                validateAccountPassword(value);

                return true;
            } catch (error) {
                return error instanceof ProvisionAccountError
                    ? error.message
                    : "Invalid password.";
            }
        },
    });

    await password({
        message: "Confirm password",
        mask: "*",

        validate: (value) => {
            if (value !== accountPassword) {
                return "Passwords do not match.";
            }

            return true;
        },
    });

    console.log("\nAccount details");
    console.log(`Name: ${name.trim()}`);
    console.log(`Email: ${email.trim().toLowerCase()}`);
    console.log("Role: Super Admin\n");

    const confirmed = await confirm({
        message: "Create this Super Admin account?",
        default: false,
    });

    if (!confirmed) {
        console.log("\nAccount creation cancelled.");

        return;
    }

    const createdUser = await provisionAccount({
        name,
        email,
        password: accountPassword,
        role: "super_admin",
    });

    console.log("\nSuper Admin account created successfully.\n");

    console.log(`Name: ${createdUser.name}`);
    console.log(`Email: ${createdUser.email}`);
    console.log(`Role: ${createdUser.role}`);
    console.log("");
};

void createSuperAdmin().catch(handleProvisionError);
