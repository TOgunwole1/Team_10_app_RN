# AI Helper Knowledge Base (Alpha)

Source docs: `02 CSE 3310 SRA Document Increment 2.txt`, `CSE 3310 UML - Increment 1 Delivery - Team 10 - Spring 2026.txt`

## Roles

- Customer: browse/search listings, view product pages, purchase with mock payment, recover password, edit profile.
- Creator: create/manage listings (basics, media, pricing), view analytics signals.
- Admin: moderate users/listings; enforce policies.
- Auth: login/registration with role selection; password reset.

## Business Objectives (Key Points)

- Registration captures name, phone, email, address, age, gender (optional), username, password, role.
- Login requires user db + password manager; supports forgot password.
- Transactions collect card number, name, CVV, expiry, billing address; confirm purchase.
- Authorization uses role credentials (user/publisher) to gate actions.
- Marketplace shows thumbnails, price, publisher, add-to-cart, confirmation, thank-you.

## System Objectives

- Android mobile app; Gmail service for email; email alerts included.

## Flows / Requirements

- Registration: form validation (unique username), email confirmation.
- Login: username/password; forgot-password sends reset link.
- Purchase: mock payment flow; receipt/confirmation page.
- Marketplace: browse categories, search/filter, view item, demo (when available), add to cart, checkout.
- Creator listing: submit product info, publish/manage pages.
- Admin: remove inappropriate products/users.

## Diagrams (from UML doc)

- Class/Use case: Consumer, Creator, Admin, Marketplace, Auth, Transaction systems.
- STD: login/registration, search; Activity: payment.

## Support / AI Helper Notes

- AI helper pairs the in-app knowledge base with Gemini responses for broader questions.
- AI helper can answer FAQs, policies, flows, and troubleshooting based on above objectives.
- For anything requiring human support, offer to log a ticket (future) or redirect to help form when available.
