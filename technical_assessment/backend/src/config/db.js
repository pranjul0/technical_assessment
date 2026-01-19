const { env } = require("./env");

// MOCK DB for Environment without Postgres
const db = {
  query: async (text, params) => {
    console.log("[MOCK DB] Query:", text, params);

    const query = text.toLowerCase();

    // 1. Mock User Lookup (Login)
    if (query.includes("from users where email =")) {
      const email = params[0];
      if (email === "admin@school-admin.com") {
        return {
          rows: [
            {
              id: 1,
              name: "John Doe",
              email: "admin@school-admin.com",
              role_id: 1,
              // Hash from seed-db.sql
              password:
                "$argon2id$v=19$m=65536,t=3,p=4$21a+bDbESEI60WO1wRKnvQ$i6OrxqNiHvwtf1Xg3bfU5+AXZG14fegW3p+RSMvq1oU",
              is_active: true,
              is_email_verified: true,
              created_at: new Date(),
              updated_at: new Date(),
            },
          ],
          rowCount: 1,
        };
      }
    }

    // 2. Mock Role Lookup
    if (query.includes("from roles where id =")) {
      return { rows: [{ name: "admin" }], rowCount: 1 };
    }

    // 3. Mock Permissions/Menus (Role ID 1 = Admin)
    if (
      query.includes("from access_controls") ||
      query.includes("from permissions")
    ) {
      return {
        rows: [
          {
            id: 1,
            name: "Dashboard",
            path: "/dashboard",
            type: "menu-screen",
            icon: null,
            parent_path: null,
            hierarchy_id: 1,
          },
          {
            id: 2,
            name: "Students",
            path: "students",
            type: "menu-screen",
            icon: null,
            parent_path: null,
            hierarchy_id: 2,
          },
          {
            id: 3,
            name: "Communication",
            path: "communication_parent",
            type: "menu-screen",
            icon: "communication.svg",
            parent_path: null,
            hierarchy_id: 3,
          },
          {
            id: 4,
            name: "Notice Board",
            path: "notices",
            type: "menu-screen",
            icon: null,
            parent_path: "communication_parent",
            hierarchy_id: 1,
          },
          {
            id: 5,
            name: "Add Notice",
            path: "notices/add",
            type: "menu-screen",
            icon: null,
            parent_path: "communication_parent",
            hierarchy_id: 2,
          },
        ],
        rowCount: 5,
      };
    }

    // 5. Mock Get Notices
    if (query.includes("from get_notices")) {
      return {
        rows: [
          {
            id: 1,
            title: "Welcome to School Management System",
            description: "We are excited to have you here.",
            authorId: 1,
            createdDate: new Date(),
            updatedDate: new Date(),
            author: "Admin",
            reviewerName: "Admin",
            reviewedDate: new Date(),
            status: "Approved",
            statusId: 2,
            whoHasAccess: "Everyone",
            recipientType: "EV",
          },
        ],
        rowCount: 1,
      };
    }

    // 4. Handle Inserts/Updates (Token, Last Login)
    if (
      query.includes("insert") ||
      query.includes("update") ||
      query.includes("delete")
    ) {
      return { rows: [], rowCount: 1 };
    }

    return { rows: [], rowCount: 0 };
  },
  connect: async () => {
    // Return the same query handler for the client
    return {
      query: async (text, params) => db.query(text, params),
      release: () => {},
    };
  },
  on: () => {},
};

module.exports = { db };
