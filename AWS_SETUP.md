# Winter Help Connect — Supabase to AWS migration

The frontend no longer imports or depends on Supabase. The AWS API is in `backend/`.

## Architecture
- React/Vite frontend calls the REST API using a short-lived JWT.
- AWS Lambda runs the Express API through `serverless-http`, exposed by API Gateway HTTP API.
- DynamoDB tables: `WinterHelpUsers`, `WinterHelpDonations`, `WinterHelpRequests`, `WinterHelpMessages`.
- Private S3 bucket stores donation images. The API issues short-lived presigned PUT URLs and redirects image reads to short-lived presigned GET URLs.

## Local frontend
1. Copy `.env.example` to `.env.local` and set `VITE_API_URL=http://localhost:4000`.
2. In the project root run `npm install` and `npm run dev`.

## Local API (requires AWS resources/credentials)
1. Copy `backend/.env.example` to `backend/.env`.
2. Set `JWT_SECRET` to a long random value and set `S3_BUCKET` to your private bucket name.
3. Configure AWS credentials locally using `aws configure` or an AWS SSO profile. Do not put AWS access keys in the React `.env`.
4. Create the four DynamoDB tables listed above (partition key `id`, type String) and a private S3 bucket with CORS allowing your frontend origin and PUT/GET/HEAD methods.
5. From `backend/`: `npm install`, then `npm start`.

## Deploy API
Install AWS SAM CLI and configure AWS credentials. Store a strong JWT secret in SSM Parameter Store as a SecureString at `/winter-help-connect/jwt-secret`. From `backend/`, run `npm install`, `sam build`, then `sam deploy --guided`. Review the generated bucket name and CORS origin before using it. Set the deployed API URL in the frontend `.env.local` as `VITE_API_URL` and rebuild/redeploy the frontend.

## First admin
Registration deliberately allows only donor and receiver roles. After creating your own account, promote that user's DynamoDB `role` to `admin` using a trusted AWS admin session/console. Never expose an admin-registration option in the public frontend.

## Important limitations to finish before production
- Password reset currently displays a clear setup error; configure Amazon SES and a secure one-time reset-token flow before enabling it.
- API list endpoints use DynamoDB Scan for this hackathon starter. Add GSIs and pagination before a larger production launch.
- Set a specific frontend origin instead of `*` in API CORS before deployment.
- Add rate limiting, audit logs, input-size limits and monitoring before public production use.
- Existing Supabase users/password hashes are not migrated. Users must register again in the AWS-backed app unless a separately designed secure account migration is performed.

## Migration status in this delivered source
- Supabase client and package dependency removed.
- Existing React pages now call the new REST API service layer.
- Express API routes added for authentication, profiles, donations, requests, contact messages, admin data, and S3 presigned uploads.
- AWS infrastructure template added.
- AWS resources are not created by this source edit; configure/deploy them before the app can perform real cloud operations.
