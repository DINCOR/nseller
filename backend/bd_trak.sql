DROP TABLE IF EXISTS cars CASCADE;
DROP TABLE IF EXISTS tariffs CASCADE;
DROP TABLE IF EXISTS registration_seller CASCADE;

CREATE TABLE tariffs (
    id          SERIAL PRIMARY KEY,
    icon_tariff VARCHAR(255) NOT NULL,
    plan        VARCHAR(100) NOT NULL,
    price       VARCHAR(50)  NOT NULL,
    "limit"     VARCHAR(100) NOT NULL
);

INSERT INTO tariffs (icon_tariff, plan, price, "limit") VALUES
('/circles03.svg', 'Starter',  'Бесплатно',   'До 10 объявлений'),
('/circles02.svg', 'Premium',  '999 /месяц',  'До 30 объявлений'),
('/circles01.svg', 'Ultimate', '1999 /месяц', 'До 50 объявлений');

CREATE TABLE registration_seller (
    id            SERIAL PRIMARY KEY,
    email         VARCHAR(255) UNIQUE NOT NULL,
    password      VARCHAR(255) NOT NULL,
    name_company  VARCHAR(255),
    country       VARCHAR(100),
    city          VARCHAR(100),
    adress        VARCHAR(255),
    pocht_index   VARCHAR(20),
    work_number   VARCHAR(50),
    web_site      VARCHAR(255),
    initials      VARCHAR(255),
    number        VARCHAR(50),
    role          VARCHAR(20) DEFAULT 'seller',
    created_at    TIMESTAMP DEFAULT NOW()
);

CREATE TABLE cars (
    id                 SERIAL PRIMARY KEY,
    img_car            TEXT,
    body_type          VARCHAR(100),
    name_car           VARCHAR(255),
    years_car          SMALLINT,
    size_car           VARCHAR(100),
    distance_traveled  INTEGER,
    seller_name        VARCHAR(150),
    seller_country     VARCHAR(100),
    price              NUMERIC(12,2),
    category           VARCHAR(150),
    brand              VARCHAR(100),
    mileage            INTEGER,
    model              VARCHAR(100),
    country            VARCHAR(100),
    weight             INTEGER,
    description        TEXT,
    seller_id          INTEGER REFERENCES registration_seller(id) ON DELETE SET NULL,
    manufacturer       VARCHAR(150),
    id_manufacturer    INTEGER,
    type_of_transport  VARCHAR(150),
    gearbox            VARCHAR(100),
    created_at         TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_cars_seller_id ON cars(seller_id);
CREATE INDEX idx_cars_category  ON cars(category);
CREATE INDEX idx_cars_brand     ON cars(brand);

INSERT INTO registration_seller (id, email, password, name_company, role, initials) VALUES
(1, 'admin@example.com',  '$2b$10$YT3He2hFBxKXNRFjKb.dduN9eTOHu.MOARZVg.CWkVm/P/Z7DLuvm', 'NSELLER Admin',     'admin',  'Admin'),
(2, 'seller@example.com', '$2b$10$o0eLC90VGthhe8O0yFgzVe2U0ecHYRp80MFLMVpfuopQZcJdPVP/.', 'Garage van Nierop', 'seller', 'Jan');

SELECT setval('registration_seller_id_seq', (SELECT MAX(id) FROM registration_seller));

INSERT INTO cars (
    img_car, category, name_car, years_car, weight, mileage, distance_traveled,
    seller_name, seller_country, country, price, type_of_transport,
    seller_id, body_type, brand, model, manufacturer, gearbox, description
) VALUES
('["car01.png"]', 'Закрытые грузопассажирские автомобили', 'Opel COMBO Airco Elct Ramen Stuurbediening', 2015, 2000, 490574, 490574, 'Garage van Nierop', 'Netherlands', 'Netherlands', 1500, 'Закрытый грузопассажирский', 2, 'Закрытый', 'Opel', 'COMBO', 'Opel', 'Manual', 'Airco, электрические окна, центральный замок'),
('["car02.png"]', 'Закрытые пассажирские автомобили', 'Setra 317 UL-GT/Klima/6 Gang/65 Sitz/Tüv:12.2020/Euro3', 2011, 4500, 320000, 320000, 'Garage van Nierop', 'Netherlands', 'Netherlands', 13900, 'Закрытый пассажирский', 2, 'Закрытый', 'Setra', '317 UL-GT', 'Setra', 'Manual 6-Gang', 'Klima, 65 мест, TÜV до 12.2020, Euro3'),
('["car03.png"]', 'Закрытые пассажирские автомобили', 'Cobus Mercedes Benz 2700 S / Airport / Flughafenbus....', 2015, 2000, 490574, 490574, 'Garage van Nierop', 'Netherlands', 'Netherlands', 43580, 'Закрытый пассажирский', 2, 'Закрытый', 'Mercedes-Benz', 'Cobus 2700 S', 'Mercedes-Benz', 'Automatic', 'Аэропортовый автобус / Flughafenbus'),
('["car03.png"]', 'Закрытые грузопассажирские автомобили', 'Cobus Mercedes Benz 2700 S / Airport / Flughafenbus....', 2015, 2000, 490574, 490574, 'Garage van Nierop', 'Netherlands', 'Netherlands', 43580, 'Закрытый грузопассажирский', 2, 'Закрытый', 'Mercedes-Benz', 'Cobus 2700 S', 'Mercedes-Benz', 'Automatic', 'Аэропортовый автобус / Flughafenbus'),
('["car04.png"]', 'Грузовой фургон', 'Mercedes-Benz V 250 d lang Avantgarde Edition 360° Stdhzg....', 2015, 2000, 490574, 490574, 'Garage van Nierop', 'Netherlands', 'Netherlands', 54300, 'Фургон', 2, 'Фургон', 'Mercedes-Benz', 'V 250 d', 'Mercedes-Benz', 'Automatic', 'Avantgarde Edition 360°, стояночный отопитель'),
('["car05.png"]', 'Грузовой фургон', 'Nissan Eco T 100 Paardenvervoer / BJ: 1995 ledig gewicht', 2015, 2000, 490574, 490574, 'Garage van Nierop', 'Netherlands', 'Netherlands', 3100, 'Фургон', 2, 'Фургон', 'Nissan', 'Eco T 100', 'Nissan', 'Manual', 'Paardenvervoer (коневоз), BJ 1995'),
('["car06.png"]', 'Грузовой фургон', 'Renault Mascott 130.35 DC 363 / open laadbak 130', 2015, 2000, 490574, 490574, 'Garage van Nierop', 'Netherlands', 'Netherlands', 4850, 'Фургон', 2, 'Фургон', 'Renault', 'Mascott 130.35', 'Renault', 'Manual', 'Открытый кузов (open laadbak)'),
('["car01.png"]', 'Грузовой фургон', 'Opel COMBO Airco Elct Ramen Stuurbediening', 2015, 2000, 490574, 490574, 'Garage van Nierop', 'Netherlands', 'Netherlands', 1500, 'Фургон', 2, 'Фургон', 'Opel', 'COMBO', 'Opel', 'Manual', 'Airco, электрические окна, центральный замок');
