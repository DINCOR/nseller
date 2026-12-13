import { useState, useEffect } from 'react';
import styles from './vehiclesSt.module.scss';

function Vehicles() {
    const [cars, setCars] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    const [minPrice, setMinPrice] = useState(1200);
    const [maxPrice, setMaxPrice] = useState(152444);
    const [selectedBrands, setSelectedBrands] = useState([]);
    const [selectedGearbox, setSelectedGearbox] = useState([]);

    useEffect(() => {
        fetch('http://localhost:3000/api/car')
            .then((res) => res.json())
            .then((data) => setCars(data))
            .catch((err) => console.error(err))
            .finally(() => setIsLoading(false));
    }, []);

    const getImageUrl = (imgStr) => {
        try {
            const parsed = JSON.parse(imgStr || '[]');
            if (parsed.length > 0) return `/${parsed[0]}`;
        } catch (e) {}
        return 'https://via.placeholder.com/300x200?text=Нет+фото';
    };

    const toggleBrand = (brand) => {
        if (selectedBrands.includes(brand)) {
            setSelectedBrands(selectedBrands.filter((b) => b !== brand));
        } else {
            setSelectedBrands([...selectedBrands, brand]);
        }
    };

    const toggleGearbox = (gearbox) => {
        if (selectedGearbox.includes(gearbox)) {
            setSelectedGearbox(selectedGearbox.filter((g) => g !== gearbox));
        } else {
            setSelectedGearbox([...selectedGearbox, gearbox]);
        }
    };

    const filteredCars = cars.filter((car) => {
        const price = Number(car.price);
        if (price < minPrice || price > maxPrice) return false;

        if (selectedBrands.length > 0) {
            const carBrand = car.brand || '';
            const isMatch = selectedBrands.some((b) =>
                carBrand.toLowerCase().includes(b.toLowerCase()),
            );
            if (!isMatch) return false;
        }

        if (selectedGearbox.length > 0) {
            const carGear = car.gearbox || '';
            const isMatch = selectedGearbox.some((g) =>
                carGear.toLowerCase().includes(g.toLowerCase()),
            );
            if (!isMatch) return false;
        }

        return true;
    });

    return (
        <section className={styles.vehiclesMain}>
            <div className={styles.vehiclesBlock}>
                <div className={styles.trackBlock}>
                    <div className={styles.track}>
                        <p>Главная</p>
                        <p> &gt; </p>
                        <p>Транспортные средства</p>
                    </div>
                </div>

                <div className={styles.contentWrapper}>
                    <aside className={styles.sidebar}>
                        <div className={styles.filterGroup}>
                            <p className={styles.filterTitle}>- Цена, €</p>
                            <div className={styles.priceInputs}>
                                <div className={styles.priceBox}>
                                    <span>От</span>
                                    <input
                                        type="number"
                                        value={minPrice}
                                        onChange={(e) => setMinPrice(e.target.value)}
                                    />
                                </div>
                                <div className={styles.priceBox}>
                                    <span>До</span>
                                    <input
                                        type="number"
                                        value={maxPrice}
                                        onChange={(e) => setMaxPrice(e.target.value)}
                                    />
                                </div>
                            </div>
                            <div className={styles.rangeSlider}>
                                <div className={styles.sliderTrack}>
                                    <div className={styles.sliderFill}></div>
                                </div>
                                <div className={styles.sliderThumbs}>
                                    <div className={styles.thumb}></div>
                                    <div className={styles.thumb}></div>
                                </div>
                            </div>
                        </div>

                        <div className={styles.filterGroup}>
                            <p className={styles.filterTitle}>- Тип транспорта</p>
                            <select className={styles.filterSelect}>
                                <option>Грузовики</option>
                                <option>Легковые</option>
                            </select>
                        </div>

                        <div className={styles.filterGroup}>
                            <p className={styles.filterTitle}>- Производитель</p>

                            <label className={styles.checkboxItem}>
                                <input type="checkbox" onChange={() => toggleBrand('Opel')} />
                                <span>Opel</span>
                            </label>
                            <label className={styles.checkboxItem}>
                                <input
                                    type="checkbox"
                                    onChange={() => toggleBrand('Mercedes-Benz')}
                                />
                                <span>Mercedes-Benz</span>
                            </label>
                            <label className={styles.checkboxItem}>
                                <input type="checkbox" onChange={() => toggleBrand('Setra')} />
                                <span>Setra</span>
                            </label>
                            <label className={styles.checkboxItem}>
                                <input type="checkbox" onChange={() => toggleBrand('Nissan')} />
                                <span>Nissan</span>
                            </label>
                            <label className={styles.checkboxItem}>
                                <input type="checkbox" onChange={() => toggleBrand('Renault')} />
                                <span>Renault</span>
                            </label>
                        </div>

                        <div className={styles.filterGroup}>
                            <p className={styles.filterTitle}>- Страна</p>
                            <select className={styles.filterSelect}>
                                <option>Все страны</option>
                                <option>Netherlands</option>
                            </select>
                        </div>

                        <div className={styles.filterGroup}>
                            <p className={styles.filterTitle}>- Коробка передач</p>

                            <label className={styles.checkboxItem}>
                                <input
                                    type="checkbox"
                                    onChange={() => toggleGearbox('Automatic')}
                                />
                                <span>Автомат</span>
                            </label>
                            <label className={styles.checkboxItem}>
                                <input type="checkbox" onChange={() => toggleGearbox('Manual')} />
                                <span>Механика</span>
                            </label>
                        </div>

                        <button className={styles.applyBtn}>ПРИМЕНИТЬ</button>
                    </aside>

                    <main className={styles.mainCatalog}>
                        {isLoading ? (
                            <p>Загрузка...</p>
                        ) : (
                            <div className={styles.carsGrid}>
                                {filteredCars.length === 0 && (
                                    <p>По вашему запросу ничего не найдено.</p>
                                )}

                                {filteredCars.map((car) => (
                                    <div key={car.id} className={styles.carCard}>
                                        <div className={styles.cardImageWrapper}>
                                            <img
                                                src={getImageUrl(car.img_car)}
                                                alt={car.name_car}
                                            />
                                        </div>
                                        <div className={styles.cardContent}>
                                            <p className={styles.cardCategory}>{car.category}</p>
                                            <h3 className={styles.cardTitle}>{car.name_car}</h3>

                                            <div className={styles.cardSpecs}>
                                                <span>{car.years_car} г.</span>
                                                <span>{car.weight} кг</span>
                                                <span>{car.mileage} км</span>
                                            </div>

                                            <div className={styles.cardFooter}>
                                                <div className={styles.cardLocation}>
                                                    <p> {car.seller_name}</p>
                                                    <p className={styles.country}>
                                                        {car.seller_country}
                                                    </p>
                                                </div>
                                                <div className={styles.cardPrice}>
                                                    {car.price} €
                                                </div>
                                            </div>

                                            <div className={styles.cardActions}>
                                                <button className={styles.moreInfoBtn}>
                                                    БОЛЬШЕ ИНФОРМАЦИИ
                                                </button>
                                                <button className={styles.favBtn}>♡</button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </main>
                </div>
            </div>
        </section>
    );
}

export default Vehicles;
