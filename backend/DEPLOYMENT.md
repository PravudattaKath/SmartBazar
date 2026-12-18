# Deploy the SmartBazar API

The GitHub Pages site only hosts the frontend. The API needs a public Python host and MongoDB database.

## Render and MongoDB Atlas

1. Create a MongoDB Atlas database and a database user. In Atlas Network Access, allow connections from the API host. Keep the connection string private.
2. In Render, create a new Blueprint from this GitHub repository and use `render.yaml` at the repository root. Set `MONGODB_HOST` to the Atlas connection URI when Render asks for it.
3. Wait for the Render service to become healthy at `/api/health/`. The response should report `status: ok` and `database: connected`.
4. In the GitHub repository settings, add an Actions repository secret named `VITE_API_URL` with the Render service URL followed by `/api` (for example, `https://smartbazar-api.onrender.com/api`).
5. Rerun the **Deploy SmartBazar to GitHub Pages** workflow. Registration and login will then call the hosted API instead of the visitor's computer.

Never commit `.env`, MongoDB connection strings, or signing keys. The backend `.env.example` is only a template; local MongoDB settings do not work on a public host.
