document.addEventListener("DOMContentLoaded", () => {
 // =========================== 1. XỬ LÝ THÊM VÀO GIỎ HÀNG & MUA NGAY ===========================
  const addToCartButtons = document.querySelectorAll(".btn-add-to-cart"); // Cả hai class
  const buyNowButtons = document.querySelectorAll(".btn-buy-now");

  // Hàm xử lý chung việc thêm/cập nhật sản phẩm vào giỏ hàng
  function handleAddToCart(btn) {
    const card = btn.closest(".product-card, .promo-card");
    if (!card) return null;

    // Lấy thông tin sản phẩm từ thẻ
    const name = card.querySelector(".product-name, .promo-product-name")?.textContent.trim();
    const priceText = card.querySelector(".product-price, .price-new")?.textContent.trim();
    const image = card.querySelector("img")?.getAttribute("src");

    if (!name || !priceText) {
      console.error("Không tìm thấy thông tin sản phẩm");
      return null;
    }

    const price = parseInt(priceText.replace(/[^\d]/g, ""));

    // Lấy giỏ hàng hiện tại
    let cart = JSON.parse(localStorage.getItem("cartItems")) || [];

    // Kiểm tra sản phẩm đã có trong giỏ chưa
    const existing = cart.find(item => item.name === name);
    
    if (existing) {
      existing.qty += 1;
      existing.price = existing.basePrice * existing.qty;
    } else {
      cart.push({
        name: name,
        qty: 1,
        basePrice: price,
        price: price,
        image: image
      });
    }

    localStorage.setItem("cartItems", JSON.stringify(cart));
    updateCartCount();

    return name;
  }

  // Xử lý nút THÊM VÀO GIỎ HÀNG
  if (addToCartButtons.length > 0) {
    addToCartButtons.forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        const productName = handleAddToCart(btn);
        if (productName) {
            showNotification(`✅ Đã thêm "${productName}" vào giỏ hàng!`);
        }
      });
    });
  }

  // Xử lý nút MUA NGAY
  if (buyNowButtons.length > 0) {
      buyNowButtons.forEach(btn => {
        btn.addEventListener("click", (e) => {
          e.preventDefault();
          
          const card = btn.closest(".product-card, .promo-card"); 
          if (!card) return;

          const name = card.querySelector(".product-name, .promo-product-name")?.textContent.trim();
          const priceText = card.querySelector(".product-price, .price-new")?.textContent.trim();
          const image = card.querySelector("img")?.getAttribute("src");

          if (!name || !priceText) {
            console.error("Không tìm thấy thông tin sản phẩm");
            return;
          }
          
          const price = parseInt(priceText.replace(/[^\d]/g, "")); 

          const singleItemCart = [{
            name: name,
            qty: 1,
            basePrice: price,
            price: price, 
            image: image
          }];
          localStorage.setItem("cartItems", JSON.stringify(singleItemCart));
          showNotification(`✅ Đang thanh toán nhanh: "${name}"!`);
          updateCartCount();
          
          window.location.href = "checkout.html"; 
        });
      });
  }

  // ================ 2. XỬ LÝ TRANG GIỎ HÀNG (cart.html)  ================
  const cartBody = document.getElementById("cart-body");
  const cartTotalEl = document.querySelector(".cart-total span");

  if (cartBody && cartTotalEl) {
    let cart = JSON.parse(localStorage.getItem("cartItems")) || [];

    function updateTotal() {
      const total = cart.reduce((sum, item) => sum + item.price, 0);
      cartTotalEl.textContent = total.toLocaleString("vi-VN") + "đ";
    }

    function renderCart() {
      cartBody.innerHTML = "";

      if (cart.length === 0) {
        cartBody.innerHTML = '<tr><td colspan="4" class="text-center py-4 text-muted">Chưa có sản phẩm nào trong giỏ hàng</td></tr>';
        cartTotalEl.textContent = "0đ";
        return;
      }

      cart.forEach((item, index) => {
        const row = document.createElement("tr");
        row.innerHTML = `
          <td class="text-start">
            <div class="d-flex align-items-center gap-3">
              <img src="${item.image}" alt="${item.name}" class="product-img" style="width:70px; height:70px; object-fit:cover; border-radius:8px;">
              <div class="fw-semibold">${item.name}</div>
            </div>
          </td>
          <td>
            <div class="quantity-control">
              <button class="quantity-minus" data-index="${index}">−</button>
              <span class="quantity-value">${item.qty}</span>
              <button class="quantity-plus" data-index="${index}">+</button>
            </div>
          </td>
          <td class="text-danger fw-semibold item-price">${item.price.toLocaleString("vi-VN")}đ</td>
          <td><a href="#" class="text-danger delete-btn" data-index="${index}"><i class="bi bi-trash"></i> Xóa</a></td>
        `;
        cartBody.appendChild(row);
      });

      attachCartEventListeners();
      updateTotal();
    }

    function attachCartEventListeners() {
      document.querySelectorAll(".quantity-minus").forEach(btn => {
        btn.addEventListener("click", (e) => {
          const index = parseInt(e.target.dataset.index);
          if (cart[index].qty > 1) {
            cart[index].qty--;
            cart[index].price = cart[index].basePrice * cart[index].qty;
            localStorage.setItem("cartItems", JSON.stringify(cart));
            renderCart();
            updateCartCount();
          }
        });
      });

      document.querySelectorAll(".quantity-plus").forEach(btn => {
        btn.addEventListener("click", (e) => {
          const index = parseInt(e.target.dataset.index);
          cart[index].qty++;
          cart[index].price = cart[index].basePrice * cart[index].qty;
          localStorage.setItem("cartItems", JSON.stringify(cart));
          renderCart();
          updateCartCount();
        });
      });

      document.querySelectorAll(".delete-btn").forEach(btn => {
        btn.addEventListener("click", (e) => {
          e.preventDefault();
          const index = parseInt(e.target.closest(".delete-btn").dataset.index);
          
          const itemName = cart[index].name;
          if (confirm(`Bạn có chắc muốn xóa "${itemName}" khỏi giỏ hàng?`)) {
            cart.splice(index, 1);
            localStorage.setItem("cartItems", JSON.stringify(cart));
            renderCart();
            updateCartCount();
            showNotification(`🗑️ Đã xóa "${itemName}" khỏi giỏ hàng`);
          }
        });
      });
    }

    const checkoutLink = document.querySelector('a[href="checkout.html"]');
    if (checkoutLink) {
      checkoutLink.addEventListener("click", (e) => {
        if (cart.length === 0) {
          e.preventDefault();
          showNotification("⚠️ Giỏ hàng trống! Vui lòng thêm sản phẩm trước khi thanh toán.", "warning");
        }
      });
    }

    renderCart();
  }

  // =========================== 3. XỬ LÝ TRANG THANH TOÁN (checkout.html) ===========================
  const orderItemsContainer = document.getElementById("order-items");
  const orderTotalEl = document.getElementById("total");

  if (orderItemsContainer && orderTotalEl) {
    const cartData = JSON.parse(localStorage.getItem("cartItems")) || [];

    if (cartData.length === 0) {
      orderItemsContainer.innerHTML =
        '<tr><td colspan="2" class="text-center text-muted py-3">Không có sản phẩm nào.</td></tr>';
      orderTotalEl.textContent = "0đ";
    } else {
      let total = 0;

      cartData.forEach(item => {
        const itemTotal = item.price;
        total += itemTotal;

        const row = document.createElement("tr");
        row.innerHTML = `
          <td>${item.name} × ${item.qty}</td>
          <td class="text-end">${itemTotal.toLocaleString("vi-VN")}đ</td>
        `;
        orderItemsContainer.appendChild(row);
      });

      orderTotalEl.textContent = total.toLocaleString("vi-VN") + "đ";
    }

    const checkoutForm = document.querySelector(".checkout-form");
    const orderButton = document.querySelector('button[type="submit"]');
    
    if (orderButton) {
      orderButton.addEventListener("click", (e) => {
        e.preventDefault();
        
        const inputs = checkoutForm.querySelectorAll("input[required]");
        let isValid = true;
        
        inputs.forEach(input => {
          if (!input.value.trim()) {
            isValid = false;
            input.classList.add("is-invalid");
          } else {
            input.classList.remove("is-invalid");
          }
        });

        if (!isValid) {
          showNotification("⚠️ Vui lòng điền đầy đủ thông tin!", "warning");
          return;
        }

        showNotification("✅ Đặt hàng thành công! Cảm ơn bạn đã mua hàng.", "success");
        localStorage.removeItem("cartItems");
        
        setTimeout(() => {
          window.location.href = "index.html";
        }, 2000);
      });
    }
  }

  // =========================== 4. CẬP NHẬT SỐ LƯỢNG GIỎ HÀNG TRÊN HEADER ===========================
  function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem("cartItems")) || [];
    const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
    
    const cartLink = document.querySelector('a[href="cart.html"]');
    if (cartLink) {
      let badge = cartLink.querySelector(".cart-badge");
      
      if (totalItems > 0) {
        if (!badge) {
          badge = document.createElement("span");
          badge.className = "cart-badge";
          cartLink.style.position = "relative";
          cartLink.appendChild(badge);
        }
        badge.textContent = totalItems;
        badge.style.cssText = `
          position: absolute;
          top: -5px;
          right: -5px;
          background: #d84b4b;
          color: white;
          border-radius: 50%;
          width: 20px;
          height: 20px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 11px;
          font-weight: bold;
        `;
      } else if (badge) {
        badge.remove();
      }
    }
  }

  // =========================== 5. HÀM HIỂN THỊ THÔNG BÁO (TOAST) ===========================
  function showNotification(message, type = "success") {
    const oldNotif = document.querySelector(".custom-notification");
    if (oldNotif) oldNotif.remove();

    const notification = document.createElement("div");
    notification.className = "custom-notification";
    notification.textContent = message;
    
    const bgColor = type === "success" ? "#4CAF50" : 
                    type === "warning" ? "#ff9800" : "#f44336";
    
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: ${bgColor};
      color: white;
      padding: 15px 25px;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      z-index: 9999;
      font-weight: 600;
      animation: slideIn 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
      notification.style.animation = "slideOut 0.3s ease";
      setTimeout(() => notification.remove(), 300);
    }, 3000);
  }

  const style = document.createElement("style");
  style.textContent = `
    @keyframes slideIn {
      from {
        transform: translateX(400px);
        opacity: 0;
      }
      to {
        transform: translateX(0);
        opacity: 1;
      }
    }
    @keyframes slideOut {
      from {
        transform: translateX(0);
        opacity: 1;
      }
      to {
        transform: translateX(400px);
        opacity: 0;
      }
    }
  `;
  document.head.appendChild(style);

  updateCartCount();
});

// =========================== 6. XỬ LÝ CHUYỂN TAB ĐĂNG NHẬP/ĐĂNG KÝ (taikhoan.html) ===========================
const loginTab = document.getElementById("login-tab");
const registerTab = document.getElementById("register-tab");
const loginFormContainer = document.getElementById("login-form-container");
const registerFormContainer = document.getElementById("register-form-container");

if (loginTab && registerTab && loginFormContainer && registerFormContainer) {
    
    loginTab.classList.remove("active");
    registerTab.classList.add("active");
    loginFormContainer.classList.add("d-none");
    registerFormContainer.classList.remove("d-none");

    loginTab.addEventListener("click", () => {
        loginTab.classList.add("active");
        registerTab.classList.remove("active");
        loginFormContainer.classList.remove("d-none");
        registerFormContainer.classList.add("d-none");
    });

    registerTab.addEventListener("click", () => {
        registerTab.classList.add("active");
        loginTab.classList.remove("active");
        registerFormContainer.classList.remove("d-none");
        loginFormContainer.classList.add("d-none");
    });
}

// =========================== 7. XỬ LÝ FORM LIÊN HỆ (lienhe.html) ===========================
const contactForm = document.getElementById('contact-form');

if (contactForm) {
    contactForm.addEventListener('submit', function(event) {
        event.preventDefault(); 
        alert("Cảm ơn bạn đã liên hệ! Chúng tôi sẽ phản hồi sớm nhất có thể.");
        contactForm.reset();
    });
}