// import { createApartmentMemberTable } from "./apartment/apartmentMember.js";
// import { createApartmentMemberVehicleTable } from "./apartment/apartment_member_vehicle.js";
// import { createApartmentMemberFamilyTable } from "./apartment/apartment_member_family.js";
// import { createAnnouncementsTable } from "./announcementTables.js";
// import { createVendorsServiceProvidersTable } from "./vendors_service_providers.js";
// import { createImportantInformationTable } from "./important_information.js";
// import { createApartmentFlatsTable } from "./apartment/apartment_flats.js"
// import { createApartmentMaintenanceTables } from "./apartment/apartment_maintenance_tables.js";

// export const createTemplateTables = async (db, schema, orgType) => {
//   if (!db || typeof db.query !== "function") {
//     throw new Error("A valid database connection is required");
//   }

//   if (!schema || !/^[a-zA-Z0-9_]+$/.test(schema)) {
//     throw new Error(`Invalid organisation schema: ${schema}`);
//   }

//   const type = (orgType || "").toUpperCase();

//   console.log(
//     `[Template Tables] Starting creation for schema=${schema}, orgType=${type}`
//   );

//   switch (type) {
//     case "APARTMENT": {
//       await createApartmentMemberTable(db, schema);
//       await createApartmentMemberVehicleTable(db, schema);
//       await createApartmentMemberFamilyTable(db, schema);

//       // Required for apartment announcements.
//       await createAnnouncementsTable(db, schema);
// await createImportantInformationTable(db, schema);
//       await createVendorsServiceProvidersTable(db, schema);
      
//       await createApartmentFlatsTable(db, schema);
//       await createApartmentMaintenanceTables(db, schema);
//       break;
//     }

//     case "EVENT": {
//       // Required for event announcements.
//       await createAnnouncementsTable(db, schema);

//       await createImportantInformationTable(db, schema);
//       break;
//     }

//     case "HOSPITAL": {
//       // Add hospital-specific template tables here when required.
//       break;
//     }

//     default:
//       throw new Error(
//         `Unsupported organisation type for template tables: ${orgType}`
//       );
//   }

//   console.log(
//     `[Template Tables] Successfully created template tables for ${schema}`
//   );
// };



import { createApartmentMemberTable } from "./apartment/apartmentMember.js";
import { createApartmentMemberVehicleTable } from "./apartment/apartment_member_vehicle.js";
import { createApartmentMemberFamilyTable } from "./apartment/apartment_member_family.js";

import { createAnnouncementsTable } from "./announcementTables.js";
import { createVendorsServiceProvidersTable } from "./vendors_service_providers.js";
import { createImportantInformationTable } from "./important_information.js";

import { createApartmentFlatsTable } from "./apartment/apartment_flats.js";
import { createApartmentMaintenanceTables } from "./apartment/apartment_maintenance_tables.js";

/*
|--------------------------------------------------------------------------
| VERIFY TEMPLATE TABLES
|--------------------------------------------------------------------------
*/

const verifyTemplateTables = async (db, schema, requiredTables) => {
  const result = await db.query(
    `
      SELECT
        table_name
      FROM information_schema.tables
      WHERE table_schema = $1
        AND table_name = ANY($2::text[])
    `,
    [schema, requiredTables]
  );

  const existingTables = result.rows.map(
    (row) => row.table_name
  );

  const missingTables = requiredTables.filter(
    (table) => !existingTables.includes(table)
  );

  if (missingTables.length > 0) {
    throw new Error(
      `[Template Tables] Creation failed for ${schema}. Missing tables: ${missingTables.join(", ")}`
    );
  }

  console.log(
    `[Template Tables] Verified successfully for ${schema}:`,
    existingTables
  );
};

/*
|--------------------------------------------------------------------------
| CREATE TEMPLATE TABLES
|--------------------------------------------------------------------------
*/

export const createTemplateTables = async (db, schema, orgType) => {
  if (!db || typeof db.query !== "function") {
    throw new Error("A valid database connection is required");
  }

  if (!schema || !/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(schema)) {
    throw new Error(`Invalid organisation schema: ${schema}`);
  }

  const type = (orgType || "").toUpperCase();

  console.log("==========================================");
  console.log("[Template Tables] Starting creation");
  console.log("Schema:", schema);
  console.log("Organisation Type:", type);
  console.log("==========================================");

  // Ensure the organisation schema exists.
  await db.query(
    `CREATE SCHEMA IF NOT EXISTS "${schema}"`
  );

  switch (type) {
    case "APARTMENT": {
      // Apartment member tables.
      await createApartmentMemberTable(db, schema);
      await createApartmentMemberVehicleTable(db, schema);
      await createApartmentMemberFamilyTable(db, schema);

      // Apartment information modules.
      await createAnnouncementsTable(db, schema);
      await createImportantInformationTable(db, schema);
      await createVendorsServiceProvidersTable(db, schema);

      // Apartment flats and maintenance.
      await createApartmentFlatsTable(db, schema);
      await createApartmentMaintenanceTables(db, schema);

      // Verify required apartment template tables.
      // await verifyTemplateTables(db, schema, [
      //   "announcements",
      //   "important_information",
      //   "vendors_service_providers",
      //   "apartment_flats",
      //   "apartment_maintenance_settings",
      //   "apartment_maintenance_bhk_rates",
      //   "apartment_maintenance_floor_charges",
      //   "apartment_maintenance_special_charges",
      //   "apartment_maintenance_late_rules",
      //   "apartment_maintenance_bills",
      // ]);
await verifyTemplateTables(db, schema, [
  "apartment_member",
  "apartment_member_vehicle",
  "apartment_member_family",
  "announcements",
  "important_information",
  "vendors_service_providers",
  "apartment_flats",
  "apartment_maintenance_settings",
  "apartment_maintenance_bhk_rates",
  "apartment_maintenance_floor_charges",
  "apartment_maintenance_special_charges",
  "apartment_maintenance_late_rules",
  "apartment_maintenance_bills",
]);
      break;
    }

    case "EVENT": {
      await createAnnouncementsTable(db, schema);
      await createImportantInformationTable(db, schema);

      await verifyTemplateTables(db, schema, [
        "announcements",
        "important_information",
      ]);

      break;
    }

    case "HOSPITAL": {
      // Add hospital-specific template tables here when required.
      break;
    }

    default: {
      throw new Error(
        `Unsupported organisation type for template tables: ${orgType}`
      );
    }
  }

  console.log("==========================================");
  console.log(
    `[Template Tables] Creation and verification completed for ${schema}`
  );
  console.log("==========================================");
};
