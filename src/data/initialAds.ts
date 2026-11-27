import { AdRevenueState } from '../types/mealPlan';

export function createInitialAdRevenueState(): AdRevenueState {
  return {
    placements: {
      grocery_rail: {
        id: 'grocery_rail',
        name: 'Grocery Checklist Partner Card',
        locationLabel: 'Right Grocery Rail & Grocery List View',
        enabled: true,
        rpmUsd: 8.5,
        cpcUsd: 0.45,
        impressions: 1240,
        clicks: 28,
        sponsorName: 'HarvestBox Organics',
        headline: 'Save $20 on your first weekly produce & protein box',
        description:
          'Pre-portioned organic ingredients matched to your weekly meal-prep calendar.',
        ctaLabel: 'Claim $20 Offer',
      },
      recipe_banner: {
        id: 'recipe_banner',
        name: 'Recipe Book Native Banner',
        locationLabel: 'Top of Recipe Book Gallery',
        enabled: true,
        rpmUsd: 11.0,
        cpcUsd: 0.6,
        impressions: 890,
        clicks: 19,
        sponsorName: 'NordicCast Cookware',
        headline: 'Enameled cast-iron batch pots built for Sunday prep',
        description:
          'Even heat distribution from stovetop ragu to oven-roasted grain bowls.',
        ctaLabel: 'Explore Cookware',
      },
      calendar_footer: {
        id: 'calendar_footer',
        name: 'Planner Bottom Partner Strip',
        locationLabel: 'Below 7-Day Meal Calendar',
        enabled: true,
        rpmUsd: 6.0,
        cpcUsd: 0.35,
        impressions: 1520,
        clicks: 24,
        sponsorName: 'ClearGlass Prep Co.',
        headline: 'Leak-proof borosilicate 5-pack meal containers',
        description:
          'Freezer-to-oven glass containers sized for 1 to 2 serving portions.',
        ctaLabel: 'Shop Containers',
      },
    },
    totalEarnedUsd: 59.45,
    payoutThresholdUsd: 50,
    lastUpdatedAt: Date.now(),
  };
}
