"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    // Ensure required extensions exist (needed for UUID defaults)
    // Products.id uses uuid_generate_v4() -> uuid-ossp
    // users.user_id uses gen_random_uuid() -> pgcrypto
    await queryInterface.sequelize.query(`
      CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
      CREATE EXTENSION IF NOT EXISTS "pgcrypto";
    `);

    // --- Products ---
    await queryInterface.sequelize.query(`
      CREATE TABLE IF NOT EXISTS public."Products" (
        id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
        title VARCHAR(255) NOT NULL,
        subtitle VARCHAR(255),
        brand VARCHAR(255),
        gender VARCHAR(255),
        age VARCHAR(255),
        "hasChildren" BOOLEAN,
        price NUMERIC(10,2) NOT NULL,
        quantity INTEGER,
        link TEXT NOT NULL,
        "affiliateLink" TEXT,
        "imageUrl" TEXT NOT NULL,
        category VARCHAR(255),
        subcategory VARCHAR(255),
        location VARCHAR(255),
        tags VARCHAR(255)[],
        description TEXT,
        embedding DOUBLE PRECISION[],
        "embeddingInputText" TEXT,
        "isOutdated" BOOLEAN DEFAULT FALSE,
        available BOOLEAN DEFAULT TRUE,
        "createdAt" TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP NOT NULL,
        "updatedAt" TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP NOT NULL,
        "sellerAccountType" VARCHAR(255),
        "priceEur" DOUBLE PRECISION,
        "priceUsd" DOUBLE PRECISION,
        "embeddingEnriched" BOOLEAN DEFAULT FALSE NOT NULL,
        "sellerRating" DOUBLE PRECISION,
        "listedCount" INTEGER DEFAULT 0 NOT NULL,
        "externalId" VARCHAR(255) NOT NULL,
        source VARCHAR(255) NOT NULL,
        "lastCheckedAt" TIMESTAMPTZ,
        CONSTRAINT "Products_pkey" PRIMARY KEY (id),
        CONSTRAINT "unique_externalId_source" UNIQUE ("externalId", source)
      );
    `);

    // --- users ---
    await queryInterface.sequelize.query(`
      CREATE TABLE IF NOT EXISTS public.users (
        user_id uuid DEFAULT gen_random_uuid() NOT NULL,
        user_email VARCHAR(255) NOT NULL,
        user_name VARCHAR(255),
        user_password_hash VARCHAR(255),
        user_created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        user_is_verified BOOLEAN DEFAULT FALSE,
        user_verification_token VARCHAR(255),
        user_password_reset_token VARCHAR(255),
        user_password_reset_expires TIMESTAMPTZ,
        user_reset_request_count INTEGER DEFAULT 0 NOT NULL,
        user_reset_request_time TIMESTAMPTZ,
        user_is_admin BOOLEAN DEFAULT FALSE,
        user_temp_email VARCHAR(255),
        user_is_google_user BOOLEAN DEFAULT FALSE NOT NULL,
        CONSTRAINT users_pkey PRIMARY KEY (user_id),
        CONSTRAINT users_user_email_key UNIQUE (user_email)
      );
    `);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.sequelize.query(`DROP TABLE IF EXISTS public."Products" CASCADE;`);
    await queryInterface.sequelize.query(`DROP TABLE IF EXISTS public.users CASCADE;`);
    // Optionally drop extensions (safe to leave installed if you prefer)
    await queryInterface.sequelize.query(`DROP EXTENSION IF EXISTS "uuid-ossp";`);
    await queryInterface.sequelize.query(`DROP EXTENSION IF EXISTS "pgcrypto";`);
  }
};

