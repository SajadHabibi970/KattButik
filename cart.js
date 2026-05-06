const cartList = document.getElementById("cart-list");
const orderForm = document.getElementById("order-form");

function getCart() {
  return JSON.parse(localStorage.getItem("cart")) || [];
}

function saveCart(cart) {
  localStorage.setItem("cart", JSON.stringify(cart));
}

function showCart() {
  const cart = getCart();

  cartList.innerHTML = "";

  if (cart.length === 0) {
    cartList.innerHTML = `<p class="empty-cart">Varukorgen är tom.</p>`;
    return;
  }

  cart.forEach(function (cat, index) {
    const card = document.createElement("article");
    card.classList.add("cart-card");

    card.innerHTML = `
      <img src="${cat.image}" alt="${cat.name}" />
      <h3>${cat.name}</h3>
      <p><strong>Ursprungsland:</strong> ${cat.origin}</p>
      <button class="remove-btn">Ta bort</button>
    `;

    const removeBtn = card.querySelector(".remove-btn");

    removeBtn.addEventListener("click", function () {
      removeFromCart(index);
    });

    cartList.appendChild(card);
  });
}

function removeFromCart(index) {
  const cart = getCart();

  cart.splice(index, 1);

  saveCart(cart);

  showCart();
}

orderForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const cart = getCart();

  if (cart.length === 0) {
    alert("Din varukorg är tom.");
    return;
  }

  const name = document.getElementById("customer-name").value;
  const email = document.getElementById("customer-email").value;
  const address = document.getElementById("customer-address").value;

  const catNames = cart.map(function (cat) {
    return cat.name;
  });

  alert(
    "Orderbekräftelse\n\n" +
      "Namn: " +
      name +
      "\n" +
      "E-post: " +
      email +
      "\n" +
      "Leveransadress: " +
      address +
      "\n\n" +
      "Beställda katter:\n" +
      catNames.join("\n"),
  );

  localStorage.removeItem("cart");
  orderForm.reset();
  showCart();
});

showCart();
