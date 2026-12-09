-- +goose Up

-- The old "name" column was the login name and the display name at the same time.
-- Now there is a username (login), a first name and a last name, and "name"
-- stays only as a read-only column built from the first and the last name,
-- so everything that just shows the employee's name (chat, orders, headers) keeps working.

ALTER TABLE employee
    ADD COLUMN username   varchar(255),
    ADD COLUMN first_name varchar(255),
    ADD COLUMN last_name  varchar(255);

UPDATE employee SET username = name, first_name = name;

ALTER TABLE employee
    ALTER COLUMN username SET NOT NULL,
    ALTER COLUMN first_name SET NOT NULL;

DROP INDEX IF EXISTS employee_restaurant_name_unique_active;

ALTER TABLE employee DROP COLUMN name;

ALTER TABLE employee
    ADD COLUMN name text GENERATED ALWAYS AS (btrim(first_name || ' ' || coalesce(last_name, ''))) STORED NOT NULL;

CREATE UNIQUE INDEX employee_restaurant_username_unique_active
    ON employee (restaurant_id, lower(username))
    WHERE is_active = true;

-- +goose Down

DROP INDEX IF EXISTS employee_restaurant_username_unique_active;

ALTER TABLE employee ADD COLUMN name_old varchar(255);

UPDATE employee SET name_old = username;

ALTER TABLE employee DROP COLUMN name;

ALTER TABLE employee RENAME COLUMN name_old TO name;

ALTER TABLE employee ALTER COLUMN name SET NOT NULL;

ALTER TABLE employee
    DROP COLUMN username,
    DROP COLUMN first_name,
    DROP COLUMN last_name;

CREATE UNIQUE INDEX employee_restaurant_name_unique_active
    ON employee (restaurant_id, lower(name))
    WHERE is_active = true;
