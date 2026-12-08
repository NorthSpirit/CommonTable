package customer

import (
	"context"

	"CommonTable/internal/services/foodservices"
	"CommonTable/internal/templates/shared"
)

// quickNavLimit is how many popular items the sidebar quick menu shows.
const quickNavLimit = 8

// loadQuickNav returns the most ordered items of ONE restaurant for the sidebar quick menu.
func loadQuickNav(ctx context.Context, svc *foodservices.FoodItemService, restaurantID int32, locale string) ([]shared.QuickNavItemView, error) {
	popular, err := svc.ListMostOrderedItemsByRestaurant(ctx, restaurantID, locale, quickNavLimit)
	if err != nil {
		return nil, err
	}
	views := make([]shared.QuickNavItemView, 0, len(popular))
	for _, item := range popular {
		views = append(views, toQuickNavItemView(item))
	}
	return views, nil
}
