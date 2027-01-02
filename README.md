# Storbit

Storbit is a secure, responsive file-management dashboard built with Next.js and Appwrite. It lets users sign in with email OTP, upload files, organize them by type, search and sort their library, share files with other users, and manage storage from a visual usage dashboard.

## Features

- Email OTP authentication for sign-up and sign-in
- Secure, server-side Appwrite session handling
- Drag-and-drop file uploads with a 50 MB file-size limit
- File categories for documents, images, media, and other files
- Search, sorting, renaming, sharing, downloading, and deletion
- Storage usage overview and recent-file dashboard
- Responsive desktop and mobile navigation
- TypeScript and server actions throughout the application

## Tech Stack

- [Next.js 16](https://nextjs.org/) and React 19
- [Appwrite](https://appwrite.io/) for authentication, databases, and storage
- [Tailwind CSS 4](https://tailwindcss.com/)
- [shadcn/ui](https://ui.shadcn.com/) and [Base UI](https://base-ui.com/)
- [React Hook Form](https://react-hook-form.com/) and [Zod](https://zod.dev/)
- [Recharts](https://recharts.org/) for storage visualization
- [react-dropzone](https://react-dropzone.js.org/) for uploads

## Getting Started

### Prerequisites

- Node.js 20 or newer
- npm
- An Appwrite Cloud project or self-hosted Appwrite instance

### 1. Clone and install

```bash
git clone https://github.com/ad1tya-dewangan/storbit.git
cd storbit
npm install
```

### 2. Create an Appwrite project

1. Create a project in Appwrite.
2. Add `http://localhost:3000` as a web app platform.
3. Enable **Email OTP** authentication.
4. Create a database and the collections described below.
5. Create a storage bucket for uploaded files.

### 3. Configure environment variables

Copy the example file:

```bash
cp .env.example .env.local
```

Then replace the placeholder values:

| Variable | Description |
| --- | --- |
| `NEXT_PUBLIC_APPWRITE_ENDPOINT` | Appwrite API endpoint, for example `https://cloud.appwrite.io/v1` |
| `NEXT_PUBLIC_APPWRITE_PROJECT` | Appwrite project ID |
| `NEXT_PUBLIC_APPWRITE_DATABASE` | Database ID |
| `NEXT_PUBLIC_APPWRITE_USERS_COLLECTION` | Users collection ID |
| `NEXT_PUBLIC_APPWRITE_FILES_COLLECTION` | Files collection ID |
| `NEXT_PUBLIC_APPWRITE_BUCKET` | Storage bucket ID |
| `NEXT_APPWRITE_SECRET_KEY` | Appwrite API key used by server-side actions |

Create the API key with the permissions required for user, database, and storage operations. Keep `NEXT_APPWRITE_SECRET_KEY` private and never expose it through a `NEXT_PUBLIC_` variable.

### 4. Appwrite schema

#### Users collection

Create these attributes:

| Attribute | Type | Required |
| --- | --- | --- |
| `fullName` | String | Yes |
| `email` | Email | Yes |
| `avatar` | URL | Yes |
| `accountId` | String | Yes |

An index on `email` is recommended for account lookup.

#### Files collection

Create these attributes:

| Attribute | Type | Required |
| --- | --- | --- |
| `type` | String | Yes |
| `name` | String | Yes |
| `url` | URL | Yes |
| `extension` | String | Yes |
| `size` | Integer | Yes |
| `owner` | String or relationship | Yes |
| `accountId` | String | Yes |
| `users` | String array | No |
| `bucketFileId` | String | Yes |

Recommended indexes:

- `owner`
- `type`
- `name`
- `users`

The storage bucket should allow file uploads and reads needed by the configured users. Configure collection and bucket permissions according to your Appwrite deployment and security requirements.

## Development

Start the local development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Available Scripts

```bash
npm run dev    # Start the Next.js development server
npm run build  # Create a production build
npm run start  # Run the production build
npm run lint   # Run ESLint
```

## Usage

1. Create an account or sign in with your email address.
2. Enter the OTP sent to your email.
3. Upload files through the dashboard upload button.
4. Browse files by document, image, media, or other category.
5. Search, sort, rename, share, download, or delete files from the file menu.

The dashboard displays recent uploads and calculates storage usage across all uploaded file types.

## Project Structure

```text
app/
  (auth)/                 Authentication pages and layout
  (root)/                 Protected dashboard and file-category pages
components/
  ui/                     Reusable UI primitives
  ActionDropdown.tsx      File actions menu
  FileUploader.tsx        Drag-and-drop uploader
lib/
  actions/                Server actions for users and files
  appwrite/               Appwrite clients and configuration
  utils.ts                Shared formatting and file helpers
public/assets/            Icons and dashboard images
```

## Deployment

Build the application locally before deploying:

```bash
npm run build
```

Configure the same environment variables used in `.env.local` in your hosting provider. When deploying outside localhost, add the production domain as an Appwrite web platform and update Appwrite authentication and permissions for that origin.

## Security

- Never commit `.env.local` or API keys.
- Rotate any API key that is accidentally exposed.
- Use server-only keys only in server-side code.
- Review Appwrite collection and bucket permissions before production use.
