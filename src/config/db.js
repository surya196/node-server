import mysql from "mysql2/promise";

class Database {
  constructor() {
    this.pool = mysql.createPool({
      host: process.env.DB_HOST || "localhost",
      user: process.env.DB_USER || "root",
      password: process.env.DB_PASSWORD || "1234",
      database: process.env.DB_NAME || "ds",
      waitForConnections: true,
      connectionLimit: 10,
    });
    this.queryCount = 0;
  }

  async query(sql, params) {
    this.queryCount++;
    const [rows] = await this.pool.execute(sql, params);
    return rows;
  }
  
  getStats() {
    return {
      totalQueries: this.queryCount,
    };
  }
}

export default new Database();
