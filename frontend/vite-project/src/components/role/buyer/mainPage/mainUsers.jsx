import { useState, useEffect } from 'react';
import styles from './mainUsers.module.scss';
import { Link } from 'react-router-dom';

function MainUsers() {
    const [topAds, setTopAds] = useState([]);
    const [recentlyViewed, setRecentlyViewed] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetch('http://localhost:3000/api/car')
            .then((res) => res.json())
            .then((data) => {
                setTopAds(data.slice(0, 3));
                setRecentlyViewed(data.slice(3, 6));
            })
            .catch((err) => console.error('Ошибка загрузки машин:', err))
            .finally(() => setIsLoading(false));
    }, []);

    const getImageUrl = (imgStr) => {
        try {
            const parsed = JSON.parse(imgStr || '[]');
            if (parsed.length > 0) {
                // Если картинка лежит в public, просто ставим слэш
                return `/${parsed[0]}`;
            }
        } catch (e) {
            console.error('Ошибка парсинга картинки:', e);
        }
        return 'https://via.placeholder.com/300x200?text=Нет+фото';
    };

    const CarCard = ({ car }) => (
        <div className={styles.gridCarBlock}>
            <img src={getImageUrl(car.img_car)} alt={car.name_car} />
            <h4>{car.name_car}</h4>
            {car.model && <p className={styles.subtitle}>{car.model}</p>}
            <div className={styles.bottomInfo}>
                <div className={styles.location}>📍 {car.seller_country || car.country}</div>
                <div className={styles.price}>{car.price}€</div>
            </div>
        </div>
    );

    const featuredCar = topAds.length > 0 ? topAds[0] : null;

    return (
        <>
            <section className={styles.mainUsers}>
                <div className={styles.blockHome}>
                    <div className={styles.searchCar}>
                        <div className={styles.leftBlock}>
                            <div className={styles.tabs}>
                                <button className={styles.active}>Транспорт</button>
                                <button>Сельское хозяйство</button>
                                <button>Строительство</button>
                                <button>Погрузочное</button>
                            </div>

                            <div className={styles.inputSearch}>
                                <div className={styles.inputCar}>
                                    <label>Категория</label>
                                    <input list="category-options" placeholder="Грузовики" />
                                </div>
                                <div className={styles.inputCar}>
                                    <label>Страна</label>
                                    <input list="country-options" placeholder="Любая" />
                                </div>
                                <div className={styles.inputCar}>
                                    <label>Марка</label>
                                    <input list="mark-options" placeholder="Renault" />
                                </div>
                                <div className={styles.inputCar}>
                                    <label>Модель</label>
                                    <input list="model-options" placeholder="Premium 420HP" />
                                </div>
                                <div className={styles.inputCar}>
                                    <label>Год (начиная с)</label>
                                    <input list="years-options" placeholder="2011" />
                                </div>
                                <div className={styles.inputCar}>
                                    <label>Пробег до (km)</label>
                                    <input list="mileage-options" placeholder="210000" />
                                </div>
                            </div>

                            <div className={styles.btnSearch}>
                                <Link to="/vehicles">
                                    <button>Поиск (3451 результатов)</button>
                                </Link>
                            </div>
                        </div>

                        <div className={styles.rightBlock}>
                            {featuredCar && (
                                <div className={styles.featuredAd}>
                                    <img
                                        src={getImageUrl(featuredCar.img_car)}
                                        alt={featuredCar.name_car}
                                    />
                                    <div className={styles.adInfo}>
                                        <h3>{featuredCar.name_car}</h3>
                                        <p className={styles.subtitle}>{featuredCar.category}</p>
                                        <div className={styles.priceBlock}>
                                            <div>
                                                📍 {featuredCar.seller_name},{' '}
                                                {featuredCar.seller_country}
                                            </div>
                                            <p className={styles.price}>{featuredCar.price}€</p>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className={styles.topAds}>
                        <h2>Топ объявления</h2>
                        {isLoading ? (
                            <p>Загрузка...</p>
                        ) : topAds.length > 0 ? (
                            <div className={styles.gridCar}>
                                {topAds.map((car) => (
                                    <CarCard key={car.id} car={car} />
                                ))}
                            </div>
                        ) : (
                            <p>Объявлений пока нет</p>
                        )}
                        <button className={styles.moreBtn}>БОЛЬШЕ ОБЪЯВЛЕНИЙ</button>
                    </div>

                    <div className={styles.ourSellers}>
                        <div className={styles.sellers}>
                            <div className={styles.leftText}>
                                <div className={styles.textMain}>
                                    <h2>Наши продавцы</h2>
                                    <p>
                                        Мы работаем только с лучшими игроками на рынке.
                                        <br />
                                        Безопасность сделки обеспечена
                                    </p>
                                </div>
                                <button className={styles.showAllBtn}>ПОКАЗАТЬ ВСЕХ</button>
                            </div>

                            <div className={styles.rightPhoto}>
                                <img
                                    src="https://via.placeholder.com/680x240/eeeeee/333333?text=Наши+партнёры"
                                    alt="Наши продавцы"
                                />
                            </div>
                        </div>
                    </div>

                    <div className={styles.recentlyViewed}>
                        <h2>Недавно просмотренные</h2>
                        {isLoading ? (
                            <p>Загрузка...</p>
                        ) : recentlyViewed.length > 0 ? (
                            <div className={styles.gridCar}>
                                {recentlyViewed.map((car) => (
                                    <CarCard key={car.id} car={car} />
                                ))}
                            </div>
                        ) : (
                            <p>Вы пока не просматривали объявления</p>
                        )}
                    </div>
                </div>
            </section>
        </>
    );
}

export default MainUsers;
