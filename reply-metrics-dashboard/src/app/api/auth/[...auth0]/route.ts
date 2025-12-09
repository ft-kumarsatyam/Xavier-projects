import { handleAuth } from "@auth0/nextjs-auth0/edge";

// Auth0 handles login, logout, callback, and me routes under /api/auth/*
export const GET = handleAuth();
