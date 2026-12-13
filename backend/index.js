import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pkg from 'pg';
import { upload } from './middleware/multer.js';
import path from 'path';

const { Pool } = pkg;

const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));

const pool = new Pool({
    user: process.env.PGUSER || 'user',
    host: process.env.PGHOST || 'localhost',
    database: process.env.PGDATABASE || 'postgres',
    password: process.env.PGPASSWORD || '1234',
    port: Number(process.env.PGPORT) || 5432,
});

pool.connect()
    .then(() => console.log('DB connected'))
    .catch((err) => console.error('DB connection error:', err));

function authMiddleware(req, res, next) {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Нет токена' });

    try {
        const decoded = jwt.verify(token, 'SECRET_KEY');
        req.user = decoded;
        next();
    } catch (e) {
        return res.status(401).json({ error: 'Неверный токен' });
    }
}

function requireAdminOrSeller(req, res, next) {
    if (!req.user) {
        return res.status(401).json({ error: 'Не авторизован' });
    }

    if (req.user.role !== 'admin' && req.user.role !== 'seller') {
        return res.status(403).json({
            error: 'Доступ запрещен. Только администраторы и продавцы могут выполнять это действие',
        });
    }

    next();
}

function requireAdmin(req, res, next) {
    if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Требуются права администратора' });
    }
    next();
}

app.get('/api/tariffs', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM tariffs ORDER BY id');
        res.json(result.rows);
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: 'database error' });
    }
});

app.post(
    '/api/car',
    authMiddleware,
    requireAdminOrSeller,
    upload.array('photos', 10),
    async (req, res) => {
        try {
            const seller_id = req.user.id;

            const {
                img_car,
                body_type,
                name_car,
                years_car,
                size_car,
                distance_traveled,
                seller_name,
                seller_country,
                price,
                category,
                brand,
                mileage,
                model,
                country,
                weight,
                description,
                manufacturer,
                type_of_transport,
                gearbox,
            } = req.body;

            // ИЗМЕНЕНИЕ 1: Добавили полный путь http://localhost:3000/uploads/...
            const images =
                req.files?.map((f) => `http://localhost:3000/uploads/${f.filename}`) || [];

            const result = await pool.query(
                `INSERT INTO cars (
                    img_car,
                    body_type,
                    name_car,
                    years_car,
                    size_car,
                    distance_traveled,
                    seller_name,
                    seller_country,
                    price,
                    category,
                    brand,
                    mileage,
                    model,
                    country,
                    weight,
                    description,
                    seller_id,
                    manufacturer,
                    id_manufacturer,
                    type_of_transport,
                    gearbox
                )
                VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21)
                RETURNING *`,
                [
                    req.body.img_car || JSON.stringify(images),
                    body_type,
                    name_car,
                    years_car,
                    size_car,
                    distance_traveled,
                    seller_name,
                    seller_country,
                    price,
                    category,
                    brand,
                    mileage,
                    model,
                    country,
                    weight,
                    description,
                    seller_id,
                    manufacturer,
                    req.body.id_manufacturer || null,
                    type_of_transport,
                    gearbox,
                ],
            );

            res.json({ success: true, car: result.rows[0] });
        } catch (err) {
            console.error(err);
            res.status(500).json({ error: err.message });
        }
    },
);

app.get('/api/car', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM cars ORDER BY id DESC');
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/my-cars', authMiddleware, requireAdminOrSeller, async (req, res) => {
    try {
        const result =
            req.user.role === 'admin'
                ? await pool.query('SELECT * FROM cars ORDER BY id DESC')
                : await pool.query('SELECT * FROM cars WHERE seller_id = $1 ORDER BY id DESC', [
                      req.user.id,
                  ]);
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/car/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query('SELECT * FROM cars WHERE id = $1', [id]);

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Car not found' });
        }

        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

app.delete('/api/car/:id', authMiddleware, requireAdminOrSeller, async (req, res) => {
    try {
        const { id } = req.params;

        const checkExist = await pool.query('SELECT * FROM cars WHERE id = $1', [id]);

        if (checkExist.rows.length === 0) {
            return res.status(404).json({ error: 'Car not found' });
        }

        const car = checkExist.rows[0];

        if (req.user.role === 'admin') {
            await pool.query('DELETE FROM cars WHERE id = $1', [id]);
            return res.json({ message: 'Car deleted successfully' });
        }

        if (req.user.role === 'seller') {
            if (!car.seller_id) {
                await pool.query('DELETE FROM cars WHERE id = $1', [id]);
                return res.json({ message: 'Car deleted successfully' });
            }

            if (car.seller_id !== req.user.id) {
                return res.status(403).json({
                    error: 'Вы можете удалять только свои машины',
                });
            }

            await pool.query('DELETE FROM cars WHERE id = $1', [id]);
            return res.json({ message: 'Car deleted successfully' });
        }

        return res.status(403).json({ error: 'Access denied' });
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: 'Database error' });
    }
});

app.put(
    '/api/car/:id',
    authMiddleware,
    requireAdminOrSeller,
    upload.array('photos', 10),
    async (req, res) => {
        try {
            const { id } = req.params;
            const seller_id = req.user.id;

            const checkExist = await pool.query('SELECT * FROM cars WHERE id = $1', [id]);

            if (checkExist.rows.length === 0) {
                return res.status(404).json({ error: 'Car not found' });
            }

            const car = checkExist.rows[0];

            if (req.user.role !== 'admin' && car.seller_id !== seller_id) {
                return res
                    .status(403)
                    .json({ error: 'Вы можете редактировать только свои объявления' });
            }

            const {
                img_car,
                body_type,
                name_car,
                years_car,
                size_car,
                distance_traveled,
                seller_name,
                seller_country,
                price,
                category,
                brand,
                mileage,
                model,
                country,
                weight,
                description,
                manufacturer,
                type_of_transport,
                gearbox,
            } = req.body;

            let images = car.img_car;
            if (req.files && req.files.length > 0) {
                // ИЗМЕНЕНИЕ 2: Добавили полный путь http://localhost:3000/uploads/...
                images = JSON.stringify(
                    req.files.map((f) => `http://localhost:3000/uploads/${f.filename}`),
                );
            }

            const result = await pool.query(
                `UPDATE cars SET
                    img_car = $1,
                    body_type = $2,
                    name_car = $3,
                    years_car = $4,
                    size_car = $5,
                    distance_traveled = $6,
                    seller_name = $7,
                    seller_country = $8,
                    price = $9,
                    category = $10,
                    brand = $11,
                    mileage = $12,
                    model = $13,
                    country = $14,
                    weight = $15,
                    description = $16,
                    manufacturer = $17,
                    type_of_transport = $18,
                    gearbox = $19
                WHERE id = $20
                RETURNING *`,
                [
                    req.body.img_car || images,
                    body_type,
                    name_car,
                    years_car,
                    size_car,
                    distance_traveled,
                    seller_name,
                    seller_country,
                    price,
                    category,
                    brand,
                    mileage,
                    model,
                    country,
                    weight,
                    description,
                    manufacturer,
                    type_of_transport,
                    gearbox,
                    id,
                ],
            );

            res.json({ success: true, car: result.rows[0] });
        } catch (err) {
            console.error(err);
            res.status(500).json({ error: err.message });
        }
    },
);

app.post('/api/registration_seller', async (req, res) => {
    try {
        const {
            email,
            password,
            name_company,
            country,
            city,
            adress,
            pocht_index,
            work_number,
            web_site,
            initials,
            number,
            role,
        } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                error: 'Email и пароль обязательны',
            });
        }

        const allowedRoles = ['seller', 'admin', 'buyer'];
        const userRole = role && allowedRoles.includes(role) ? role : 'seller';

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const query = `
            INSERT INTO registration_seller (
                email,
                password,
                name_company,
                country,
                city,
                adress,
                pocht_index,
                work_number,
                web_site,
                initials,
                number,
                role
            ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
            RETURNING id, email, role
        `;

        const values = [
            email,
            hashedPassword,
            name_company,
            country,
            city,
            adress,
            pocht_index,
            work_number,
            web_site,
            initials,
            number,
            userRole,
        ];

        const result = await pool.query(query, values);

        const newUser = result.rows[0];
        const token = jwt.sign(
            { id: newUser.id, email: newUser.email, role: newUser.role },
            'SECRET_KEY',
            { expiresIn: '24h' },
        );

        res.status(201).json({
            message: 'Регистрация успешна',
            token,
            user: newUser,
        });
    } catch (error) {
        console.error('Ошибка регистрации:', error);

        if (error.code === '23505') {
            return res.status(400).json({
                error: 'Пользователь с таким email уже существует',
            });
        }

        res.status(500).json({
            error: 'Ошибка сервера при регистрации',
        });
    }
});

app.post('/api/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: 'Email и пароль обязательны' });
        }

        const userResult = await pool.query('SELECT * FROM registration_seller WHERE email = $1', [
            email,
        ]);

        if (userResult.rows.length === 0) {
            return res.status(400).json({ error: 'Пользователь не найден' });
        }

        const user = userResult.rows[0];

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ error: 'Неверный пароль' });
        }

        const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, 'SECRET_KEY', {
            expiresIn: '24h',
        });

        res.json({
            message: 'Успешный вход',
            token,
            user: {
                id: user.id,
                email: user.email,
                role: user.role,
            },
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});

app.get('/api/me', authMiddleware, async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT id, email, role, name_company, initials FROM registration_seller WHERE id = $1',
            [req.user.id],
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Пользователь не найден' });
        }
        res.json(result.rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});

app.put('/api/update_profile', authMiddleware, async (req, res) => {
    try {
        const { newEmail, newPassword } = req.body;
        const userId = req.user.id;

        const updates = [];
        const values = [];
        let idx = 1;

        if (newEmail) {
            updates.push(`email = $${idx}`);
            values.push(newEmail);
            idx++;
        }

        if (newPassword) {
            const hashedPassword = await bcrypt.hash(newPassword, 10);
            updates.push(`password = $${idx}`);
            values.push(hashedPassword);
            idx++;
        }

        if (updates.length === 0) {
            return res.status(400).json({ error: 'Нет данных для обновления' });
        }

        values.push(userId);

        const query = `
            UPDATE registration_seller
            SET ${updates.join(', ')}
            WHERE id = $${idx}
            RETURNING id, email
        `;

        const result = await pool.query(query, values);

        res.json({ message: 'Данные обновлены', user: result.rows[0] });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Ошибка сервера при обновлении' });
    }
});

app.listen(port, () => console.log(`Server running on port ${port}`));
