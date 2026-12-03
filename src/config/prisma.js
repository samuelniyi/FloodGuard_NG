import { PrismaClient} from  "@prisma/client";

const prisma = globalThis.prisma ?? new PrismaClient();  // Use existing PrismaClient if available, otherwise create a new instance

if (process.env.NODE_ENV !== "production") globalThis.prisma = prisma; // Store the PrismaClient instance in the global object for development to prevent multiple instances

export default prisma; 