USE mechparts;

-- Add sample products (images are in public/images)
INSERT INTO products (name, description, price, image, stock) VALUES
('Timing Belt', 'High quality timing belt for engines', 49.99, '/public/images/placeholder.svg', 50),
('Brake Pad Set', 'Durable brake pads for improved stopping', 79.99, '/public/images/placeholder.svg', 30),
('Oil Filter', 'Reusable oil filter for extended life', 19.99, '/public/images/placeholder.svg', 100);

-- You should create an admin user using the script scripts/createAdmin.js to ensure the password is hashed
