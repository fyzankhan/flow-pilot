const path = require("node:path");

process.env.TS_NODE_PROJECT = path.join(__dirname, "..", "tsconfig.backend.json");
process.env.TYPEORM_CLI = "true";
require("ts-node/register");
require("tsconfig-paths/register");
require("typeorm/cli");
