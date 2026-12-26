# CampusTrace — Vercel deployment

This repository is configured for a **single Vercel project**: Vite builds the React frontend and `/api/*` is handled by the Express serverless function in `api/index.js`. MongoDB Atlas is the persistent database.

## Deploy

1. Push the contents of this folder to a GitHub repository.
2. In Vercel, choose **Add New → Project** and import that repository.
3. Keep the project root as `./` (repository root). The included `vercel.json` supplies the build and output settings.
4. In Vercel → Project → Settings → Environment Variables, add:
   - `MONGODB_URI` — your MongoDB Atlas connection string (allow Vercel access in Atlas Network Access; for initial setup you may allow `0.0.0.0/0` and use a strong database password).
   - `JWT_SECRET` — a long, random secret string.
5. Deploy. The frontend and API will share the same domain. Check `https://YOUR-DOMAIN/api/health`.

## Local development

- Backend: create `backend/.env` with `MONGODB_URI`, `JWT_SECRET`, and optionally `PORT=5000`; then `npm install` at repository root and `node backend/server.js`.
- Frontend: in another terminal run `cd frontend && npm install && npm run dev`.

## Important image storage note

Vercel function filesystems are temporary, so this version stores uploaded image data as Base64 data URLs in MongoDB rather than writing to `backend/uploads`. The upload limit is 4 MB to stay below the serverless request-body size ceiling. For a large production deployment, move image storage to object storage (for example Cloudinary or S3) and store only the resulting URL in MongoDB, because Base64 images increase database size.

## Security

Do not commit `.env` files or put database credentials in frontend environment variables. Configure secrets only in Vercel Environment Variables. If the credentials from any previously committed `.env` file were exposed, rotate them before deploying.
