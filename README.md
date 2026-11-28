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

