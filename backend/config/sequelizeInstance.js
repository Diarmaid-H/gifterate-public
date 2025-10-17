// This creates and exports a configured Sequelize instance using the config.
// The Sequelize instance represents a connection pool to the db.
// Each time a user makes a request, a connection from the pool is borrowed.
// The requests only take a very short time, so they can be reused often.

import dotenv from "dotenv";
dotenv.config();

import { Sequelize } from "sequelize";
import configOptions from "./sequelizeConfig.js";

const env = process.env.NODE_ENV || "development";
const config = configOptions[env];

let sequelize;

// Must check for use_env_variable for production db
if (config.use_env_variable) {
  sequelize = new Sequelize(process.env[config.use_env_variable], config);
} else {
  // Accessess the db, username, and password for dev, or test
  sequelize = new Sequelize(
    config.database,
    config.username,
    config.password,
    config
  );
}

export default sequelize;