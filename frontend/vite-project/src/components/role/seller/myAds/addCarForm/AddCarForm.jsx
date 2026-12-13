import { useRef, useState } from 'react';
import styles from './AddCarForm.module.scss';

function AddCarForm({ onCancel, onSuccess }) {
    const [formData, setFormData] = useState({
        category: '',
        brand: '',
        model: '',
        price: '',
        year_from: '',
        mileage: '',
        country: '',
        weight: '',
        description: '',
        photos: [],
    });

    const [loading, setLoading] = useState(false);
    const [photoPreviews, setPhotoPreviews] = useState([]);
    const fileInputRef = useRef(null);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleUpload = (e) => {
        const files = Array.from(e.target.files || []);

        if (files.length === 0) return;

        setFormData((prev) => ({
            ...prev,
            photos: [...prev.photos, ...files],
        }));

        setPhotoPreviews((prev) => [
            ...prev,
            ...files.map((file) => ({
                name: file.name,
                url: URL.createObjectURL(file),
            })),
        ]);

        // Позволяет повторно выбрать тот же файл.
        e.target.value = '';
    };

    const openFilePicker = () => {
        fileInputRef.current?.click();
    };

    const removePhoto = (index) => {
        setPhotoPreviews((prev) => {
            URL.revokeObjectURL(prev[index].url);
            return prev.filter((_, i) => i !== index);
        });

        setFormData((prev) => ({
            ...prev,
            photos: prev.photos.filter((_, i) => i !== index),
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        const token = localStorage.getItem('token');
        const data = new FormData();

        Object.entries(formData).forEach(([key, value]) => {
            if (key === 'photos') {
                value.forEach((file) => data.append('photos', file));
            } else if (value !== '') {
                data.append(key, value);
            }
        });

        try {
            const res = await fetch('http://localhost:3000/api/car', {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${token}`,
                },
                body: data,
            });

            const result = await res.json();

            if (res.ok) {
                alert('Объявление успешно создано!');
                onSuccess?.(result);
            } else {
                alert('Ошибка: ' + (result.error || 'Неизвестная ошибка'));
            }
        } catch (err) {
            console.error(err);
            alert('Ошибка при создании объявления');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={styles.wrapper}>
            <div className={styles.topBar}>
                <button type="button" className={styles.back} onClick={onCancel}>
                    ‹ Назад
                </button>
                <span className={styles.pageTitle}>Создание нового объявления</span>
            </div>

            <form id="create-car-form" onSubmit={handleSubmit} className={styles.form}>
                <h2>Обзор транспортного средства</h2>

                <div className={styles.fieldsGrid}>
                    <div className={styles.field}>
                        <label htmlFor="category">Категория</label>
                        <input
                            id="category"
                            name="category"
                            value={formData.category}
                            onChange={handleChange}
                        />
                    </div>

                    <div className={styles.field}>
                        <label htmlFor="year_from">Год (начиная с)</label>
                        <input
                            id="year_from"
                            type="number"
                            name="year_from"
                            value={formData.year_from}
                            onChange={handleChange}
                        />
                    </div>

                    <div className={styles.field}>
                        <label htmlFor="brand">Марка</label>
                        <input
                            id="brand"
                            name="brand"
                            value={formData.brand}
                            onChange={handleChange}
                        />
                    </div>

                    <div className={styles.field}>
                        <label htmlFor="mileage">Пробег</label>
                        <input
                            id="mileage"
                            type="number"
                            name="mileage"
                            value={formData.mileage}
                            onChange={handleChange}
                        />
                    </div>

                    <div className={styles.field}>
                        <label htmlFor="model">Модель</label>
                        <input
                            id="model"
                            name="model"
                            value={formData.model}
                            onChange={handleChange}
                        />
                    </div>

                    <div className={styles.field}>
                        <label htmlFor="country">Страна</label>
                        <input
                            id="country"
                            name="country"
                            value={formData.country}
                            onChange={handleChange}
                        />
                    </div>

                    <div className={styles.field}>
                        <label htmlFor="price">Цена</label>
                        <input
                            id="price"
                            type="number"
                            name="price"
                            min="0"
                            value={formData.price}
                            onChange={handleChange}
                        />
                    </div>

                    <div className={styles.field}>
                        <label htmlFor="weight">Вес</label>
                        <input
                            id="weight"
                            type="number"
                            name="weight"
                            min="0"
                            value={formData.weight}
                            onChange={handleChange}
                        />
                    </div>
                </div>

                <section className={styles.media}>
                    <h3>Медиа файлы</h3>

                    <input
                        ref={fileInputRef}
                        className={styles.fileInput}
                        type="file"
                        multiple
                        accept="image/*"
                        onChange={handleUpload}
                    />

                    <div className={styles.mediaGrid}>
                        {Array.from({ length: Math.max(6, photoPreviews.length + 1) }).map((_, index) => {
                            const photo = photoPreviews[index];

                            return (
                                <div className={styles.photoSlot} key={photo?.url || `empty-${index}`}>
                                    {photo ? (
                                        <>
                                            <img src={photo.url} alt={photo.name} />
                                            <button
                                                type="button"
                                                className={styles.removePhoto}
                                                onClick={() => removePhoto(index)}
                                                aria-label={`Удалить ${photo.name}`}
                                            >
                                                ×
                                            </button>
                                            {index === 0 && (
                                                <span className={styles.mainPhotoLabel}>Главное фото</span>
                                            )}
                                        </>
                                    ) : (
                                        <button
                                            type="button"
                                            className={index === 0 ? styles.mainPhoto : styles.photoBox}
                                            onClick={openFilePicker}
                                        >
                                            {index === 0 ? (
                                                'Нажмите, чтобы добавить главное фото'
                                            ) : (
                                                <span>+</span>
                                            )}
                                        </button>
                                    )}
                                </div>
                            );
                        })}
                    </div>

                    <button type="button" className={styles.addMore} onClick={openFilePicker}>
                        + Добавить еще фото
                    </button>
                </section>

                <section className={styles.description}>
                    <h3>Описание</h3>
                    <div className={styles.editor}>
                        <div className={styles.editorToolbar} aria-hidden="true">
                            <span><strong>B</strong></span>
                            <span><em>I</em></span>
                            <span><u>U</u></span>
                            <span>A</span>
                            <span>H1</span>
                            <span>☷</span>
                        </div>
                        <textarea
                            name="description"
                            className={styles.editorTextarea}
                            placeholder="Описание..."
                            value={formData.description}
                            onChange={handleChange}
                        />
                    </div>
                </section>
            </form>

            <div className={styles.actions}>
                <button type="button" className={styles.preview} disabled>
                    Предпросмотр
                </button>
                <button
                    type="submit"
                    form="create-car-form"
                    className={styles.submit}
                    disabled={loading}
                >
                    {loading ? 'Создание...' : 'Создать объявление'}
                </button>
            </div>
        </div>
    );
}

export default AddCarForm;
