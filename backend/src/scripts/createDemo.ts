import {
    handleProvisionError,
    provisionAccount,
} from "./provisionAccount.js";

const demoAccount = {
    name: "Demo User",
    email: "demo@bugatti.example",
    password: "demo@bugatti",
} as const;

// Create the shared Demo account
const createDemo = async () => {
    console.log("\nBUGATTI CMS");
    console.log("Create Demo Account\n");

    const createdUser = await provisionAccount({
        name: demoAccount.name,
        email: demoAccount.email,
        password: demoAccount.password,
        role: "demo",
    });

    console.log("Demo account created successfully.\n");

    console.log(`Name: ${createdUser.name}`);
    console.log(`Email: ${createdUser.email}`);
    console.log(`Role: ${createdUser.role}`);
    console.log("");
};

void createDemo().catch(handleProvisionError);
