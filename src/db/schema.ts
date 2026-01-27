/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
// ===== 1. UPDATED SCHEMA (schema.ts) =====
import { InferModel } from "drizzle-orm";
import {

  boolean,
  index,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid
} from "drizzle-orm/pg-core";

// ===== ENUMS =====
export const UserRole = pgEnum("user_role", ["ADMIN", "USER","AUTHOR"]);
export const VerificationStatus = pgEnum("verification_status", ["PENDING", "APPROVED", "REJECTED"]);

// ===== USERS =====
export const UsersTable = pgTable(
  "users",
  {
    id: uuid("id").defaultRandom().primaryKey().notNull(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    emailVerified: timestamp("email_verified", { mode: "date" }),
    password: text("password"),
    phone: text("phone"),
    image: text("image"),
    phoneVerified: timestamp("phone_verified", { mode: "date" }),
    role: UserRole("role").default("USER").notNull(),
    organizationId: uuid("organization_id"),
    loginTime : text("login_time").default("0"),
     // Google OAuth fields
    googleId: text("google_id"), // Google's unique user ID
    provider: text("provider").default("email"), // 'email' or 'google'

    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("users_email_key").on(table.email),
    index("users_name_email_phone_idx").on(table.name, table.email, table.phone),
    index("users_organization_idx").on(table.organizationId),
  ]
);

export type User = InferModel<typeof UsersTable>;
export type NewUser = InferModel<typeof UsersTable, "insert">;


// ===== AUTH TABLES (keeping existing) =====
export const EmailVerificationTokenTable = pgTable(
  "email_verification_tokens",
  {
    id: uuid("id").defaultRandom().primaryKey().notNull(),
    email: text("email").notNull(),
    token: uuid("token").notNull(),
    expiresAt: timestamp("expires_at", { mode: "date" }).notNull(),
  },
  (table) => [
    uniqueIndex("email_verification_tokens_email_token_key").on(table.email, table.token),
    uniqueIndex("email_verification_tokens_token_key").on(table.token),
  ]
);

export const PhoneVerificationTable = pgTable(
  "phone_verification_tokens",
  {
    id: uuid("id").defaultRandom().primaryKey().notNull(),
    phone: text("phone").notNull(),
    otp: text("otp").notNull(),
    expiresAt: timestamp("expires_at", { mode: "date" }).notNull(),
  },
  (table) => [
    uniqueIndex("phone_verification_tokens_phone_otp_key").on(table.phone, table.otp),
    uniqueIndex("phone_verification_tokens_otp_key").on(table.otp),
  ]
);

export const PasswordResetTokenTable = pgTable(
  "password_reset_tokens",
  {
    id: uuid("id").defaultRandom().primaryKey().notNull(),
    email: text("email").notNull(),
    token: uuid("token").notNull(),
    expiresAt: timestamp("expires_at", { mode: "date" }).notNull(),
  },
  (table) => [
    uniqueIndex("password_reset_tokens_email_token_key").on(table.email, table.token),
    uniqueIndex("password_reset_tokens_token_key").on(table.token),
  ]
);



export const ServiceDomainsTable = pgTable(
  "service_domains",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    name: text("name").notNull(), // IT Services, Brand & Creative
    description: text("description"),
    isActive: boolean("is_active").default(true).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    index("service_domains_idx").on(table.id),
  ]
);


export const ServiceCategoriesTable = pgTable(
  "service_categories",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    serviceDomainId: uuid("service_domain_id")
      .references(() => ServiceDomainsTable.id)
      .notNull(),
    name: text("name").notNull(), // Web Development
    description: text("description"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    index("service_categories_domain_idx").on(table.serviceDomainId),
  ]
);


export const CaseStudiesTable = pgTable(
  "case_studies",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    userId: uuid("user_id")
      .references(() => UsersTable.id)
      .notNull(),

    serviceDomainId: uuid("service_domain_id")
      .references(() => ServiceDomainsTable.id)
      .notNull(),

    categoryId: uuid("category_id")
      .references(() => ServiceCategoriesTable.id),

    /**
     * JSON STRUCTURE EXAMPLE:
     * {
     *   projectName,
     *   projectUrl,
     *   logo,
     *   problem,
     *   solution,
     *   technologies: [],
     *   timeline: {},
     *   media: []
     * }
     */
    data: jsonb("data").notNull(),
    caseStudyName:text("case_study_name").notNull(),
    status: text("status").default("DRAFT").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    index("case_studies_user_idx").on(table.userId),
    index("case_studies_domain_idx").on(table.serviceDomainId),
  ]
);




export const ApiConsumersTable = pgTable("api_consumers", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(), // Company / App Name
  contactEmail: text("contact_email"),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});




export const ApiCredentialsTable = pgTable(
  "api_credentials",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    consumerId: uuid("consumer_id")
      .references(() => ApiConsumersTable.id)
      .notNull(),

    apiKeyHash: text("api_key_hash").notNull(),
    apiSecretHash: text("api_secret_hash").notNull(),

    scope: text("scope").default("READ_ONLY").notNull(),
    expiresAt: timestamp("expires_at"),
    isRevoked: boolean("is_revoked").default(false).notNull(),

    lastUsedAt: timestamp("last_used_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("api_credentials_consumer_idx").on(table.consumerId),
  ]
);


