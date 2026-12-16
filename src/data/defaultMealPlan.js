// Default daily nutrition targets
export const DEFAULT_TARGETS = {
  calories: 2550,
  protein: 125,
  carbs: 355,
  fat: 70,
  fiber: 30
};

// Default suggested meal plan structure aligned with the user's 2,550 kcal, 125g protein, and 30g fiber targets
export const getDefaultMealSections = () => [
  {
    id: 'meal_breakfast',
    title: 'Breakfast',
    time: '8:00 AM - 9:00 AM',
    items: [
      {
        id: 'item_bf_1',
        name: 'Rolled Oats (Dry Raw)',
        preparation: 'raw',
        quantity: 60,
        unit: 'g',
        calories: 233,
        protein: 10.1,
        carbs: 39.8,
        fat: 4.1,
        fiber: 6.4,
        completed: false,
        sourceId: 'food_oats_raw',
        referenceServing: { size: 100, unit: 'g', calories: 389, protein: 16.9, carbs: 66.3, fat: 6.9, fiber: 10.6 }
      },
      {
        id: 'item_bf_2',
        name: 'Cow Milk (Toned)',
        preparation: 'prepared',
        quantity: 250,
        unit: 'ml',
        calories: 145,
        protein: 7.8,
        carbs: 12.0,
        fat: 7.5,
        fiber: 0.0,
        completed: false,
        sourceId: 'food_milk_toned',
        referenceServing: { size: 100, unit: 'ml', calories: 58, protein: 3.1, carbs: 4.8, fat: 3.0, fiber: 0.0 }
      },
      {
        id: 'item_bf_3',
        name: 'Banana',
        preparation: 'raw',
        quantity: 100,
        unit: 'g',
        calories: 89,
        protein: 1.1,
        carbs: 22.8,
        fat: 0.3,
        fiber: 2.6,
        completed: false,
        sourceId: 'food_banana_raw',
        referenceServing: { size: 100, unit: 'g', calories: 89, protein: 1.1, carbs: 22.8, fat: 0.3, fiber: 2.6 }
      },
      {
        id: 'item_bf_4',
        name: 'Dates (Khajoor)',
        preparation: 'raw',
        quantity: 4,
        unit: 'pieces',
        calories: 80,
        protein: 0.8,
        carbs: 21.2,
        fat: 0.1,
        fiber: 2.4,
        completed: false,
        sourceId: 'food_dates_raw',
        referenceServing: { size: 1, unit: 'pieces', calories: 20, protein: 0.2, carbs: 5.3, fat: 0.03, fiber: 0.6 }
      },
      {
        id: 'item_bf_5',
        name: 'Whole Boiled Eggs',
        preparation: 'cooked',
        quantity: 2,
        unit: 'pieces',
        calories: 148,
        protein: 12.6,
        carbs: 0.8,
        fat: 10.0,
        fiber: 0.0,
        completed: false,
        sourceId: 'food_egg_whole_boiled',
        referenceServing: { size: 1, unit: 'pieces', calories: 74, protein: 6.3, carbs: 0.4, fat: 5.0, fiber: 0.0 }
      }
    ]
  },
  {
    id: 'meal_midmorning',
    title: 'Mid-Morning',
    time: '11:00 AM - 11:30 AM',
    items: [
      {
        id: 'item_mm_1',
        name: 'Seasonal Fruits (Apple / Papaya)',
        preparation: 'raw',
        quantity: 150,
        unit: 'g',
        calories: 72,
        protein: 0.8,
        carbs: 17.5,
        fat: 0.3,
        fiber: 3.2,
        completed: false,
        sourceId: 'food_apple_raw',
        referenceServing: { size: 100, unit: 'g', calories: 48, protein: 0.5, carbs: 11.7, fat: 0.2, fiber: 2.1 }
      },
      {
        id: 'item_mm_2',
        name: 'Roasted Peanuts / Almonds',
        preparation: 'cooked',
        quantity: 25,
        unit: 'g',
        calories: 142,
        protein: 6.4,
        carbs: 4.0,
        fat: 12.3,
        fiber: 2.1,
        completed: false,
        sourceId: 'food_peanuts_roasted',
        referenceServing: { size: 100, unit: 'g', calories: 567, protein: 25.8, carbs: 16.1, fat: 49.2, fiber: 8.5 }
      }
    ]
  },
  {
    id: 'meal_lunch',
    title: 'Lunch',
    time: '1:30 PM - 2:30 PM',
    items: [
      {
        id: 'item_lu_1',
        name: 'Cooked White Rice',
        preparation: 'cooked',
        quantity: 250,
        unit: 'g',
        calories: 325,
        protein: 6.8,
        carbs: 70.5,
        fat: 0.8,
        fiber: 1.0,
        completed: false,
        sourceId: 'food_rice_white_cooked',
        referenceServing: { size: 100, unit: 'g', calories: 130, protein: 2.7, carbs: 28.2, fat: 0.3, fiber: 0.4 }
      },
      {
        id: 'item_lu_2',
        name: 'Dal / Sambar (Cooked)',
        preparation: 'cooked',
        quantity: 200,
        unit: 'g',
        calories: 210,
        protein: 13.6,
        carbs: 33.0,
        fat: 3.0,
        fiber: 6.4,
        completed: false,
        sourceId: 'food_dal_toor_cooked',
        referenceServing: { size: 100, unit: 'g', calories: 105, protein: 6.8, carbs: 16.5, fat: 1.5, fiber: 3.2 }
      },
      {
        id: 'item_lu_3',
        name: 'Mixed Vegetables / Sabzi',
        preparation: 'cooked',
        quantity: 150,
        unit: 'g',
        calories: 98,
        protein: 3.2,
        carbs: 14.3,
        fat: 3.5,
        fiber: 4.8,
        completed: false,
        sourceId: 'food_mixed_vegetables_cooked',
        referenceServing: { size: 100, unit: 'g', calories: 65, protein: 2.1, carbs: 9.5, fat: 2.3, fiber: 3.2 }
      },
      {
        id: 'item_lu_4',
        name: 'Curd / Plain Dahi',
        preparation: 'prepared',
        quantity: 150,
        unit: 'g',
        calories: 92,
        protein: 5.3,
        carbs: 7.1,
        fat: 5.0,
        fiber: 0.0,
        completed: false,
        sourceId: 'food_curd',
        referenceServing: { size: 100, unit: 'g', calories: 61, protein: 3.5, carbs: 4.7, fat: 3.3, fiber: 0.0 }
      },
      {
        id: 'item_lu_5',
        name: 'Additional Protein Source (Chicken / Soya)',
        preparation: 'cooked',
        quantity: 100,
        unit: 'g',
        calories: 165,
        protein: 24.5,
        carbs: 2.5,
        fat: 4.2,
        fiber: 0.0,
        completed: false,
        sourceId: 'food_chicken_breast_cooked',
        referenceServing: { size: 100, unit: 'g', calories: 165, protein: 24.5, carbs: 2.5, fat: 4.2, fiber: 0.0 }
      }
    ]
  },
  {
    id: 'meal_evening',
    title: 'Evening / Pre-Workout',
    time: '5:00 PM - 5:30 PM',
    items: [
      {
        id: 'item_ev_1',
        name: 'Banana',
        preparation: 'raw',
        quantity: 100,
        unit: 'g',
        calories: 89,
        protein: 1.1,
        carbs: 22.8,
        fat: 0.3,
        fiber: 2.6,
        completed: false,
        sourceId: 'food_banana_raw',
        referenceServing: { size: 100, unit: 'g', calories: 89, protein: 1.1, carbs: 22.8, fat: 0.3, fiber: 2.6 }
      },
      {
        id: 'item_ev_2',
        name: 'Peanut Butter (Natural)',
        preparation: 'prepared',
        quantity: 20,
        unit: 'g',
        calories: 118,
        protein: 5.0,
        carbs: 4.0,
        fat: 10.1,
        fiber: 1.2,
        completed: false,
        sourceId: 'food_peanut_butter',
        referenceServing: { size: 100, unit: 'g', calories: 588, protein: 25.1, carbs: 20.0, fat: 50.4, fiber: 6.0 }
      },
      {
        id: 'item_ev_3',
        name: 'Cow Milk (Toned)',
        preparation: 'prepared',
        quantity: 200,
        unit: 'ml',
        calories: 116,
        protein: 6.2,
        carbs: 9.6,
        fat: 6.0,
        fiber: 0.0,
        completed: false,
        sourceId: 'food_milk_toned',
        referenceServing: { size: 100, unit: 'ml', calories: 58, protein: 3.1, carbs: 4.8, fat: 3.0, fiber: 0.0 }
      }
    ]
  },
  {
    id: 'meal_dinner',
    title: 'Dinner / Post-Workout',
    time: '8:30 PM - 9:30 PM',
    items: [
      {
        id: 'item_di_1',
        name: 'Chapati / Whole Wheat Roti',
        preparation: 'prepared',
        quantity: 3,
        unit: 'pieces',
        calories: 312,
        protein: 9.3,
        carbs: 58.5,
        fat: 5.4,
        fiber: 6.9,
        completed: false,
        sourceId: 'food_chapati',
        referenceServing: { size: 1, unit: 'pieces', calories: 104, protein: 3.1, carbs: 19.5, fat: 1.8, fiber: 2.3 }
      },
      {
        id: 'item_di_2',
        name: 'Paneer / Eggs / Chicken',
        preparation: 'cooked',
        quantity: 80,
        unit: 'g',
        calories: 185,
        protein: 17.5,
        carbs: 2.2,
        fat: 10.5,
        fiber: 0.0,
        completed: false,
        sourceId: 'food_paneer_raw',
        referenceServing: { size: 100, unit: 'g', calories: 231, protein: 21.9, carbs: 2.8, fat: 13.1, fiber: 0.0 }
      },
      {
        id: 'item_di_3',
        name: 'Mixed Vegetables / Sabzi',
        preparation: 'cooked',
        quantity: 150,
        unit: 'g',
        calories: 98,
        protein: 3.2,
        carbs: 14.3,
        fat: 3.5,
        fiber: 4.8,
        completed: false,
        sourceId: 'food_mixed_vegetables_cooked',
        referenceServing: { size: 100, unit: 'g', calories: 65, protein: 2.1, carbs: 9.5, fat: 2.3, fiber: 3.2 }
      },
      {
        id: 'item_di_4',
        name: 'Curd / Plain Dahi',
        preparation: 'prepared',
        quantity: 100,
        unit: 'g',
        calories: 61,
        protein: 3.5,
        carbs: 4.7,
        fat: 3.3,
        fiber: 0.0,
        completed: false,
        sourceId: 'food_curd',
        referenceServing: { size: 100, unit: 'g', calories: 61, protein: 3.5, carbs: 4.7, fat: 3.3, fiber: 0.0 }
      }
    ]
  }
];
