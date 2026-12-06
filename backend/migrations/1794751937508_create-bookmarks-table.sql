-- Up Migration

CREATE TABLE bookmarks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id TEXT NOT NULL,
    recipe_id UUID NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES "user"(id) ON DELETE CASCADE,
    FOREIGN KEY (recipe_id) REFERENCES recipes(id) ON DELETE CASCADE,
    UNIQUE (user_id, recipe_id)
);

CREATE TYPE cooking_result AS ENUM (
    'perfect',
    'success',
    'undercooked',
    'overcooked',
    'burnt',
    'too_dry',
    'too_salty',
    'too_spicy',
    'bland',
    'wrong_texture',
    'failed'
);

CREATE TABLE recipe_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id TEXT NOT NULL,
    recipe_id UUID NOT NULL,
    note TEXT,
    cooking_result cooking_result NOT NULL DEFAULT 'success',
    rating SMALLINT CHECK (rating BETWEEN 1 AND 5),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id) REFERENCES "user"(id) ON DELETE CASCADE,
    FOREIGN KEY (recipe_id) REFERENCES recipes(id) ON DELETE CASCADE
);

-- Down Migration

DROP TABLE IF EXISTS bookmarks;
DROP TABLE IF EXISTS logs;