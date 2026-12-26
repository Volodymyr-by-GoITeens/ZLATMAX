const list = document.querySelector('.catalog__list');
const message = document.querySelector('.catalog__message');
const pagination = document.querySelector('.pagination');
const moreButton = document.querySelector('.catalog__more');
const sortSelect = document.querySelector('.catalog__sort');
const filterForm = document.querySelector('.filter');
const minInput = document.querySelector('.price__input--min');
const maxInput = document.querySelector('.price__input--max');
const minRange = document.querySelector('.price__range--min');
const maxRange = document.querySelector('.price__range--max');
const priceLine = document.querySelector('.price__line');

const PER_PAGE = 18;

const categories = {
    kitchen: { title: 'Кухонні та обробні ножі', words: ['кухонний'] },
    tourist: { title: 'Туристичні товари', words: ['туристичний', 'польовий', 'пилка'] },
    hunting: { title: 'Мисливські ножі', words: ['мисливський'] },
    fixed: { title: 'Клинкова зброя', words: ['фіксованим', 'польовий'] },
    multitool: { title: 'Мультитули', words: ['мультитул'] },
    edc: { title: 'EDC', words: ['edc', 'мультитул'] },
    care: { title: 'Супутні товари', words: ['заточування', 'догляду'] },
    swords: { title: 'Довгоклинкова зброя', words: [] },
    souvenirs: { title: 'Сувенірні вироби', words: [] },
    flashlights: { title: 'Ліхтарі', words: [] },
};

const params = new URLSearchParams(location.search);

let baseProducts = [];
let filteredProducts = [];
let firstPage = 1;
let currentPage = 1;
let lowest = 0;
let highest = 0;

getProducts()
    .then(() => {
        baseProducts = getBaseProducts();
        fillFilters();
        fillPrice();
        filterProducts();
    })
    .catch((error) => {
        message.textContent = 'Не вдалося завантажити товари: ' + error.message;
    });

function getBaseProducts() {
    const category = categories[params.get('category')];
    const search = (params.get('search') || '').trim();
    let title = 'Усі товари';
    let products = allProducts;

    if (category) {
        title = category.title;
        products = products.filter((item) => category.words.some((word) => item.type.toLowerCase().includes(word)));
    }

    if (search) {
        const text = search.toLowerCase();
        title = 'Пошук: ' + search;
        document.querySelector('.header__input').value = search;
        products = products.filter((item) =>
            [item.name, item.brand, item.type, item.descriptionShort, item.blade, item.article]
                .join(' ')
                .toLowerCase()
                .includes(text),
        );
    }

    if (params.get('favorites')) {
        title = 'Обране';
        products = products.filter((item) => favorites.includes(item.id));
    }

    document.querySelector('.breadcrumbs__item--active').textContent = title;
    return products;
}

function fillFilters() {
    document.querySelectorAll('.filter__list').forEach((filterList) => {
        const field = filterList.dataset.field;
        const counts = {};

        baseProducts.forEach((item) => {
            counts[item[field]] = (counts[item[field]] || 0) + 1;
        });

        filterList.innerHTML = Object.keys(counts)
            .sort((a, b) => a.localeCompare(b, 'uk'))
            .map((value) => {
                const checked = field === 'brand' && params.get('brand') === value ? 'checked' : '';
                return `
                    <li>
                        <label class="filter__label">
                            <input type="checkbox" name="${field}" value="${value}" class="filter__checkbox" ${checked}>
                            ${value} <span class="filter__count">(${counts[value]})</span>
                        </label>
                    </li>`;
            })
            .join('');
    });
}

function fillPrice() {
    const prices = baseProducts.map((item) => item.price);
    lowest = prices.length ? Math.min(...prices) : 0;
    highest = prices.length ? Math.max(...prices) : 0;

    [minRange, maxRange].forEach((range) => {
        range.min = lowest;
        range.max = highest;
    });

    setPrice(lowest, highest);
}

function setPrice(min, max) {
    minInput.value = min;
    maxInput.value = max;
    minRange.value = min;
    maxRange.value = max;

    const width = highest - lowest || 1;
    priceLine.style.left = ((min - lowest) / width) * 100 + '%';
    priceLine.style.right = ((highest - max) / width) * 100 + '%';
}

minRange.addEventListener('input', () => {
    setPrice(Math.min(minRange.value, maxInput.value), Number(maxInput.value));
    filterProducts();
});

maxRange.addEventListener('input', () => {
    setPrice(Number(minInput.value), Math.max(maxRange.value, minInput.value));
    filterProducts();
});

[minInput, maxInput].forEach((input) => {
    input.addEventListener('change', () => {
        const min = Math.min(Math.max(Number(minInput.value) || lowest, lowest), highest);
        const max = Math.max(Math.min(Number(maxInput.value) || highest, highest), min);
        setPrice(min, max);
        filterProducts();
    });
});

function getChecked(field) {
    const inputs = filterForm.querySelectorAll(`input[name="${field}"]:checked`);
    return [...inputs].map((input) => input.value);
}

function filterProducts() {
    const fields = ['brand', 'type', 'blade', 'handle'];
    const checked = fields.map(getChecked);
    const min = Number(minInput.value);
    const max = Number(maxInput.value);

    filteredProducts = baseProducts.filter((item) => {
        const byFields = fields.every((field, i) => checked[i].length === 0 || checked[i].includes(item[field]));
        return byFields && item.price >= min && item.price <= max;
    });

    sortProducts();
    showPage(1);
}

function sortProducts() {
    const sorts = {
        popular: (a, b) => b.reviewsCount - a.reviewsCount,
        cheap: (a, b) => a.price - b.price,
        expensive: (a, b) => b.price - a.price,
        name: (a, b) => a.name.localeCompare(b.name),
    };
    filteredProducts.sort(sorts[sortSelect.value]);
}

filterForm.addEventListener('change', (event) => {
    if (event.target.classList.contains('filter__checkbox')) {
        filterProducts();
    }
});

filterForm.addEventListener('submit', (event) => event.preventDefault());

filterForm.addEventListener('reset', (event) => {
    event.preventDefault();
    filterForm.querySelectorAll('.filter__checkbox').forEach((input) => {
        input.checked = false;
    });
    setPrice(lowest, highest);
    filterProducts();
});

sortSelect.addEventListener('change', () => {
    sortProducts();
    showPage(1);
});

filterForm.addEventListener('click', (event) => {
    const title = event.target.closest('.filter__title');
    if (!title) {
        return;
    }

    const isHidden = title.nextElementSibling.classList.toggle('filter__body--hidden');
    title.setAttribute('aria-expanded', String(!isHidden));
});

if (window.innerWidth <= 860) {
    filterForm.querySelectorAll('.filter__title').forEach((title) => {
        title.nextElementSibling.classList.add('filter__body--hidden');
        title.setAttribute('aria-expanded', 'false');
    });
}

function showPage(page) {
    firstPage = page;
    currentPage = page;
    showProducts();
}

function showProducts() {
    const start = (firstPage - 1) * PER_PAGE;
    const pageProducts = filteredProducts.slice(start, currentPage * PER_PAGE);

    message.textContent = '';
    if (filteredProducts.length === 0) {
        message.textContent = baseProducts.length === 0 ? 'Тут поки немає товарів' : 'Нічого не знайдено, змініть фільтри';
    }

    list.innerHTML = pageProducts.map((item) => cardTemplate(item, false)).join('');
    showPagination();
}

moreButton.addEventListener('click', () => {
    currentPage += 1;
    showProducts();
});

function showPagination() {
    const pages = Math.ceil(filteredProducts.length / PER_PAGE);
    moreButton.classList.toggle('catalog__more--hidden', currentPage >= pages);
    pagination.innerHTML = '';

    if (pages < 2) {
        return;
    }

    let html = arrowTemplate('prev', currentPage - 1, currentPage === 1, 'Попередня сторінка');
    for (let i = 1; i <= pages; i++) {
        const activeClass = i === currentPage ? ' pagination__button--active' : '';
        html += `<li><button type="button" class="pagination__button${activeClass}" data-page="${i}">${i}</button></li>`;
    }
    html += arrowTemplate('next', currentPage + 1, currentPage === pages, 'Наступна сторінка');
    pagination.innerHTML = html;
}

function arrowTemplate(type, page, disabled, label) {
    return `
        <li>
            <button type="button" class="pagination__button pagination__button--${type}" data-page="${page}" aria-label="${label}" ${disabled ? 'disabled' : ''}>
                ${icon('arrow', 12, 20)}
            </button>
        </li>`;
}

pagination.addEventListener('click', (event) => {
    const button = event.target.closest('.pagination__button');
    if (!button) {
        return;
    }

    showPage(Number(button.dataset.page));
    document.querySelector('.catalog').scrollIntoView({ behavior: 'smooth' });
});
