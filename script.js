const catList = document.getElementById("cat-list");
const searchInput = document.getElementById("search-input");
const prevBtn = document.getElementById("prev-btn");
const nextBtn = document.getElementById("next-btn");
const pageInfo = document.getElementById("page-info");

const apiUrl = "https://api.thecatapi.com/v1/breeds?limit=30";

let cats = [];
let filteredCats = [];
let currentPage = 1;
const catsPerPage = 10;

// Hämta alla katter från API
async function getCats() {
  try {
    const response = await fetch(apiUrl);

    if (!response.ok) {
      throw new Error("Kunde inte hämta katter från API.");
    }

    const data = await response.json();

    cats = await Promise.all(
      data.map(async function (cat) {
        const imageUrl = await getCatImage(cat);

        return {
          id: cat.id,
          name: cat.name,
          origin: cat.origin,
          image: imageUrl,
        };
      }),
    );

    filteredCats = cats;
    currentPage = 1;
    showCats();
  } catch (error) {
    console.log(error);
    catList.innerHTML = "<p>Något gick fel. Katter kunde inte hämtas.</p>";
  }
}

// Hämta bild på katter
async function getCatImage(cat) {
  if (!cat.reference_image_id) {
    return "img/no-cat-image.jpg";
  }

  try {
    const response = await fetch(
      `https://api.thecatapi.com/v1/images/${cat.reference_image_id}`,
    );

    if (!response.ok) {
      return "img/no-cat-image.jpg";
    }

    const data = await response.json();

    if (data.url) {
      return data.url;
    }

    return "img/no-cat-image.jpg";
  } catch (error) {
    console.log(error);
    return "img/no-cat-image.jpg";
  }
}

// Visa katter på sidan
function showCats() {
  catList.innerHTML = "";

  const start = (currentPage - 1) * catsPerPage;
  const end = start + catsPerPage;

  const catsOnPage = filteredCats.slice(start, end);

  if (catsOnPage.length === 0) {
    catList.innerHTML = "<p>Inga katter hittades.</p>";
    pageInfo.textContent = "Sida 0 av 0";
    prevBtn.disabled = true;
    nextBtn.disabled = true;
    return;
  }

  catsOnPage.forEach(function (cat) {
    const card = document.createElement("article");
    card.classList.add("cat-card");

    card.innerHTML = `
      <img src="${cat.image}" alt="${cat.name}" />
      <h3>${cat.name}</h3>
      <p><strong>Ursprungsland:</strong> ${cat.origin}</p>
      <button class="add-cart-btn">Lägg i varukorg</button>
    `;

    const addButton = card.querySelector(".add-cart-btn");

    addButton.addEventListener("click", function () {
      addToCart(cat);
    });

    catList.appendChild(card);
  });

  updatePagination();
}

// Uppdatera sidnummer och knappar
function updatePagination() {
  const totalPages = Math.ceil(filteredCats.length / catsPerPage);

  pageInfo.textContent = `Sida ${currentPage} av ${totalPages}`;

  prevBtn.disabled = currentPage === 1;
  nextBtn.disabled = currentPage === totalPages;
}

// Nästa sida
nextBtn.addEventListener("click", function () {
  const totalPages = Math.ceil(filteredCats.length / catsPerPage);

  if (currentPage < totalPages) {
    currentPage++;
    showCats();
  }
});

// Föregående sida
prevBtn.addEventListener("click", function () {
  if (currentPage > 1) {
    currentPage--;
    showCats();
  }
});

// Sök katt
searchInput.addEventListener("input", function () {
  const searchValue = searchInput.value.toLowerCase();

  filteredCats = cats.filter(function (cat) {
    return cat.name.toLowerCase().includes(searchValue);
  });

  currentPage = 1;
  showCats();
});

// Lägg till i varukorg
function addToCart(cat) {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];

  cart.push(cat);

  localStorage.setItem("cart", JSON.stringify(cart));

  alert(cat.name + " har lagts till i varukorgen!");
}

getCats();
