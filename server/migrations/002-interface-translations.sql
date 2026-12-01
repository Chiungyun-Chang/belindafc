CREATE TABLE IF NOT EXISTS gallery_interface_translations (
    lang TEXT NOT NULL PRIMARY KEY,
    content TEXT NOT NULL CHECK (json_valid(content) AND json_type(content) = 'object'),
    source TEXT NOT NULL CHECK (json_valid(source) AND json_type(source) = 'object'),
    version INTEGER NOT NULL DEFAULT 1 CHECK (version > 0)
);
