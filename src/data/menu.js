
const menuItems = [];

// --------------------------------------------------
// FOOD IMAGE COLLECTION
// --------------------------------------------------

const foodImages = {
  biryani: "https://images.unsplash.com/photo-1563379091339-03246963d96c?w=600",
  rice: "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=600",
  dosa: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=600",
  pizza: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600",
  burger: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600",
  dessert: "https://images.unsplash.com/photo-1488477181946-6428a0291777?w=600",
  cake: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=600",
  icecream: "https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=600",
  chicken: "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=600",
  grill: "https://images.unsplash.com/photo-1544025162-d76694265947?w=600",
  noodles: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=600",
  salad: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600",
  pasta: "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=600",
  rolls: "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=600",
  shawarma: "https://images.unsplash.com/photo-1529006557810-274b9b2fc783?w=600",
  beverage: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=600",
  momos: "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=600",
  seafood: "https://images.unsplash.com/photo-1565680018434-b513d5e5fd47?w=600",
};

// --------------------------------------------------
// MENU PROFILES
// Each restaurant receives 15 dishes.
// Format:
// [name, description, price, category, isVeg, image]
// --------------------------------------------------

const menuProfiles = {
  biryani: [
    ["Hyderabadi Chicken Dum Biryani", "Traditional dum-cooked basmati rice with marinated chicken.", 289, "Biryani", false, "biryani"],
    ["Special Mutton Biryani", "Slow-cooked mutton with aromatic rice and spices.", 369, "Biryani", false, "rice"],
    ["Paneer Biryani", "Fragrant rice layered with spiced paneer.", 249, "Biryani", true, "biryani"],
    ["Egg Biryani", "Aromatic basmati rice with boiled eggs and masala.", 219, "Biryani", false, "rice"],
    ["Chicken Fry Piece Biryani", "Spicy chicken fry pieces served with dum rice.", 309, "Biryani", false, "biryani"],
    ["Veg Dum Biryani", "Slow-cooked rice with seasonal vegetables.", 199, "Biryani", true, "rice"],
    ["Chicken 65 Biryani", "Dum rice topped with crispy chicken 65.", 319, "Biryani", false, "chicken"],
    ["Kebab Biryani", "Aromatic rice served with grilled chicken kebabs.", 329, "Biryani", false, "grill"],
    ["Mushroom Biryani", "Spiced basmati rice with fresh mushrooms.", 229, "Biryani", true, "rice"],
    ["Paneer Tikka", "Marinated paneer grilled with Indian spices.", 219, "Starters", true, "grill"],
    ["Chicken Tikka", "Tender chicken pieces grilled in tandoori spices.", 269, "Starters", false, "chicken"],
    ["Mirchi Ka Salan", "Traditional Hyderabadi chilli and peanut curry.", 99, "Curries", true, "rice"],
    ["Double Ka Meetha", "Classic Hyderabadi bread dessert.", 119, "Desserts", true, "dessert"],
    ["Chicken Curry", "Homestyle chicken curry with aromatic spices.", 249, "Curries", false, "chicken"],
    ["Gulab Jamun", "Soft milk dumplings soaked in sugar syrup.", 89, "Desserts", true, "dessert"],
  ],

  fastfood: [
    ["Classic Cheese Pizza", "Freshly baked pizza with tomato sauce and cheese.", 249, "Pizza", true, "pizza"],
    ["Farmhouse Pizza", "Pizza loaded with capsicum, onion and vegetables.", 329, "Pizza", true, "pizza"],
    ["Spicy Chicken Pizza", "Chicken toppings with spicy sauce and mozzarella.", 379, "Pizza", false, "pizza"],
    ["Classic Veg Burger", "Crispy vegetable patty with fresh lettuce.", 139, "Burgers", true, "burger"],
    ["Double Cheese Burger", "Two cheese layers with a toasted burger bun.", 199, "Burgers", true, "burger"],
    ["Crispy Chicken Burger", "Crispy chicken patty with creamy sauce.", 219, "Burgers", false, "burger"],
    ["Peri Peri Fries", "Crispy fries tossed in peri peri seasoning.", 119, "Sides", true, "burger"],
    ["Loaded Cheese Fries", "Golden fries topped with melted cheese.", 149, "Sides", true, "burger"],
    ["Chicken Nuggets", "Crispy bite-sized chicken pieces.", 179, "Starters", false, "chicken"],
    ["Veg Sandwich", "Fresh vegetables and cheese in toasted bread.", 129, "Sandwiches", true, "pizza"],
    ["Chicken Sandwich", "Grilled chicken with lettuce and dressing.", 179, "Sandwiches", false, "burger"],
    ["Garlic Bread", "Toasted bread with garlic butter and herbs.", 109, "Sides", true, "pizza"],
    ["BBQ Chicken Wings", "Chicken wings coated in smoky BBQ sauce.", 229, "BBQ", false, "grill"],
    ["Chocolate Milkshake", "Thick chocolate milkshake served chilled.", 139, "Milkshakes", true, "beverage"],
    ["Brownie Sundae", "Chocolate brownie topped with creamy ice cream.", 169, "Desserts", true, "dessert"],
  ],

  south: [
    ["Ghee Roast Dosa", "Crispy dosa roasted with pure ghee.", 119, "Dosa", true, "dosa"],
    ["Mysore Masala Dosa", "Spicy Mysore chutney with potato filling.", 139, "Dosa", true, "dosa"],
    ["Onion Dosa", "Golden dosa topped with fresh onions.", 109, "Dosa", true, "dosa"],
    ["Plain Idli", "Soft steamed rice cakes served with chutney.", 59, "Idli", true, "dosa"],
    ["Ghee Podi Idli", "Mini idlis tossed in ghee and spicy podi.", 99, "Idli", true, "dosa"],
    ["Sambar Idli", "Soft idlis served in hot traditional sambar.", 89, "Idli", true, "dosa"],
    ["Poori Masala", "Fluffy pooris served with potato masala.", 99, "Poori", true, "dosa"],
    ["Chole Poori", "Golden pooris with spicy chickpea curry.", 119, "Poori", true, "rice"],
    ["Rava Dosa", "Thin crispy semolina dosa with spices.", 119, "Dosa", true, "dosa"],
    ["Pesarattu", "Traditional Andhra green gram dosa.", 109, "Dosa", true, "dosa"],
    ["Medu Vada", "Crispy lentil fritters served with chutney.", 69, "Snacks", true, "dosa"],
    ["Pongal", "Soft rice and lentil dish with pepper and ghee.", 99, "Breakfast", true, "rice"],
    ["Curd Rice", "Comforting rice mixed with fresh curd.", 89, "Rice", true, "rice"],
    ["Veg Meals", "Traditional South Indian meal with rice and curries.", 179, "Meals", true, "rice"],
    ["Filter Coffee", "Traditional South Indian filter coffee.", 49, "Beverages", true, "beverage"],
  ],

  desserts: [
    ["Chocolate Truffle Cake", "Rich chocolate cake layered with ganache.", 199, "Cakes", true, "cake"],
    ["Red Velvet Pastry", "Soft red velvet pastry with cream frosting.", 149, "Cakes", true, "cake"],
    ["Black Forest Cake", "Chocolate sponge layered with cream and cherries.", 179, "Cakes", true, "cake"],
    ["New York Cheesecake", "Creamy cheesecake with a buttery biscuit base.", 229, "Cakes", true, "cake"],
    ["Chocolate Brownie", "Dense chocolate brownie with a soft centre.", 119, "Desserts", true, "dessert"],
    ["Vanilla Ice Cream", "Classic creamy vanilla ice cream.", 79, "Ice Cream", true, "icecream"],
    ["Chocolate Ice Cream", "Rich chocolate ice cream made with cocoa.", 89, "Ice Cream", true, "icecream"],
    ["Strawberry Ice Cream", "Sweet strawberry-flavoured frozen dessert.", 89, "Ice Cream", true, "icecream"],
    ["Mango Ice Cream", "Smooth mango ice cream with fruity flavour.", 99, "Ice Cream", true, "icecream"],
    ["Chocolate Milkshake", "Thick chocolate shake served chilled.", 139, "Milkshakes", true, "beverage"],
    ["Oreo Milkshake", "Creamy milkshake blended with Oreo cookies.", 159, "Milkshakes", true, "beverage"],
    ["Strawberry Milkshake", "Fresh strawberry-flavoured creamy shake.", 139, "Milkshakes", true, "beverage"],
    ["Gulab Jamun", "Soft milk dumplings in sweet syrup.", 79, "Desserts", true, "dessert"],
    ["Rasmalai", "Soft cheese patties soaked in sweetened milk.", 109, "Desserts", true, "dessert"],
    ["Fruit Sundae", "Seasonal fruits with ice cream and toppings.", 149, "Desserts", true, "icecream"],
  ],

  grill: [
    ["Tandoori Chicken", "Chicken marinated in spices and roasted.", 299, "BBQ", false, "grill"],
    ["Chicken Malai Tikka", "Creamy chicken tikka with mild spices.", 289, "BBQ", false, "chicken"],
    ["Paneer Tikka", "Grilled paneer cubes with aromatic spices.", 219, "BBQ", true, "grill"],
    ["Chicken Seekh Kebab", "Minced chicken kebabs grilled with herbs.", 249, "Kebabs", false, "grill"],
    ["Mutton Seekh Kebab", "Spiced minced mutton grilled on skewers.", 329, "Kebabs", false, "grill"],
    ["Peri Peri Chicken", "Grilled chicken coated in peri peri seasoning.", 299, "BBQ", false, "chicken"],
    ["Smoky Chicken Wings", "Juicy wings with smoky seasoning.", 229, "Starters", false, "grill"],
    ["Chicken Shawarma", "Juicy chicken wrapped with vegetables and sauce.", 169, "Shawarma", false, "shawarma"],
    ["Paneer Shawarma", "Spiced paneer wrapped with fresh vegetables.", 149, "Shawarma", true, "shawarma"],
    ["Chicken Hummus Platter", "Grilled chicken served with hummus and bread.", 279, "Platters", false, "grill"],
    ["BBQ Chicken Platter", "Smoky grilled chicken with assorted sides.", 399, "BBQ", false, "grill"],
    ["Grilled Fish", "Fish fillet grilled with herbs and spices.", 329, "Seafood", false, "seafood"],
    ["Tandoori Prawns", "Prawns marinated and grilled with spices.", 369, "Seafood", false, "seafood"],
    ["Masala Fries", "Crispy fries tossed in Indian masala.", 99, "Sides", true, "burger"],
    ["Mint Lime Cooler", "Refreshing lime drink with mint.", 79, "Beverages", true, "beverage"],
  ],

  chinese: [
    ["Veg Hakka Noodles", "Wok-tossed noodles with fresh vegetables.", 169, "Noodles", true, "noodles"],
    ["Chicken Hakka Noodles", "Stir-fried noodles with chicken and sauces.", 219, "Noodles", false, "noodles"],
    ["Schezwan Noodles", "Spicy noodles tossed in Schezwan sauce.", 189, "Noodles", true, "noodles"],
    ["Chicken Fried Rice", "Wok-fried rice with chicken and vegetables.", 219, "Chinese", false, "rice"],
    ["Veg Fried Rice", "Classic fried rice with vegetables.", 169, "Chinese", true, "rice"],
    ["Schezwan Fried Rice", "Spicy fried rice with Schezwan seasoning.", 189, "Chinese", true, "rice"],
    ["Veg Manchurian", "Vegetable dumplings in tangy Manchurian sauce.", 179, "Chinese", true, "rice"],
    ["Chicken Manchurian", "Chicken pieces tossed in spicy sauce.", 239, "Chinese", false, "chicken"],
    ["Chilli Paneer", "Paneer tossed with peppers and Chinese sauces.", 219, "Starters", true, "rice"],
    ["Chilli Chicken", "Crispy chicken tossed with chillies and sauces.", 249, "Starters", false, "chicken"],
    ["Veg Momos", "Steamed dumplings filled with vegetables.", 119, "Momos", true, "momos"],
    ["Chicken Momos", "Steamed dumplings filled with seasoned chicken.", 149, "Momos", false, "momos"],
    ["Fried Veg Momos", "Crispy fried vegetable dumplings.", 139, "Momos", true, "momos"],
    ["Spring Rolls", "Crispy rolls stuffed with vegetables.", 129, "Starters", true, "rolls"],
    ["Hot Garlic Soup", "Spicy garlic soup with vegetables.", 99, "Soups", true, "rice"],
  ],

  north: [
    ["Butter Chicken", "Tender chicken in rich tomato butter gravy.", 289, "North Indian", false, "chicken"],
    ["Paneer Butter Masala", "Paneer cubes in creamy tomato gravy.", 239, "North Indian", true, "rice"],
    ["Dal Makhani", "Slow-cooked black lentils in creamy gravy.", 189, "North Indian", true, "rice"],
    ["Chole Masala", "Chickpeas cooked with Punjabi spices.", 169, "North Indian", true, "rice"],
    ["Kadai Paneer", "Paneer cooked with capsicum and kadai masala.", 229, "North Indian", true, "rice"],
    ["Chicken Tikka Masala", "Grilled chicken in spiced tomato gravy.", 279, "North Indian", false, "chicken"],
    ["Shahi Paneer", "Paneer in rich cashew and cream gravy.", 239, "North Indian", true, "rice"],
    ["Palak Paneer", "Paneer cooked in creamy spinach gravy.", 219, "North Indian", true, "rice"],
    ["Butter Naan", "Soft naan brushed with butter.", 49, "Breads", true, "dosa"],
    ["Garlic Naan", "Fresh naan topped with garlic and herbs.", 59, "Breads", true, "dosa"],
    ["Tandoori Roti", "Whole wheat bread cooked in a tandoor.", 35, "Breads", true, "dosa"],
    ["Jeera Rice", "Basmati rice tempered with cumin.", 119, "Rice", true, "rice"],
    ["Veg Pulao", "Basmati rice cooked with vegetables and spices.", 159, "Rice", true, "rice"],
    ["Punjabi Lassi", "Traditional chilled sweet yogurt drink.", 79, "Beverages", true, "beverage"],
    ["Gulab Jamun", "Traditional sweet dumplings in sugar syrup.", 89, "Desserts", true, "dessert"],
  ],

  healthy: [
    ["Classic Garden Salad", "Fresh greens, cucumber, tomato and dressing.", 149, "Salads", true, "salad"],
    ["Grilled Chicken Salad", "Fresh vegetables topped with grilled chicken.", 229, "Salads", false, "salad"],
    ["Paneer Protein Bowl", "Paneer, grains and vegetables in one bowl.", 219, "Healthy Bowls", true, "salad"],
    ["Quinoa Veg Bowl", "Quinoa with fresh vegetables and dressing.", 239, "Healthy Bowls", true, "salad"],
    ["Chickpea Salad", "Protein-rich chickpeas with fresh vegetables.", 169, "Salads", true, "salad"],
    ["Sprout Salad", "Fresh mixed sprouts with lemon dressing.", 119, "Salads", true, "salad"],
    ["Greek Salad", "Cucumber, tomato, olives and feta-style cheese.", 199, "Salads", true, "salad"],
    ["Avocado Toast", "Toasted bread topped with avocado.", 189, "Healthy Food", true, "pizza"],
    ["Grilled Chicken Bowl", "Grilled chicken served with rice and vegetables.", 269, "Healthy Bowls", false, "rice"],
    ["Fruit Bowl", "Seasonal fresh fruits served chilled.", 139, "Healthy Food", true, "salad"],
    ["Oats Breakfast Bowl", "Oats with fruits, nuts and milk.", 149, "Breakfast", true, "salad"],
    ["Peanut Butter Smoothie", "Banana smoothie blended with peanut butter.", 159, "Milkshakes", true, "beverage"],
    ["Fresh Watermelon Juice", "Freshly prepared watermelon juice.", 89, "Beverages", true, "beverage"],
    ["Lemon Mint Cooler", "Refreshing lemon drink with mint.", 79, "Beverages", true, "beverage"],
    ["Roasted Vegetable Bowl", "Seasonal roasted vegetables with herbs.", 179, "Healthy Bowls", true, "salad"],
  ],

  italian: [
    ["Creamy Alfredo Pasta", "Pasta in rich white sauce with herbs.", 249, "Pasta", true, "pasta"],
    ["Spicy Arrabbiata Pasta", "Penne in spicy tomato and garlic sauce.", 229, "Pasta", true, "pasta"],
    ["Chicken Alfredo Pasta", "Creamy pasta topped with grilled chicken.", 299, "Pasta", false, "pasta"],
    ["Pesto Pasta", "Pasta tossed in basil pesto sauce.", 259, "Pasta", true, "pasta"],
    ["Baked Mac and Cheese", "Macaroni baked with creamy cheese.", 239, "Pasta", true, "pasta"],
    ["Margherita Pizza", "Classic tomato and mozzarella pizza.", 229, "Pizza", true, "pizza"],
    ["Farmhouse Pizza", "Pizza topped with fresh garden vegetables.", 329, "Pizza", true, "pizza"],
    ["Chicken Tikka Pizza", "Pizza topped with spiced chicken tikka.", 359, "Pizza", false, "pizza"],
    ["Garlic Bread", "Toasted bread with garlic butter.", 109, "Sides", true, "pizza"],
    ["Cheese Garlic Bread", "Garlic bread topped with melted cheese.", 139, "Sides", true, "pizza"],
    ["Veg Lasagna", "Baked pasta layered with vegetables and sauce.", 279, "Pasta", true, "pasta"],
    ["Chicken Lasagna", "Baked pasta layered with chicken and cheese.", 329, "Pasta", false, "pasta"],
    ["Mushroom Risotto", "Creamy rice cooked with mushrooms.", 269, "Italian", true, "rice"],
    ["Tiramisu", "Coffee-flavoured Italian layered dessert.", 179, "Desserts", true, "dessert"],
    ["Chocolate Mousse", "Light and creamy chocolate dessert.", 129, "Desserts", true, "dessert"],
  ],

  rolls: [
    ["Chicken Shawarma Roll", "Chicken wrapped with fresh vegetables and sauce.", 169, "Shawarma", false, "shawarma"],
    ["Paneer Shawarma Roll", "Spiced paneer with vegetables in a soft wrap.", 149, "Shawarma", true, "shawarma"],
    ["Classic Chicken Kathi Roll", "Juicy chicken wrapped in flaky flatbread.", 179, "Rolls", false, "rolls"],
    ["Paneer Kathi Roll", "Spiced paneer and onions in a soft wrap.", 149, "Rolls", true, "rolls"],
    ["Egg Roll", "Egg-filled roll with onion and sauces.", 99, "Rolls", false, "rolls"],
    ["Double Egg Roll", "Double egg roll with spicy chutney.", 129, "Rolls", false, "rolls"],
    ["Chicken Tikka Wrap", "Chicken tikka wrapped with fresh salad.", 189, "Wraps", false, "shawarma"],
    ["Falafel Wrap", "Crispy falafel with vegetables and hummus.", 159, "Wraps", true, "rolls"],
    ["Veg Frankie", "Vegetable filling wrapped in a soft flatbread.", 109, "Rolls", true, "rolls"],
    ["Cheese Corn Roll", "Corn and cheese filling in a crispy roll.", 119, "Rolls", true, "rolls"],
    ["Peri Peri Chicken Wrap", "Spicy chicken with peri peri sauce.", 189, "Wraps", false, "shawarma"],
    ["Mushroom Roll", "Seasoned mushrooms wrapped with vegetables.", 139, "Rolls", true, "rolls"],
    ["Chicken Seekh Roll", "Grilled chicken seekh wrapped in flatbread.", 199, "Rolls", false, "grill"],
    ["French Fries", "Golden crispy salted potato fries.", 89, "Sides", true, "burger"],
    ["Mint Lemonade", "Fresh lemon drink with mint.", 69, "Beverages", true, "beverage"],
  ],

  cafe: [
    ["Classic Cold Coffee", "Chilled coffee blended with creamy milk.", 119, "Beverages", true, "beverage"],
    ["Chocolate Milkshake", "Thick chocolate shake served chilled.", 139, "Milkshakes", true, "beverage"],
    ["Oreo Milkshake", "Creamy shake blended with Oreo cookies.", 159, "Milkshakes", true, "beverage"],
    ["Strawberry Milkshake", "Fresh strawberry-flavoured milkshake.", 139, "Milkshakes", true, "beverage"],
    ["Mango Milkshake", "Sweet mango shake served chilled.", 149, "Milkshakes", true, "beverage"],
    ["Vanilla Milkshake", "Classic vanilla shake with creamy texture.", 119, "Milkshakes", true, "beverage"],
    ["Masala Chai", "Indian tea brewed with aromatic spices.", 35, "Beverages", true, "beverage"],
    ["Cappuccino", "Espresso with steamed milk foam.", 99, "Beverages", true, "beverage"],
    ["Cafe Latte", "Espresso mixed with steamed milk.", 109, "Beverages", true, "beverage"],
    ["Veg Sandwich", "Toasted sandwich with fresh vegetables.", 119, "Sandwiches", true, "pizza"],
    ["Grilled Cheese Sandwich", "Toasted bread filled with melted cheese.", 139, "Sandwiches", true, "pizza"],
    ["Chicken Sandwich", "Grilled chicken with lettuce and dressing.", 169, "Sandwiches", false, "burger"],
    ["Chocolate Brownie", "Rich chocolate brownie.", 109, "Desserts", true, "dessert"],
    ["Blueberry Muffin", "Soft muffin with blueberry flavour.", 89, "Bakery", true, "cake"],
    ["French Fries", "Golden crispy fries with seasoning.", 89, "Snacks", true, "burger"],
  ],
};

// --------------------------------------------------
// RESTAURANT MENU PROFILE MAPPING
// Restaurant IDs 1–30
// --------------------------------------------------

const restaurantMenuProfiles = {
  1: "biryani",
  2: "italian",
  3: "fastfood",
  4: "south",
  5: "desserts",
  6: "grill",
  7: "biryani",
  8: "south",
  9: "chinese",
  10: "north",
  11: "healthy",
  12: "italian",
  13: "rolls",
  14: "desserts",
  15: "north",
  16: "chinese",
  17: "cafe",
  18: "fastfood",
  19: "grill",
  20: "fastfood",
  21: "rolls",
  22: "chinese",
  23: "desserts",
  24: "cafe",
  25: "healthy",
  26: "south",
  27: "chinese",
  28: "north",
  29: "desserts",
  30: "biryani",
};

// --------------------------------------------------
// GENERATE MENU ITEMS
// 15 dishes per restaurant
// Unique ID = restaurant ID * 10000 + dish number
// --------------------------------------------------

const additionalMenuItems = Object.entries(restaurantMenuProfiles).flatMap(
  ([restaurantIdString, profileName]) => {
    const restaurantId = Number(restaurantIdString);
    const profile = menuProfiles[profileName];

    if (!profile) {
      return [];
    }

    return profile.slice(0, 15).map(
      ([name, description, price, category, isVeg, imageName], index) => ({
        id: restaurantId * 10000 + index + 1,
        restaurantId,
        name,
        description,
        price,
        category,
        isVeg,
        isAvailable: true,
        image: foodImages[imageName],
      })
    );
  }
);

// Add generated items to the exported menu array.
menuItems.push(...additionalMenuItems);

// Export menu items for RestaurantDetails and other components.
export default menuItems;
