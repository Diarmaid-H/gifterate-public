// I believe this file was used for testing purposes, and may no longer be needed, needs reviewing.

import logger from "../utils/logger.js";

export default (sequelize, DataTypes) => {
    const MockModel = {
      name: "MockModel",
      associate: (db) => {
        logger.info("Associating MockModel");
      },
    };
    return MockModel;
  };
  