import { useState, useEffect } from 'react';
import { Photos } from '../../../../../photo';
import styles from './myAds.module.scss';
import AddCarForm from './addCarForm/AddCarForm';
import { Link } from 'react-router-dom';

const API_URL = 'http://localhost:3000';

function MyAds() {
    const [carAds, setCarAds] = useState([]);
    const [viewMode, setViewMode] = useState('list');

    useEffect(() => {
        let ignore = false;

        const fetchAds = async () => {
            try {
                const token = localStorage.getItem('token');
                const res = await fetch(`${API_URL}/api/my-cars`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                const data = await res.json();

                if (!res.ok) {
                    console.error('Не удалось загрузить объявления:', data.error);
                    if (!ignore) setCarAds([]);
                    return;
                }

                if (!ignore) {
                    setCarAds(data);
                }
            } catch (e) {
                console.log(e);
            }
        };

        if (viewMode === 'list') {
            fetchAds();
        }

        return () => {
            ignore = true;
        };
    }, [viewMode]);

    const handleAddClick = () => {
        setViewMode('add');
    };

    const handleCancel = () => {
        setViewMode('list');
    };

    const deleteAd = async (id) => {
        if (!window.confirm('Точно удалить это объявление?')) return;

        const token = localStorage.getItem('token');

        try {
            const res = await fetch(`${API_URL}/api/car/${id}`, {
                method: 'DELETE',
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            if (res.ok) {
                setCarAds((prev) => prev.filter((car) => car.id !== id));
                alert('Удалено');
            } else {
                const data = await res.json().catch(() => ({}));
                alert(`Ошибка удаления (${res.status}): ${data.error || 'неизвестная ошибка'}`);
            }
        } catch (error) {
            console.log(error);
            alert('Не удалось связаться с сервером. Запущен ли backend на порту 3000?');
        }
    };

    return (
        <section className={styles.carSection}>
            <div className={styles.mainBlock}>
                <h2>
                    Использовано объявлений: <span>{carAds.length}/10</span>
                </h2>

                {viewMode === 'list' && (
                    <div className={styles.searchContainer}>
                        <img src={Photos.search} alt="" className={styles.searchIcon} />
                        <input type="text" placeholder="Поиск" className={styles.searchInput} />
                        <button className={styles.addButton} onClick={handleAddClick}>
                            <p>+ ДОБАВИТЬ</p>
                        </button>
                    </div>
                )}

                {viewMode === 'list' ? (
                    <div className={styles.carBlock}>
                        {carAds.length === 0 && <p>Нет объявлений</p>}

                        {carAds.map((item) => {
                            let images = [];
                            try {
                                const parsed = JSON.parse(item.img_car || '[]');
                                images = Array.isArray(parsed) ? parsed : [parsed];
                            } catch {
                                images = item.img_car ? [item.img_car] : [];
                            }

                            // ЛЕГКАЯ ПРОВЕРКА:
                            // Если начинается на http — это наш uploads
                            // Если нет (например, "car01.png") — это public
                            let imageSrc = null;
                            if (images.length > 0) {
                                imageSrc = images[0].startsWith('http')
                                    ? images[0]
                                    : `/${images[0]}`;
                            }

                            return (
                                <div className={styles.card} key={item.id}>
                                    <div className={styles.cardInner}>
                                        <div className={styles.imageWrapper}>
                                            {imageSrc ? (
                                                <img
                                                    src={imageSrc}
                                                    alt=""
                                                    className={styles.carImage}
                                                />
                                            ) : (
                                                <div className={styles.noImage}>Нет фото</div>
                                            )}
                                        </div>

                                        <div className={styles.titleBlock}>
                                            <p className={styles.bodyType}>
                                                {item.category || 'Без категории'}
                                            </p>
                                            <p className={styles.carName}>
                                                {item.name_car || `${item.brand} ${item.model}`}
                                            </p>
                                        </div>

                                        <ul className={styles.specsList}>
                                            <li>{item.years_car ? `${item.years_car} г.` : '—'}</li>
                                            <li>{item.weight ? `${item.weight} кг` : '—'}</li>
                                            <li>{item.mileage ? `${item.mileage} км` : '—'}</li>
                                        </ul>

                                        <div className={styles.footer}>
                                            <div className={styles.sellerInfo}>
                                                <div className={styles.locationIcon}>
                                                    <img src={Photos.location} alt="" />
                                                    <div className={styles.sellerDetails}>
                                                        <p>{item.seller_name || 'Продавец'}</p>
                                                        <p>
                                                            {item.seller_country ||
                                                                item.country ||
                                                                '—'}
                                                        </p>
                                                    </div>
                                                </div>

                                                <div className={styles.priceBlock}>
                                                    <p>
                                                        {item.price}
                                                        <span> €</span>
                                                    </p>
                                                </div>
                                            </div>

                                            <div className={styles.actionsBtn}>
                                                <Link
                                                    to={`/redact/${item.id}`}
                                                    style={{ width: '50%' }}>
                                                    <button className={styles.editBtn}>
                                                        Редактировать
                                                    </button>
                                                </Link>

                                                <button
                                                    className={styles.deleteBtn}
                                                    onClick={() => deleteAd(item.id)}>
                                                    <img src={Photos.deleteI} alt="" /> Удалить
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <AddCarForm onCancel={handleCancel} onSuccess={handleCancel} />
                )}

                {viewMode === 'list' && <button className={styles.addAds}>Загрузить ещё</button>}
            </div>
        </section>
    );
}

export default MyAds;
