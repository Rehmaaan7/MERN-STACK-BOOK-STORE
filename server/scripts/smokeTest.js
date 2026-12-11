// End-to-end API test.   1) start the server   2) run:  npm run smoke
// It uses cookies like the real website does, and tests all three roles.
import dotenv from "dotenv";
import mongoose from "mongoose";
import { User } from "../models/userSchema.js";

dotenv.config({ path: "./config/config.env", quiet: true });

const API = process.env.API || `http://localhost:${process.env.PORT || 5000}/api/bookstore`;
let passed = 0;
let failed = 0;

const ok = (condition, name, extra = "") => {
  condition ? passed++ : failed++;
  console.log(`${condition ? "  ✔" : "  ✘ FAIL"} ${name}${!condition && extra ? "  -> " + extra : ""}`);
};

// one Client = one browser (keeps its own cookie)
class Client {
  cookie = "";
  async call(method, path, body, isForm = false) {
    const res = await fetch(API + path, {
      method,
      headers: {
        ...(isForm || body === undefined ? {} : { "Content-Type": "application/json" }),
        ...(this.cookie ? { Cookie: this.cookie } : {}),
      },
      body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
    });
    const setCookie = res.headers.get("set-cookie");
    if (setCookie) this.cookie = setCookie.split(";")[0].endsWith("=") ? "" : setCookie.split(";")[0];
    let data = null;
    try { data = await res.json(); } catch { /* empty body */ }
    return { status: res.status, data };
  }
  get = (p) => this.call("GET", p);
  post = (p, b = {}) => this.call("POST", p, b);
  put = (p, b = {}) => this.call("PUT", p, b);
  del = (p) => this.call("DELETE", p);
}

const run = async () => {
  const stamp = Date.now();
  const email = `smoke${stamp}@test.com`;
  const address = { fullName: "Test User", phone: "03001234567", line1: "House 1, Street 2", city: "Islamabad", postalCode: "44000", country: "Pakistan" };

  const guest = new Client();
  const customer = new Client();
  const other = new Client();
  const seller = new Client();
  const admin = new Client();

  console.log("\n# Public catalogue");
  let r = await guest.get("/book/get/all?limit=60");
  ok(r.status === 200 && r.data.total >= 30, `list books (total=${r.data?.total})`);
  const all = r.data.books;
  r = await guest.get("/book/get/meta"); ok(r.data.categories.length >= 10, "meta categories");
  r = await guest.get("/book/get/home"); ok(r.data.featured.length > 0 && r.data.free.length > 0, "home sections");
  r = await guest.get("/book/get/all?q=dune"); ok(r.data.total === 1 && r.data.books[0].title === "Dune", "search 'dune'");
  r = await guest.get("/book/get/all?q=" + encodeURIComponent("(.*")); ok(r.status === 200, "regex input is escaped");
  r = await guest.get("/book/get/all?category=Fantasy"); ok(r.data.books.every((b) => b.category === "Fantasy"), "category filter");
  r = await guest.get("/book/get/all?free=true"); ok(r.data.total > 5 && r.data.books.every((b) => b.price === 0), "free filter");
  r = await guest.get("/book/get/all?minPrice=10&maxPrice=12&sort=price_asc"); ok(r.data.books.every((b) => b.price >= 10 && b.price <= 12), "price range");
  r = await guest.get("/book/get/all?limit=5&page=2"); ok(r.data.books.length === 5 && r.data.page === 2, "pagination");
  r = await guest.get("/book/single/nope-nope"); ok(r.status === 404, "unknown slug -> 404");
  r = await guest.get("/book/single/dune"); ok(r.status === 200 && Array.isArray(r.data.related), "single book by slug");
  const dune = r.data.book;
  const gatsby = all.find((b) => b.title === "The Great Gatsby");
  ok(gatsby.finalPrice === 8.99, "discount virtual finalPrice", gatsby.finalPrice);

  console.log("\n# Sign up / log in (cookie)");
  r = await customer.post("/user/register", { fullName: "A", email, password: "short" }); ok(r.status === 400, "weak password rejected");
  r = await customer.post("/user/register", { fullName: "Smoke Tester", email, password: "Passw0rd!x", confirmPassword: "Passw0rd!x", role: "admin" });
  ok(r.status === 201 && r.data.user.role === "customer", "register (role from client ignored)");
  ok(!JSON.stringify(r.data).includes("$2") && !r.data.token, "password hash and token NOT in response");
  ok(customer.cookie.startsWith("token="), "login cookie was set");
  r = await guest.post("/user/register", { fullName: "Smoke Tester", email, password: "Passw0rd!x" }); ok(r.status === 409, "duplicate email -> 409");
  r = await guest.post("/user/login", { email, password: "wrong-pass" }); ok(r.status === 401, "bad password -> 401");
  r = await guest.post("/user/login", { email: { $gt: "" }, password: { $gt: "" } }); ok(r.status === 400, "NoSQL injection blocked", r.status);
  r = await guest.post("/user/login", { email: email.toUpperCase(), password: "Passw0rd!x" }); ok(r.status === 200, "login (email not case sensitive)");
  r = await customer.get("/user/current/profile"); ok(r.data.user.email === email, "current profile");
  r = await new Client().get("/user/current/profile"); ok(r.status === 401, "profile without cookie -> 401");
  r = await customer.put("/user/update/profile", { fullName: "Smoke Renamed", phone: "0300", addresses: [address] });
  ok(r.data.user.fullName === "Smoke Renamed" && r.data.user.addresses.length === 1 && r.data.user.addresses[0].isDefault, "update profile + address (first one becomes default)");
  r = await customer.put("/user/update/password", { currentPassword: "nope", newPassword: "Another1234", confirmPassword: "Another1234" }); ok(r.status === 400, "change password: wrong current");
  r = await customer.put("/user/update/password", { currentPassword: "Passw0rd!x", newPassword: "Another1234", confirmPassword: "Another1234" }); ok(r.status === 200, "change password");
  r = await guest.post("/user/login", { email, password: "Another1234" }); ok(r.status === 200, "login with new password");

  console.log("\n# Forgot / reset password");
  r = await guest.post("/user/forgot/password", {}); ok(r.status === 400, "forgot: email required");
  r = await guest.post("/user/forgot/password", { email: "nobody@x.com" }); ok(r.status === 404, "forgot: unknown email -> 404");
  await mongoose.connect(process.env.MONGO_URI);
  const dbUser = await User.findOne({ email });
  const resetToken = dbUser.generateResetToken();
  await dbUser.save({ validateBeforeSave: false });
  r = await guest.post("/user/reset/password/badtoken", { newPassword: "Resetted123", confirmPassword: "Resetted123" }); ok(r.status === 400, "reset: bad token rejected");
  r = await guest.post(`/user/reset/password/${resetToken}`, { newPassword: "Resetted123", confirmPassword: "nope" }); ok(r.status === 400, "reset: passwords must match");
  r = await customer.post(`/user/reset/password/${resetToken}`, { newPassword: "Resetted123", confirmPassword: "Resetted123" }); ok(r.status === 200, "reset password with valid token");
  r = await customer.post(`/user/reset/password/${resetToken}`, { newPassword: "Resetted999", confirmPassword: "Resetted999" }); ok(r.status === 400, "reset token works only once");
  r = await guest.post("/user/login", { email, password: "Resetted123" }); ok(r.status === 200, "login with reset password");
  r = await customer.get("/user/logout"); ok(r.status === 200 && customer.cookie === "", "logout clears cookie");
  r = await customer.post("/user/login", { email, password: "Resetted123" }); ok(r.status === 200, "log in again");

  console.log("\n# Permissions");
  const newBook = { title: "x", author: "y", category: "z", price: "1" };
  r = await new Client().post("/book/add/new", newBook); ok(r.status === 401, "add book as guest -> 401");
  r = await customer.post("/book/add/new", newBook); ok(r.status === 403, "add book as customer -> 403");
  r = await customer.get("/stats/admin"); ok(r.status === 403, "admin stats as customer -> 403");
  r = await customer.get("/stats/seller"); ok(r.status === 403, "seller stats as customer -> 403");
  r = await customer.get("/user/get/all/users"); ok(r.status === 403, "user list as customer -> 403");
  r = await customer.get("/order/get/all"); ok(r.status === 403, "all orders as customer -> 403");

  console.log("\n# Wishlist & reviews");
  r = await customer.post(`/user/toggle/wishlist/${dune._id}`); ok(r.data.added === true && r.data.wishlist.length === 1, "wishlist add");
  r = await customer.get("/user/get/wishlist"); ok(r.data.books.length === 1 && r.data.books[0].title === "Dune", "wishlist get");
  r = await customer.post(`/user/toggle/wishlist/${dune._id}`); ok(r.data.added === false && r.data.wishlist.length === 0, "wishlist remove");
  const baseReviews = (await guest.get(`/review/get/${dune._id}`)).data.reviews.length;
  r = await customer.post(`/review/add/${dune._id}`, { rating: 9 }); ok(r.status === 400, "invalid rating rejected");
  r = await customer.post(`/review/add/${dune._id}`, { rating: 5, comment: "Masterpiece" }); ok(r.status === 201, "post review");
  const reviewId = r.data.review._id;
  r = await customer.post(`/review/add/${dune._id}`, { rating: 4, comment: "Edited" }); ok(r.status === 201, "posting again edits the review");
  r = await guest.get(`/review/get/${dune._id}`); ok(r.data.reviews.length === baseReviews + 1, "one review per user");
  r = await guest.get(`/book/single/${dune._id}`); ok(r.data.book.ratingCount === baseReviews + 1, "book rating recalculated");

  console.log("\n# Checkout");
  const line = (b, qty) => ({ bookId: b._id, qty });
  r = await customer.post("/order/quote", { items: [] }); ok(r.status === 400, "empty cart rejected");
  r = await customer.post("/order/quote", { items: [line(dune, 100)] }); ok(r.status === 400, "qty > 20 rejected");
  r = await customer.post("/order/quote", { items: [line(dune, 1)], couponCode: "NOPE" }); ok(r.status === 400, "bad coupon rejected");
  r = await customer.post("/order/quote", { items: [line(dune, 1)] });
  ok(r.data.itemsTotal === 15.99 && r.data.shippingFee === 4.99 && r.data.total === 20.98, "quote with shipping", JSON.stringify(r.data));
  r = await customer.post("/order/quote", { items: [line(dune, 4)], couponCode: "welcome10" });
  ok(r.data.itemsTotal === 63.96 && r.data.discount === 6.4 && r.data.shippingFee === 0, "quote with coupon + free shipping", JSON.stringify(r.data));
  const eloquent = all.find((b) => b.title === "Eloquent JavaScript");
  r = await customer.post("/order/quote", { items: [line(eloquent, 4)] }); ok(r.status === 400 && /only 3/.test(r.data.message), "stock limit enforced", r.data?.message);
  r = await customer.post("/order/place/new", { items: [line(dune, 1)] }); ok(r.status === 400, "order without address rejected");
  const before = (await guest.get(`/book/single/${dune._id}`)).data.book;
  r = await customer.post("/order/place/new", { items: [line(dune, 2)], shippingAddress: address, paymentMethod: "cod", couponCode: "SAVE5" });
  ok(r.status === 201 && r.data.order.total === 31.97 && r.data.order.status === "pending", "place order", JSON.stringify(r.data).slice(0, 160));
  const order = r.data.order;
  const after = (await guest.get(`/book/single/${dune._id}`)).data.book;
  ok(after.stock === before.stock - 2 && after.soldCount === before.soldCount + 2, "stock decreased / soldCount increased");
  const freeBook = all.find((b) => b.price === 0);
  r = await customer.post("/order/place/new", { items: [line(freeBook, 1)], shippingAddress: address, couponCode: "SAVE5" }); ok(r.status === 400, "coupon minimum order enforced");
  r = await customer.post("/order/place/new", { items: [line(freeBook, 1)], shippingAddress: address });
  ok(r.status === 201 && r.data.order.total === 0 && r.data.order.paymentStatus === "paid", "free book order total $0");
  r = await customer.get("/order/get/mine"); ok(r.data.orders.length === 2, "my orders");
  r = await customer.get(`/order/single/${order._id}`); ok(r.data.order.orderNumber === order.orderNumber, "single order");
  await other.post("/user/register", { fullName: "Other Person", email: `other${stamp}@test.com`, password: "Passw0rd!x" });
  r = await other.get(`/order/single/${order._id}`); ok(r.status === 403, "other customer can not see my order");
  r = await other.put(`/order/cancel/${order._id}`); ok(r.status === 404, "other customer can not cancel my order");
  r = await customer.put(`/order/cancel/${order._id}`); ok(r.data.order.status === "cancelled", "cancel order");
  const restocked = (await guest.get(`/book/single/${dune._id}`)).data.book;
  ok(restocked.stock === before.stock && restocked.soldCount === before.soldCount, "cancel gives stock back");
  r = await customer.put(`/order/cancel/${order._id}`); ok(r.status === 400, "can not cancel twice");

  console.log("\n# Seller");
  r = await seller.post("/user/login", { email: "seller@bookstore.com", password: "Seller@12345" });
  ok(r.status === 200 && r.data.user.role === "seller", "seller login");
  const sellerId = r.data.user._id;
  r = await seller.get("/book/get/mine");
  ok(r.status === 200 && r.data.total >= 3 && r.data.books.every((b) => b.seller?._id === sellerId), "seller sees only own books", `total=${r.data?.total}`);
  const form = (obj) => { const f = new FormData(); Object.entries(obj).forEach(([k, v]) => f.append(k, v)); return f; };
  r = await seller.call("POST", "/book/add/new", form({ title: "Seller Book", author: "Sam Seller", category: "Testing", price: "9.99", stock: "5", featured: "true", tags: "a, b" }), true);
  ok(r.status === 201 && r.data.book.seller === sellerId && r.data.book.featured === false && r.data.book.tags.length === 2, "seller adds a book (owned by him, can not feature it)", JSON.stringify(r.data).slice(0, 150));
  const sbook = r.data.book;
  r = await seller.call("POST", "/book/add/new", form({ title: "Seller Book", author: "Sam", category: "Testing", price: "5" }), true); ok(r.data.book.slug === "seller-book-2", "unique slug generated");
  const dupBook = r.data.book;
  r = await seller.call("POST", "/book/add/new", form({ title: "No Price", author: "Sam", category: "Testing" }), true); ok(r.status === 400, "price is required");
  r = await seller.call("POST", "/book/add/new", form({ title: "Neg", author: "Sam", category: "Testing", price: "-4" }), true); ok(r.status === 400, "negative price rejected");
  r = await seller.call("PUT", `/book/update/${sbook._id}`, form({ price: "12", discountPercent: "50" }), true); ok(r.status === 200 && r.data.book.finalPrice === 6, "seller edits own book");
  r = await seller.call("PUT", `/book/update/${dune._id}`, form({ price: "1" }), true); ok(r.status === 403, "seller can not edit another book");
  r = await seller.del(`/book/delete/${dune._id}`); ok(r.status === 403, "seller can not delete another book");
  r = await seller.get("/stats/admin"); ok(r.status === 403, "seller can not open admin stats");
  r = await seller.get("/user/get/all/users"); ok(r.status === 403, "seller can not list users");
  r = await guest.get(`/book/single/${sbook.slug}`); ok(r.data.book.seller?.fullName === "Demo Seller", "book page shows the seller");
  r = await other.post("/order/place/new", { items: [line(sbook, 2)], shippingAddress: address }); ok(r.status === 201, "customer buys the seller's book");
  const sellerOrder = r.data.order;
  r = await seller.get("/order/get/seller");
  const found = r.data.orders.find((o) => o._id === sellerOrder._id);
  ok(found && found.items.length === 1 && found.myTotal === 12, "seller sees that order (only own items)", JSON.stringify(found || {}).slice(0, 120));
  r = await seller.get("/stats/seller"); ok(r.data.totals.unitsSold >= 2 && r.data.totals.revenue >= 12 && r.data.totals.books >= 5, "seller stats", JSON.stringify(r.data.totals));
  r = await seller.put(`/order/update/${sellerOrder._id}`, { status: "shipped" }); ok(r.status === 403, "seller can not change order status");

  console.log("\n# Admin");
  r = await admin.post("/user/login", { email: process.env.ADMIN_EMAIL || "admin@bookstore.com", password: process.env.ADMIN_PASSWORD || "Admin@12345" });
  ok(r.status === 200 && r.data.user.role === "admin", "admin login");
  r = await admin.get("/stats/admin"); ok(r.status === 200 && r.data.series.length === 14 && r.data.totals.books >= 30, "admin stats", JSON.stringify(r.data.totals));
  r = await admin.get("/book/get/mine?limit=60"); ok(r.data.total >= 44, "admin sees ALL books", `total=${r.data?.total}`);
  r = await admin.call("PUT", `/book/update/${sbook._id}`, form({ price: "13" }), true); ok(r.status === 200 && r.data.book.price === 13, "admin can edit a seller's book");
  r = await admin.call("POST", "/book/add/new", form({ title: "Admin Book", author: "A", category: "Testing", price: "3", featured: "true" }), true); ok(r.status === 201 && r.data.book.featured === true && r.data.book.seller === null, "admin adds a featured store book");
  const adminBook = r.data.book;
  r = await admin.call("POST", "/book/add/new", (() => { const f = form({ title: "Cover Book", author: "A", category: "Testing", price: "3" }); f.append("coverImage", new Blob(["<script>"], { type: "text/html" }), "x.html"); return f; })(), true);
  ok(r.status === 400, "non-image cover rejected");
  r = await admin.get("/order/get/all?status=cancelled"); ok(r.data.orders.some((o) => o._id === order._id), "admin lists orders by status");
  r = await admin.put(`/order/update/${sellerOrder._id}`, { status: "shipped" }); ok(r.data.order.status === "shipped", "admin -> shipped");
  r = await admin.put(`/order/update/${sellerOrder._id}`, { status: "delivered" }); ok(r.data.order.status === "delivered" && r.data.order.statusHistory.length >= 3 && r.data.order.paymentStatus === "paid", "admin -> delivered (history kept, cod paid)");
  r = await admin.put(`/order/update/${order._id}`, { status: "pending" }); ok(r.status === 400, "cancelled order can not be reopened");
  r = await admin.get("/user/get/all/users"); ok(r.data.users.length >= 4 && !JSON.stringify(r.data).includes("$2"), "user list (no hashes)");
  const tester = r.data.users.find((u) => u.email === email);
  const otherUser = r.data.users.find((u) => u.email === `other${stamp}@test.com`);
  const adminUser = r.data.users.find((u) => u.role === "admin");
  r = await admin.put(`/user/update/role/${otherUser._id}`, { role: "seller" }); ok(r.data.user.role === "seller", "admin makes a customer a seller");
  r = await other.call("POST", "/book/add/new", form({ title: "Promoted Book", author: "P", category: "Testing", price: "3" }), true); ok(r.status === 201, "new seller can sell");
  const promoted = r.data.book;
  r = await admin.put(`/user/update/role/${adminUser._id}`, { role: "customer" }); ok(r.status === 400, "admin can not change own role");
  r = await admin.put(`/user/update/role/${otherUser._id}`, { role: "boss" }); ok(r.status === 400, "invalid role rejected");
  r = await admin.put(`/user/block/${tester._id}`); ok(r.data.user.isBlocked === true, "block user");
  r = await customer.get("/user/current/profile"); ok(r.status === 403, "blocked user is locked out at once");
  r = await admin.put(`/user/block/${adminUser._id}`); ok(r.status === 400, "admin can not block himself");
  r = await admin.get("/coupon/get/all"); ok(r.data.coupons.length >= 3, "list coupons");
  r = await admin.post("/coupon/add/new", { code: `t${stamp}`, type: "percent", value: 5, usageLimit: 1 }); ok(r.status === 201 && r.data.coupon.code === `T${stamp}`, "create coupon");
  const couponId = r.data.coupon._id;
  r = await admin.put(`/coupon/update/${couponId}`, { active: false }); ok(r.data.coupon.active === false, "disable coupon");
  r = await admin.del(`/coupon/delete/${couponId}`); ok(r.status === 200, "delete coupon");
  r = await guest.post("/message/send", { senderName: "Z" }); ok(r.status === 400, "contact form validation");
  r = await guest.post("/message/send", { senderName: "Zed Zed", senderEmail: "zed@x.com", subject: "Hello", message: "Hello there, nice shop" }); ok(r.status === 201, "contact message sent");
  r = await admin.get("/message/get/all"); ok(r.data.messages.length >= 1, "admin reads messages");
  const msgId = r.data.messages[0]._id;
  r = await admin.put(`/message/read/${msgId}`); ok(r.data.message.read === true, "mark message read");
  r = await new Client().get("/message/get/all"); ok(r.status === 401, "messages hidden from guests");
  r = await guest.post("/subscriber/subscribe", { email: "bad" }); ok(r.status === 400, "newsletter: invalid email");
  r = await guest.post("/subscriber/subscribe", { email: `news${stamp}@x.com` }); ok(r.status === 201, "newsletter: subscribe");
  r = await guest.post("/subscriber/subscribe", { email: `news${stamp}@x.com` }); ok(r.status === 200, "newsletter: duplicate handled");
  r = await admin.get("/subscriber/get/all"); ok(r.data.subscribers.length >= 1, "admin lists subscribers");
  r = await admin.del(`/review/delete/${reviewId}`); ok(r.status === 200, "admin deletes a review");
  r = await guest.get(`/book/single/${dune._id}`); ok(r.data.book.ratingCount === baseReviews, "rating recalculated after delete");
  for (const b of [sbook, dupBook, adminBook, promoted]) await admin.del(`/book/delete/${b._id}`);
  r = await guest.get(`/book/single/${sbook._id}`); ok(r.status === 404, "deleted book is gone");

  console.log("\n# Misc");
  r = await guest.get("/nope"); ok(r.status === 404 && r.data.success === false, "unknown route -> JSON 404");
  const bad = await fetch(API + "/user/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{bad json" });
  ok(bad.status === 400, "malformed JSON -> 400");

  await mongoose.disconnect();
  console.log(`\n${failed === 0 ? "ALL PASSED" : "FAILURES"} - ${passed} passed, ${failed} failed\n`);
  process.exit(failed ? 1 : 0);
};

run().catch((error) => {
  console.error("smoke test crashed:", error);
  process.exit(1);
});
