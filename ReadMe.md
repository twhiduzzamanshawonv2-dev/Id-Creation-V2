# User Account Creation Information Collection System

A centralized web-based system designed to replace manual Excel-based user information collection. The system provides structured user registration, automated data formatting, strict validation rules, Bangladesh location cascading dropdowns, live preview before submission, an Admin User Directory with multi-field search/filtering, and Excel export capability.

---

## 🌟 Key Features

### 1. Structured 5-Section User Registration Form
- **Personal Information**: Full Name, Father's Name, Mother's Name, Date of Birth, User Photo.
- **Contact Information**: Mobile Number, Email.
- **Location Information**: Cascading, searchable **multi-select** fields (**Division → District → Upazila → Thana**) covering all 8 Bangladesh divisions. Each level supports selecting multiple locations at once (chips + Select All/Clear All + live count), with lower levels showing the union of children across every selected parent and auto-pruning choices that become invalid when a parent selection changes.
- **Employment / Role Information**: Designation (admin configurable), Role (admin configurable: BP, SUP, MC, Admin, Manager, Other), Report To (real-time searchable user selector).
- **NID & Documents**: NID Number (numeric validation), NID Front Side Image, NID Back Side Image.
- Modern card-based layout with leading icons on inputs, live valid/invalid field styling, tooltips on non-obvious fields, and a fully responsive grid (desktop/tablet/mobile).

### 2. Standardized Auto Name Formatting (Title Case) & Special Character Restriction
- Restricts name fields to English letters and spaces only.
- Automatically strips dots (`.`), commas (`,`), numbers, and all special characters (`@`, `#`, `$`, `%`, `!`, `-`, `/`, etc.) in real-time.
- Automatically transforms entered names into standard Title Case before saving:
  - Input: `MD., RAHIM #123 UDDIN` → Output: `Md Rahim Uddin`
  - Input: `rahim, uddin` → Output: `Rahim Uddin`
- Applied automatically to: `Name`, `Father's Name`, `Mother's Name`, and User Quick Edit Modal.

### 3. Strict Validation & Duplicate Prevention
- **Mobile Validation**: Validates 11-digit Bangladesh mobile numbers (`013`-`019` prefixes).
- **Email Validation**: Validates standard email format (`name@example.com`); rejects missing `@`, missing domain, missing TLD, and spaces.
- **NID Validation**: Validates numeric format (10, 13, or 17 digits).
- **Duplicate Check**: Prevents registration if a user with the same Mobile Number or NID Number already exists in the system.
- **Image Validation**: Restricts upload to JPG, JPEG, and PNG formats up to 5MB, providing immediate preview thumbnails.

### 4. Data Preview Step Before Submission
- Allows users to review all entered fields and uploaded photo thumbnails in a dedicated summary window before final submission.
- **Edit Option**: Returns to the form to modify fields.
- **Submit Option**: Saves the record to persistent database storage.

### 5. Admin Directory & Management Panel
- **User Table**: Displays all registered users with Unique User ID (`USR-2026-XXXX`), profile avatars, contact details, roles, location hierarchy, status badges, and creation dates.
- **Search & Multi-Filtering**: Search keywords across Name, Mobile, NID, and Location, or filter by Division, District, Upazila, Thana, Designation, Role, and Status.
- **Status Toggle**: Easily activate or deactivate user accounts.
- **Detail Viewer & Lightbox**: View full profile and uploaded NID front/back images.

### 6. Excel (.xlsx) Export
- Instant client-side Excel export generating structured `.xlsx` files with all 19 specified columns:
  `Division | District | Upazila | Thana | Name | Father's Name | Mother's Name | Mobile Number | Email | Date of Birth | Designation | Role | Report To | NID Number | NID Front Side Image | NID Back Side Image | User Photo | Status | Created Date`
- Multi-selected locations are exported into a single cell per column, comma-separated (e.g. `Dhaka, Gazipur, Narayanganj`). Legacy records saved before multi-select was added (a single string per location field) export unchanged.

---

## 📁 File Structure

- [index.html](file:///f:/UBL/Id_Creation/index.html) - Application SPA HTML structure with semantic sections and modals.
- [styles.css](file:///f:/UBL/Id_Creation/styles.css) - Vanilla CSS design system, cards, glassmorphism UI, responsive layouts, badges, and animations.
- [js/bd-locations.js](file:///f:/UBL/Id_Creation/js/bd-locations.js) - Complete Bangladesh location hierarchy data.
- [js/validation.js](file:///f:/UBL/Id_Creation/js/validation.js) - Title Case formatter, BD mobile validator, email validator, NID validator, and image file checker.
- [js/multiselect.js](file:///f:/UBL/Id_Creation/js/multiselect.js) - Generic reusable multi-select component (search, checkbox list, chips, Select All/Clear All) used by the cascading Location fields.
- [js/storage.js](file:///f:/UBL/Id_Creation/js/storage.js) - Data persistence layer (LocalStorage/IndexedDB) with initial seed data and duplicate check logic.
- [js/app.js](file:///f:/UBL/Id_Creation/js/app.js) - Application logic, event listeners, cascading multi-select location logic, searchable dropdown, preview modal, admin filters, and Excel export.

---

## 🚀 How to Run

1. Open `index.html` directly in any web browser (Google Chrome, Microsoft Edge, Firefox, etc.).
2. No backend installation or terminal command required.
3. Test registering a new user or exploring the Admin Dashboard!