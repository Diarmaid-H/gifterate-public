// This automatically loads all Sequelize models
// It initialises them with the sequelize instance, and returns them as a single db object to be used throughout the app.

import fs from "fs"; // to work with files
import path from "path"; // to work with files
import { fileURLToPath } from "url"; // get the true path of the current module
import { DataTypes } from "sequelize"; // Defines columns in models
import sequelize from "../config/sequelizeInstance.js"; // Is the configured Sequelize instance

const __filename = fileURLToPath(import.meta.url); // Defines the file name in ES module style
const __dirname = path.dirname(__filename); // Defines the directory name in ES module style, which lets us access the folder to read the model files

export async function loadModels() {
  const db = {}; // This will be used to store the models
  
  // Filters the files in models folder to get only actual model files
  const modelFiles = fs.readdirSync(__dirname).filter( 
    (file) =>
      file.endsWith(".js") &&
      file !== "index.js" &&
      file !== "loadModels.js" &&
      !file.endsWith(".test.js")
  );

  for (const file of modelFiles) {

    // Dynamically imports each file, because require() won't work here,
    // and static import statements must be at the top of the file, and not in a loop.
    const module = await import(`./${file}`); 

    // Calls the models default function and injects sequelize(DB connection) & DataTypes(Column types).
    // This is how each model gets connected to the db, and turned into a sequelize model.
    // now the model is registered with Sequelize, the connection info is attached, the table name, schema, types, 
    // and options are set. Now you can use methods like findOne() on the model as it's now live.
    const model = module.default(sequelize, DataTypes);  
    
    // Adds the model to the db object
    db[model.name] = model;
  }

  // If a model has a .associate() function, its called. This allows you to define relationships. 
  for (const model of Object.values(db)) {
    if (typeof model.associate === "function") {
      model.associate(db);
    }
  }

  // Adds the sequelize instance to db. We can now access all models, and sequelize methods on db.
  db.sequelize = sequelize; 
  return db;
}

// In terms of the modules exported function, like with User, think of the exported function as a blueprint.
// The call with sequelize is building the model.
// The returned model is now a working machine connected to the DB.
