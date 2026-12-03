import {
    migrateExistingAnnouncementTables
} from "../services/organisation.service.js";

const runMigration = async () => {
    try {
        console.log("Starting announcements migration...");

        const result = await migrateExistingAnnouncementTables();

        console.log(
            "Announcements migration result:",
            JSON.stringify(result, null, 2)
        );

        process.exit(result.success ? 0 : 1);

    } catch (error) {
        console.error("Migration failed:", error);
        process.exit(1);
    }
};

runMigration();