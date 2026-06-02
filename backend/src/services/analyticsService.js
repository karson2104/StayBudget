/**
 * Analytics Service
 * Tracks KPIs: search volume, click-through rate, etc.
 * Supports both team-db (for development sandbox) and standard SQLite (for production).
 */

const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

// Configuration
const USE_TEAM_DB = process.env.USE_TEAM_DB !== 'false'; // Default to true in sandbox
const DB_PATH = process.env.DATABASE_PATH || path.join(__dirname, '../../data/staybudget.db');

let db = null;

// Initialize standard SQLite if not using team-db
if (!USE_TEAM_DB) {
  try {
    const sqlite3 = require('sqlite3').verbose();
    
    // Ensure data directory exists
    const dataDir = path.dirname(DB_PATH);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }

    db = new sqlite3.Database(DB_PATH, (err) => {
      if (err) {
        console.error('Failed to connect to local database:', err.message);
      } else {
        console.log('Connected to local SQLite database at', DB_PATH);
        initLocalDb();
      }
    });
  } catch (err) {
    console.warn('sqlite3 module not found. Local persistence will be disabled unless USE_TEAM_DB=true.');
  }
}

/**
 * Initialize local database schema
 */
function initLocalDb() {
  if (!db) return;
  
  db.run(`
    CREATE TABLE IF NOT EXISTS analytics (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_type TEXT NOT NULL,
      destination TEXT,
      hotel_id TEXT,
      hotel_name TEXT,
      price REAL,
      max_price_filter REAL,
      results_count INTEGER,
      timestamp TEXT NOT NULL,
      session_id TEXT
    )
  `, (err) => {
    if (err) console.error('Error creating analytics table:', err.message);
  });
}

/**
 * Execute a SQL statement via team-db CLI or local SQLite
 */
async function dbRun(sql, params = []) {
  if (USE_TEAM_DB) {
    try {
      const escapedSql = sql.replace(/'/g, "'\\''");
      execSync(`team-db '${escapedSql}'`, {
        encoding: 'utf-8',
        timeout: 5000,
        stdio: ['pipe', 'pipe', 'ignore'],
      });
      return true;
    } catch (err) {
      console.error('team-db error:', err.message);
      return false;
    }
  } else if (db) {
    return new Promise((resolve, reject) => {
      db.run(sql, params, function(err) {
        if (err) {
          console.error('Local DB run error:', err.message);
          resolve(false); // Resolve false instead of rejecting to avoid unhandled rejections
        } else {
          resolve({ id: this.lastID, changes: this.changes });
        }
      });
    });
  }
  return false;
}

/**
 * Query data from team-db or local SQLite
 */
async function dbAll(sql, params = []) {
  if (USE_TEAM_DB) {
    try {
      const escapedSql = sql.replace(/'/g, "'\\''");
      const output = execSync(`team-db '${escapedSql}'`, {
        encoding: 'utf-8',
        timeout: 5000,
        stdio: ['pipe', 'pipe', 'ignore'],
      });
      return JSON.parse(output.trim() || '[]');
    } catch (err) {
      console.error('team-db query error:', err.message);
      return [];
    }
  } else if (db) {
    return new Promise((resolve, reject) => {
      db.all(sql, params, (err, rows) => {
        if (err) {
          console.error('Local DB query error:', err.message);
          resolve([]);
        } else {
          resolve(rows);
        }
      });
    });
  }
  return [];
}

/**
 * Log a search event.
 */
function logSearch(data) {
  const timestamp = new Date().toISOString();
  const dest = data.destination || '';
  const maxPrice = data.maxPrice || 0;
  const resultsCount = data.resultsCount || 0;
  const sessionId = data.sessionId || '';

  if (USE_TEAM_DB) {
    const escapedDest = dest.replace(/'/g, "''");
    dbRun(
      "INSERT INTO analytics (event_type, destination, max_price_filter, results_count, timestamp, session_id) " +
      `VALUES ('search', '${escapedDest}', ${maxPrice}, ${resultsCount}, '${timestamp}', '${sessionId}')`
    ).catch(e => console.error('Fire-and-forget logSearch error (team-db):', e));
  } else {
    dbRun(
      "INSERT INTO analytics (event_type, destination, max_price_filter, results_count, timestamp, session_id) VALUES (?, ?, ?, ?, ?, ?)",
      ['search', dest, maxPrice, resultsCount, timestamp, sessionId]
    ).catch(e => console.error('Fire-and-forget logSearch error (local):', e));
  }
}

/**
 * Log a click event.
 */
function logClick(data) {
  const timestamp = new Date().toISOString();
  const hotelId = data.hotelId || '';
  const hotelName = data.hotelName || '';
  const dest = data.destination || '';
  const price = data.price || 0;
  const sessionId = data.sessionId || '';

  if (USE_TEAM_DB) {
    const escapedHotelId = hotelId.replace(/'/g, "''");
    const escapedHotelName = hotelName.replace(/'/g, "''");
    const escapedDest = dest.replace(/'/g, "''");
    dbRun(
      "INSERT INTO analytics (event_type, hotel_id, hotel_name, price, destination, timestamp, session_id) " +
      `VALUES ('click', '${escapedHotelId}', '${escapedHotelName}', ${price}, '${escapedDest}', '${timestamp}', '${sessionId}')`
    ).catch(e => console.error('Fire-and-forget logClick error (team-db):', e));
  } else {
    dbRun(
      "INSERT INTO analytics (event_type, hotel_id, hotel_name, price, destination, timestamp, session_id) VALUES (?, ?, ?, ?, ?, ?, ?)",
      ['click', hotelId, hotelName, price, dest, timestamp, sessionId]
    ).catch(e => console.error('Fire-and-forget logClick error (local):', e));
  }
}

/**
 * Get current KPI stats.
 */
async function getKPIs() {
  const totalSearches = await dbAll("SELECT COUNT(*) as count FROM analytics WHERE event_type='search'");
  const totalClicks = await dbAll("SELECT COUNT(*) as count FROM analytics WHERE event_type='click'");
  
  const searchCount = totalSearches[0]?.count || 0;
  const clickCount = totalClicks[0]?.count || 0;

  const ctr = searchCount > 0 ? ((clickCount / searchCount) * 100).toFixed(2) : 0;

  const topDestinations = await dbAll(
    "SELECT destination, COUNT(*) as count FROM analytics WHERE event_type='search' AND destination != '' GROUP BY destination ORDER BY count DESC LIMIT 10"
  );

  const recentSearches = await dbAll(
    "SELECT destination, max_price_filter, results_count, timestamp FROM analytics WHERE event_type='search' ORDER BY id DESC LIMIT 20"
  );

  const recentClicks = await dbAll(
    "SELECT hotel_id, hotel_name, price, destination, timestamp FROM analytics WHERE event_type='click' ORDER BY id DESC LIMIT 20"
  );

  return {
    total_searches: searchCount,
    total_clicks: clickCount,
    click_through_rate: parseFloat(ctr),
    top_destinations: topDestinations,
    recent_searches: recentSearches,
    recent_clicks: recentClicks,
  };
}

module.exports = {
  logSearch,
  logClick,
  getKPIs,
};
