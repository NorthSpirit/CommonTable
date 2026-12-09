package helpers

import (
	"errors"
	"time"
)

// ParseHireDate turns the value of a date input (YYYY-MM-DD) into a time,
// an empty value simply means that no hire date was given
func ParseHireDate(raw string) (*time.Time, error) {
	if raw == "" {
		return nil, nil
	}

	t, err := time.Parse("2006-01-02", raw)
	if err != nil {
		return nil, errors.New("Hire date must be a valid date.")
	}

	return &t, nil
}
