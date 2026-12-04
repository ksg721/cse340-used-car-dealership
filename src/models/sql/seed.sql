BEGIN;

-- Add test users for each required role.
INSERT INTO users (
    first_name,
    last_name,
    email,
    password_hash,
    role
)
VALUES
    (
        'Site',
        'Owner',
        'owner@usedcars.test',
        '$2b$12$j8JB6urDXWWFRkBGV.ZUOOmmaeavglJ6UuYlCAE9u6Sa7c1eySx8i',
        'owner'
    ),
    (
        'Service',
        'Employee',
        'employee@usedcars.test',
        '$2b$12$j8JB6urDXWWFRkBGV.ZUOOmmaeavglJ6UuYlCAE9u6Sa7c1eySx8i',
        'employee'
    ),
    (
        'Standard',
        'User',
        'user@usedcars.test',
        '$2b$12$1uYqHyJeE0MjHkfGU0owpeN/.pGYumUzoL/Yk.l9YZx.Y7Jrlk6eC',
        'user'
    )
ON CONFLICT (email) DO UPDATE SET
    first_name = EXCLUDED.first_name,
    last_name = EXCLUDED.last_name,
    password_hash = EXCLUDED.password_hash,
    role = EXCLUDED.role;

INSERT INTO categories (name, description)
VALUES
    ('Cars', 'Sedans, coupes, and compact cars.'),
    ('SUVs', 'Sport utility vehicles and crossover vehicles.'),
    ('Trucks', 'Pickup trucks and work trucks.'),
    ('Vans', 'Passenger and cargo vans.')
ON CONFLICT (name) DO NOTHING;

INSERT INTO vehicles (
    category_id,
    year,
    make,
    model,
    price,
    mileage,
    color,
    description,
    is_available,
    is_featured
)
SELECT
    category_id,
    2022,
    'Toyota',
    'Camry',
    24995.00,
    32500,
    'Silver',
    'Reliable sedan with excellent fuel economy.',
    TRUE,
    TRUE
FROM categories
WHERE name = 'Cars'
AND NOT EXISTS (
    SELECT 1
    FROM vehicles
    WHERE make = 'Toyota'
    AND model = 'Camry'
    AND year = 2022
);

INSERT INTO vehicles (
    category_id,
    year,
    make,
    model,
    price,
    mileage,
    color,
    description,
    is_available,
    is_featured
)
SELECT
    category_id,
    2021,
    'Ford',
    'F-150',
    38995.00,
    41000,
    'Blue',
    'Full-size pickup truck ready for work or recreation.',
    TRUE,
    TRUE
FROM categories
WHERE name = 'Trucks'
AND NOT EXISTS (
    SELECT 1
    FROM vehicles
    WHERE make = 'Ford'
    AND model = 'F-150'
    AND year = 2021
);

INSERT INTO vehicles (
    category_id,
    year,
    make,
    model,
    price,
    mileage,
    color,
    description,
    is_available,
    is_featured
)
SELECT
    category_id,
    2023,
    'Honda',
    'CR-V',
    31995.00,
    18500,
    'White',
    'Comfortable SUV with modern safety features.',
    TRUE,
    TRUE
FROM categories
WHERE name = 'SUVs'
AND NOT EXISTS (
    SELECT 1
    FROM vehicles
    WHERE make = 'Honda'
    AND model = 'CR-V'
    AND year = 2023
);

-- Add additional inventory for the vehicle listings and dashboard.
INSERT INTO vehicles (
    category_id,
    year,
    make,
    model,
    price,
    mileage,
    color,
    description,
    is_available,
    is_featured
)
SELECT
    categories.category_id,
    inventory.year,
    inventory.make,
    inventory.model,
    inventory.price,
    inventory.mileage,
    inventory.color,
    inventory.description,
    inventory.is_available,
    inventory.is_featured
FROM (
    VALUES
        ('Cars', 2014, 'Honda', 'Accord', 16995.00, 88400, 'Gray', 'Comfortable midsize sedan with a smooth ride and modern technology.', TRUE, FALSE),
        ('Cars', 2010, 'Mazda', 'Mazda3', 10995.00, 126200, 'Red', 'Sporty compact car with responsive handling and a refined interior.', TRUE, FALSE),
        ('Cars', 2026, 'Hyundai', 'Elantra', 24995.00, 1200, 'White', 'Efficient sedan with modern safety features and excellent daily practicality.', TRUE, TRUE),
        ('Cars', 2012, 'Subaru', 'Impreza', 12995.00, 109800, 'Blue', 'All-wheel-drive compact car ready for commuting and weekend trips.', TRUE, FALSE),
        ('Cars', 2015, 'Nissan', 'Altima', 13995.00, 96800, 'Black', 'Spacious sedan with confident highway performance and good fuel economy.', TRUE, FALSE),
        ('Cars', 2011, 'Chevrolet', 'Malibu', 8995.00, 137500, 'Silver', 'Practical sedan with comfortable seating and a generous trunk.', TRUE, FALSE),
        ('SUVs', 2016, 'Toyota', 'RAV4', 18995.00, 78300, 'Blue', 'Popular crossover with flexible cargo space and strong safety ratings.', TRUE, TRUE),
        ('SUVs', 2013, 'Ford', 'Explorer', 15995.00, 112400, 'White', 'Three-row SUV with capable performance and room for the whole family.', TRUE, FALSE),
        ('SUVs', 2014, 'Subaru', 'Outback', 16995.00, 101600, 'Green', 'Adventure-ready wagon with all-wheel drive and generous ground clearance.', TRUE, FALSE),
        ('SUVs', 2018, 'Hyundai', 'Tucson', 17995.00, 69400, 'Gray', 'Modern compact SUV with a comfortable cabin and advanced driver assistance.', TRUE, TRUE),
        ('SUVs', 2010, 'Jeep', 'Grand Cherokee', 11995.00, 128700, 'Black', 'Comfortable SUV with strong towing capability and an upscale interior.', TRUE, FALSE),
        ('SUVs', 2017, 'Mazda', 'CX-5', 19995.00, 72100, 'Silver', 'Premium-feeling crossover with engaging handling and a quiet cabin.', TRUE, FALSE),
        ('Trucks', 2009, 'Chevrolet', 'Silverado 1500', 14995.00, 146500, 'White', 'Capable full-size pickup with useful bed space and dependable power.', TRUE, FALSE),
        ('Trucks', 2016, 'Ram', '1500', 22995.00, 104300, 'Black', 'Comfortable full-size truck with a smooth ride and impressive towing ability.', TRUE, TRUE),
        ('Trucks', 2008, 'Toyota', 'Tacoma', 16995.00, 158600, 'Gray', 'Durable midsize pickup built for work, recreation, and off-road travel.', TRUE, FALSE),
        ('Trucks', 2012, 'GMC', 'Sierra 1500', 17995.00, 132800, 'Blue', 'Well-equipped pickup with a strong engine and practical crew cab.', TRUE, FALSE),
        ('Trucks', 2015, 'Nissan', 'Frontier', 17995.00, 97200, 'Orange', 'Midsize truck with confident capability and bold styling.', TRUE, TRUE),
        ('Vans', 2017, 'Chrysler', 'Pacifica', 18995.00, 86400, 'Silver', 'Versatile family van with comfortable seating and flexible cargo space.', TRUE, FALSE),
        ('Vans', 2011, 'Honda', 'Odyssey', 11995.00, 126900, 'White', 'Family-friendly minivan with smooth performance and thoughtful storage.', TRUE, FALSE),
        ('Vans', 2008, 'Ford', 'Transit Connect', 9995.00, 151700, 'Blue', 'Practical compact cargo van suited for small businesses and deliveries.', TRUE, FALSE)
) AS inventory(
    category_name,
    year,
    make,
    model,
    price,
    mileage,
    color,
    description,
    is_available,
    is_featured
)
JOIN categories
    ON categories.name = inventory.category_name
WHERE NOT EXISTS (
    SELECT 1
    FROM vehicles
    WHERE vehicles.year = inventory.year
      AND vehicles.make = inventory.make
      AND vehicles.model = inventory.model
);

INSERT INTO vehicle_images (
    vehicle_id,
    image_url,
    alt_text,
    display_order
)
SELECT
    vehicle_id,
    '/images/toyota-camry.jpg',
    'Silver Toyota Camry',
    1
FROM vehicles
WHERE make = 'Toyota'
AND model = 'Camry'
AND year = 2022
AND NOT EXISTS (
    SELECT 1
    FROM vehicle_images
    WHERE vehicle_id = vehicles.vehicle_id
);

INSERT INTO vehicle_images (
    vehicle_id,
    image_url,
    alt_text,
    display_order
)
SELECT
    vehicle_id,
    '/images/ford-f150.jpg',
    'Blue Ford F-150',
    1
FROM vehicles
WHERE make = 'Ford'
AND model = 'F-150'
AND year = 2021
AND NOT EXISTS (
    SELECT 1
    FROM vehicle_images
    WHERE vehicle_id = vehicles.vehicle_id
);

INSERT INTO vehicle_images (
    vehicle_id,
    image_url,
    alt_text,
    display_order
)
SELECT
    vehicle_id,
    '/images/honda-crv.jpg',
    'White Honda CR-V',
    1
FROM vehicles
WHERE make = 'Honda'
AND model = 'CR-V'
AND year = 2023
AND NOT EXISTS (
    SELECT 1
    FROM vehicle_images
    WHERE vehicle_id = vehicles.vehicle_id
);

-- Add starter reviews for an existing user and vehicle.
INSERT INTO reviews (
    user_id,
    vehicle_id,
    rating,
    review_text,
    is_approved
)
SELECT
    u.user_id,
    v.vehicle_id,
    5,
    'Excellent vehicle and great overall experience.',
    TRUE
FROM users u
JOIN vehicles v
    ON v.make = 'Toyota'
    AND v.model = 'Camry'
WHERE u.email = 'user@usedcars.test'
  AND NOT EXISTS (
      SELECT 1
      FROM reviews r
      WHERE r.user_id = u.user_id
        AND r.vehicle_id = v.vehicle_id
  );

  -- Add a starter service request for the standard user.
INSERT INTO service_requests (
    user_id,
    vehicle_id,
    service_type,
    description,
    status
)
SELECT
    u.user_id,
    v.vehicle_id,
    'General Inspection',
    'Please inspect the vehicle before purchase.',
    'Submitted'
FROM users u
JOIN vehicles v
    ON v.make = 'Toyota'
    AND v.model = 'Camry'
WHERE u.email = 'user@usedcars.test'
  AND NOT EXISTS (
      SELECT 1
      FROM service_requests sr
      WHERE sr.user_id = u.user_id
        AND sr.vehicle_id = v.vehicle_id
        AND sr.service_type = 'General Inspection'
  );

  -- Record the original status of the starter service request.
INSERT INTO service_request_history (
    service_request_id,
    changed_by_user_id,
    old_status,
    new_status,
    note
)
SELECT
    sr.service_request_id,
    u.user_id,
    NULL,
    'Submitted',
    'Service request was submitted.'
FROM service_requests sr
JOIN users u
    ON u.email = 'employee@usedcars.test'
JOIN users request_user
    ON request_user.user_id = sr.user_id
WHERE request_user.email = 'user@usedcars.test'
  AND sr.service_type = 'General Inspection'
  AND NOT EXISTS (
      SELECT 1
      FROM service_request_history srh
      WHERE srh.service_request_id = sr.service_request_id
        AND srh.new_status = 'Submitted'
  );

  -- Add a starter contact message from a potential customer.
INSERT INTO contact_messages (
    name,
    email,
    subject,
    message,
    status
)
SELECT
    'Demo Customer',
    'customer@example.com',
    'Question About Available Vehicles',
    'I would like to know which vehicles are currently available.',
    'Received'
WHERE NOT EXISTS (
    SELECT 1
    FROM contact_messages
    WHERE email = 'customer@example.com'
      AND subject = 'Question About Available Vehicles'
);

-- Record starter activity for the dealership dashboard.
INSERT INTO activity_log (
    user_id,
    action,
    entity_type,
    entity_id,
    details
)
SELECT
    u.user_id,
    'Created starter vehicle',
    'vehicle',
    v.vehicle_id,
    'Starter vehicle data was added to the dealership.'
FROM users u
JOIN vehicles v
    ON v.make = 'Toyota'
    AND v.model = 'Camry'
WHERE u.email = 'owner@usedcars.test'
  AND NOT EXISTS (
      SELECT 1
      FROM activity_log al
      WHERE al.user_id = u.user_id
        AND al.action = 'Created starter vehicle'
        AND al.entity_type = 'vehicle'
        AND al.entity_id = v.vehicle_id
  );

INSERT INTO activity_log (
    user_id,
    action,
    entity_type,
    entity_id,
    details
)
SELECT
    u.user_id,
    'Created starter service request',
    'service_request',
    sr.service_request_id,
    'Starter service request data was added.'
FROM users u
JOIN service_requests sr
    ON sr.service_type = 'General Inspection'
WHERE u.email = 'employee@usedcars.test'
  AND NOT EXISTS (
      SELECT 1
      FROM activity_log al
      WHERE al.user_id = u.user_id
        AND al.action = 'Created starter service request'
        AND al.entity_type = 'service_request'
        AND al.entity_id = sr.service_request_id
  );

COMMIT;
