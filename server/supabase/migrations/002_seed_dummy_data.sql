-- Optional SQL Dummy Seed for Supabase SQL Editor (after running 001_init.sql)
-- Note: Running `npm run db:seed` inside server/ also seeds the admin user with hashed password + all 15 dummy products.

INSERT INTO "Category" ("id", "name", "slug", "description", "themeKey", "imageUrl", "displayOrder")
VALUES
  ('cat-gaming', 'Gaming Laptops', 'gaming', 'High-FPS ROG Strix, Zephyrus & TUF Gaming machines engineered for esports and ray-traced AAA titles.', 'gaming', '/images/rog-strix-rgb.jpg', 1),
  ('cat-business', 'Business & Professional', 'business', 'Featherweight ASUS Zenbook OLED & ExpertBook laptops built for executives and enterprise teams.', 'business', '/images/zenbook-pro-blue.jpg', 2),
  ('cat-creator', 'Creator & Editing', 'creator', 'Pantone-validated ProArt StudioBook & OLED creator laptops for 4K video, 3D, and design.', 'creator', '/images/zenbook-pro-blue.jpg', 3),
  ('cat-student', 'Student Laptops', 'student', 'Reliable, lightweight ASUS Vivobook laptops with all-day battery for college and everyday work.', 'student', '/images/vivobook-light.jpg', 4),
  ('cat-desktops', 'Desktops & Workstations', 'desktops', 'Custom-configured gaming rigs, tower workstations, and RTX desktop builds.', 'desktops', '/images/hero-rig.jpg', 5),
  ('cat-accessories', 'Accessories & Components', 'accessories', 'RTX graphics cards, mechanical keyboards, gaming mice, SSDs, and official ASUS gear.', 'accessories', '/images/rtx-components.jpg', 6)
ON CONFLICT ("slug") DO NOTHING;

INSERT INTO "Brand" ("id", "name", "slug", "description")
VALUES
  ('brand-asus-rog', 'ASUS ROG', 'asus-rog', 'Republic of Gamers flagship hardware'),
  ('brand-asus', 'ASUS', 'asus', 'Zenbook, Vivobook, TUF & ProArt official line'),
  ('brand-nvidia', 'NVIDIA', 'nvidia', 'GeForce RTX graphics & AI acceleration'),
  ('brand-amd', 'AMD', 'amd', 'Ryzen processors & Radeon graphics'),
  ('brand-intel', 'Intel', 'intel', 'Core Ultra & Core i9/i7 processors'),
  ('brand-corsair', 'Corsair', 'corsair', 'Memory, cooling & gaming peripherals')
ON CONFLICT ("slug") DO NOTHING;
