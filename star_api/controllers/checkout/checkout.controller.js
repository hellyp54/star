const Stripe = require("stripe");
const { db } = require("../../models");
const apiResponse = require("../../utils/api.response");
const messages = require("../../json/message.json");
const { PAYMENT_STATUS } = require("../../json/enums.json");
const { createOrderFromCartItems, CartEmptyError, InsufficientStockError } = require("../../service/order.service.js");

// Lazily constructed: controllers/index.js requires every controller eagerly at
// boot, and `new Stripe(undefined)` throws synchronously — that would take the
// entire API down on startup any time STRIPE_SECRET_KEY isn't set yet, not just
// the checkout routes. Deferring construction to first use keeps the app bootable.
let stripeClient;
function getStripe() {
    if (!process.env.STRIPE_SECRET_KEY) {
        throw new Error("STRIPE_SECRET_KEY is not configured");
    }
    if (!stripeClient) stripeClient = new Stripe(process.env.STRIPE_SECRET_KEY);
    return stripeClient;
}

async function fulfillCheckoutSession(session) {
    // Stripe can deliver the same webhook event more than once — an order already
    // recorded against this session means it was already fulfilled.
    const alreadyFulfilled = await db.order.findOne({ where: { stripeSessionId: session.id } });
    if (alreadyFulfilled) return;

    const { userId, cartId, phone, address_line1, suburb, postcode, state_code, state_name, country } = session.metadata || {};
    if (!userId || !cartId) {
        console.error(`Stripe session ${session.id} completed without userId/cartId metadata`);
        return;
    }

    const user = await db.user.findOne({ where: { id: userId } });

    try {
        await createOrderFromCartItems({
            userId,
            user,
            cartId,
            addressFields: {
                email: session.customer_details?.email,
                phone,
                address_line1,
                suburb,
                postcode,
                state_code,
                state_name,
                country,
            },
            payment: {
                stripeSessionId: session.id,
                stripePaymentIntentId: session.payment_intent,
                paymentStatus: PAYMENT_STATUS.PAID,
                currency: session.currency,
                totalAmount: (session.amount_total || 0) / 100,
            },
        });
    } catch (err) {
        if (err instanceof CartEmptyError) {
            // createCheckoutSession blocks a second session from being created
            // while one is already open for the same cart (see below), so this
            // should be rare — but if it ever happens (e.g. the reuse check
            // raced with this exact webhook), there is no way to recover the
            // cart contents to build an order from. Surface loudly: the
            // customer WAS charged by Stripe for this session with no matching
            // order, and needs manual reconciliation/refund.
            console.error(`STRIPE SESSION ${session.id} PAID BUT NOT FULFILLED — cart ${cartId} was already empty. Needs manual review (possible refund).`);
            return;
        }
        if (err instanceof InsufficientStockError) {
            // Same situation as the CartEmptyError case above: Stripe already
            // charged the customer successfully. The best-effort check at
            // add-to-cart time can go stale if stock changed between then and
            // payment completing (e.g. another order took the last unit).
            // No automatic refund here — that's a business decision, not
            // something to do silently.
            console.error(`STRIPE SESSION ${session.id} PAID BUT NOT FULFILLED — insufficient stock for cart ${cartId}. Needs manual review (possible refund).`);
            return;
        }
        throw err;
    }
}

module.exports = exports = {

    // Builds a Stripe Checkout Session from the user's actual cart contents
    // (previously this hardcoded a single "Teezcot" line item and ignored the cart).
    createCheckoutSession: async (req, res) => {
        const {
            email, phone, address_line1, suburb, postcode, state_code, state_name, country,
            currency = "aud", shippingQuoteId,
        } = req.body;

        const cartItems = await db.cartItem.findAll({
            where: { userId: req.user.id },
            include: [
                {
                    model: db.product,
                    as: "product",
                    attributes: ["productName", "salesPrice", "mrp", "imageUrls"],
                },
                {
                    model: db.productVariantSize,
                    as: "variantSize",
                    required: false,
                    include: [{ model: db.productVariant, as: "variant" }],
                },
                {
                    model: db.cartItemPrinting,
                    as: "printingSelections",
                    required: false,
                    include: [{ model: db.printingOption, as: "printingOption" }],
                },
            ],
        });

        if (cartItems.length === 0) {
            return apiResponse.BAD_REQUEST({ res, message: messages.CART_NOT_FOUND });
        }

        const cartId = cartItems[0].cartId;

        // Optional — client selects a delivery option and passes the saved
        // quote's id. Scoped to this exact user AND cart so a caller can't
        // charge someone else's (or a different cart's) shipping quote onto
        // their own order. Client decision: if a delivery option was picked,
        // its cost is added to what Stripe actually charges — previously the
        // amount was calculated and saved but never collected from anyone.
        let shippingQuote = null;
        if (shippingQuoteId) {
            shippingQuote = await db.shippingQuote.findOne({
                where: { id: shippingQuoteId, userId: req.user.id, cartId },
            });
            if (!shippingQuote) {
                return apiResponse.BAD_REQUEST({ res, message: messages.SHIPPING_QUOTE_NOT_FOUND });
            }
        }

        const line_items = cartItems.map((item) => {
            const basePrice = parseFloat(item.product?.salesPrice ?? item.salesPrice);
            const printingSelections = item.printingSelections || [];
            const printingTotal = printingSelections.reduce(
                (sum, sel) => sum + parseFloat(sel.printingOption?.price || 0),
                0
            );
            const unitPrice = basePrice + printingTotal;

            const name = item.product?.productName || "Product";
            const variantLabel = [
                item.variantSize?.variant?.color ?? item.variant?.color,
                item.variantSize?.size ?? item.variant?.size,
            ].filter(Boolean).join(" / ");
            const printingLabel = printingSelections
                .map((sel) => sel.printingOption?.position)
                .filter(Boolean)
                .join(", ");

            const labelParts = [variantLabel, printingLabel].filter(Boolean).join(" | ");

            return {
                price_data: {
                    currency,
                    unit_amount: Math.round(unitPrice * 100),
                    product_data: {
                        name: labelParts ? `${name} (${labelParts})` : name,
                    },
                },
                quantity: item.qty,
            };
        });

        if (shippingQuote) {
            line_items.push({
                price_data: {
                    currency,
                    unit_amount: Math.round(parseFloat(shippingQuote.finalShipAmount) * 100),
                    product_data: { name: "Shipping" },
                },
                quantity: 1,
            });
        }

        // Confirmed live: two checkout sessions created back-to-back for the
        // same cart (double-clicked "Pay", two open tabs) each independently
        // charge the customer through Stripe, and each independently fulfills
        // into its own order once paid — two real charges, two orders, from
        // one cart. Unlike the webhook-side duplicate-order guard (which only
        // catches the *same* session firing twice), this has to be prevented
        // here, before Stripe charges anything a second time.
        //
        // The lock is held across the Stripe API call deliberately — a first
        // attempt that only locked the DB read-and-decide step (not the whole
        // thing) still let two concurrent requests both see "no active
        // session" before either had written one back. This is a low-frequency,
        // user-initiated action, not a hot path, so holding the row lock for
        // one Stripe round-trip is an acceptable, much simpler tradeoff than a
        // lock-free claim/retry protocol.
        const sessionInfo = await db.sequelize.transaction(async (transaction) => {
            const cart = await db.cart.findOne({
                where: { id: cartId },
                transaction,
                lock: transaction.LOCK.UPDATE,
            });

            if (cart.activeStripeSessionId) {
                const existing = await getStripe().checkout.sessions
                    .retrieve(cart.activeStripeSessionId)
                    .catch(() => null);
                // Only reuse if the shipping selection hasn't changed since that
                // session was created — otherwise a customer who goes back and
                // picks (or changes) a delivery option would silently be handed
                // the old session, still charging the old amount.
                const sameShipping = (existing?.metadata?.shippingQuoteId || "") === (shippingQuoteId || "");
                if (existing && existing.status === "open" && sameShipping) {
                    return { sessionId: existing.id, url: existing.url };
                }
            }

            const session = await getStripe().checkout.sessions.create({
                payment_method_types: ["card"],
                mode: "payment",
                customer_email: email,
                success_url: `${process.env.FRONTEND_SUCCESS_URL}?session_id={CHECKOUT_SESSION_ID}`,
                cancel_url: process.env.FRONTEND_CANCEL_URL,
                line_items,
                // Cart is only emptied once the webhook confirms payment, so everything
                // fulfillment needs travels here rather than being guessed at afterwards.
                metadata: {
                    userId: req.user.id,
                    cartId,
                    shippingQuoteId: shippingQuoteId || "",
                    phone: phone || "",
                    address_line1: address_line1 || "",
                    suburb: suburb || "",
                    postcode: postcode || "",
                    state_code: state_code || "",
                    state_name: state_name || "",
                    country: country || "",
                },
            });

            await cart.update({ activeStripeSessionId: session.id }, { transaction });

            return { sessionId: session.id, url: session.url };
        });

        return apiResponse.OK({
            res,
            message: messages.SUCCESS,
            data: sessionInfo,
        });
    },

    // Stripe posts here directly. Signature verification needs the untouched raw
    // body, so app.js mounts this route with express.raw() ahead of express.json().
    handleStripeWebhook: async (req, res) => {
        const signature = req.headers["stripe-signature"];
        let event;

        try {
            event = getStripe().webhooks.constructEvent(req.body, signature, process.env.STRIPE_WEBHOOK_SECRET);
        } catch (err) {
            console.error("Stripe webhook signature verification failed:", err.message);
            return res.status(400).send(`Webhook Error: ${err.message}`);
        }

        if (event.type === "checkout.session.completed") {
            try {
                await fulfillCheckoutSession(event.data.object);
            } catch (err) {
                console.error("Failed to fulfill checkout session:", err);
                // Non-2xx tells Stripe to retry delivery later.
                return res.status(500).send("Fulfillment error");
            }
        }

        return res.status(200).json({ received: true });
    },
};
