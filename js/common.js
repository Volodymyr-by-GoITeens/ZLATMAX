const backdrop = document.querySelector('.backdrop');
const modalContent = document.querySelector('.modal__content');
const modalClose = document.querySelector('.modal__close');

const SALE_IDS = [1, 2, 8];

let allProducts = [];

async function getProducts() {
    const response = await fetch('./knife-products.json');

    if (!response.ok) {
        throw new Error('Помилка ' + response.status);
    }

    allProducts = await response.json();
    updateHeader();
    return allProducts;
}

function findProduct(id) {
    return allProducts.find((item) => item.id === Number(id));
}

function load(key) {
    try {
        return JSON.parse(localStorage.getItem(key)) || [];
    } catch (error) {
        return [];
    }
}

function save(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

let cart = load('zlatmax-cart');
let favorites = load('zlatmax-favorites');
let compare = load('zlatmax-compare');

function formatPrice(price) {
    return String(price).replace(/\B(?=(\d{3})+$)/g, ' ') + ' ₴';
}

function icon(name, width, height) {
    return `<svg width="${width}" height="${height}"><use href="./images/icons.svg#${name}"></use></svg>`;
}

function starsTemplate() {
    return `<span class="stars" aria-label="5 з 5">${icon('star', 20, 20).repeat(5)}</span>`;
}

function reviewsText(count) {
    const last = count % 10;
    const lastTwo = count % 100;
    let word = 'відгуків';

    if (last === 1 && lastTwo !== 11) {
        word = 'відгук';
    } else if (last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14)) {
        word = 'відгуки';
    }

    return `${count} ${word} (демо)`;
}

function actionsTemplate(id) {
    const compareClass = compare.includes(id) ? ' card__icon--active' : '';
    const favoriteClass = favorites.includes(id) ? ' card__icon--active' : '';

    return `
        <button type="button" class="card__icon card__icon--compare${compareClass}" data-id="${id}" aria-label="Порівняти">${icon('scales', 28, 28)}</button>
        <button type="button" class="card__icon card__icon--favorite${favoriteClass}" data-id="${id}" aria-label="В обране">${icon('heart', 29, 29)}</button>`;
}

function cardTemplate(item, withButton = true) {
    const link = `product.html?id=${item.id}`;
    const sale = SALE_IDS.includes(item.id) && !withButton ? '<span class="card__sale">-50%</span>' : '';
    const button = withButton
        ? `<button type="button" class="card__button" data-id="${item.id}">До кошика ${icon('cart', 22, 22)}</button>`
        : '';

    return `
        <li class="card">
            ${sale}
            <a href="${link}" class="card__thumb">
                <img src="${item.image}" alt="${item.name}" class="card__img" width="270" height="240" loading="lazy">
            </a>
            <h3 class="card__title"><a href="${link}">${item.name}</a></h3>
            <div class="card__row card__row--info">
                <p class="card__brand">${item.brand}</p>
                <p class="card__description">${item.descriptionShort}</p>
            </div>
            <div class="card__row">
                ${starsTemplate()}
                <p class="card__reviews">${reviewsText(item.reviewsCount)}</p>
            </div>
            <div class="card__row card__row--price">
                <p class="card__price">${formatPrice(item.price)}</p>
                <div class="card__actions">${actionsTemplate(item.id)}</div>
            </div>
            ${button}
        </li>`;
}

function createSlider(section, ids, perPage, withButton = true) {
    const list = section.querySelector('.products__list');
    const dots = section.querySelector('.dots');
    const pages = Math.ceil(ids.length / perPage);

    function showSlide(page) {
        const start = page * perPage;
        list.innerHTML = ids
            .slice(start, start + perPage)
            .map((id) => cardTemplate(findProduct(id), withButton))
            .join('');
        dots.innerHTML = dotsTemplate(pages, page);
    }

    dots.addEventListener('click', (event) => {
        const button = event.target.closest('.dots__button');
        if (button) {
            showSlide(Number(button.dataset.page));
        }
    });

    showSlide(0);
}

function dotsTemplate(pages, active) {
    if (pages < 2) {
        return '';
    }

    let html = '';
    for (let i = 0; i < pages; i++) {
        const activeClass = i === active ? ' dots__button--active' : '';
        html += `<li><button type="button" class="dots__button${activeClass}" data-page="${i}" aria-label="Слайд ${i + 1}"></button></li>`;
    }
    return html;
}

function addToCart(id, count = 1) {
    const inCart = cart.find((item) => item.id === id);

    if (inCart) {
        inCart.count += count;
    } else {
        cart.push({ id, count });
    }

    saveCart();
}

function saveCart() {
    save('zlatmax-cart', cart);
    updateHeader();
}

function cartSum() {
    return cart.reduce((sum, item) => sum + findProduct(item.id).price * item.count, 0);
}

function updateHeader() {
    cart = cart.filter((item) => findProduct(item.id));

    const count = cart.reduce((sum, item) => sum + item.count, 0);
    document.querySelector('.header__count--cart').textContent = count;
    document.querySelector('.header__sum').textContent = formatPrice(cartSum());

    const favoritesCount = document.querySelector('.header__count--favorites');
    favoritesCount.textContent = favorites.length;
    favoritesCount.classList.toggle('header__count--hidden', favorites.length === 0);
}

function showCart() {
    if (cart.length === 0) {
        openModal(`
            <h2 class="modal__title">Кошик</h2>
            <p class="modal__text">У кошику поки немає товарів.</p>
            <a href="catalog.html" class="modal__button">Перейти до каталогу</a>`);
        return;
    }

    const items = cart
        .map((cartItem) => {
            const item = findProduct(cartItem.id);
            return `
                <li class="cart__item">
                    <img src="${item.image}" alt="" width="90" height="80">
                    <a href="product.html?id=${item.id}" class="cart__name">${item.name}</a>
                    <div class="counter">
                        <button type="button" class="counter__button cart__minus" data-id="${item.id}" aria-label="Менше">-</button>
                        <span class="counter__value">${cartItem.count}</span>
                        <button type="button" class="counter__button cart__plus" data-id="${item.id}" aria-label="Більше">+</button>
                    </div>
                    <p class="cart__price">${formatPrice(item.price * cartItem.count)}</p>
                    <button type="button" class="cart__remove" data-id="${item.id}" aria-label="Видалити">${icon('close', 16, 16)}</button>
                </li>`;
        })
        .join('');

    openModal(`
        <h2 class="modal__title">Кошик</h2>
        <ul class="cart">${items}</ul>
        <p class="cart__total">Разом: <b>${formatPrice(cartSum())}</b></p>
        ${phoneFormTemplate('Оформити замовлення', 'order')}`);
}

function openModal(html) {
    modalContent.innerHTML = html;
    backdrop.classList.remove('backdrop--hidden');
    document.body.classList.add('no-scroll');
}

function closeModal() {
    backdrop.classList.add('backdrop--hidden');
    document.body.classList.remove('no-scroll');
}

modalClose.addEventListener('click', closeModal);

backdrop.addEventListener('click', (event) => {
    if (event.target === backdrop) {
        closeModal();
    }
});

document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
        closeModal();
    }
});

function phoneFormTemplate(buttonText, action) {
    return `
        <form action="" class="phone-form" data-action="${action}" novalidate>
            <input type="text" name="name" placeholder="Ваше ім’я" class="phone-form__input" aria-label="Ваше ім’я">
            <input type="tel" name="phone" placeholder="+380" class="phone-form__input" aria-label="Телефон">
            <button type="submit" class="modal__button">${buttonText}</button>
            <p class="phone-form__message"></p>
        </form>`;
}

modalContent.addEventListener('submit', (event) => {
    event.preventDefault();
    const form = event.target;
    const phone = form.elements.phone.value.replace(/\D/g, '');
    const message = form.querySelector('.phone-form__message');

    if (form.elements.name.value.trim() === '') {
        message.textContent = 'Введіть ім’я';
        return;
    }

    if (phone.length !== 10 && phone.length !== 12) {
        message.textContent = 'Введіть номер у форматі +380 XX XXX XX XX';
        return;
    }

    if (form.dataset.action === 'order') {
        cart = [];
        saveCart();
    }

    openModal(`
        <h2 class="modal__title">Дякуємо!</h2>
        <p class="modal__text">Це демонстраційний магазин, тому заявку нікуди не надіслано.</p>`);
});

modalContent.addEventListener('click', (event) => {
    const button = event.target.closest('.cart__minus, .cart__plus, .cart__remove');
    if (!button) {
        return;
    }

    const item = cart.find((cartItem) => cartItem.id === Number(button.dataset.id));

    if (button.classList.contains('cart__plus')) {
        item.count += 1;
    } else if (button.classList.contains('cart__minus')) {
        item.count -= 1;
    } else {
        item.count = 0;
    }

    cart = cart.filter((cartItem) => cartItem.count > 0);
    saveCart();
    showCart();
});

document.querySelector('.header__cart').addEventListener('click', showCart);

document.querySelector('.header__callback').addEventListener('click', () => {
    openModal(`
        <h2 class="modal__title">Замовити дзвінок</h2>
        <p class="modal__text">Залиште номер, і ми передзвонимо вам.</p>
        ${phoneFormTemplate('Замовити дзвінок', 'callback')}`);
});

function toggleId(list, id) {
    return list.includes(id) ? list.filter((item) => item !== id) : [...list, id];
}

document.addEventListener('click', (event) => {
    const button = event.target.closest('.card__button, .card__icon');
    if (!button) {
        return;
    }

    const id = Number(button.dataset.id);

    if (button.classList.contains('card__button')) {
        addToCart(id);
        button.textContent = 'Додано';
        setTimeout(() => {
            button.innerHTML = `До кошика ${icon('cart', 22, 22)}`;
        }, 1200);
        return;
    }

    let type = 'compare';

    if (button.classList.contains('card__icon--favorite')) {
        type = 'favorite';
        favorites = toggleId(favorites, id);
        save('zlatmax-favorites', favorites);
        updateHeader();
    } else {
        compare = toggleId(compare, id);
        save('zlatmax-compare', compare);
    }

    const list = type === 'favorite' ? favorites : compare;
    document.querySelectorAll(`.card__icon--${type}[data-id="${id}"]`).forEach((item) => {
        item.classList.toggle('card__icon--active', list.includes(id));
    });
});

const subscribeForm = document.querySelector('.subscribe');
const subscribeMessage = document.querySelector('.subscribe__message');

subscribeForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const email = subscribeForm.elements.email;

    if (email.value === '' || !email.checkValidity()) {
        subscribeMessage.textContent = 'Введіть правильну електронну пошту';
    } else if (!subscribeForm.elements.agree.checked) {
        subscribeMessage.textContent = 'Погодьтеся з умовами угоди';
    } else {
        subscribeMessage.textContent = 'Дякуємо! Це демо, тому адресу нікуди не надіслано.';
        subscribeForm.reset();
    }
});
