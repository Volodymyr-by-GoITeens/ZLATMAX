const sections = [
    { selector: '#hits', ids: [1, 2, 3, 4, 17, 19, 23, 24], perPage: 4 },
    { selector: '#new', ids: [5, 6, 7, 16, 17, 18], perPage: 3 },
    { selector: '#multitools', ids: [8, 9, 10, 11], perPage: 4 },
    { selector: '#classic', ids: [12, 13, 14, 15, 1, 3, 4, 18], perPage: 4 },
    { selector: '#new-more', ids: [16, 17, 18, 5, 6, 7], perPage: 3 },
    { selector: '#hiking', ids: [19, 20, 21, 22, 2, 16, 17, 18], perPage: 4 },
    { selector: '#sale', ids: [23, 24, 25, 26, 1, 2, 8, 13], perPage: 4 },
    { selector: '#edc', ids: [27, 28, 29, 30, 5, 6, 7, 10], perPage: 4 },
];

getProducts()
    .then(() => {
        sections.forEach((item) => {
            createSlider(document.querySelector(item.selector), item.ids, item.perPage);
        });
    })
    .catch((error) => {
        document.querySelectorAll('.products__list').forEach((list) => {
            list.innerHTML = `<li>Не вдалося завантажити товари: ${error.message}</li>`;
        });
    });

const heroSlides = [
    {
        title: '<b>Інтернет-магазин якісних</b><br>ножів та спорядження',
        text: 'Вітаємо у ZLATMAX! У каталозі знайдете ножі та спорядження для кухні, подорожей і повсякденних справ. Обирайте за призначенням, зручністю та матеріалами, що відповідають вашим потребам.',
        link: 'catalog.html',
    },
    {
        title: '<b>Кухонні ножі</b><br>для дому',
        text: 'Кухарські ножі та ножі для хліба зі зручним руків’ям і нержавіючим клинком.',
        link: 'catalog.html?category=kitchen',
    },
    {
        title: '<b>Мультитули</b><br>для щоденних справ',
        text: 'Плоскогубці, ніж, викрутки та інші інструменти в одному компактному корпусі.',
        link: 'catalog.html?category=multitool',
    },
    {
        title: '<b>Спорядження</b><br>для походів і кемпінгу',
        text: 'Туристичні ножі, пилки та кресала для відпочинку на природі.',
        link: 'catalog.html?category=tourist',
    },
];

const heroHeadline = document.querySelector('.hero__headline');
const heroText = document.querySelector('.hero__text');
const heroButton = document.querySelector('.hero__button');
const heroDots = document.querySelector('.hero__dots');
const heroCurrent = document.querySelector('.hero__current');

function showHeroSlide(index) {
    const slide = heroSlides[index];
    heroHeadline.innerHTML = slide.title;
    heroText.textContent = slide.text;
    heroButton.href = slide.link;
    heroCurrent.textContent = '0' + (index + 1);
    heroDots.innerHTML = dotsTemplate(heroSlides.length, index);
}

heroDots.addEventListener('click', (event) => {
    const button = event.target.closest('.dots__button');
    if (button) {
        showHeroSlide(Number(button.dataset.page));
    }
});

showHeroSlide(0);
