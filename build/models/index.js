"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const sequelize_1 = require("sequelize");
const database_1 = __importDefault(require("../config/database"));
// database object
const db = {
    sequelize: database_1.default,
    Sequelize: sequelize_1.Sequelize,
    models: {},
};
// Model loading and initialization
const initializeModels = () => {
    const modelPath = __dirname;
    const basename = path_1.default.basename(__filename);
    fs_1.default.readdirSync(modelPath)
        .filter((file) => {
        return (file.indexOf(".") !== 0 &&
            file !== basename &&
            (file.endsWith(".ts") || file.endsWith(".js")) &&
            file.indexOf(".test.") === -1);
    })
        .forEach((file) => {
        const modelModule = require(path_1.default.join(modelPath, file)).default;
        // Check if the model has an initModel method
        if (typeof modelModule.initModel === "function") {
            const model = modelModule.initModel(database_1.default);
            db.models[model.name] = model;
        }
    });
    Object.keys(db.models).forEach((modelName) => {
        const model = db.models[modelName];
        if (model.associate) {
            model.associate(db.models);
        }
    });
};
initializeModels();
exports.default = db;
