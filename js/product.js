const wrap = document.querySelector('.product__wrap');
const breadcrumbs = document.querySelector('.product__breadcrumbs');
const tabs = document.querySelector('.tabs');
const tabsContent = document.querySelector('.tabs__content');

const productId = new URLSearchParams(location.search).get('id') || 4;

let product = null;
let count = 1;

getProducts()
    .then(() => {
        product = findProduct(productId);

        if (!product) {
            wrap.innerHTML = '<p class="product__message">Товар не знайдено. <a href="catalog.html">Перейти до каталогу</a></p>';
            document.querySelectorAll('.products').forEach((section) => section.remove());
            return;
        }

        document.title = product.name + ' — ZLATMAX';
        showProduct();
        showTab('description');
        tabs.classList.remove('tabs--hidden');
        showSimilar();
    })
    .catch((error) => {
        wrap.innerHTML = `<p class="product__message">Не вдалося завантажити товар: ${error.message}</p>`;
    });

function getKit(item) {
    return item['комплект'] || item.complect || '—';
}

function showProduct() {
    breadcrumbs.innerHTML = `
        <li class="breadcrumbs__item"><a href="index.html">Головна</a></li>
        <li class="breadcrumbs__item"><a href="catalog.html">Каталог товарів</a></li>
        <li class="breadcrumbs__item breadcrumbs__item--active">${product.name}</li>`;

    wrap.innerHTML = `
        <div class="product__thumb">
            <img src="${product.image}" alt="${product.name}" class="product__img" width="725" height="645">
        </div>
        <div class="product__info">
            <div class="product__top">
                <h1 class="product__title">${product.name}</h1>
                ${starsTemplate()}
                <div class="card__actions product__actions">${actionsTemplate(product.id)}</div>
            </div>
            <p class="product__available">Наявність: демо</p>
            <ul class="product__list">
                ${rowTemplate('Артикул:', product.article)}
                ${rowTemplate('Бренд:', product.brand)}
                ${rowTemplate('Серія:', product.series)}
                ${rowTemplate('Бонусні бали:', product.bonusPoints)}
            </ul>
            <ul class="product__list product__list--boxes">
                ${rowTemplate('Тип', product.type)}
                ${rowTemplate('Руків’я', product.handle)}
                ${rowTemplate('Клинок', product.blade)}
                ${rowTemplate('Комплект', getKit(product))}
            </ul>
            <div class="product__buy">
                <p class="product__price">${formatPrice(product.price)}</p>
                <p class="product__bonus">+ ${product.bonusPoints} балів за покупку</p>
            </div>
            <div class="product__buttons">
                <div class="counter">
                    <button type="button" class="counter__button product__minus" aria-label="Менше">-</button>
                    <span class="counter__value product__count">1</span>
                    <button type="button" class="counter__button product__plus" aria-label="Більше">+</button>
                </div>
                <button type="button" class="product__button product__cart">До кошика ${icon('cart', 22, 22)}</button>
                <button type="button" class="product__button product__button--black product__click">Купити в 1 клік</button>
            </div>
        </div>`;
}

function rowTemplate(name, value) {
    return `
        <li class="product__item">
            <span class="product__name">${name}</span>
            <span class="product__value">${value}</span>
        </li>`;
}

wrap.addEventListener('click', (event) => {
    if (event.target.closest('.product__plus')) {
        count += 1;
    } else if (event.target.closest('.product__minus')) {
        count = Math.max(1, count - 1);
    } else if (event.target.closest('.product__cart')) {
        addToCart(product.id, count);
        showCart();
    } else if (event.target.closest('.product__click')) {
        openModal(`
            <h2 class="modal__title">Купити в 1 клік</h2>
            <p class="modal__text">${product.name} × ${count} — ${formatPrice(product.price * count)}</p>
            ${phoneFormTemplate('Купити', 'click')}`);
    } else {
        return;
    }

    wrap.querySelector('.product__count').textContent = count;
});

function showTab(name) {
    const content = {
        description: `
            <p>${product.description}</p>
            <p>Ціна ${formatPrice(product.price)} і наявність у макеті є демонстраційними, не ринковими даними.</p>`,
        features: `
            <ul class="product__list tabs__features">
                ${rowTemplate('Бренд:', product.brand)}
                ${rowTemplate('Серія:', product.series)}
                ${rowTemplate('Тип:', product.type)}
                ${rowTemplate('Клинок:', product.blade)}
                ${rowTemplate('Руків’я:', product.handle)}
                ${rowTemplate('Комплект:', getKit(product))}
            </ul>`,
        reviews: `<p>${reviewsText(product.reviewsCount)}. Тексти відгуків у демоверсії недоступні.</p>`,
        delivery: '<p>Доставка Україною зручним способом. Гарантію, умови повернення, оплати й доставки уточнюйте у продавця перед купівлею.</p>',
    };

    tabsContent.innerHTML = content[name];

    document.querySelectorAll('.tabs__button').forEach((button) => {
        button.classList.toggle('tabs__button--active', button.dataset.tab === name);
    });
}

document.querySelector('.tabs__list').addEventListener('click', (event) => {
    const button = event.target.closest('.tabs__button');
    if (button) {
        showTab(button.dataset.tab);
    }
});

function showSimilar() {
    const others = allProducts.filter(
        (item, index) =>
            item.name !== product.name && allProducts.findIndex((other) => other.name === item.name) === index,
    );
    const words = product.type.toLowerCase().split(' ');
    const points = (item) => words.filter((word) => word.length > 3 && item.type.toLowerCase().includes(word)).length;

    const sorted = [...others].sort((a, b) => points(b) - points(a));
    const similar = sorted.slice(0, 8);
    const recommended = sorted.slice(8, 16);

    createSlider(document.querySelector('#similar'), similar.map((item) => item.id), 4, false);
    createSlider(document.querySelector('#recommended'), recommended.map((item) => item.id), 4, false);
}
