# Secure File Transfer Application

A Next.js 15 application for secure file sharing with automatic expiration, built with TypeScript, Clerk authentication, Cloudflare R2 storage, and Neon PostgreSQL.

## Features

- **Authentication**: Clerk-powered auth with role-based access (admin/client)
- **File Upload**: Drag-and-drop uploads with validation and security checks
- **Auto-Expiry**: Files automatically delete after 24 hours
- **Project Management**: Organized file sharing by projects
- **Admin Panel**: Create clients and manage projects
- **Security**: File type validation, size limits, and secure presigned URLs
- **Real-time**: Live countdown timers for file expiration

## Tech Stack

- **Frontend**: Next.js 15 with App Router, TypeScript, Tailwind CSS
- **Authentication**: Clerk
- **Database**: Neon PostgreSQL with Drizzle ORM
- **File Storage**: Cloudflare R2 (S3-compatible)
- **Deployment**: Vercel with cron jobs for cleanup

## Setup Instructions

### 1. Environment Variables

Copy `.env.local` and configure the following:

```bash
# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up

# Database (Neon)
DATABASE_URL=postgresql://username:password@hostname/database

# Cloudflare R2
R2_ACCESS_KEY_ID=your_r2_access_key_id
R2_SECRET_ACCESS_KEY=your_r2_secret_access_key
R2_BUCKET_NAME=your_bucket_name
R2_ENDPOINT=https://your-account.r2.cloudflarestorage.com
R2_PUBLIC_URL=https://your-custom-domain.com

# Cron Job Security
CRON_SECRET=your_secure_random_cron_secret_here

# Clerk Webhook (for user sync)
CLERK_WEBHOOK_SECRET=whsec_your_webhook_secret_here
```

### 2. Database Setup

```bash
# Install dependencies
npm install

# Generate database schema
npx drizzle-kit generate

# Run migrations
npx drizzle-kit migrate
```

### 3. Clerk Configuration

1. Create a Clerk application at [clerk.com](https://clerk.com)
2. Configure sign-in/sign-up pages
3. Set up webhook endpoint: `/api/webhooks/clerk`
4. Add webhook secret to environment variables

### 4. Cloudflare R2 Setup

1. Create an R2 bucket in Cloudflare dashboard
2. Generate API keys with R2 permissions
3. Configure CORS policy for your domain
4. Add credentials to environment variables

### 5. Create First Admin User

After deployment, manually update a user's role to 'admin' in the database:

```sql
UPDATE users SET role = 'admin' WHERE clerk_id = 'your_clerk_user_id';
```

## Development

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

## Deployment

1. Deploy to Vercel
2. Add environment variables in Vercel dashboard
3. Configure Clerk webhook URL
4. Set up cron job authorization header: `Authorization: Bearer ${CRON_SECRET}`

## File Security

- Maximum file size: 100MB
- Blocked file types: executables (.exe, .bat, .js, etc.)
- Filename sanitization to prevent path traversal
- Presigned URLs with 5-minute expiration for downloads
- Files auto-delete after 24 hours

## API Routes

- `POST /api/files/upload` - Upload file to project
- `GET /api/files/[id]/download` - Download file (redirects to presigned URL)
- `POST /api/admin/create-client` - Create client account (admin only)
- `POST /api/admin/create-project` - Create project (admin only)
- `GET /api/cron/cleanup` - Cleanup expired files (cron job)
- `POST /api/webhooks/clerk` - Sync users with Clerk

## Database Schema

### Users
- id, clerk_id, email, name, role (admin/client), timestamps

### Projects
- id, name, client_id, created_by, timestamps

### Files
- id, project_id, filename, file_size, file_path, mime_type, uploaded_by, uploaded_at, expires_at

## Cron Jobs

Files are automatically cleaned up every 6 hours via Vercel cron:
- Schedule: `0 */6 * * *` (every 6 hours)
- Endpoint: `/api/cron/cleanup`
- Authorization: Bearer token with `CRON_SECRET`

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details.
