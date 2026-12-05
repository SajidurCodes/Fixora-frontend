# API coverage

Paths below use the backend prefix `/api/v1`. The browser uses a same-origin proxy. Stripe delivers the signed webhook directly to the backend.

| Operation | Method and path | Frontend workflow |
|---|---|---|
| auth.register | `POST /auth/register` | Customer registration or technician application |
| auth.login | `POST /auth/login` | Email sign-in |
| auth.google | `POST /auth/google` | Google sign-in button |
| auth.refresh | `POST /auth/refresh-token` | Automatic session renewal |
| auth.logout | `POST /auth/logout` | Workspace sign out |
| auth.verifyEmail | `POST /auth/email-verifications` | Verify email screen |
| auth.forgot | `POST /auth/password-reset-requests` | Forgot password screen |
| auth.reset | `POST /auth/password-resets` | Reset password screen |
| user.me | `GET /users/me` | Workspace session and profile |
| user.updateMe | `PATCH /users/me` | Account profile editor |
| address.list | `GET /addresses` | Saved addresses |
| address.create | `POST /addresses` | Saved addresses |
| address.update | `PATCH /addresses/:id` | Saved addresses |
| address.drop | `DELETE /addresses/:id` | Saved addresses |
| category.list | `GET /categories` | Admin catalog or service category filter |
| category.create | `POST /categories` | Admin catalog or service category filter |
| category.update | `PATCH /categories/:id` | Admin catalog or service category filter |
| category.drop | `DELETE /categories/:id` | Admin catalog or service category filter |
| service.list | `GET /services` | Service catalog or admin service editor |
| service.detail | `GET /services/:id` | Service catalog or admin service editor |
| service.create | `POST /services` | Service catalog or admin service editor |
| service.update | `PATCH /services/:id` | Service catalog or admin service editor |
| service.drop | `DELETE /services/:id` | Service catalog or admin service editor |
| technician.list | `GET /technicians` | Technician directory |
| technician.detail | `GET /technicians/:id` | Technician directory |
| technician.reviews | `GET /technicians/:id/reviews` | Technician public profile |
| technician.update | `PATCH /technicians/me` | Professional settings |
| technician.resubmit | `POST /technicians/me/documents` | Rejected application document upload |
| booking.create | `POST /bookings` | Book a service |
| booking.list | `GET /bookings` | Booking list or visit detail |
| booking.detail | `GET /bookings/:id` | Booking list or visit detail |
| booking.assign | `PATCH /bookings/:id/assignment` | Booking list or visit detail |
| booking.schedule | `PATCH /bookings/:id/schedule` | Booking list or visit detail |
| booking.status | `PATCH /bookings/:id/status` | Booking list or visit detail |
| booking.media | `POST /bookings/:id/media` | Booking list or visit detail |
| payment.initiate | `POST /payments` | Completed booking checkout |
| payment.list | `GET /payments` | Payments workspace |
| payment.detail | `GET /payments/:id` | Payments workspace |
| payment.webhook | `POST /payments/webhook` | Stripe to backend only. The checkout return screen reads the resulting payment state. |
| payment.refund | `POST /payments/:id/refunds` | Admin payment detail |
| review.create | `POST /bookings/:id/review` | Paid booking review controls |
| review.update | `PATCH /bookings/:id/review` | Paid booking review controls |
| review.drop | `DELETE /bookings/:id/review` | Paid booking review controls |
| dispute.create | `POST /bookings/:id/disputes` | Booking dispute form or disputes workspace |
| dispute.list | `GET /disputes` | Booking dispute form or disputes workspace |
| dispute.update | `PATCH /disputes/:id` | Booking dispute form or disputes workspace |
| admin.users | `GET /admin/users` | Admin user management |
| admin.role | `PATCH /admin/users/:id/role` | Admin user management |
| admin.ban | `PATCH /admin/users/:id/ban` | Admin user management |
| admin.drop | `DELETE /admin/users/:id` | Admin user management |
| admin.technicians | `GET /admin/technicians` | Technician applications |
| admin.technician | `GET /admin/technicians/:id` | Application detail and signed documents |
| admin.verify | `PATCH /admin/technicians/:id/verification` | Application review |
| admin.stats | `GET /admin/dashboard-stats` | Admin overview |
| admin.logs | `GET /admin/audit-logs` | Audit history |
