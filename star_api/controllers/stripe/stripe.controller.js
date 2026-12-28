const Stripe = require("stripe");

// Lazy for the same reason as controllers/checkout/checkout.controller.js —
// controllers/index.js requires every controller eagerly at boot, and
// `new Stripe(undefined)` throws synchronously.
let stripeClient;
function getStripe() {
    if (!process.env.STRIPE_SECRET_KEY) {
        throw new Error("STRIPE_SECRET_KEY is not configured");
    }
    if (!stripeClient) stripeClient = new Stripe(process.env.STRIPE_SECRET_KEY);
    return stripeClient;
}

const currencySymbols = {
    aud: 'A$', usd: '$', eur: '€', inr: '₹', gbp: '£'
};

function formatAmount(amount, currency = 'usd') {
    const cur = (typeof currency === 'string') ? currency.toLowerCase() : 'usd';
    const symbol = currencySymbols[cur] || '';
    return `${symbol}${(amount / 100).toFixed(2)}`;
}

module.exports = exports = {

    // Moved out of routes/stripeSummary.routes.js — every other module in
    // this codebase separates routes (wiring) from controllers (logic), and
    // this was the one place ~130 lines of business logic lived directly in
    // a route file instead.
    getTransactionsSummary: async (req, res) => {
        try {
            const { limit = 50, starting_after, start_date, end_date } = req.query;

            const listParams = {
                limit: parseInt(limit),
                starting_after: starting_after || undefined,
                created: {},
            };

            if (start_date) listParams.created.gte = parseInt(start_date);
            if (end_date) listParams.created.lte = parseInt(end_date);
            if (Object.keys(listParams.created).length === 0) delete listParams.created;

            const transactionsRes = await getStripe().balanceTransactions.list(listParams);
            const allTransactions = transactionsRes.data;

            // balanceTransactions don't include metadata — fetch the related
            // charge for each one to get a human-readable description.
            const filteredTransactions = [];

            for (const txn of allTransactions) {
                if (!txn.source) continue;

                const charge = await getStripe().charges.retrieve(txn.source).catch(() => null);
                if (!charge) continue;

                filteredTransactions.push({
                    id: txn.id,
                    type: txn.type,
                    amount: formatAmount(txn.amount, txn.currency),
                    net: formatAmount(txn.net, txn.currency),
                    fee: formatAmount(txn.fee, txn.currency),
                    description: charge.description || 'Order payment',
                    created: new Date(txn.created * 1000).toISOString(),
                });
            }

            let totalCredited = 0;
            let totalDebited = 0;
            let totalRefunded = 0;

            filteredTransactions.forEach(txn => {
                const amount = parseFloat(txn.amount.replace(/[^0-9.-]+/g, ""));
                if (txn.type === 'refund') {
                    totalRefunded += Math.abs(amount);
                    totalDebited += Math.abs(amount);
                } else if (amount > 0) {
                    totalCredited += amount;
                } else if (amount < 0) {
                    totalDebited += Math.abs(amount);
                }
            });

            const currency = allTransactions[0]?.currency || 'aud';
            const balanceAmount = totalCredited - totalDebited;

            res.json({
                success: true,
                balance_amount: formatAmount(balanceAmount * 100, currency),
                currency,
                summary: {
                    total_credited: formatAmount(totalCredited * 100, currency),
                    total_debited: formatAmount(totalDebited * 100, currency),
                    total_refunded: formatAmount(totalRefunded * 100, currency),
                },
                transactions: filteredTransactions,
                has_more: transactionsRes.has_more,
                next_starting_after: transactionsRes.has_more
                    ? allTransactions[allTransactions.length - 1].id
                    : null,
            });
        } catch (error) {
            console.error('Stripe summary error:', error);
            res.status(500).json({
                success: false,
                message: 'Failed to fetch Stripe transaction summary',
                error: error.message,
            });
        }
    },
};
