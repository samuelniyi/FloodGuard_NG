import jwt from "jsonwebtoken";
import prisma from "../config/prisma.js";

// this function generates a JWT token for the authenticated user
export function signToken(user) {
  return jwt.sign(
    { sub: user.id, role: user.role, email: user.email}, // Include user ID, role, and email in the token payload
    process.env.JWT_SECRET, // Use the secret key from environment variables to sign the token
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" } // Set the token expiration time, defaulting to 7 days if not specified in environment variables
  );
}
// this function is a middleware that checks if the user is authenticated by verifying the JWT token
export async function requireAuth(req, res, next) {
  const header = req.headers.authorization  || "";
  const token = header.startsWith("Bearer") ? header.split(" ")[1] : null;// Check if the token is present and valid
  if (!token) {
    return res.status(401).json({ message: "Authentication required" }); //
  }

  try {
  const payload = jwt.verify(token, process.env.JWT_SECRET); // Verify the token using the secret key
  const user = await prisma.user.findUnique({
    where: { id: payload.sub }, // Find the user in the database using the ID from the token payload
    select: { id: true, name: true, email: true, role: true }, // Select only the necessary fields
    });

if (!user) {
  return res.status(401).json({ message: "User not found" });
} // If the user is not found, return a 401 Unauthorized response

req.user = user; // Attach the user object to the request for use in subsequent middleware or route handlers
next(); // Call the next middleware or route handler
  } catch {
  return res.status(401).json({ message: "Invalid or expired token" });
  } // If the token is invalid or expired, return a 401 Unauthorized response
}

export function requireAdmin(req, res, next) {
  if (req.user?.role !== "ADMIN") {
    return res.status(403).json({ message: "Admin access required" }); // If the user is not an admin, return a 403 Forbidden response
  }
  next(); // Call the next middleware or route handler if the user is an admin
}