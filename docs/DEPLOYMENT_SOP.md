# SOP: Deploying Pot of Jollof KDS to Vercel

## Prerequisites
- A GitHub account.
- A Vercel account (free tier is sufficient).
- The project code pushed to a GitHub repository.

## Steps

### 1. Push Code to GitHub
1. Initialize git in your project folder:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   ```
2. Create a new repository on GitHub.
3. Link and push:
   ```bash
   git remote add origin https://github.com/YOUR_USERNAME/pot-of-jollof-kds.git
   git branch -M main
   git push -u origin main
   ```

### 2. Import Project in Vercel
1. Log in to [Vercel Dashboard](https://vercel.com/dashboard).
2. Click **"Add New..."** -> **"Project"**.
3. Select your GitHub repository (`pot-of-jollof-kds`).
4. Click **"Import"**.

### 3. Configure Build Settings
Vercel automatically detects Next.js.
- **Framework Preset**: Next.js
- **Root Directory**: `./` (Leave default)
- **Build Command**: `next build` (Default)
- **Output Directory**: `.next` (Default)

### 4. Environment Variables
If you add a database later, add your secrets here (e.g., `DATABASE_URL`).
For this MVP, no environment variables are strictly required.

### 5. Deploy
1. Click **"Deploy"**.
2. Wait for the build to complete (approx. 1-2 minutes).
3. Once done, you will see a screenshot of your app and a domain (e.g., `pot-of-jollof-kds.vercel.app`).

### 6. Post-Deployment Verification
1. Open the provided URL.
2. Create a test order using the "New Order" button.
3. Verify the timer starts.
4. Go to `/admin` and verify the dashboard loads.

## Troubleshooting
- **Build Fails?** Check the "Logs" tab in Vercel. Common issues include TypeScript errors or linting errors. Run `npm run build` locally to debug.
- **Styles Missing?** Ensure `tailwind.config.ts` is correctly configured and `globals.css` is imported in `layout.tsx`.
