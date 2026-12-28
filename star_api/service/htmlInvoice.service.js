function generateInvoiceHTML({ invoiceDetails, customerDetails, items, totalAmount }) {
    console.log("🚀 ~ generateInvoiceHTML ~ items:", items)
    let itemsHTML = items.map(item => `
        <tr>
            <td>${items.indexOf(item) + 1}</td>
            <td>${item.itemName}</td>
            <td>${item.quantity}</td>
            <td>${item.weight} ${item.weightUnit}</td>
            <td>${item.HSNCODE}</td>
            <td>${item.SGST}</td>
            <td>${item.CGST}</td>
            <td>${item.taxAmount}</td>
            <td>${item.rate}</td>
            <td>${item.total}</td>
        </tr>
    `).join('');

    return `
       <!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Invoice</title>
    <style>
        @media print {
            @page {
                size: A4;
                margin: 6mm; /* Reduced the margin for printing */
            }
            body {
                margin: 0;
            }
        }
        body {
            font-family: Arial, sans-serif;
            margin: 0;
            padding: 0; /* Removed extra padding */
        }
        .container {
            width: 100%;
            max-width: 780px; /* Adjusted max width slightly */
            margin: 0 auto;
            border: 1px solid #ddd;
            padding: 10px; /* Reduced padding inside the main box */
            box-sizing: border-box;
        }
        h2 {
            text-align: center;
            margin-bottom: 10px; /* Reduced space */
        }
        .header {
            display: flex;
            justify-content: space-between;
            margin-bottom: 10px; /* Reduced space */
        }
        .header div {
            width: 48%;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 10px; /* Reduced space */
            table-layout: fixed;
        }
        table, th, td {
            border: 1px solid #000;
            word-wrap: break-word;
        }
        th, td {
            padding: 8px; /* Reduced padding */
            text-align: left;
            font-size: 13px;
        }
        .total {
            text-align: right;
        }
        .bold {
            font-weight: bold;
        }
    </style>
</head>
<body>

<div class="container">
    <h2>Invoice</h2>

    <div class="header">
        <div class="order-details">
            <p><strong>Order No:</strong> ${invoiceDetails?.orderNo}</p>
            <p><strong>Order Date:</strong> ${invoiceDetails?.orderDate}</p>
            <p><strong>Order Status:</strong> ${invoiceDetails?.orderStatus}</p>
        </div>
        <div class="customer-details">
            <p><strong>Name:</strong> ${customerDetails?.customerName}</p>
            <p><strong>Contact Number:</strong> ${customerDetails?.contactNumber}</p>
            <p><strong>Email: </strong> ${customerDetails?.email}</p>
            <p><strong>Address:</strong> ${customerDetails?.address}</p>
        </div>
    </div>

    <table>
        <thead>
            <tr>
                <th>Sr.No.</th>
                <th>Item Name (Item Code)</th>
                <th>Quantity</th>
                <th>Weight (Unit)</th>
                <th>HSN Code</th>
                <th>SGST (%)</th>
                <th>CGST (%)</th>
                <th>Tax Amount</th>
                <th>Rate</th>
                <th>Total</th>
            </tr>
        </thead>
        <tbody>
            ${itemsHTML}
        </tbody>
    </table>

    <div class="total-section">
        <p class="total bold">Sub Total: ₹ ${totalAmount}</p>
        <p class="total">Shipping Charge: ₹ 0.00</p>
        <p class="total bold">Grand Total: ₹ ${totalAmount}</p>
    </div>
</div>

</body>
</html>
    `;
}

module.exports = { generateInvoiceHTML };