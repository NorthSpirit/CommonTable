-- name: GetEmployee :one
SELECT * FROM employee
WHERE id = $1;

-- name: ListEmployeesByRestaurant :many
SELECT * FROM employee
WHERE restaurant_id = $1
ORDER BY name;

-- name: ListActiveEmployeesByRestaurant :many
SELECT * FROM employee
WHERE restaurant_id = $1 AND is_active = true
ORDER BY name;

-- name: CreateEmployee :one
INSERT INTO employee (restaurant_id, username, first_name, last_name, role, pin_hash, hire_date, email, phone_number)
VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
RETURNING *;

-- name: UpdateEmployee :exec
UPDATE employee
SET username = $2, first_name = $3, last_name = $4, role = $5, hire_date = $6, email = $7, phone_number = $8
WHERE id = $1;

-- name: UpdateEmployeeContact :exec
UPDATE employee
SET email = $2, phone_number = $3
WHERE id = $1;

-- name: UpdateEmployeePinHash :exec
UPDATE employee
SET pin_hash = $2
WHERE id = $1;

-- name: SetEmployeeActive :exec
UPDATE employee
SET is_active = $2
WHERE id = $1;

-- name: UpdateEmployeeLastLogin :exec
UPDATE employee
SET last_login = $2
WHERE id = $1;

-- name: DeleteEmployee :exec
DELETE FROM employee
WHERE id = $1;

-- name: GetEmployeeByRestaurantAndUsername :one
SELECT * FROM employee
WHERE restaurant_id = $1 AND lower(username) = lower(sqlc.arg(username)::text) AND is_active = true;

-- name: CountEmployees :one
SELECT COUNT(*) FROM employee
WHERE is_active = true;