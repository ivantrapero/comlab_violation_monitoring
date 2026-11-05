const Database = require('better-sqlite3');
const { randomBytes, scryptSync, timingSafeEqual } = require('node:crypto');

function createDatabase(filePath) {
  const db = new Database(filePath);

  db.pragma('journal_mode = WAL');
  db.exec(`
    CREATE TABLE IF NOT EXISTS violations (
      id TEXT PRIMARY KEY,
      data TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS app_metadata (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);
  db.transaction(() => {
    const cleanupDone = db
      .prepare('SELECT 1 FROM app_metadata WHERE key = ?')
      .get('removed_student_staff_modules_v1');
    if (cleanupDone) return;

    db.exec(`
      DROP TABLE IF EXISTS staff;
      DROP TABLE IF EXISTS students;
      DELETE FROM app_metadata
      WHERE key IN (
        'legacy_staff_imported',
        'initial_students_imported',
        'legacy_password'
      );
    `);
    db.prepare('INSERT INTO app_metadata (key, value) VALUES (?, ?)')
      .run('removed_student_staff_modules_v1', new Date().toISOString());
  })();

  const listStatement = db.prepare(
    'SELECT data FROM violations ORDER BY rowid DESC'
  );
  const findStatement = db.prepare('SELECT data FROM violations WHERE id = ?');
  const insertStatement = db.prepare(
    'INSERT INTO violations (id, data) VALUES (?, ?)'
  );
  const updateStatement = db.prepare(
    'UPDATE violations SET data = ? WHERE id = ?'
  );

  const credentialsStatement = db.prepare(
    'SELECT value FROM app_metadata WHERE key = ?'
  );
  const saveCredentialsStatement = db.prepare(`
    INSERT INTO app_metadata (key, value) VALUES ('admin_credentials', ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value
  `);

  function normalizeUsername(username) {
    if (typeof username !== 'string') {
      throw new TypeError('Username must be text.');
    }

    const normalized = username.trim();
    if (normalized.length < 3 || normalized.length > 40) {
      throw new RangeError('Username must be between 3 and 40 characters.');
    }
    return normalized;
  }

  function hashPassword(
    password,
    salt = randomBytes(16).toString('hex'),
    minimumLength = 12
  ) {
    if (
      typeof password !== 'string' ||
      password.length < minimumLength ||
      password.length > 256
    ) {
      throw new RangeError(`Password must be between ${minimumLength} and 256 characters.`);
    }

    return {
      salt,
      hash: scryptSync(password, salt, 64).toString('hex'),
    };
  }

  function readCredentials() {
    const saved = credentialsStatement.get('admin_credentials');
    return saved ? JSON.parse(saved.value) : null;
  }

  function verifyPassword(password, credentials) {
    if (
      typeof password !== 'string' ||
      password.length > 256 ||
      !credentials
    ) return false;
    const actual = scryptSync(password, credentials.salt, 64);
    const expected = Buffer.from(credentials.hash, 'hex');
    return actual.length === expected.length && timingSafeEqual(actual, expected);
  }

  function saveCredentials(username, password) {
    const { salt, hash } = hashPassword(password);
    const credentials = { username: normalizeUsername(username), salt, hash };
    saveCredentialsStatement.run(JSON.stringify(credentials));
    return credentials;
  }

  function serializeViolation(violation) {
    if (
      !violation ||
      typeof violation !== 'object' ||
      Array.isArray(violation) ||
      typeof violation.id !== 'string' ||
      !violation.id.trim()
    ) {
      throw new TypeError('A violation with a non-empty string ID is required.');
    }

    return JSON.stringify(violation);
  }

  return {
    auth: {
      status() {
        const credentials = readCredentials();
        return {
          configured: Boolean(credentials),
          username: credentials?.username || null,
        };
      },

      setup(username, password) {
        return db.transaction(() => {
          if (readCredentials()) {
            throw new Error('Admin credentials are already configured.');
          }
          return {
            username: saveCredentials(username, password).username,
          };
        })();
      },

      migrateLegacy(username, password) {
        return db.transaction(() => {
          if (readCredentials()) {
            return { migrated: false };
          }
          if (typeof password !== 'string' || password.length < 1 || password.length > 256) {
            throw new RangeError('Legacy password must be between 1 and 256 characters.');
          }

          const credentials = {
            username: normalizeUsername(username),
            ...hashPassword(password, undefined, 1),
          };
          saveCredentialsStatement.run(JSON.stringify(credentials));
          return { migrated: true, username: credentials.username };
        })();
      },

      authenticate(username, password) {
        const credentials = readCredentials();
        if (
          !credentials ||
          typeof username !== 'string' ||
          username.trim() !== credentials.username ||
          !verifyPassword(password, credentials)
        ) {
          return { authenticated: false };
        }
        return { authenticated: true, username: credentials.username };
      },

      update(currentPassword, newUsername, newPassword) {
        return db.transaction(() => {
          const credentials = readCredentials();
          if (!verifyPassword(currentPassword, credentials)) {
            throw new Error('Current password is incorrect.');
          }

          const usernameToSave = newUsername === null
            ? credentials.username
            : normalizeUsername(newUsername);
          const nextCredentials = newPassword === null
            ? { ...credentials, username: usernameToSave }
            : {
                username: usernameToSave,
                ...hashPassword(newPassword),
              };
          saveCredentialsStatement.run(JSON.stringify(nextCredentials));
          return { username: usernameToSave };
        })();
      },
    },

    listViolations() {
      return listStatement.all().map(({ data }) => JSON.parse(data));
    },

    importLegacyViolations(violations) {
      if (!Array.isArray(violations)) {
        throw new TypeError('Legacy violations must be an array.');
      }

      return db.transaction((records) => {
        const completed = db
          .prepare('SELECT value FROM app_metadata WHERE key = ?')
          .get('legacy_violations_imported');

        if (completed) {
          return { imported: 0, alreadyImported: true };
        }

        let imported = 0;
        for (const violation of [...records].reverse()) {
          const serialized = serializeViolation(violation);
          const existing = findStatement.get(violation.id);

          if (existing) {
            if (existing.data !== serialized) {
              throw new Error(
                `Cannot import legacy violation ${violation.id}: that ID already exists with different data.`
              );
            }
            continue;
          }

          insertStatement.run(violation.id, serialized);
          imported += 1;
        }

        db.prepare(
          'INSERT INTO app_metadata (key, value) VALUES (?, ?)'
        ).run('legacy_violations_imported', new Date().toISOString());

        return { imported, alreadyImported: false };
      })(violations);
    },

    addViolation(violation) {
      const serialized = serializeViolation(violation);
      insertStatement.run(violation.id, serialized);
      return this.listViolations();
    },

    resolveViolation(id) {
      if (typeof id !== 'string' || !id.trim()) {
        throw new TypeError('A violation ID is required.');
      }

      const existing = findStatement.get(id);
      if (!existing) {
        throw new Error(`Violation ${id} was not found.`);
      }

      const violation = JSON.parse(existing.data);
      violation.status = 'Resolved';
      updateStatement.run(JSON.stringify(violation), id);
      return this.listViolations();
    },

    close() {
      db.close();
    },
  };
}

module.exports = { createDatabase };
