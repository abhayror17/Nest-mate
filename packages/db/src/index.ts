/**
 * NestMate — Prisma client instance.
 * Import this everywhere in the db layer.
 */

import { PrismaClient } from "@prisma/client";

export const prisma = new PrismaClient();
export default prisma;
