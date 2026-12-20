# Project memory

## Product intent & audience
- Winter Help Connect connects winter clothing donors with people who need winter items.
- Roles: donor, receiver, admin. Each role has a dedicated dashboard.

## Technology decisions
- Frontend: Vite + React + TypeScript + Tailwind CSS.
- Backend: Node.js + Express deployed on AWS Lambda through API Gateway.
- Database: AWS DynamoDB.
- Image storage: private Amazon S3 bucket using presigned URLs.
- Authentication: application-managed password hashing with bcrypt and JWT sessions.
- Supabase has been removed from the frontend and backend source.

## Design direction
- Preserve the existing winter-inspired UI, pages, components and Tailwind styling.
- Use Lucide React icons already installed.

## Deployment and security notes
- Never put AWS credentials or JWT signing secrets in frontend environment variables.
- Public registration supports donor and receiver roles only. Promote an admin through a trusted AWS administrative session.
- Password reset needs a separately configured Amazon SES flow before it can be enabled.
- Configure a specific frontend origin for API and S3 CORS before production.
