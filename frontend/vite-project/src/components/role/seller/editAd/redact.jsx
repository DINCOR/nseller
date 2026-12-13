import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import styles from './redact.module.scss';

function Redact() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [car, setCar] = useState(null);
    const [images, setImages] = useState([]);
    const [activeImage, setActiveImage] = useState(0);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchCar = async () => {
            try {
                const res = await fetch(`http://localhost:3000/api/car/${id}`);
                if (!res.ok) throw new Error('Ошибка загрузки');
                const data = await res.json();
                setCar(data);

                try {
                    const parsedImages = JSON.parse(data.img_car || '[]');
                    setImages(parsedImages);
                } catch {
                    setImages([]);
                }
            } catch (error) {
                console.error(error);
                alert('Объявление не найдено');
                navigate('/my-ads');
            } finally {
                setIsLoading(false);
            }
        };
        fetchCar();
    }, [id, navigate]);

    const handleDelete = async () => {
        if (!window.confirm('Точно удалить это объявление?')) return;
        const token = localStorage.getItem('token');

        try {
            const res = await fetch(`http://localhost:3000/api/car/${id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` },
            });
            if (res.ok) {
                alert('Удалено');
                navigate('/myads');
            } else {
                alert('Ошибка удаления');
            }
        } catch (error) {
            console.log(error);
        }
    };

    if (isLoading) return <div>Загрузка...</div>;
    if (!car) return <div>Объявление не найдено</div>;

    return (
        <section className={styles.redactMain}>
            <div className={styles.redactBlock}>
                <div className={styles.topNav}>
                    <Link to="/my-ads" className={styles.backBtn}>
                        Назад
                    </Link>
                    <div className={styles.actionBtns}>
                        <a href="" className={styles.editBtn}>
                            Редактировать объявление
                        </a>
                        <button className={styles.deleteBtn} onClick={handleDelete}>
                            Удалить
                        </button>
                    </div>
                </div>

                <div className={styles.mainContent}>
                    <div className={styles.leftPanel}>
                        <div className={styles.mainImageWrapper}>
                            {images.length > 0 ? (
                                <img
                                    src={`http://localhost:3000/uploads/${images[activeImage]}`}
                                    alt={car.name_car}
                                    className={styles.mainImage}
                                />
                            ) : (
                                <div className={styles.noImage}>Нет фото</div>
                            )}
                        </div>

                        {images.length > 0 && (
                            <div className={styles.thumbnails}>
                                {images.slice(0, 4).map((img, index) => (
                                    <div
                                        key={index}
                                        className={`${styles.thumbWrapper} ${activeImage === index ? styles.activeThumb : ''}`}
                                        onClick={() => setActiveImage(index)}>
                                        <img src={`http://localhost:3000/uploads/${img}`} alt="" />
                                        {index === 3 && images.length > 4 && (
                                            <div className={styles.morePhotos}>Больше фото</div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}

                        <div className={styles.reviewBlock}>
                            <h2>Обзор транспортного средства</h2>
                            <div className={styles.categoryGrid}>
                                <div className={styles.gridRow}>
                                    <span className={styles.label}>Категория</span>
                                    <span className={styles.value}>{car.category || '—'}</span>
                                </div>
                                <div className={styles.gridRow}>
                                    <span className={styles.label}>Марка</span>
                                    <span className={styles.value}>{car.brand || '—'}</span>
                                </div>
                                <div className={styles.gridRow}>
                                    <span className={styles.label}>Модель</span>
                                    <span className={styles.value}>{car.model || '—'}</span>
                                </div>
                                <div className={styles.gridRow}>
                                    <span className={styles.label}>Год (начиная с)</span>
                                    <span className={styles.value}>{car.years_car || '—'}</span>
                                </div>
                                <div className={styles.gridRow}>
                                    <span className={styles.label}>Пробег</span>
                                    <span className={styles.value}>
                                        {car.mileage ? `${car.mileage} км` : '—'}
                                    </span>
                                </div>
                                <div className={styles.gridRow}>
                                    <span className={styles.label}>Страна</span>
                                    <span className={styles.value}>{car.country || '—'}</span>
                                </div>
                                <div className={styles.gridRow}>
                                    <span className={styles.label}>Вес</span>
                                    <span className={styles.value}>
                                        {car.weight ? `${car.weight} кг` : '—'}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className={styles.rightPanel}>
                        <h1 className={styles.carTitle}>{car.name_car}</h1>
                        <p className={styles.carCategory}>{car.category}</p>

                        <div className={styles.specsRow}>
                            <div className={styles.specItem}>
                                <span>Год выпуска</span>
                                <strong>{car.years_car || '—'}</strong>
                            </div>
                            <div className={styles.specItem}>
                                <span>Пробег</span>
                                <strong>{car.mileage ? `${car.mileage} км` : '—'}</strong>
                            </div>
                            <div className={styles.specItem}>
                                <span>Цена</span>
                                <strong>{car.price} €</strong>
                            </div>
                        </div>

                        <div className={styles.descriptionBlock}>
                            <h2>Описание</h2>
                            <p>{car.description || 'Описание отсутствует'}</p>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

export default Redact;
