export const ensureQuickRequestTables = async (db, schemaName) => {
  if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(schemaName || "")) {
    throw new Error(`Invalid organisation schema: ${schemaName}`);
  }

  const { rows } = await db.query(
    `SELECT
       to_regclass($1) IS NOT NULL AS has_types,
       to_regclass($2) IS NOT NULL AS has_responses`,
    [
      `"${schemaName}".quick_request_types`,
      `"${schemaName}".quick_request_responses`,
    ],
  );

  if (rows[0].has_types && rows[0].has_responses) {
    return;
  }

  await db.query(`
    CREATE TABLE IF NOT EXISTS "${schemaName}".quick_request_types (
      id SERIAL PRIMARY KEY,
      org_id INTEGER NOT NULL,
      request_name VARCHAR(255) NOT NULL,
      description TEXT,
      status VARCHAR(20) DEFAULT 'Active' NOT NULL,
      question TEXT,
      question_type VARCHAR(30),
      required BOOLEAN DEFAULT FALSE NOT NULL,
      "options" JSONB DEFAULT '[]'::JSONB NOT NULL,
      display_order INTEGER DEFAULT 0 NOT NULL,
      created_by INTEGER,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
      icon VARCHAR(50) DEFAULT 'other',
      is_bookable BOOLEAN DEFAULT FALSE,
      slots JSONB DEFAULT '[]'::JSONB,
      max_bookings_per_slot INTEGER DEFAULT 1,
      booking_mode VARCHAR(20) DEFAULT 'slots',
      CONSTRAINT quick_request_types_question_type_check
        CHECK (
          question_type IS NULL OR
          question_type IN (
            'text', 'textarea', 'number', 'date', 'dropdown', 'yesno', 'attachment'
          )
        ),
      CONSTRAINT quick_request_types_status_check
        CHECK (status IN ('Active', 'Inactive'))
    );
  `);

  await db.query(`
    CREATE TABLE IF NOT EXISTS "${schemaName}".quick_request_responses (
      id SERIAL PRIMARY KEY,
      request_type_id INTEGER NOT NULL,
      org_id INTEGER NOT NULL,
      requested_by INTEGER NOT NULL,
      status VARCHAR(20) DEFAULT 'Pending' NOT NULL,
      answers JSONB DEFAULT '{}'::JSONB NOT NULL,
      submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
      reviewed_by INTEGER,
      reviewed_at TIMESTAMP,
      rejection_reason TEXT,
      approval_comment TEXT,
      announcement TEXT,
      expires_at DATE,
      start_date DATE,
      CONSTRAINT quick_request_responses_status_check
        CHECK (status IN ('Pending', 'Approved', 'Rejected')),
      CONSTRAINT fk_quick_request_response_type
        FOREIGN KEY (request_type_id)
        REFERENCES "${schemaName}".quick_request_types(id)
        ON DELETE CASCADE
    );
  `);
};
