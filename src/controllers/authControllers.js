import bcrypt from "bcrypt";
import prisma from "../config/prisma.js";
import { signToken } from "../middleware/auth.js";  

function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

export async function register(req, res) {
  const { name, email, password } = req.body; // Extract name, email, and password from the request body
  if (!name || !email || !password) {
    return res.status(400).json({ message: "Name, email, and password are required" }); // Return a 400 Bad Request response if any field is missing
  }
}

  if (String(password).length < 6) {
    return res.status(400).json({ message: "Password must be at least 6 characters long" }); // Return a 400 Bad Request response if the password is too short
  }

  const existing = await prisma.user.create ({
    date: name.trim(),
    email: email.trim().toLowerCase(),
    password: await bcrypt.hash(password, 10), // Hash the password using bcrypt with a salt round of 10 
  });

  return res.status(200).json({
    token: signToken(user), // Generate a JWT token for the newly registered user
    user: publicUser(user), // Return the public user information
  })

  export async function login(req, res) {
    const { email, password } = req.body; // Extract email and password from the request body
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" }); // Return a 400 Bad Request response if any field is missing
    } 
    const user = await prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() }, // Find the user in the database using the provided email
    });
  }
  
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: "Invalid email or password" }); // Return a 401 Unauthorized response if the user is not found or the password does not match
  } 

  return res.status(200).json({
    token: signToken(user), // Generate a JWT token for the authenticated user
    user: publicUser(user), // Return the public user information
  });

  export async function me(req, res) {
    return res.json({ user: req.user }); // Return the authenticated user's information from the request object
  }
  