Virar Organics – Online Store and Mini CRM
Project links
- Live application: https://stunning-bienenstitch-a8c8e2.netlify.app
- GitHub repository: https://github.com/Priyaajn/virar-organics
The admin panel is accessed through the deployed application. Use the application's admin login flow and the test credentials listed below.
1. Project overview
Virar Organics is a MERN-stack e-commerce application with an admin panel and a mini CRM for bulk-order enquiries. The customer-facing application is intended to support product discovery, customer accounts, cart and checkout, order history, and bulk enquiries. The administrative side supports product and order management, while the CRM tracks enquiries as leads with statuses, notes and follow-up dates.
2. Technology stack
- Frontend: React.js
- Backend: Node.js and Express.js
- Database: MongoDB
- API: REST API
- Deployment: Netlify frontend (live URL above)
- Payment: Razorpay test mode and/or Cash on Delivery, according to the configured application
Use the exact package scripts, folder names, route names and environment variable names present in the source repository.
3. Assignment functionality
Customer store
1. Product listing with categories and search.
2. Product detail information including price and stock status.
3. Customer sign-up and login.
4. Cart and checkout with delivery address.
5. Payment through a gateway in test mode and Cash on Delivery, as configured.
6. My Orders page showing order status.
7. Bulk Order Enquiry form collecting name, phone, email, product, quantity and message.
Admin panel and mini CRM
1. Product create, edit, delete and stock management.
2. Order listing and status updates: Pending → Paid → Shipped → Delivered, or Cancelled.
3. Stock restoration when an order is cancelled; restoration must happen only once.
4. Every bulk enquiry should create a lead.
5. Lead status flow: New → Contacted → Converted or Lost.
6. Lead notes, follow-up date and Today's follow-ups list.
7. Dashboard metrics: total orders today, revenue this month and number of new leads.
8. Admin has full access. Sales Executive is restricted to lead management; role restrictions must be enforced by backend/API authorization.
4. Test login details
Role	Email	Password
Admin	admin@gmail.com	admin@123
Sales Executive	sale@gmail.com	sale@123


A customer can register using the sign-up page on the live application. No pre-created customer account has been confirmed, so no unverified customer credentials are listed here.

These are assessment credentials only. Do not use these passwords for production accounts.
5. Database design
The application uses MongoDB. The logical records required for this task are:
- User: name, email, phone, securely hashed password and role (customer/admin/sales).
- Product: product name, description, category, price, image information and stock quantity.
- Order: customer reference, items, quantities, delivery address, total amount, payment status, order status and gateway references.
- Lead: enquiry contact details, product and quantity requested, message, lead status, assigned staff member, notes and follow-up date.
- Payment/Webhook event (recommended): gateway payment/event identifier and processing state to support duplicate-event protection.
Use the actual model and field names from the codebase when describing the implementation.
6. Problem 1 – Prevent overselling of the last item
Problem
Two customers may attempt to buy the last unit at nearly the same time. A separate stock read followed by a later update can allow both requests to observe stock as available.
Approach
Make the stock check and decrement a single atomic database operation. For example, with Mongoose:
const updatedProduct = await Product.findOneAndUpdate(
  { _id: productId, stock: { $gte: quantity } },
  { $inc: { stock: -quantity } },
  { new: true }
);

if (!updatedProduct) {
  throw new Error("Insufficient stock");
}
MongoDB atomically evaluates the filter and applies the update to one product document. When two requests compete for the final unit, only one can successfully decrement it. The other request receives no matching document and should be rejected as out of stock.

For orders containing multiple products, use a MongoDB transaction to reserve all items and create the order together. If any item cannot be reserved, abort the transaction so partial stock changes are rolled back. On cancellation, restore stock only after a guarded one-time status transition to Cancelled.
7. Problem 2 – Payment succeeds but the browser closes
Problem
The customer may complete payment and close the browser before returning to the store. The order must not rely only on a frontend success redirect.
Approach
Use a payment-provider server-to-server webhook:
1. Configure the webhook URL and a dedicated webhook secret in the payment provider dashboard.
2. Preserve the raw request body and verify the provider signature before processing the event.
3. Confirm that the event represents successful payment.
4. Validate the order/payment reference, amount and currency.
5. Update the matching order to Paid on the backend.
6. Store the gateway event/payment ID and make the handler idempotent so duplicate deliveries do not process the same payment twice.
For Razorpay, signature verification uses HMAC SHA-256 with the webhook secret and is compared with the x-razorpay-signature header. The webhook route must use the exact raw request body for verification. The database update should guard against an order already marked Paid or an event already processed.
8. Local setup
Prerequisites: Node.js, npm, Git and a MongoDB Atlas connection string or local MongoDB instance.

Typical setup:
git clone https://github.com/Priyaajn/virar-organics
cd virar-organics

# Install dependencies in the backend folder
cd backend
npm install

# Configure backend environment variables and run
# the script defined in backend/package.json

# Install dependencies in the frontend folder
cd ../frontend
npm install

# Configure frontend API URL and run
# the script defined in frontend/package.json
The exact folder names and scripts may differ; follow the repository's package files. Typical environment configuration includes MongoDB URI, JWT secret, frontend origin/CORS settings, payment gateway credentials, webhook secret and email credentials if used. Keep all secrets in environment variables and never commit them to Git.
9. Sample data requested
The assignment asks for at least:
- 10 products
- 5 leads
- 3 orders
Confirm that these records are present in the deployed database before the evaluator tests the application.
10. Part 4 – Written answers
(a) GoDaddy domain, Hostinger hosting and email, but emails go to spam
I would first check DNS and confirm that the MX records point to Hostinger's mail service. I would add an SPF record authorising the correct sending servers and enable DKIM signing for outgoing mail. I would configure DMARC with a suitable policy and reporting address, and make sure the From domain aligns with SPF or DKIM. I would check SMTP host, port, TLS and authentication settings. I would also review domain and sending IP reputation, check blacklists, test messages with a mail diagnostic service and review DMARC reports. I would avoid sudden bulk sending and keep email content and recipient lists clean.
(b) 502 Bad Gateway during a sale
First, I would confirm the issue and identify which pages and users are affected. I would check the hosting provider's status and inspect reverse-proxy and application logs around the time the error started. I would confirm that the Node.js server is running, listening on the expected port and reachable by the proxy. I would check recent deployments, environment variables, database connectivity and external services used during checkout. I would review CPU, memory, disk usage and connection limits to identify possible overload. If a recent release caused the issue, I would roll back to the last stable version. After recovery, I would test shopping and checkout and continue monitoring logs and resource usage.
(c) What is unfinished and what would be improved with more time?
With more time, I would expand automated testing, especially for simultaneous checkout requests, order cancellation and payment webhook retries. I would add structured application logs and monitoring so production issues can be diagnosed faster. I would improve input validation, API rate limiting, error handling and the audit history for order and lead updates. I would also run load tests around checkout and review the application on more screen sizes. I would use final testing to identify and document any remaining gaps rather than describe an untested feature as complete.
11. Final verification checklist
- [ ] Live application opens successfully.
- [ ] Admin login works.
- [ ] Sales Executive login works and is restricted to leads.
- [ ] Customer can register and sign in.
- [ ] Product listing, search and categories work.
- [ ] Cart and checkout work.
- [ ] Order status and cancellation behaviour work.
- [ ] Bulk enquiry creates a lead.
- [ ] Lead status, notes and follow-up date can be updated.
- [ ] Dashboard metrics display the expected values.
- [ ] Sample data includes at least 10 products, 5 leads and 3 orders.
- [ ] Stock concurrency and payment webhook behaviour have been tested.
- [ ] Demo video is accessible to reviewers.
Submission: Priya Jain
Role: Full Stack Developer – Practical Task
Company: Benzene Corporation
