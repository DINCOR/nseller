import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import styles from './admin.module.scss';

const API_URL = 'http://localhost:3000';
const NO_PHOTO =
    'data:image/svg+xml;utf8,' +
    encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200"><rect width="100%" height="100%" fill="#eee"/><text x="50%" y="50%" fill="#999" font-family="sans-serif" font-size="16" text-anchor="middle">Нет фото</text></svg>',
    );

// img_car в БД — строка: '["car01.png"]' или '["http://localhost:3000/uploads/..."]' (или просто путь)
function getCarImage(imgStr) {
    if (!imgStr) return null;

    let first = imgStr;
    try {
        const parsed = JSON.parse(imgStr);
        first = Array.isArray(parsed) ? parsed[0] : parsed;
    } catch {
        // не JSON — значит это обычная строка с путём
    }

    if (!first || typeof first !== 'string') return null;
    if (first.startsWith('http')) return first;
    if (first.startsWith('/uploads/')) return `${API_URL}${first}`;
    return `/${first.replace(/^\//, '')}`;
}

function Admin() {
    const [cars, setCars] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [token, setToken] = useState(localStorage.getItem('token'));
    const navigate = useNavigate();

    useEffect(() => {
        fetchCars();
    }, []);

    const handleLogout = () => {
        setToken(null);
        delete axios.defaults.headers.common['Authorization'];
        localStorage.removeItem('token');
        navigate('/login-sales');
    };

    const fetchCars = async () => {
        try {
            setLoading(true);
            const response = await axios.get('http://localhost:3000/api/car', {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
            setCars(response.data);
            setError('');
        } catch (err) {
            console.error('Ошибка загрузки машин:', err);
            setError('Не удалось загрузить список машин');
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteCar = async (carId) => {
        if (!window.confirm('Вы уверены, что хотите удалить эту машину?')) {
            return;
        }

        try {
            await axios.delete(`http://localhost:3000/api/car/${carId}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            setSuccess('Машина успешно удалена');
            fetchCars();
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            console.error('Ошибка удаления:', err);
            setError(err.response?.data?.error || 'Не удалось удалить машину');
            setTimeout(() => setError(''), 3000);
        }
    };

    if (loading && cars.length === 0) {
        return (
            <div className={styles.loading}>
                <div className={styles.spinner}></div>
                <p>Загрузка данных...</p>
            </div>
        );
    }

    return (
        <div className={styles.adminSection}>
            <div className={styles.mainBlock}>
                <div className={styles.headerBlock}>
                    <h2>Админ панель</h2>
                    <p>Управление автомобилями OTP Leasing</p>
                    <button onClick={handleLogout} className={styles.logoutBtn}>
                        Выйти
                    </button>
                </div>

                {error && <div className={styles.error}>{error}</div>}
                {success && <div className={styles.success}>{success}</div>}

                <div className={styles.carBlock}>
                    {cars.length === 0 ? (
                        <div className={styles.emptyBlock}>
                            <p>Нет машин для отображения</p>
                        </div>
                    ) : (
                        cars.map((car) => (
                            <div key={car.id} className={styles.card}>
                                <div className={styles.cardInner}>
                                    <div className={styles.imageBlock}>
                                        {getCarImage(car.img_car) ? (
                                            <img
                                                src={getCarImage(car.img_car)}
                                                alt={car.name_car}
                                                className={styles.carImage}
                                                onError={(e) => {
                                                    e.target.onerror = null;
                                                    e.target.src = NO_PHOTO;
                                                }}
                                            />
                                        ) : (
                                            <div className={styles.noImage}>Нет фото</div>
                                        )}
                                    </div>

                                    <div className={styles.titleBlock}>
                                        <span className={styles.bodyType}>
                                            {car.body_type || 'Тип не указан'}
                                        </span>
                                        <h3 className={styles.carName}>
                                            {car.name_car || 'Название не указано'}
                                        </h3>
                                    </div>

                                    <div className={styles.specsList}>
                                        <li>Год: {car.years_car || '-'}</li>
                                        <li>Грузоподъемность: {car.size_car || '-'}</li>
                                    </div>

                                    <div className={styles.sellerBlock}>
                                        <span className={styles.sellerName}>
                                            Продавец: OTP Leasing
                                        </span>
                                    </div>

                                    <div className={styles.footer}>
                                        <div className={styles.actionsBtn}>
                                            <button
                                                onClick={() => handleDeleteCar(car.id)}
                                                className={styles.deleteBtn}>
                                                Удалить
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}

export default Admin;
