package terminal

import (
	"context"
	"net/http"

	"CommonTable/internal/services/authservices"
)

type contextKey string

const restaurantIDKey contextKey = "terminalRestaurantID"

// RequireTerminalSession checks the signed terminal token from the cookie,
// only tokens with the "terminal" role get through
func RequireTerminalSession(authService *authservices.AuthService) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			cookie, err := r.Cookie(sessionCookieName)
			if err != nil {
				http.Redirect(w, r, "/terminal/login", http.StatusFound)
				return
			}

			claims, err := authService.ValidateEmployeeToken(cookie.Value)
			if err != nil || claims.Role != "terminal" {
				clearSessionCookie(w)
				http.Redirect(w, r, "/terminal/login", http.StatusFound)
				return
			}

			ctx := context.WithValue(r.Context(), restaurantIDKey, claims.RestaurantID)
			next.ServeHTTP(w, r.WithContext(ctx))
		})
	}
}

func restaurantIDFromContext(ctx context.Context) int32 {
	id, _ := ctx.Value(restaurantIDKey).(int32)
	return id
}
