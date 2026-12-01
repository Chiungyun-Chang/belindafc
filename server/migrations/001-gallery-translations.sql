CREATE TABLE IF NOT EXISTS paintings_translations (
    record_id INTEGER NOT NULL REFERENCES paintings(id) ON DELETE CASCADE,
    lang TEXT NOT NULL,
    content TEXT NOT NULL CHECK (json_valid(content) AND json_type(content) = 'object'),
    source TEXT NOT NULL CHECK (json_valid(source) AND json_type(source) = 'object'),
    version INTEGER NOT NULL DEFAULT 1 CHECK (version > 0),
    PRIMARY KEY (record_id, lang)
);

CREATE TABLE IF NOT EXISTS exhibitions_translations (
    record_id TEXT NOT NULL REFERENCES exhibitions(id) ON DELETE CASCADE,
    lang TEXT NOT NULL,
    content TEXT NOT NULL CHECK (json_valid(content) AND json_type(content) = 'object'),
    source TEXT NOT NULL CHECK (json_valid(source) AND json_type(source) = 'object'),
    version INTEGER NOT NULL DEFAULT 1 CHECK (version > 0),
    PRIMARY KEY (record_id, lang)
);

CREATE TABLE IF NOT EXISTS about_translations (
    record_id TEXT NOT NULL REFERENCES about(id) ON DELETE CASCADE,
    lang TEXT NOT NULL,
    content TEXT NOT NULL CHECK (json_valid(content) AND json_type(content) = 'object'),
    source TEXT NOT NULL CHECK (json_valid(source) AND json_type(source) = 'object'),
    version INTEGER NOT NULL DEFAULT 1 CHECK (version > 0),
    PRIMARY KEY (record_id, lang)
);
