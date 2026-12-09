const { Pool } = require("pg");
require("dotenv").config();

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: Number(process.env.DB_PORT || 5432),
});

module.exports = pool;

postgresql://PostgreSQL._owner:npg_RDIQJ0bCn7vc@ep-purple-water-bi1gdh9x-pooler.c-5.ap-southeast-1.aws.neon.tech/PostgreSQL.?sslmode=require&channel_binding=require