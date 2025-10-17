// This is the database configuration, using env variables.
// It defines the settings used when connecting to the db.
// The config object holds the connection details.

import dotenv from "dotenv";
dotenv.config();

export default {
  development: {
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    host: process.env.DB_HOST,
    dialect: "postgres", // Tells sequelize to use its PostgreSQL driver to communicate with the Postgres database
    logging: false,
    pool: {
      max: 20,        // Increase active connections to 20
      min: 2,         // Keep 2 idle connections alive
      acquire: 30000, // Wait up to 30s before throwing error if pool is full
      idle: 10000     // Close idle connections after 10s
    }
  },
  test: {
    username: process.env.TEST_DB_USER || "postgres",
    password: process.env.TEST_DB_PASSWORD || "postgres",
    database: process.env.TEST_DB_NAME || "gifterate_test_db",
    host: process.env.TEST_DB_HOST || "localhost",
    dialect: "postgres",
    logging: false,
  },
  production: {
    use_env_variable: "DATABASE_URL",
    dialect: "postgres",
    logging: false,
    dialectOptions: {
      ssl: {
        require: true,
        rejectUnauthorized: false,
      },
  },
    pool: {
      max: 20,        
      min: 2,         
      acquire: 30000, 
      idle: 10000     
    }
  },
  staging: {
    use_env_variable: "DATABASE_URL",
    dialect: "postgres",
    logging: false,
    dialectOptions: {
      ssl: {
        require: true,
        rejectUnauthorized: false,
      },
  },
    pool: {
      max: 20,        
      min: 2,         
      acquire: 30000, 
      idle: 10000     
    }
  },
};