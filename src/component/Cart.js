import React, { useEffect, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaStar } from "react-icons/fa";
import usefetchcart from "./customhooks/usefetchcart";
import { UserContext } from "../App";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import axios from "axios";
import "./Cart.css";
import { Helmet } from "react-helmet";

const Cart = () => {

  const {
    cartdata,
    loading,
    coupon,
    fetchcart,
    email
  } = usefetchcart();

  const { user } = useContext(UserContext);

  const navigate = useNavigate();

  const [promo, setPromo] = React.useState("");

  const [promoApplied, setPromoApplied] = React.useState(false);

  const [updating, setUpdating] = React.useState(false);

  useEffect(() => {

    const uinfo = JSON.parse(localStorage.getItem("uinfo"));

    const token = localStorage.getItem("token");

    if (!uinfo || !token) {

      toast.warning("Please login to view your cart");

      navigate("/login", {
        state: {
          from: "/cart"
        }
      });

    }

  }, [navigate]);

  useEffect(() => {

    setPromoApplied(!!coupon);

  }, [coupon]);

  const handleQtyChange = async (index, value) => {

    const updatedQty = parseInt(value);

    if (!updatedQty || updatedQty < 1) return;

    const item = cartdata[index];

    try {

      setUpdating(true);

      const res = await axios.put(
        `${process.env.REACT_APP_APIURL}/api/updatecart`,
        {
          email,
          productId: item.productId,
          variantId: item.variantId,
          quantity: updatedQty,
        }
      );

      if (res.status === 200) {

        toast.success("Cart updated");

        fetchcart();

      } else {

        toast.error("Failed to update cart");

      }

    } catch (err) {

      toast.error(
        err.response?.data?.message || "Error updating cart"
      );

    } finally {

      setUpdating(false);

    }

  };

  const handleRemove = async (item) => {

    try {

      const res = await axios.delete(
        `${process.env.REACT_APP_APIURL}/api/removefromcart`,
        {
          data: {
            email,
            productId: item.productId,
            variantId: item.variantId,
          },
        }
      );

      if (res.status === 200) {

        toast.success("Item removed from cart");

        fetchcart();

      } else {

        toast.error("Failed to remove item");

      }

    } catch (err) {

      toast.error(
        err.response?.data?.message || "Error removing item"
      );

    }

  };

  const handleApplyPromo = async (e) => {

    e.preventDefault();

    const enteredCode = promo.trim().toUpperCase();

    if (!enteredCode) {

      return toast.warning("Please enter a promo code.");

    }

    if (coupon && coupon.code === enteredCode) {

      return toast.info("This promo code is already applied.");

    }

    try {

      const res = await axios.post(
        `${process.env.REACT_APP_APIURL}/api/apply-coupon`,
        {
          email,
          coupon: enteredCode
        }
      );

      if (res.status === 200) {

        if (res.data.alreadyApplied) {

          toast.info("You’ve already used this promo code.");

          setPromo("");

          return;

        }

        toast.success("Promo applied successfully!");

        fetchcart();

        setPromo("");

        setPromoApplied(true);

      }

    } catch (err) {

      toast.error(
        err.response?.data?.message || "Failed to apply coupon."
      );

    }

  };

  // Price calculations

  const subtotal = cartdata.reduce(
    (sum, item) =>
      sum + (item.originalPrice || item.price) * item.quantity,
    0
  );

  const totalBeforePromo = cartdata.reduce(
    (sum, item) =>
      sum + item.discountPrice * item.quantity,
    0
  );

const couponDiscount = cartdata.reduce((sum, item) => {

  if (!item.coupon?.amount) return sum;

  if (item.coupon.type === "percent") {
    return sum + (
      item.discountPrice *
      item.quantity *
      item.coupon.amount
    ) / 100;
  }

  if (item.coupon.type === "fixed") {
    return sum + (
      item.coupon.amount * item.quantity
    );
  }

  return sum;

}, 0);

  const finalTotal = totalBeforePromo - couponDiscount;

  const youSaved = subtotal - finalTotal;

  return (
    <>
      <Helmet>

        <title>
          Shopping Cart | Prime Shoes
        </title>

        <meta
          name="description"
          content="View and manage your shopping cart at Prime Shoes. Update quantities, apply promo codes, and proceed to checkout easily. Enjoy exclusive offers on footwear, handbags, and accessories."
        />

        <meta
          name="keywords"
          content="Prime Shoes cart, shopping cart, checkout, promo codes, update cart, footwear shopping, handbags, accessories, Phagwara online store"
        />

      </Helmet>

      <div className="pcart-container">

        <div className="pcart-header">

          <h2>

            Shopping Cart{" "}

            {cartdata.length > 0 &&
              `(${cartdata.length} item${cartdata.length > 1 ? "s" : ""})`
            }

          </h2>

          <Link
            to="/products"
            className="pcart-shopmore-btn"
          >
            Shop More & Explore
          </Link>

        </div>

        {loading || !cartdata ? (

          <p className="pcart-loading">
            Loading cart...
          </p>

        ) : (

          <>
            <div className="pcart-table-wrapper">

              {cartdata.length === 0 ? (

                <p className="pcart-empty">
                  Your cart is empty.
                </p>

              ) : (

                <table className="pcart-table">

                  <thead>

                    <tr>
                      <th>Product</th>
                      <th>Price</th>
                      <th>Discount</th>
                      <th>Quantity</th>
                      <th>Total</th>
                      <th></th>
                    </tr>

                  </thead>

                  <tbody>

                    {cartdata.map((item, index) => (

                      <tr
                        key={item.variantId}
                        className="pcart-item"
                      >

                        <td className="pcart-product">

                          <img
                            src={
                              item?.image?.url
                                ? item.image.url
                                : `/uploads/${item.image}`
                            }
                            alt={item.title}
                            className="pcart-product-img"
                          />

                          <div className="pcart-product-details">

                            <h5>{item.title}</h5>

                            {item.color && (

                              <p
                                style={{
                                  fontSize: "13px",
                                  margin: "2px 0"
                                }}
                              >
                                Color: {item.color}
                              </p>

                            )}

                            {item.size && (

                              <p
                                style={{
                                  fontSize: "13px",
                                  margin: "2px 0"
                                }}
                              >
                                Size: {item.size}
                              </p>

                            )}

                            <div className="pcart-rating">

                              {[...Array(5)].map((_, i) => (

                                <FaStar
                                  key={i}
                                  color="#ffc107"
                                  style={{
                                    fontSize: "12px"
                                  }}
                                />

                              ))}

                            </div>

                            {item.coupon?.type === "percent" &&
                              item.coupon.amount && (

                                <span className="pcart-item-discount">
                                  -{item.coupon.amount}% OFF
                                </span>

                              )
                            }

                          </div>

                        </td>

                        <td className="pcart-price">

                          <span className="pcart-original">
                            ₹{item.originalPrice || item.price}
                          </span>

                        </td>

                        <td className="pcart-price-discount">
                          ₹{item.discountPrice}
                        </td>

                        <td className="pcart-quantity">

                          <div className="pcart-qty-controls">

                            <button
                              disabled={updating}
                              onClick={() =>
                                handleQtyChange(
                                  index,
                                  item.quantity > 1
                                    ? item.quantity - 1
                                    : 1
                                )
                              }
                            >
                              −
                            </button>

                            <input
                              type="text"
                              readOnly
                              value={item.quantity}
                            />

                            <button
                              disabled={updating}
                              onClick={() => {

                                if (
                                  item.quantity >= item.availableQuantity
                                ) {

                                  toast.warning(
                                    "Maximum stock reached"
                                  );

                                  return;

                                }

                                handleQtyChange(
                                  index,
                                  item.quantity + 1
                                );

                              }}
                            >
                              +
                            </button>

                          </div>

                        </td>

                     <td className="pcart-total">
  ₹
  {(
    item.discountPrice * item.quantity -
    (
      item.coupon?.type === "percent" &&
      item.coupon?.amount
        ? (
            item.discountPrice *
            item.quantity *
            item.coupon.amount
          ) / 100

      : item.coupon?.type === "fixed" &&
        item.coupon?.amount
        ? item.coupon.amount * item.quantity

      : 0
    )
  ).toFixed(2)}
</td>

                        <td className="pcart-remove">

                          <span
                            onClick={() => handleRemove(item)}
                          >
                            &times;
                          </span>

                        </td>

                      </tr>

                    ))}

                  </tbody>

                </table>

              )}

            </div>

            <div className="pcart-bottom">

              <div className="pcart-promo">

                <h4>Discount Codes</h4>

                <form onSubmit={handleApplyPromo}>

                  <input
                    type="text"
                    placeholder="Enter your coupon code"
                    value={promo}
                    onChange={(e) =>
                      setPromo(e.target.value)
                    }
                    disabled={
                      promoApplied ||
                      cartdata.length === 0
                    }
                  />

                  <button
                    type="submit"
                    disabled={
                      promoApplied ||
                      cartdata.length === 0
                    }
                  >
                    {promoApplied ? "Applied" : "Apply"}
                  </button>

                </form>

                {promoApplied && (

                  <p className="pcart-promo-success">
                    You’ve unlocked an exclusive offer!
                  </p>

                )}

              </div>

              <div className="pcart-totals">

                <h4>Cart Totals</h4>

                <ul>

                  <li>
                    Subtotal
                    <span>
                      ₹{subtotal.toFixed(2)}
                    </span>
                  </li>

                  {couponDiscount > 0 && (

                    <li>

                      Exclusive Discount{" "}

                      <span className="pcart-discount">
                        -₹{couponDiscount.toFixed(2)}
                      </span>

                    </li>

                  )}

                  <li>

                    You Saved

                    <span>
                      ₹{youSaved.toFixed(2)}
                    </span>

                  </li>

                  <li>

                    Total

                    <span>
                      ₹{finalTotal.toFixed(2)}
                    </span>

                  </li>

                </ul>

                {cartdata.length > 0 ? (

                  <button
                    className="pcart-checkout-btn"
                    onClick={() => {

                      sessionStorage.removeItem("buyNowMode");

                      sessionStorage.removeItem("buyNowItem");

                      navigate("/checkout", {
                        state: {
                          cartdata,
                          email,
                          finalTotal,
                          subtotal,
                          couponDiscount,
                          totalBeforePromo,
                        },
                      });

                    }}
                  >
                    Proceed to Checkout
                  </button>

                ) : (

                  <button
                    className="pcart-checkout-btn"
                    disabled
                  >
                    Cart is empty
                  </button>

                )}

              </div>

            </div>

          </>

        )}

      </div>
    </>
  );

};

export default Cart;
